// Shared completion rules for the browser, the account service and the public board.
// Only numeric evidence leaves the public game. Never send the save or its log.
const FinishRules=(()=>{
 const divisions=['标准','硬核','标准全勤','硬核全勤']
 const endings=['技术专家','交付领军','创业者','标准推动者','独立顾问','行业巅峰','失业','返乡建网','金牌讲师','独立稽核员','休整一年','异世界网优师','跨省巡测队长','乡村通信守望者','网络故障鉴定师','合伙人工作室','无线仪表研发师','城市应急指挥官']
 const quiz=[1,0,2,1,0,2,0,1,2,0,1,2]
 const review=[[0,1,0,1,1,2,1,0,2,1,0,1],[1,2,2,2,0,1,2,1,0,2,1,2]]
 const daysMin=[1,2,2,1,2,2,3,4,4,4,5,6]
 // [min] or [min,max] bounds for the archived acceptance metrics, in work.js order.
 const targets=[
  [[2],[1],[6,68]],[[3],[1],[6,80]],[[3],[1],[6,82]],
  [[98,100],[0,.6],[0,1.5],[1,30]],[[-108,-50],[8,40],[98,100],[1,30]],
  [[0,76],[0,78],[-150,-101],[1,30]],
  [[3,5],[88,100],[18,100]],[[4,6],[92,100],[18,100]],[[4,7],[96,100],[18,100]],
  [[74,100],[60,100],[49,100],[1,5],[1,28]],[[63,100],[72,100],[73,100],[3,5],[1,37]],
  [[75,100],[77,100],[76,100],[3,5],[1,42]]
 ]
 const int=(x,lo,hi)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi
 const division=g=>Number(!!g?.life?.hard)+2*Number(!!g?.trail?.all)
 const aliasOK=s=>typeof s==='string'&&/^[\p{L}\p{N}_·-]{1,12}$/u.test(s)
 function proof(g){
  if(!g||g.phase!=='end'||g.task!==11||!g.life||!g.trail||g.cert!==true)return null
  const t=g.trail
  return {version:1,division:division(g),ending:g.ending,days:g.day,certs:t.certs,
   chapters:t.office.filter(x=>x>=0).length,forks:g.life.forks.filter(x=>x>=0).length,
   cases:t.marks.filter(x=>x>0).length,cert:true,
   jobs:g.record.map(r=>[r.id,r.quiz,r.pick,r.days,r.retries,r.values,r.stars])}
 }
 function score(p){
  if(!p||p.version!==1||!int(p.division,0,3)||!int(p.ending,0,endings.length-1)||p.cert!==true||
   p.chapters!==10||p.forks!==4||!int(p.days,1,1000000)||!int(p.cases,p.division>=2?200:0,200)||
   !Array.isArray(p.jobs)||p.jobs.length!==12)return null
  const hard=p.division%2
  if(!Array.isArray(p.certs)||p.certs.length!==3||!p.certs.every(x=>int(x,6+hard,8)))return null
  let stars=0,checks=0,minimum=4+(p.division>=2?50:0) // Day one and three promotions.
  for(let i=0;i<12;i++){
   const row=p.jobs[i]
   if(!Array.isArray(row)||row.length!==7)return null
   const [id,q,a,d,retries,v,claimed]=row
   if(id!==i||!int(q,0,2)||!int(a,0,2)||!int(d,daysMin[i],500)||!int(retries,0,1+hard)||
      !Array.isArray(v)||v.length!==targets[i].length||!v.every(x=>Number.isFinite(x)&&Math.abs(x)<10000))return null
   if(i<3&&(!int(v[0],0,targets[i][0][0])||!int(v[1],0,1)||!int(v[2],6,2000)))return null
   const fit=targets[i].every(([min,max=Infinity],j)=>v[j]>=min&&v[j]<=max)
   const planned=i>=6&&i<=8?v[0]:daysMin[i]+Number(i>=3&&i<=5&&v[3]>30)
   if(d!==planned+Number(!fit))return null
   if(!fit&&retries<1+hard)return null
   const correct=a===review[hard][i]
   const earned=fit?Math.max(1,2+Number(q===quiz[i])-Number(!correct&&hard)):1
   if(claimed!==earned)return null
   stars+=earned;checks+=Number(correct);minimum+=d+retries
  }
  if(p.days<minimum)return null
  if(p.ending===5&&(stars<34||checks<10))return null
  if(hard&&(stars<24||checks<=6)&&![6,11].includes(p.ending))return null
  return {division:p.division,stars,checks,days:p.days,ending:p.ending}
 }
 const better=(a,b)=>!b||a.stars>b.stars||a.stars===b.stars&&(a.checks>b.checks||a.checks===b.checks&&a.days<b.days)
 const upsert=`INSERT INTO clears (owner,division,alias,stars,checks,days,ending,stamp) VALUES (?,?,?,?,?,?,?,?)
 ON CONFLICT(owner,division) DO UPDATE SET alias=excluded.alias,stars=excluded.stars,checks=excluded.checks,
 days=excluded.days,ending=excluded.ending,stamp=excluded.stamp
 WHERE (excluded.stars,excluded.checks,-excluded.days) > (clears.stars,clears.checks,-clears.days)`
 function query(accounts=false){
  return `WITH ranked AS (
   SELECT alias, stars, checks, days, ending, owner=? AS mine,
    ROW_NUMBER() OVER (ORDER BY stars DESC,checks DESC,days ASC,stamp ASC,owner ASC) AS place,
    COUNT(*) OVER () AS count
   FROM clears WHERE division=? ${accounts?'AND EXISTS (SELECT 1 FROM users WHERE uid=clears.owner AND blocked=0)':''}
  ) SELECT * FROM ranked WHERE place<=50 OR mine=1 ORDER BY place`
 }
 function board(rows){
  return {count:rows[0]?.count||0,mine:rows.find(r=>r.mine)||null,rows:rows.filter(r=>r.place<=50)}
 }
 return {divisions,endings,division,aliasOK,score,proof,better,upsert,query,board}
})()
if(typeof module!=='undefined')module.exports=FinishRules
