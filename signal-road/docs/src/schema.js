// Shared by the offline game, GitHub Pages and the save API.
const stats={tech:'技术能力',field:'现场经验',ops:'后台分析',pm:'项目管理',rel:'客户关系',rep:'公司声望',hp:'健康',team:'团队口碑',inf:'行业影响'}
const tuning=[
[['A3 偏置','dB',0,6,5],['触发时长','ms',80,480,400,80],['补全双向邻区','',0,1,0]],
[['电下倾角','°',2,10,8],['发射功率变化','dB',-2,5,0],['机械下倾变化','°',-2,2,0]],
[['分流比例','%',0,60,0,5],['备用载波','',0,1,0],['排查并清除干扰源','',0,1,0]],
]
const scheme=[['自有测试队',' 队',1,4,2],['分包队',' 队',0,4,0],['抽检比例','%',10,100,20,10]]
const design=[['低频广覆盖',' 组',0,6,1],['中频容量层',' 组',0,6,1],['室内补点',' 组',0,5,1],['本地培训',' 期',0,5,1]]
function validName(name){
 return typeof name==='string'&&/^[\p{L}\p{N}_·-]{1,12}$/u.test(name)
}
function valid(d){
 const int=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi
 if(!d||!int(d.task,0,11)||!Array.isArray(d.record)||!Array.isArray(d.w?.v))return false
 if(d.journey!==undefined){
  const t=d.journey
  const arr=(a,n,lo,hi)=>Array.isArray(a)&&a.length===n&&a.every(x=>int(x,lo,hi))
  const owns=(a,n,i)=>Array.isArray(a)&&new Set(a).size===a.length&&a.includes(0)&&a.includes(i)&&a.every(x=>int(x,0,n))
  if(!t||!owns(t.devices,3,t.kit)||!owns(t.rides,5,t.ride)||!arr(t.contacts,6,0,3)||!arr(t.called,6,-1,9))return false
  if(!arr(t.tickets,50,-1,2)||!arr(t.samples,50,0,24)||!arr(t.alerts,22,-1,2))return false
  if(!int(t.spent,0,1e7)||!int(t.minutes,0,1e7)||!int(t.assists,0,22))return false
  if(t.live!==null){
   const l=t.live
   if(!l||!int(l.id,0,21)||t.alerts[l.id]!==-1||d.phase!=='work'||!['case','road','plan','report'].includes(l.step))return false
   if(l.step==='case'?l.id<12:l.id!==d.task)return false
   if(l.step==='road'&&(d.task>=3||d.w.route?.length!==3))return false
  }
 }
 if(d.trail!==undefined){
  const t=d.trail,series=(a,length,max)=>Array.isArray(a)&&a.length===length&&a.every(x=>int(x,-1,max))
  if(!t||typeof t.all!=='boolean'||!series(t.marks,200,3)||!series(t.certs,3,8)||!series(t.office,10,2)||!series(t.evenings,10,2))return false
  const p=t.paper
  if(p!==null&&(!p||!int(p.id,0,2)||!int(p.n,0,7)||!int(p.score,0,p.n)))return false
 }
 if(d.life!==undefined){
  const l=d.life
  if(!l||!validName(l.name)||typeof l.hard!=='boolean'||typeof l.legacy!=='boolean'||!int(l.stress,0,100)||typeof l.otherworld!=='boolean')return false
  if(!Array.isArray(l.skills)||l.skills.length!==4||!l.skills.every(x=>int(x,0,3)))return false
  if(!Array.isArray(l.forks)||l.forks.length!==4||!l.forks.every(x=>int(x,-1,2)))return false
 }
 if(d.phase==='crossroad'&&(!d.life||d.task%3!==2||d.life.forks[Math.floor(d.task/3)]!==-1))return false
 if(d.honors!==undefined&&!(typeof module!=='undefined'?require('./badges.js'):BadgeBook).validState(d.honors))return false
 if(d.retakes!==undefined&&!int(d.retakes,0,1000000))return false
 if(d.lessons!==undefined&&(!Array.isArray(d.lessons)||d.lessons.length!==4||!d.lessons.every(n=>int(n,0,12))))return false
 for(const row of d.record){
  if(!row)return false
  if(row.review!==undefined&&(typeof row.review!=='boolean'||!int(row.pick,0,2)))return false
  if(row.retries!==undefined&&!int(row.retries,0,1e4))return false
  if(row.route!==undefined&&(!Array.isArray(row.route)||row.route.length!==3||new Set(row.route).size!==3||!row.route.every(n=>int(n,0,5))))return false
  if(row.params!==undefined&&(!Array.isArray(row.params)||row.params.length>4||!row.params.every(n=>int(n,-5,500))))return false
 }
 const part=Math.floor(d.task/3)
 const rules=part===1?tuning[d.task-3]:part===2?scheme:part===3?design:[]
 if(d.w.v.length!==rules.length||!rules.every((r,j)=>int(d.w.v[j],r[2],r[3])&&(d.w.v[j]-r[2])%(r[5]||1)===0))return false
 if(d.phase==='gate'&&![2,5,8].includes(d.task)||d.phase==='exam'&&(d.task!==8||!int(d.quizStep,0,2))||['select','end'].includes(d.phase)&&d.task!==11)return false
 if(d.record.length!==d.task+(['show','work'].includes(d.phase)?0:1))return false
 if(!Array.isArray(d.w.route)||new Set(d.w.route).size!==d.w.route.length||part===0&&d.w.scanned&&d.w.route.length!==3)return false
 if(!d.record.every((r,i)=>r&&r.id===i&&int(r.due,0,1e7)&&int(r.days,1,500)&&int(r.earned,0,1e7)&&int(r.cost,0,1e7)&&r.benefit&&Object.values(r.benefit).every(Number.isFinite)&&Array.isArray(r.metrics)&&r.metrics.every(x=>typeof x==='string')&&(!r.values||Array.isArray(r.values)&&r.values.every(Number.isFinite))))return false
 if(!Array.isArray(d.decisions)||!d.decisions.every(x=>typeof x==='string'))return false
 return d?.version===1&&int(d.task,0,11)&&int(d.day,1,1000000)&&int(d.cash,-1e8,1e9)&&int(d.debt,0,1e8)&&int(d.contract,0,2)&&['show','work','result','event','gate','crossroad','exam','select','end'].includes(d.phase)&&Object.keys(stats).every(k=>int(d.s?.[k],0,100))&&Array.isArray(d.recv)&&d.recv.every(x=>int(x.day,0,1e7)&&int(x.value,1,1e8))&&Array.isArray(d.log)&&d.log.every(x=>typeof x==='string')&&Array.isArray(d.record)&&d.record.length<=12&&d.record.every(x=>int(x.id,0,11)&&int(x.stars,1,3))&&Array.isArray(d.past)&&Array.isArray(d.extra)&&Array.isArray(d.decisions)&&d.w&&Array.isArray(d.w.route)&&d.w.route.every(x=>int(x,0,5))&&d.w.route.length<=3&&Array.isArray(d.w.v)&&d.w.v.every(x=>int(x,-5,500))&&int(d.w.period,0,2)&&int(d.w.quiz,-1,2)&&int(d.w.tries,0,1e4)&&int(d.event,0,2)&&int(d.ending,-1,17)&&(!(d.phase==='result')||d.record.length>0)&&(!(d.phase==='end')||d.ending>=0)
}

if(typeof module!=='undefined')module.exports=valid
