// A capability is generated per browser. It is not a login, display name or save ID.
// Only the digest is stored. Scores from different browsers are independent.
export const GAME='https://clumsy-ratio.github.io'
async function sha(value){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))
 return Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('')
}
async function smallBody(req){
 if(!req.body||Number(req.headers.get('content-length'))>4096)return null
 const reader=req.body.getReader(),bytes=new Uint8Array(4096)
 let used=0
 for(;;){
  const {done,value}=await reader.read()
  if(done)break
  if(used+value.length>bytes.length){await reader.cancel();return null}
  bytes.set(value,used);used+=value.length
 }
 try{return JSON.parse(new TextDecoder().decode(bytes.subarray(0,used)))}catch{return null}
}
async function quota(db,ip){
 const now=Math.floor(Date.now()/60000)
 const bucket=await sha('rank:'+now+':'+ip)
 const row=await db.prepare(`INSERT INTO budgets(bucket,hits,until) VALUES(?,1,?)
  ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits`).bind(bucket,now+2).first()
 if(row.hits===1)await db.prepare('DELETE FROM budgets WHERE until < ?').bind(now).run()
 return row.hits<=18
}
export async function handle(req,db,rules){
 const u=new URL(req.url),origin=req.headers.get('origin'),post=req.method==='POST'
 const headers={'Cache-Control':'no-store','Vary':'Origin','X-Content-Type-Options':'nosniff'}
 if(origin===GAME)headers['Access-Control-Allow-Origin']=GAME
 const json=(data,status=200)=>Response.json(data,{headers,status})
 const deny=(text='通关资料不完整，请核对存档。',code=400)=>json({error:text},code)
 try{
  let owner='',changed=false
  const q=u.searchParams.get('division')??'0'
  if(!/^[0-3]$/.test(q))return deny('没有这个组别。')
  const division=Number(q)
  if(post){
   // CORS simple POST, with no cookies or account data.
   if(origin!==GAME)return deny('请在正式网页版中操作。',403)
   if(req.headers.get('content-type')?.split(';')[0]!=='text/plain')return deny('提交格式错误。',415)
   const data=await smallBody(req)
   if(typeof data?.key!=='string'||!/^[0-9a-f]{64}$/.test(data.key))return deny('本机上榜凭据无效。')
   owner=await sha('signal-road:'+data.key)
   if(data.action==='post'){
    const result=rules.score(data.proof)
    if(!result||result.division!==division)return deny()
    if(!rules.aliasOK(data.alias))return deny('请使用 1 至 12 字的游戏昵称。')
    if(!await quota(db,req.headers.get('cf-connecting-ip')||'unknown'))return deny('提交太频繁，请稍后重试。',429)
    const {stars,checks,days,ending}=result
    const r=await db.prepare(rules.upsert).bind(owner,division,data.alias,stars,checks,days,ending,Date.now()).run()
    changed=!!r.meta.changes
   }else if(data.action==='remove'){
    const r=await db.prepare('DELETE FROM clears WHERE owner=? AND division=?').bind(owner,division).run()
    changed=!!r.meta.changes
   }else if(data.action!=='read')return deny('未知操作。')
  }else if(req.method!=='GET')return deny('未知操作。',405)
  const {results}=await db.prepare(rules.query()).bind(owner,division).all()
  return json({division,changed,...rules.board(results)})
 }catch{return deny('排行榜连接暂时中断，请稍后刷新。',503)}
}
