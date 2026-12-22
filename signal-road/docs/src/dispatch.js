// Chapter console. Persistent IDs group twenty authored assignments per chapter.
const chapterNames=['初入江城','单站开通','跨江拉网','区域优化','重大保障','仿真规划','MOCN 共享','版本割接','外派交付','联合终验']
const jobChapter=[0,1,2,3,3,4,5,6,7,8,8,9]
const chapter=()=>jobChapter[g.task]
const chapterCap=DEMO?3:10
const dispatches=caseSheets.flatMap((raw,ch)=>raw.trim().split('\n').map((line,k)=>{
 const parts=line.split('|'),prefix=parts[0][0],type='#+>'.includes(prefix)?prefix:'?'
 const title=parts.shift().slice(Number(type!=='?')),text=parts.shift(),why=parts.pop()
 return {id:ch*20+k,ch,title,text,type,why,opts:parts}
}))
const typeLabels={'?':'现场判断','#':'计算填空','+':'双项核查','>':'操作排序'}
function freshTrail(all=false){
 return {marks:Array(200).fill(0),certs:[-1,-1,-1],paper:null,office:Array(10).fill(-1),evenings:Array(10).fill(-1),all}
}
function trail(){return g.trail??=freshTrail()}
const completeCount=c=>trail().marks.slice(20*c,20*c+20).filter(v=>v>0).length
const totalCases=()=>trail().marks.filter(v=>v>0).length
const quota=c=>trail().all?20:(life().hard?11:4)+c
const chapterExam=c=>exams.findIndex(x=>x[1]===c)
function pendingChapter(){
 const c=chapter(),i=chapterExam(c)
 if(trail().all&&completeCount(c)<quota(c))return '本章专项 '+completeCount(c)+' / '+quota(c)
 if(trail().office[c]===-1)return '待处理团队事件'
 if(i!==-1&&!examPassed(i))return '待通过'+exams[i][0]+'考试'
 return ''
}
function dispatchEntry(){
 const c=chapter(),t=trail()
 return `<div class="chapterBar">
 <div><span class="label">CH. ${pad(c+1)} / ${pad(chapterCap)}　${chapterNames[c]}</span>
 <strong>${pendingChapter()||'已满足交单条件'}</strong></div>
 <div class="chapterBtns">${b('dispatch',I('file')+'任务中心','btnS dispatchLink')+b('social',I('moon')+'下班','btnS',t.evenings[c]!==-1)}</div></div>`
}
let dispatchUI={chapter:0,filter:0,active:-1,picks:[],seed:0,scroll:0}
function shuffleCase(arr,seed){
 const a=arr.slice()
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(rand(seed+i*13)*(i+1));[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
function hub(c=Math.min(chapter(),chapterCap-1),filter=0,restore=false){
 const t=trail(),curr=chapter()
 if(c>curr||c>=chapterCap||c<0)return
 Object.assign(dispatchUI,{chapter:c,filter,active:-1})
 if(!restore)dispatchUI.scroll=0
 const count=completeCount(c),needed=quota(c),pending=dispatches.find(x=>x.ch===c&&t.marks[x.id]<=0)
 const list=dispatches.filter(x=>x.ch===c&&(filter===0||filter===1&&t.marks[x.id]<=0||filter===2&&t.marks[x.id]<0))
 const ex=chapterExam(c),canWork=g.phase==='work'&&mode!=='demo'
 const cond=c===curr&&canWork
 box('任务中心',`<div class="dispatchTop"><span class="label">${DEMO?'三章试玩':'完整生涯'}　/　${t.marks.slice(0,chapterCap*20).filter(v=>v>0).length} / ${chapterCap*20} 单</span>${b('papers','专项考试','btnS')}</div>
 <div class="chapterNav">${chapterNames.slice(0,chapterCap).map((n,i)=>b('ch:'+i,pad(i+1)+' '+n,'btnS '+(i===c?'selected':''),i>curr)).join('')}</div>
 <div class="caseScore"><div class="spread"><b>${chapterNames[c]}</b><span>${count} / 20　·　${t.all?'全勤要求':'推荐'} ${needed}</span></div>${meterLine(count,20)}</div>
 <small>首次达标可获得报酬。每完成 4 项推进一天。做错可复盘再试，不重复计数。${cond?'分析工单独立结算。只有全勤挑战需要完成全部专项。':'可补做和复习，生涯结束或试玩完成后不再结算资源。'}</small>
 <div class="row caseActions">
 ${cond&&t.office[c]<0?b('office','团队事件','btnS'):''}
 ${cond&&ex>=0&&!examPassed(ex)?b('paper:'+ex,exams[ex][0]+'考试','btnS'):''}
 ${pending?b('case:'+pending.id,'下一项任务 '+I('next'),'hot btnS'):''}
 ${b('returnDesk',canWork?'返回工作台':mode==='demo'?'返回转存页':'返回结局','btnS')}</div>
 <div class="row">${['全部','未完成','待重试'].map((n,i)=>b('filterCase:'+i,n,'btnS '+(i===filter?'selected':'clean'))).join('')}</div>
 <div class="caseList">${list.map(x=>{
  const score=t.marks[x.id]
  return b('case:'+x.id,`<span class="mono">${String(x.id+1).padStart(3,'0')}</span><span>${x.title}<small>${typeLabels[x.type]}</small></span><b class="${score<0?'R':score?'G':''}">${score>0?'★'+score:score<0?'复盘':I('next')}</b>`)
 }).join('')||'<p class="hint">此分类没有待处理项目。</p>'}</div>`,false,true)
 const body=dialog.querySelector('.boxBody');if(body)body.scrollTop=dispatchUI.scroll
}
function openCase(id){
 const x=dispatches[id]
 if(!x||x.ch>chapter()||x.ch>=chapterCap)return
 const body=dialog.querySelector('.boxBody')
 if(dispatchUI.active===-1)dispatchUI.scroll=body?.scrollTop||0
 Object.assign(dispatchUI,{active:id,picks:[],seed:17+id*19+g.day})
 renderCase()
}
function renderCase(){
 const {active,picks,seed}=dispatchUI,x=dispatches[active]
 const n=x.type==='>'?3:x.type==='+'?2:1
 const form=x.type==='#'?`<label class="numeric">填入数值（${x.opts[1]}）<input inputmode="decimal" type="number" step="any" id="answerNumber" placeholder="只填数字"></label>`:
 shuffleCase(x.opts.map((_,k)=>k),seed).map(j=>{
  const rank=picks.indexOf(j)
  return b('pickCase:'+j,(rank<0?'○　':x.type==='>'?rank+1+'　':'✓　')+x.opts[j],'option '+(rank>=0?'on':''))
 }).join('')
 box(x.title,`<div class="label">WORK ORDER ${String(x.id+1).padStart(3,'0')}　·　${typeLabels[x.type]}</div>
 ${sceneSlice(x.ch,places[caseSite(x)].name)}<p>${x.text}</p><small>${x.type==='>'?'按执行顺序点击三步，再次点击可撤销。':x.type==='+'?'请选择两个核查项。':x.type==='#'?'支持小数和负数。':'选择最合适的处理方式。'}</small>
 ${form}<div class="row space">${b('ticket:'+caseSite(x),'当地工单','btnS')+b('backHub' ,'返回列表','grow')+b('caseDone','确认处理','hot grow',x.type!=='#'&&picks.length!==n)}</div>`)
}
function pickCase(k){
 const x=dispatches[dispatchUI.active],a=dispatchUI.picks,i=a.indexOf(k)
 if(i>=0)a.splice(i,1)
 else if(x.type==='?')a.splice(0,a.length,k)
 else if(x.type!=='+'||a.length<2)a.push(k)
 renderCase()
}
function matches(x,picks){
 if(x.type==='#')return typeof picks==='number'&&Number.isFinite(picks)&&Math.abs(picks-Number(x.opts[0]))<.0001
 if(x.type==='+')return picks.length===2&&picks.includes(0)&&picks.includes(1)
 return picks.join(',')===(x.type==='>'?'0,1,2':'0')
}
function settleCase(value){
 const id=dispatchUI.active,x=dispatches[id]
 if(!x)return
 const t=trail(),old=t.marks[id],ok=matches(x,value)
 const answer=x.type==='#'?x.opts.join(' '):x.opts.slice(0,x.type==='>'?3:x.type==='+'?2:1).join(x.type==='>'?' → ':'、')
 let effect='已结算过的任务可以反复练习。'
 if(old<=0){
  t.marks[id]=ok?(old===0?3:2):-1
  if(g.phase==='work'&&mode!=='demo'){
   if(ok){
    const add=90+x.ch*20+(old===0?40:0),day=totalCases()%4===0?1:0
    apply({cash:add,day});if(day)pressure(2)
    effect='专项报酬 '+cash(add)+(day?' · 推进 1 天，压力 +2':'')
   }else{
    if(old===0)pressure(life().hard?6:3)
    effect=old===0?'首次退回 · 压力 +'+(life().hard?6:3):'可再次尝试，不重复扣分。'
   }
  }else effect='本次只记录专项进度。'
  if(ok)log('专项通过 · '+x.title)
  save();refreshCareerUI()
 }
 const pending=dispatches.find(y=>y.ch===x.ch&&t.marks[y.id]<=0&&y.id!==id)
 const call=ok&&old<=0&&milestone(x)
 if(call){journey().live={id:12+x.ch,step:'case'};save();cue('alert')}else cue(ok?'success':'error')
 box(ok?'任务通过':'退回复核',`<div class="label">${x.title}</div>
 <p>${answer}</p><div class="notice">${x.why}</div><p class="hint">${effect}</p>
 ${!call?b('ticket:'+caseSite(x),'本地分析工单 · 独立进度','clean btnS'):''}
 <div class="row">${call?b('caseCall',I('phone')+'紧急来电 · 接听','hot grow'):b('backHub','返回列表','grow')+(!ok?b('case:'+id,'重新处理','hot grow'):pending?b('case:'+pending.id,'下一项','hot grow'):b('returnDesk','完成','hot grow'))}</div>`,call)
 dispatchUI.active=-2
 return ok
}
function submitCase(){
 if(dispatchUI.active<0)return
 const x=dispatches[dispatchUI.active]
 if(x.type==='#'){
  const n=$('#answerNumber').value.trim()
  if(!n||!Number.isFinite(Number(n)))return toast('请先填写数值')
  return settleCase(Number(n))
 }
 return settleCase(dispatchUI.picks)
}
Object.assign(A,{dispatch:()=>hub(),ch:k=>hub(+k),case:i=>openCase(+i),
 backHub:()=>hub(dispatchUI.chapter,dispatchUI.filter,true),filterCase:k=>hub(dispatchUI.chapter,+k),
 pickCase:k=>pickCase(+k),caseDone:submitCase,returnDesk:()=>{closeBox();if(mode==='demo')demoFinish();else if(g.phase==='work')desk();else endingPage()}
})
function demoFinish(){
 mode='demo';film=null;fxType='sun'
 const past=g.task>3||g.phase!=='show'
 root.innerHTML=`<section class="final"><div class="art"></div><div class="shade"></div>
 <div class="wrap"><div class="epilogue"><div class="label">SIGNAL ROAD　/　03　·　三章试玩</div>
 <h1>${past?'进度已保留':'江桥，再见'}</h1>
 <h3>${displayName()}　·　第 ${g.day} 天</h3>
 <p>${past?'这份存档已超过网页试玩范围。后续章节的进度完整保留，可以转入十章本体。':'第三章完成。你交出测试车的钥匙。桥那头的网管中心，留了一张工位给你。'}</p>
 <div class="notice">先导出 JSON 存档，再下载十章本体。用浏览器打开下载的 HTML，在右上角「设置与存档」中选择「导入存档」，即可从第 ${chapter()+1} 章继续。</div>
 <div class="row">${b('export',I('save')+'导出存档','hot')}<a class="downloadFull" href="https://github.com/Clumsy-ratio/signal-road/raw/refs/heads/main/signal-road/单机版/信号之路_网优工程师.html" target="_blank" rel="noopener">下载十章本体 ${I('next')}</a></div>
 <div class="row">${b('dispatch','补完前三章 · '+[0,1,2].reduce((n,i)=>n+completeCount(i),0)+' / 60','btnS')+b('home','回到标题','btnS')}</div></div></div></section>`
 scrollTopNow()
}
