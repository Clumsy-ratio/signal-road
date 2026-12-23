'use strict';
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const sqlite=require('node:sqlite');
const {randomBytes,scrypt,timingSafeEqual,createHash}=require('node:crypto');
const {promisify}=require('node:util');
const valid=require('../docs/src/schema.js');
const finish=require('../docs/src/finish.js');
const derive=promisify(scrypt);
const random=n=>randomBytes(n).toString('hex');
const digest=x=>createHash('sha256').update(x).digest('hex');
const assets=path.resolve(__dirname,'../docs');
const modeNames=['private','online'];
const failure=(status,message)=>Object.assign(new Error(message),{status});
const check=(ok,status,message)=>{if(!ok)throw failure(status,message)};
const mime={'.js':'text/javascript; charset=utf-8','.webp':'image/webp','.svg':'image/svg+xml','.css':'text/css; charset=utf-8','.html':'text/html; charset=utf-8'};
async function input(req,origin){
 check(req.headers.origin===origin&&req.headers['x-road-client']==='1',403,'访问来源不匹配');
 check(req.headers['content-type']?.split(';')[0]==='application/json',415,'请求格式不正确');
 let data=[],size=0;
 for await(const buf of req){size+=buf.length;check(size<=720000,413,'存档过大');data.push(buf)}
 try{const value=JSON.parse(Buffer.concat(data).toString('utf8'));if(value&&typeof value==='object'&&!Array.isArray(value))return value}catch{}
 throw failure(400,'数据格式不正确');
}
function openGame({mode,dir,origin}){
 check(modeNames.includes(mode),400,'请选择 private 或 online');
 const external=new URL(origin);
 check(external.origin===origin&&(external.protocol==='https:'||/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin)),400,'外部地址须使用 HTTPS，并且只填域名与端口，不带路径');
 const secure=external.protocol==='https:';
 const key=(secure?'__Host-':'')+'signal_'+mode;
 const flags='; Path=/; HttpOnly; SameSite=Strict'+(secure?'; Secure':'');
 const online=mode==='online';
 fs.mkdirSync(dir,{recursive:true,mode:0o700});
 const Database=sqlite.Database||sqlite.DatabaseSync;
 const db=new Database(path.join(dir,mode+'.sqlite'));
 db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=3000;
 CREATE TABLE IF NOT EXISTS users (
   id INTEGER PRIMARY KEY, uid TEXT UNIQUE NOT NULL, name TEXT NOT NULL UNIQUE COLLATE NOCASE, salt TEXT NOT NULL, hash TEXT NOT NULL,
   admin INTEGER DEFAULT 0, blocked INTEGER DEFAULT 0, listed INTEGER DEFAULT 0,
   revision INTEGER DEFAULT 0, snapshot TEXT, stars INTEGER DEFAULT 0, completed INTEGER DEFAULT 0, days INTEGER DEFAULT 0,
   updated INTEGER DEFAULT 0
 );
 CREATE TABLE IF NOT EXISTS clears (
  owner TEXT NOT NULL REFERENCES users(uid), division INTEGER NOT NULL, alias TEXT NOT NULL,
  stars INTEGER NOT NULL, checks INTEGER NOT NULL, days INTEGER NOT NULL, ending INTEGER NOT NULL,
  stamp INTEGER NOT NULL, PRIMARY KEY(owner,division)
 );
 CREATE INDEX IF NOT EXISTS clear_rank ON clears(division,stars DESC,checks DESC,days,stamp);
 CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, user INTEGER REFERENCES users(id), expires INTEGER);
 CREATE TABLE IF NOT EXISTS config (key TEXT PRIMARY KEY,value INTEGER);
 INSERT OR IGNORE INTO config(key,value) VALUES ('signup',1);`);
 const one=(sql,...args)=>db.prepare(sql).get(...args);
 const run=(sql,...args)=>db.prepare(sql).run(...args);
 const all=(sql,...args)=>db.prepare(sql).all(...args);
 const first=()=>!one('SELECT 1 FROM users WHERE admin=1');
 const signup=()=>online&&!first()&&!!one("SELECT value FROM config WHERE key='signup'").value;
 let setup=first()?random(12):null;
 const limits=new Map();
 let busy=0;
 async function credentials(body,action,ip){
   const now=Date.now();
   for(const [k,b] of limits)if(b.until<now)limits.delete(k);
   const hits=limits.get(ip)||{n:0,until:now+60000};
   hits.n++;limits.set(ip,hits);
   check(hits.n<=24&&busy<3,429,'尝试过于频繁，请稍后再试');
   const name=typeof body.name==='string'?body.name.trim().normalize('NFC'):'';
   check(/^[\p{L}\p{N}_-]{2,24}$/u.test(name),400,'昵称限 2 至 24 个文字、数字、下划线或短横线');
   const pass=body.password;
   check(typeof pass==='string'&&pass.length>=12&&pass.length<=128,400,'密码长度需为 12 至 128 个字符');
   const admin=action==='setup';
   if(admin)check(first()&&setup&&body.setup===setup,403,'初始化码无效');
   if(action==='register')check(signup(),403,'当前暂停注册');
   const existing=one('SELECT id,salt,hash FROM users WHERE name=?',name);
   const salt=existing?.salt||random(16);
   busy++;
   let derived;
   try{derived=await derive(pass,salt,64,{N:32768,r:8,p:3,maxmem:64*1024*1024})}
   finally{busy--}
   if(action==='login'){
     check(existing&&timingSafeEqual(derived,Buffer.from(existing.hash,'hex')),401,'账号或密码不正确');
   }else{
     check(admin?first()&&body.setup===setup:signup(),403,'当前无法注册');
     check(!one('SELECT 1 FROM users WHERE name=?',name),409,'此昵称已经注册');
     run('INSERT INTO users(uid,name,salt,hash,admin) VALUES(?,?,?,?,?)',random(16),name,salt,derived.toString('hex'),Number(admin));
     if(admin)setup=null;
   }
   const user=one('SELECT id,blocked,admin FROM users WHERE name=?',name);
   check(!user.blocked&&(online||user.admin),403,'此账号已停用');
   const token=random(32);
   run('DELETE FROM sessions WHERE expires<=?',Date.now());
   run('INSERT INTO sessions VALUES (?,?,?)',digest(token),user.id,Date.now()+7*86400000);
   return token;
 }
 const allowed=new Set(['game.css','art/cover.webp','art/story.webp','art/journey.webp','art/contacts.webp','art/signal.svg',...['badges','schema','data','main','film','desk','work','net','honors','lab','career','reviews','futures','realm','cases','licenses','dispatch','social','expedition','regions','atlas','orders','incidents','studio','tutorial','finish','ranking','forum'].map(x=>'src/'+x+'.js')]);
 const server=http.createServer(async(req,res)=>{
   res.setHeader('Cache-Control','no-store');
   res.setHeader('X-Content-Type-Options','nosniff');
   res.setHeader('Referrer-Policy','no-referrer');
   res.setHeader('Content-Security-Policy',"default-src 'self'; connect-src 'self' https://api.github.com; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
   const send=(type,data,status=200)=>{res.writeHead(status,{'Content-Type':type});res.end(data)};
   const json=(value,status)=>send('application/json; charset=utf-8',JSON.stringify(value),status);
   const file=p=>send(mime[path.extname(p)],fs.readFileSync(p));
   try{
     const uri=req.url.split('?')[0],post=req.method==='POST';
     check(post||req.method==='GET',405,'不支持此方法');
     if(!secure)check(req.headers.host===external.host,403,'请使用启动界面列出的本机网址');
     if(!post){
       if(uri==='/')return file(path.join(__dirname,'lobby.html'));
       if(['/lobby.js','/lobby.css'].includes(uri))return file(path.join(__dirname,uri.slice(1)));
       if(uri==='/cover.webp'||uri==='/icon.svg')return file(path.join(assets,uri==='/cover.webp'?'art/cover.webp':'art/signal.svg'));
     }
     const body=post?await input(req,origin):{};
     const auth=/^\/api\/(login|setup|register)$/.exec(uri);
     if(post&&auth){
       const token=await credentials(body,auth[1],req.socket.remoteAddress);
       res.setHeader('Set-Cookie',key+'='+token+'; Max-Age=604800'+flags);
       return json({ok:true});
     }
     const token=(req.headers.cookie||'').split(/;\s*/).find(c=>c.startsWith(key+'='))?.slice(key.length+1);
     const user=token&&one('SELECT u.id,u.uid,u.name,u.admin,u.listed,u.revision,u.completed,u.stars,u.days,u.updated FROM sessions s JOIN users u ON u.id=s.user WHERE s.hash=? AND s.expires>? AND u.blocked=0',digest(token),Date.now());
     if(!post&&uri==='/api/state'){
       const info={mode,first:first(),signup:signup(),user:user||null};
       if(user&&online){
         info.ranks=all('SELECT name,stars,completed,days FROM users WHERE blocked=0 AND listed=1 AND completed>0 ORDER BY stars DESC, completed DESC,days ASC,updated ASC LIMIT 50');
         if(user.admin)info.members=all('SELECT uid,name,blocked,completed,stars FROM users WHERE admin=0 ORDER BY id DESC');
       }
       return json(info);
     }
     if(!user&&!post&&uri==='/play/'){res.writeHead(303,{Location:'/'});return res.end()}
     check(user&&(online||user.admin),401,'登录已过期，请重新登录');
     if(uri==='/api/clears'){
       check(online,403,'私人版不参与排名');
       const group=new URL(req.url,origin).searchParams.get('division')??'0';
       check(/^[0-3]$/.test(group),400,'没有这个组别');
       const division=Number(group);
       let changed=false;
       if(post){
         check(body.uid===user.uid,403,'登录账号已切换，请刷新游戏');
         if(body.action==='post'){
           // Use only the logged-in account's committed save. Do not trust a submitted score.
           const row=one('SELECT revision,snapshot FROM users WHERE id=?',user.id);
           check(row.revision===body.rev,409,'云端存档已变化，请先处理同步');
           const game=JSON.parse(row.snapshot||'null')?.game;
           const result=finish.score(finish.proof(game));
           check(result&&result.division===division,400,'该组尚无可核验的十章通关存档');
           check(finish.aliasOK(body.alias),400,'请使用 1 至 12 字的游戏昵称');
           changed=!!run(finish.upsert,user.uid,division,body.alias,result.stars,result.checks,result.days,result.ending,Date.now()).changes;
         }else if(body.action==='remove'){
           changed=!!run('DELETE FROM clears WHERE owner=? AND division=?',user.uid,division).changes;
         }else throw failure(400,'未知操作');
       }
       return json({division,changed,...finish.board(all(finish.query(true),user.uid,division))});
     }
     if(!post){
       if(uri==='/play/'){
         const html=fs.readFileSync(path.join(assets,'index.html'),'utf8')
           .replace('<head>','<head><meta name="road-mode" content="'+mode+'"><meta name="road-user" content="'+user.uid+'">')
           .replace('<script>boot()</script>','<script src="/sync.js"></script>');
         return send(mime['.html'],html);
       }
       if(uri.startsWith('/play/')&&allowed.has(uri.slice(6)))return file(path.join(assets,uri.slice(6)));
       if(uri==='/sync.js')return file(path.join(__dirname,'sync.js'));
       if(uri==='/api/save'){
         const save=one('SELECT revision,snapshot FROM users WHERE id=?',user.id);
         return json({uid:user.uid,rev:save.revision,data:JSON.parse(save.snapshot||'null')});
       }
     }else{
       check(body.uid===user.uid,403,'登录账号已切换，请刷新页面');
       if(uri==='/api/logout'){
         run('DELETE FROM sessions WHERE hash=?',digest(token));
         res.setHeader('Set-Cookie',key+'=; Max-Age=0'+flags);
         return json({ok:true});
       }
       if(uri==='/api/save'){
         const g=body.data?.game,movies=body.data?.gallery;
         let ok=false;
         try{ok=valid(g)&&Array.isArray(movies)&&movies.length<=30&&new Set(movies).size===movies.length&&movies.every(i=>Number.isInteger(i)&&i>=0&&i<30)}catch{}
         check(ok,400,'存档格式不符');
         check(Number.isSafeInteger(body.rev)&&body.rev===user.revision,409,'另一个设备已更新进度');
         const stars=g.record.reduce((n,r)=>n+r.stars,0);
         const updated=run('UPDATE users SET snapshot=?,revision=revision+1,stars=?,completed=?,days=?,updated=? WHERE id=? AND revision=?',
           JSON.stringify({game:g,gallery:movies}),stars,g.record.length,g.day,Date.now(),user.id,body.rev);
         check(updated.changes===1,409,'另一个设备已更新进度');
         return json({rev:body.rev+1});
       }
       check(online,403,'此版本仅限私人访问');
       check(typeof body.enabled==='boolean',400,'请选择操作');
       if(uri==='/api/ranking'){
         run('UPDATE users SET listed=? WHERE id=?',Number(body.enabled),user.id);
         return json({ok:true});
       }
       check(user.admin,403,'只有管理员可以操作');
       if(uri==='/api/signup'){
         run("UPDATE config SET value=? WHERE key='signup'",Number(body.enabled));
         return json({ok:true});
       }
       if(uri==='/api/member'){
         check(typeof body.target==='string',400,'账号无效');
         const member=one('SELECT id FROM users WHERE uid=? AND admin=0',body.target);
         check(member,404,'账号不存在');
         run('UPDATE users SET blocked=? WHERE id=?',Number(!body.enabled),member.id);
         if(!body.enabled)run('DELETE FROM sessions WHERE user=?',member.id);
         return json({ok:true});
       }
     }
     json({error:'页面不存在'},404);
   }catch(err){
     if(!res.headersSent)json({error:err.status?err.message:'服务暂时不可用'},err.status||500);
   }
 });
 server.once('close',()=>db.close());
 return {server,setup};
}
module.exports={openGame};
if(require.main===module){
 const mode=process.argv[2]||'private';
 const port=Number(process.env.PORT||(mode==='online'?8788:8787));
 const host=process.env.HOST||'127.0.0.1';
 const origin=process.env.SITE_ORIGIN||'http://127.0.0.1:'+port;
 check(host==='127.0.0.1'||origin.startsWith('https://'),400,'对外提供服务须先设置 HTTPS 的 SITE_ORIGIN');
 const {server,setup}=openGame({mode,dir:process.env.SAVE_DIR||path.resolve(__dirname,'../local-data'),origin});
 server.listen(port,host,()=>{
   console.log('信号之路 · '+(mode==='private'?'私人版':'完整在线版')+'  '+origin);
   if(setup)console.log('首次设置管理员所需的一次性初始化码（请勿分享） '+setup);
 });
}
