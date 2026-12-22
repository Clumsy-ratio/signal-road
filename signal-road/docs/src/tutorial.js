// Chapter zero runs entirely outside the career, even when launched over an old save.
const induction=(()=>{
 const steps=['接投诉','排路线','选交通','读日志','写报告','技术复核','交接']
 const coaches=[
 '早餐铺说，早上七点半排队付款，经常扫不出码。你准备什么时候去复现？',
 '先在街口留基准，再进店取问题样本，最后到后巷做对照。按顺序点这三处。',
 '限时 45 分钟，经费 30 元。老终端每站采 8 分钟，别忘了把停车和路程也算进去。',
 '三处都连着 PCI 31。点选信号最弱的地点，留意信号强度 RSRP 和信号质量 SINR。',
 '店内电平骤降，走出这段厚墙后又恢复。报告要写清证据，还要说下一步怎样核实。',
 '假如验收要求至少达到 −108 dBm，店内还差多少？两个电平之差用 dB 表示。',
 '样本齐了，交单前工作台却提示「待处理团队事件」。赶在交班前，你该去哪儿？'
 ]
 const labels=['街口','早餐铺','后巷']
 const readings=[[-83,18],[-116,-2],[-91,13]]
 const options={
  0:[['午间','人少了也许能扫上码，却不能复现早晨的客流。'],['早高峰',''],['晚高峰','晚高峰的人流、负荷和摊位分布都不同。']],
  4:[['判断容量不足，直接申请扩容','还缺少忙时资源利用率和用户数等负荷证据。'],['标记局部弱覆盖，沿同一路线复测',''],['只留最好的一条样本交差','丢掉异常样本，后台就无法判断投诉是否解决。']],
  5:[['8 dB',''],['−8 dBm','目标减实测，差值用 dB，dBm 表示功率电平。'],['24 dB','24 是刚才三个采样点的总采集分钟数。试试 −108 减去 −116。']],
  6:[['分析工单 · 再接一张','分析工单独立结算，不能代替团队交接。'],['商店 · 升级终端','升级只会缩短采样时间，不会解决团队问题。'],['任务中心 · 处理团队事件','']]
 }
 let state=null
 function start(from='menu'){
  if(hold||film||!['home','desk','end'].includes(mode))return
  state={from,step:0,route:[],errors:0,note:'',ride:-1}
  draw()
 }
 function again(message){
  state.note=message;state.errors++;cue('error');draw()
 }
 function next(){
  state.note='';state.step++;cue(state.step===3?'scan':'success')
  if(state.step===steps.length)put('-induction',true)
  draw()
 }
 function map(){
  const {route}=state,xy=[[17,73],[49,26],[83,61]]
  const path=[[2,84],...route.map(i=>xy[i])].map(([x,y])=>x*5+','+y*2).join(' ')
  return `<div class="practiceMap"><svg viewBox="0 0 500 200" preserveAspectRatio="none" aria-hidden="true">
  <defs><pattern id="schoolBlocks" patternUnits="userSpaceOnUse" width="58" height="49" patternTransform="rotate(-12)"><rect x="4" y="4" width="51" height="40" rx="4" fill="#284450"/><path d="M10 10h18v23H10zM34 17h15v20H34z" fill="#192f42"/></pattern></defs>
  <path fill="url(#schoolBlocks)" d="M0 0H500V200H0Z"/>
  <path stroke="#255d77" stroke-width="36" fill="none" d="M-5 40Q80 90 178 4T510 5"/>
  <path d="M0 175L85 146 245 52 415 122 500 175M14 0L85 146 140 200M245 0V52L282 207M458 -5L415 122 354 215" stroke="#537087" stroke-width="14" fill="none"/>
  <polyline points="${path}" stroke="#ffc675" stroke-width="4" fill="none" stroke-dasharray="7 4" class="trail"/></svg>
  ${xy.map(([x,y],i)=>`<div style="left:${x}%;top:${y}%">${b('learnPoint:'+i,(route.includes(i)?I('done'):I('pin'))+labels[i],route.includes(i)?'on':'',route.includes(i))}</div>`).join('')}</div>
  <div class="spread"><span class="mono G">${route.length} / 3　${route.map(i=>labels[i]).join(' · ')||'从街口出发'}</span>${b('learnReset','重选','btnS',!route.length)}</div>`
 }
 function lesson(){
  const s=state.step
  if(s===1)return map()
  if(s===2)return `<div class="tripLesson">${[0,1,3].map(i=>{
   const t=travelPlan(3.2,3,0,i,0,false)
   return b('learnRide:'+i,I(rideIcons[i])+rides[i][0]+`<strong>${t.minutes} 分</strong><small>${t.travel} 分路程 ＋ 24 分采集　<br>${cash(t.cost)}　健康 −${t.hp}</small>`,state.ride===i?'on':'')
  }).join('')}</div><p class="hint">演练路线共 3.2 公里，城区开车每站需留 6 分钟停车。</p>`
  if(s===3)return `<div class="sampleLesson"><div><span>地点</span><span>RSRP</span><span>SINR</span><span>PCI</span></div>
   ${readings.map(([r,q],i)=>b('learnSample:'+i,`<b>${labels[i]}</b><span>${r} dBm</span><span>${q} dB</span><span>31</span>`)).join('')}</div>
   <p class="hint">RSRP 越负，信号越弱。SINR 越低，有用信号越容易被干扰和噪声淹没。PCI 是物理小区标识。</p>`
  const pre=s===0?sceneSlice(0,'桥西老街　·　07:30'):s===4?'<div class="lessonTrace">街口 −83　／　店内 −116　／　后巷 −91 dBm</div>':s===5?'<div class="lessonTrace">实测 −116 dBm　　 目标 −108 dBm</div>':''
  return pre+options[s].map(([name],i)=>b('learnPick:'+s+':'+i,`<span class="label">${'ABC'[i]}</span>　${name}`,'option')).join('')
 }
 function draw(){
  const {step,from,note}=state,done=step===steps.length
  const action=from==='start'?'进入第一章':mode==='desk'?'返回工作台':mode==='end'?'返回结局':g?'回到标题':'登记入职'
  const line=done?'你找到了店内弱覆盖，也留下了两处对照数据。真正的第一张单，换你带路。':coaches[step]
  const html=`<div class="lessonBody">
   <div class="spread"><span class="label">第 0 章　/　${done?'实训通过':steps[step]}</span><span class="mono">${Math.min(step+1,steps.length)} / ${steps.length}</span></div>
   <div class="lessonProgress">${steps.map((title,i)=>`<i class="${i<step?'ok':step===i?'at':''}" title="${title}"></i>`).join('')}</div>
   <div class="coach">${portrait(0)}<div><b>小满　·　现场搭档</b><div>${line}</div></div></div>
   ${done?`${sceneSlice(2,'实训结束　·　可以独立出发了')}<div class="notice">早高峰选点 → 采样 → 对照日志 → 问题点报告 → 技术复核。<br>正式生涯中记得处理团队事件和指定考试。接到紧急来电，做出选择后可继续原任务。</div>
    <div class="row">${b('learnAgain','再练一次','grow')+b('learnDone',action,'hot grow')}</div>`:
   lesson()+`<div class="learnFeedback" role="status">${note?I('redo')+' '+note:''}</div>
   <div class="spread"><small>演练不扣钱、体力或天数，可反复尝试。</small>${b('learnExit',from==='start'?'跳过教程':'退出演练','btnS')}</div>`}
   </div>`
  box('新手教程 · 老街晨测',html,true,true)
  const first=dialog.querySelector('.lessonBody button:not(:disabled)')
  first?.focus({preventScroll:true})
  speakLine(note||line,0)
 }
 function exit(done){
  if(!state)return
  const {from,step}=state;state=null;closeBox()
  if(from==='start')route()
  else if(done&&step===steps.length&&mode==='home'&&!g)registration()
 }
 Object.assign(A,{
  tutorial:start,learnExit:()=>exit(false),learnDone:()=>exit(true),learnAgain:()=>start(state.from),
  learnPick:(s,i)=>{
   if(state?.step!==+s||!options[s]?.[i])return
   const hint=options[s][i][1]
   if(hint)again(hint);else next()
  },
  learnPoint:i=>{
   if(state?.step!==1)return
   if(+i!==state.route.length)return again('先去'+labels[state.route.length]+'，按同一条路线留下可比较的样本。')
   state.route.push(+i);state.note=''
   if(state.route.length===3)next();else{cue('map');draw()}
  },
  learnReset:()=>{if(state?.step===1){state.route=[];state.note='';draw()}},
  learnRide:i=>{
   if(state?.step!==2||![0,1,3].includes(+i))return
   state.ride=+i
   const plan=travelPlan(3.2,3,0,+i,0,false)
   if(plan.cost>30)return again('租车超过经费，停车还会占用采样窗口。换一种出行方式。')
   if(plan.minutes>45)return again('步行总共需要 '+plan.minutes+' 分钟，超出窗口。试试借来的自行车。')
   cue('bike');next()
  },
  learnSample:i=>{
   if(state?.step!==3)return
   if(+i!==1)return again('对比负数，−116 比 −91 更小。找出 RSRP 最低的那一行。')
   next()
  }
 })
 return {active:()=>!!state}
})()
