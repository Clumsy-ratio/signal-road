// Shared, deterministic achievement rules. Keep IDs stable across versions.
const BadgeBook=(()=>{
 const categories=['生涯','技术','交付','挑战','结局','新篇']
 const titles=['技术专家','交付领军','创业者','标准推动者','独立顾问']
 const collection=[
  ['first','老街来电','完成第一张路测工单。','file',1],
  ['field','跑街串巷','完成前台测试的 3 张工单。','pin',3],
  ['noc','凌晨值班员','完成全部 3 次后台优化。','moon',3],
  ['cert','持证上岗','通过无线优化认证考试。','book',1],
  ['abroad','跨海投标','完成南湾群岛的首份投标。','globe',1],
  ['finish','走完信号之路','在一次生涯中完成 12 张工单。','flag',12],
  ['map','江城活地图','在一次生涯的前三张交单路线中，走遍 6 个不同采样点。','route',6],
  ['sector','扇区归位','第 2 单拿到三星，查清天馈问题。','mast',1],
  ['bridge','跨江不断线','第 4 单拿到三星，切换成功率至少 99%。','bridge',1],
  ['tilt','不用再爬楼','第 5 单拿到三星，机械下倾变化保持 0°。','signal',1],
  ['concert','八万人在线','第 6 单拿到三星，主层 PRB 不超过 72%。','chart',1],
  ['lab','电波调校师','在调优训练中通过 3 个不同场景。','tune',3],
  ['profit','精打细算','任一项目交付的目标全部达标，预计毛利率至少 30%。','wallet',1],
  ['order','有据可查','第 8 单拿到三星，取得变更签证。','file',1],
  ['paid','颗粒归仓','三笔项目款全部到账，且无周转欠款。','wallet',3],
  ['mentor','师傅领进门','在同一次生涯中带新人跑站 2 次。','person',2],
  ['learn','样样拿手','在同一次生涯中完成 4 种不同的专项成长。','book',4],
  ['team','授人以渔','第四幕三个方案的目标全部达标，合计培训至少 7 期。','team',7],
  ['rescue','扳回一局','同一工单被退回整改后，重新提交拿到三星。','redo',1],
  ['streak','状态正好','在一次生涯中连续拿到 4 张三星工单。','bolt',4],
  ['exam','三问全中','第一次参加认证就连续答对三题，不用补考。','done',1],
  ['stars','满格传奇','在一次生涯中拿到全部 36 颗星。','star',36],
  ['event','见多识广','跨生涯处理全部 12 种随机事件。','clock',12],
  ['deal','三本生意经','分别用三种合同策略完成第 7 单，可跨生涯累计。','case',3],
  ...titles.map((title,i)=>['end'+i,title,'走到「'+title+'」结局，完成尾声。',['mast','team','case','globe','pin'][i],1]),
  ['allends','五封回信','收集最初的 5 种职业结局。','trophy',5],
  ...['行业巅峰','失业','返乡建网','金牌讲师','独立稽核员','休整一年','异世界网优师'].map((t,i)=>['end'+(5+i),t,'解锁「'+t+'」结局并完成尾声。',['trophy','case','pin','book','file','moon','globe'][i],1]),
  ['veteran','逆风满格','硬核模式中获得全部 36 颗星。','star',36],
  ['peer','复核专家','在一轮生涯中答对全部 12 道技术复核题。','book',12],
  ...['跨省巡测队长','乡村通信守望者','网络故障鉴定师','合伙人工作室','无线仪表研发师','城市应急指挥官'].map((t,i)=>['end'+(12+i),t,'解锁「'+t+'」结局并完成尾声。',['route','mast','file','team','phone','bolt'][i],1]),
  ['magic','水晶塔亮了','在异世界序章中接通第零号小区。','bolt',1]
 ]
 const items=collection.map(([id,name,desc,icon,max],index)=>({id,name,desc,icon,max,index,group:Math.min(5,Math.floor(index/6))}))
 const ids=new Set(items.map(x=>x.id))
 function empty(){return {earned:{},events:[],deals:[],labs:[],title:'',pin:''}}
 function validState(s){
  const array=(a,n)=>Array.isArray(a)&&a.length<=n&&new Set(a).size===a.length&&a.every(x=>Number.isInteger(x)&&x>=0&&x<n)
  if(!s||typeof s!=='object'||Object.keys(s).some(k=>!Object.hasOwn(empty(),k)))return false
  if(!s.earned||typeof s.earned!=='object'||Array.isArray(s.earned))return false
  const owns=k=>Object.hasOwn(s.earned,k)
  return Object.entries(s.earned).every(([k,v])=>ids.has(k)&&Number.isInteger(v)&&v>=0&&v<=1000000)
    &&array(s.events,12)&&array(s.deals,3)&&array(s.labs,3)
    &&(s.title===''||ids.has(s.title)&&owns(s.title))&&(s.pin===''||ids.has(s.pin)&&!owns(s.pin))
 }
 function union(a,b){return [...new Set(a.concat(b))].sort((x,y)=>x-y)}
 // A chosen save owns the active run and display settings. Never drop earned medals.
 function merge(chosen,other){
  const a=chosen||empty(),b=other||empty(),earned={...b.earned,...a.earned}
  const pin=Object.hasOwn(earned,a.pin)?'':a.pin
  return {earned,events:union(a.events,b.events),deals:union(a.deals,b.deals),labs:union(a.labs,b.labs),title:a.title,pin}
 }
 function clues(game,gallery,s){
  const r=game.record,has=i=>r[i]?.stars===3,fit=i=>r[i]?.fit===true
  const logged=t=>game.log.filter(x=>x.includes('　'+t)).length
  const visits=new Set()
  let streak=0,best=0
  for(const row of r){
   streak=row.stars===3?streak+1:0;best=Math.max(streak,best)
   if(row.id>2)continue
   // v1.0 did not store routes. Only infer points guaranteed by a successful order.
   const route=row.route||(row.id===game.task?game.w.route:null)||(row.fit?[[0,2],[1,2,3],[2,4,5]][row.id]:[])
   for(const n of route)visits.add(n)
  }
  const endings=titles.map((_,i)=>gallery.includes(i+12)||(game.phase==='end'&&game.ending===i))
  const payments=r.filter(x=>x.due>0).length-game.recv.length
  const done=game.phase==='end'||gallery.some(i=>i>=12)
  const trainings=game.lessons||['写一份复盘','带新人跑站','跨项目支援','拜访客户'].map(logged)
  const out={
   first:r.length>0||done,field:done?3:r.length,noc:done?3:r.length-3,
   cert:game.cert===true||done,abroad:r.length>=10||done,finish:done?12:r.length,
   map:visits.size,sector:has(1),bridge:has(3)&&r[3].values?.[0]>=99,
   tilt:has(4)&&(r[4].params||((game.task===4)&&game.w.v))?.[2]===0,
   concert:has(5)&&r[5].values?.[0]<=72,lab:s.labs.length,
   profit:r.slice(6,9).some(x=>x.fit&&x.values?.[2]>=30),order:has(7),
   paid:game.debt?Math.min(2,payments):payments,
   mentor:trainings[1],learn:trainings.filter(Boolean).length,
   team:Math.min([9,10,11].every(fit)?7:6,r.slice(9,12).reduce((a,x)=>a+(x.fit?x.values?.[3]||0:0),0)),
   rescue:r.some(x=>x.stars===3&&(x.retries>0||x.id===game.task&&game.w.tries>0)),
   streak:best,exam:game.cert===true&&game.retakes===0,
   stars:r.reduce((sum,x)=>sum+x.stars,0),event:s.events.length,deal:s.deals.length,
   allends:endings.filter(Boolean).length,
   veteran:game.life?.hard?r.reduce((n,x)=>n+x.stars,0):0,
   peer:r.filter(x=>x.review===true).length,magic:game.life?.otherworld===true
  }
  endings.forEach((yes,i)=>out['end'+i]=yes)
  for(let i=5;i<18;i++)out['end'+i]=gallery.includes(i+12)||game.phase==='end'&&game.ending===i
  return out
 }
 function progress(game,gallery=[]){
  const s=game?.honors||empty(),raw=game?clues(game,gallery,s):{}
  return items.map(item=>{
   const open=Object.hasOwn(s.earned,item.id)
   const count=open?item.max:Math.max(0,Math.min(item.max,Number(raw[item.id])||0))
   return {...item,count,open,day:s.earned[item.id]}
  })
 }
 function update(game,gallery=[],retro=false){
  const s=game.honors??=empty()
  if(!game.lessons)game.lessons=['写一份复盘','带新人跑站','跨项目支援','拜访客户'].map(t=>Math.min(12,game.log.filter(x=>x.includes('　'+t)).length))
  if(game.retakes===undefined)game.retakes=game.log.some(x=>x.includes('认证补考'))||game.log.length>=120&&game.cert?1:0
  // An event on screen is still awaiting the player's decision.
  const past=game.phase==='event'?game.past.slice(0,-1):game.past
  s.events=union(s.events,past.filter(x=>Number.isInteger(x)&&x>=0&&x<12))
  if(game.record.length>=7)s.deals=union(s.deals,[game.contract])
  const got=[]
  for(const item of progress(game,gallery)){
   if(!item.open&&item.count>=item.max){
    s.earned[item.id]=retro?0:game.day
    if(s.pin===item.id)s.pin=''
    got.push(item)
   }
  }
  return got
 }
 return {items,categories,empty,validState,union,merge,progress,update}
})()
if(typeof module!=='undefined')module.exports=BadgeBook
