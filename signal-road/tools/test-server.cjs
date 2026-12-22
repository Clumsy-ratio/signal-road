'use strict';
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const assert = require('node:assert/strict');
const {once}=require('node:events');
const {randomBytes}=require('node:crypto');
const badges=require('../docs/src/badges.js');
const {openGame}=require('../server/server.cjs');
const finish=require('../docs/src/finish.js');
const clear=require('./check.cjs');
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'road-test-'));
const password=randomBytes(20).toString('hex');
const snapshot={game:{version:1,task:0,day:2,phase:'result',s:{tech:13,field:15,ops:1,pm:2,rel:20,rep:15,hp:89,team:15,inf:0},cash:3512,debt:0,
record:[{id:0,stars:3,correct:true,days:1,earned:1100,cost:188,due:0,benefit:{tech:5},metrics:[],values:[2,1,54]}],
log:[],extra:[],recv:[],past:[],decisions:[],contract:1,event:0,ending:-1,cert:false,
w:{period:0,route:[0,1,2],v:[],quiz:1,tries:0,scanned:true,trained:false}},gallery:[0]};
async function test(mode){
 const start=async()=>{
   const {server,setup}=openGame({mode,dir:folder,origin:'https://road.test'});
   server.listen(0,'127.0.0.1');await once(server,'listening');
   return {server,setup,prefix:'http://127.0.0.1:'+server.address().port};
 };
 let instance=await start();
 const close=async()=>{const s=instance.server;s.close();s.closeAllConnections();await once(s,'close')};
 async function client(url,cookie='',body=null,code=200){
   const headers={cookie,origin:'https://road.test','Content-Type':'application/json','X-Road-Client':'1'};
   const res=await fetch(instance.prefix+url,{method:body?'POST':'GET',headers,body:body?JSON.stringify(body):null,redirect:'manual'});
   const buf=Buffer.from(await res.arrayBuffer());
   assert.equal(res.status,code,url+' '+buf.toString().slice(0,128));
   return {cookie:res.headers.get('set-cookie')?.split(';')[0],data:url.startsWith('/api/')?JSON.parse(buf):buf};
 }
 try{
   assert((await client('/api/state')).data.first);
   await client('/play/','',null,303);
   await client('/play/src/main.js','',null,401);
   const admin={name:'本机站主',password};
   const a=(await client('/api/setup','',{...admin,setup:instance.setup})).cookie;
   assert(a);
   const user=(await client('/api/state',a)).data.user;
   assert.equal(user.admin,1);
   const uid=user.uid;
   const html=(await client('/play/',a)).data.toString();
   assert(html.includes('/sync.js')&&html.includes(uid)&&!html.includes('<script>boot()'));
   for(const item of html.matchAll(/(?:href|src)="\.\/([^"]+)"/g)){
     const f=item[1];assert((await client('/play/'+f,a)).data.equals(fs.readFileSync(path.resolve(__dirname,'../docs',f))));
   }
   const otherDevice=(await client('/api/login','',admin)).cookie;
   const write={uid,rev:0,data:snapshot};
   assert.equal((await client('/api/save',a,write)).data.rev,1);
   await client('/api/save',otherDevice,write,409);
   assert.deepEqual((await client('/api/save',otherDevice)).data.data,snapshot);
   await client('/api/save',a,{uid,rev:1,data:{}},400);
   const upgraded=structuredClone(snapshot);
   assert.deepEqual(badges.update(upgraded.game,upgraded.gallery,true).map(m=>m.id),['first']);
   upgraded.game.trail={marks:Array(200).fill(0),certs:[-1,-1,-1],paper:null,office:Array(10).fill(-1),evenings:Array(10).fill(-1),all:false};
   upgraded.game.trail.marks[1]=3;upgraded.game.trail.office[0]=0;upgraded.game.trail.evenings[0]=1;
   upgraded.game.honors.title='first';upgraded.game.honors.pin='streak';
   upgraded.game.journey={devices:[0,1],rides:[0,1,3],kit:1,ride:1,contacts:[1,0,0,0,0,0],called:[0,-1,-1,-1,-1,-1],tickets:Array(50).fill(-1),samples:Array(50).fill(0),alerts:Array(22).fill(-1),live:null,minutes:23,spent:720,assists:0};
   upgraded.game.journey.samples[0]=8;upgraded.game.journey.tickets[0]=2;
   upgraded.gallery.push(29);
   const bad=structuredClone(upgraded);
   bad.game.journey.ride=5;
   await client('/api/save',a,{uid,rev:1,data:bad},400);
   bad.game.journey=structuredClone(upgraded.game.journey);
   bad.game.trail.marks.pop();
   await client('/api/save',a,{uid,rev:1,data:bad},400);
   bad.game.trail=structuredClone(upgraded.game.trail);
   bad.game.honors.earned.unknown=42;
   await client('/api/save',a,{uid,rev:1,data:bad},400);
   bad.game.honors=structuredClone(upgraded.game.honors);bad.game.honors.labs=[0,0];
   await client('/api/save',a,{uid,rev:1,data:bad},400);
   assert.equal((await client('/api/save',a,{uid,rev:1,data:upgraded})).data.rev,2);
   assert.deepEqual((await client('/api/save',otherDevice)).data.data,upgraded);
   await client('/api/save',otherDevice,{...write,rev:1},409);
   const player={name:'实习工程师',password};
   if(mode==='private'){
      await client('/api/clears',a,null,403);
      await client('/api/clears',a,{uid,action:'post'},403);
      await client('/api/register','',player,403);
      await client('/api/ranking',a,{uid,enabled:true},403);
   }else{
      const b=(await client('/api/register','',player)).cookie;
      const s=(await client('/api/state',b)).data;
      assert(!s.members&&s.user.admin===0&&s.user.revision===0);
      await client('/api/signup',b,{uid:s.user.uid,enabled:false},403);
      await client('/api/save',b,write,403);
      await client('/api/save',b,{...write,uid:s.user.uid});
      assert.equal((await client('/api/state',a)).data.ranks.length,0);
      await client('/api/ranking',b,{uid:s.user.uid,enabled:true});
      assert.equal((await client('/api/state',a)).data.ranks[0].stars,3);
      // Use the real completed game from the full career test, plus a slower finish.
      const url='/api/clears?division=0';
      const post={action:'post',uid,alias:'江城队',rev:2};
      await client(url,'',null,401);
      await client(url,a,post,400);
      await client(url,b,post,403);
      await client('/api/clears?division=8',a,null,400);
      assert.equal((await client(url,a)).data.count,0);
      const slower=structuredClone(clear);slower.game.day+=7;
      const id=s.user.uid,second={uid:id,action:'post',alias:'长桥队',rev:2};
      await client('/api/save',b,{uid:id,rev:1,data:slower});
      assert.equal((await client(url,a)).data.count,0); // no automatic disclosure
      assert.equal((await client(url,b,second)).data.mine.place,1);
      await client('/api/save',a,{uid,rev:2,data:clear});
      await client(url,a,post,409);
      post.rev=3;
      await client(url,a,{...post,alias:'<img>'},400);
      await client('/api/clears?division=1',a,post,400);
      const high=(await client(url,a,{...post,stars:9999,days:1})).data;
      assert.deepEqual([high.mine.place,high.mine.stars,high.mine.days,high.count],[1,36,clear.game.day,2]);
      const low=(await client(url,b)).data;
      assert.equal(low.mine.place,2);
      assert.equal((await client(url,otherDevice)).data.mine.place,1);
      assert.deepEqual(low.rows.map(x=>x.alias),['江城队','长桥队']);
      assert(!JSON.stringify(low).includes(uid));assert(!JSON.stringify(low).includes('snapshot'));
      assert(!(await client(url,a,post)).data.changed); // do not move a tie
      await client('/api/save',a,{uid,rev:3,data:slower});
      assert(!(await client(url,a,{...post,rev:4})).data.changed);
      await client('/api/save',a,{uid,rev:4,data:upgraded}); // new career
      assert.equal((await client(url,a)).data.mine.days,clear.game.day);
      assert.equal((await client('/api/clears?division=1',a)).data.count,0);
      await client('/api/signup',a,{uid,enabled:false});
      await client('/api/register','',{name:'新员工',password},403);
      await client('/api/member',a,{uid,target:s.user.uid,enabled:false});
      await client('/api/save',b,null,401);
      assert.equal((await client(url,a)).data.count,1);
      await client('/api/member',a,{uid,target:s.user.uid,enabled:true});
      const again=(await client('/api/login','',player)).cookie;
      assert.equal((await client(url,a)).data.count,2);
      assert.equal((await client(url,again,{uid:id,action:'remove'})).data.count,1);
      assert.equal((await client(url,again)).data.mine,null);
      console.log('Two accounts: cross-reading, opt-in, tie, slower retry, opt-out, moderation and new career OK');
   }
   await client('/api/logout',a,{uid});
   await client('/api/save',a,null,401);
   await close();instance=await start();
   assert(!instance.setup);
   const newCookie=(await client('/api/login','',admin)).cookie;
   assert.deepEqual((await client('/api/save',newCookie)).data.data,upgraded);
   if(mode==='online'){
     const board=(await client('/api/clears',newCookie)).data;
     assert.equal(board.mine.stars,36);assert.equal(board.count,1);
     console.log('Best result survived database restart');
   }
   console.log(mode,'OK');
 }finally{await close()}
}
(async()=>{try{await test('private');await test('online');await testPublic()}finally{fs.rmSync(folder,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exitCode=1});

// Exercise the exact Worker request handler with SQLite using a small D1 adapter.
async function testPublic(){
 const {handle,GAME}=await import('../server/public-board/service.mjs');
 const {DatabaseSync}=require('node:sqlite');
 const db=new DatabaseSync(':memory:');
 db.exec(fs.readFileSync(path.resolve(__dirname,'../server/public-board/0000_remarkable_shadow_king.sql'),'utf8'));
 const adapter={prepare(sql){const s=db.prepare(sql);return {bind(...args){return {
   run:()=>({meta:s.run(...args)}),all:()=>({results:s.all(...args)}),first:()=>s.get(...args)
 }}}}};
 async function send(body=null,group=0,status=200,origin=GAME){
   const headers={origin,'content-type':'text/plain;charset=UTF-8'};
   const req=new Request('https://board.test/api/clears?division='+group,{headers,...(body?{method:'POST',body:JSON.stringify(body)}:{})});
   const r=await handle(req,adapter,finish);
   const result=await r.json();
   assert.equal(r.status,status,JSON.stringify(result).slice(0,240));
   assert.equal(r.headers.get('access-control-allow-origin'),origin===GAME?GAME:null);
   return result;
 }
 try{
  const key=()=>randomBytes(32).toString('hex');
  const proof=finish.proof(clear.game);
  const a={alias:'西区',key:key(),action:'post',proof};
  const b={alias:'江畔',key:key(),action:'post',proof:{...proof,days:proof.days+5}};
  await send(a,0,403,'https://unrelated.test');
  await send({...a,key:''},0,400);
  await send({...a,alias:'<script>'},0,400);
  await send({...a,proof:{...proof,jobs:proof.jobs.slice(1)}},0,400);
  await send({...a,proof:{...proof,days:2}},0,400);
  await send({...a,proof:{...proof,certs:[8,3,8]}},0,400);
  await send({...a,proof:{...proof,division:2,cases:199}},2,400);
  const fake=structuredClone(a);fake.proof.jobs[0][1]=0;
  await send(fake,0,400);
  await send({...a,extra:'z'.repeat(4200)},0,400);
  assert.equal((await send()).count,0);
  assert.equal((await send(b)).mine.place,1);
  assert.equal((await send(a)).mine.place,1);
  assert.equal((await send({action:'read',key:b.key})).mine.place,2);
  assert.equal((await send({...a,proof:b.proof})).changed,false);
  const shown=await send();
  assert(!shown.mine);assert.equal(shown.count,2);
  assert(!JSON.stringify(shown).includes(a.key));assert(!JSON.stringify(shown).includes('owner'));
  assert.equal((await send(null,2)).count,0);
  assert.equal((await send({action:'remove',key:key()})).count,2);
  for(let i=0;i<52;i++)db.prepare(finish.upsert).run(key(),0,'测试'+i,36,12,proof.days+1,4,i);
  const outside=await send({action:'read',key:b.key});
  assert.equal(outside.count,54);assert.equal(outside.rows.length,50);assert.equal(outside.mine.place,54);
  assert.equal((await send({action:'remove',key:a.key})).count,53);
  assert.equal((await send({action:'read',key:b.key})).mine.place,53);
  console.log('Public API: two guests, scoring, separate groups, summary validation, own rank outside top 50 and withdrawal OK');
 }finally{db.close()}
}
