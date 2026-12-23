const rating=n=>'★'.repeat(n)+'☆'.repeat(3-n)
const total=()=>g.record.reduce((sum,r)=>sum+r.stars,0)
const signed=n=>(n>0?'+':'')+fmt(n)
const delta=d=>Object.entries(d).filter(([k,v])=>v).map(([k,v])=>(stats[k]||{day:'时间',cash:'现金'}[k])+' '+signed(v)+(k==='day'?' 天':'')).join('　')
const perk=[['写一份复盘','tech',5,160],['带新人跑站','team',7,260],['跨项目支援','inf',5,360],['拜访客户','rel',5,240]]
function advanceDays(n){
 g.day+=n
 const due=g.recv.filter(x=>x.day<=g.day)
 g.recv=g.recv.filter(x=>x.day>g.day)
 for(let x of due){g.cash+=x.value;log('验收款到账 '+cash(x.value))}
}
function moneyGuard(){
 if(g.cash<0){
 let due=Math.ceil(-g.cash/1000)*1000
 g.cash+=due;g.debt+=Math.ceil(due*1.05);g.s.rep=clamp(g.s.rep-2)
 log('资金不足，周转借入 '+cash(due)+'，含 5% 费用，声望 −2。')
 }else if(g.debt>0&&g.cash>400){
 let n=Math.min(g.debt,g.cash-400);g.debt-=n;g.cash-=n;log('偿还周转款 '+cash(n))
 }
}
function apply(d){
 if(d.day)advanceDays(d.day)
 for(const [k,x] of Object.entries(d)){if(k==='cash')g.cash+=x;else if(k in stats)g.s[k]=clamp(g.s[k]+x)}
 moneyGuard()
}
function desk(tab='work'){
 mode='desk';sub=tab;fxType='';film=null
 const a=act(),J=job(),s=g.s
 const tabNames=[['work','signal','工作台'],['net','chart','全网'],['files','file','工单簿'],['profile','person','成长'],['fin','wallet','账本']]
 root.innerHTML=`<main class="desk">
 <header class="top"><div class="wrap spread">${brand()}<div class="dashbrand"><b>${cos[a]}</b> <span>${roles[a]}</span></div>
 <div class="row grow vitals">
 <span>${I('clock')} 第 ${g.day} 天</span><span class="${s.hp<30?'R':'G'}">${I('bolt')} 健康 ${s.hp}</span><span class="O">${I('wallet')} ${cash(g.cash)}</span></div>${tools()}</div></header>
 <div class="wrap">
 <nav class="tabs">${tabNames.map(([v,k,t])=>b('tab:'+v,I(k)+t,'clean '+(v===sub?'active':''))).join('')}<div class="grow"></div>
 ${b('badges',I('trophy')+'成就','clean medalsNav')}${b('manual',I('book')+' 工程手册','clean btnS deskHelp')}</nav>
 ${lifeBar()}${honorTrack()}<div id="inner">
 ${tab==='work'?`<section class="briefing"><div class="thumb">${sceneArt(chapter())}</div>
 <div class="mission"><div class="row"><span class="label">ACT ${pad(a+1)}　/　${acts[a]}</span><span class="chip">${J[2]}</span></div>
 <h2>${J[0]}</h2><p>${J[3]}</p></div>
 <div class="taskid"><span class="mono">${pad(g.task+1)}<small> / ${DEMO?3:12}</small></span>
 <div class="taskmarks">${Array.from({length:DEMO?3:12},(_,i)=>`<i class="${i<g.task?'past':i===g.task?'now':''}"></i>`).join('')}</div><small>${I('pin')} ${J[1]}</small></div>
 </section>
 ${geoQuick()}${dispatchEntry()}
 <div id="work">${working()}</div>
 <section class="deskFoot spread"><small>${canSave?'● 本地已保存':'请导出存档'}　·　${g.log.length?esc(g.log[0]):''}</small><div class="row">${b('rest',I('moon')+' 休整','btnS',s.hp===100)}${b('tab:profile',I('person')+' 成长','btnS')}</div></section>`:tab==='net'?networkPage():tab==='files'?filesPage():tab==='profile'?profilePage():finPage()}
 </div></div></main>`
 scrollTopNow()
}
function filesPage(){
 return geoQuick()+block('主线工单簿',total()+' / '+(DEMO?9:36)+' ★',`<div class="files">${acts.slice(0,DEMO?1:4).map((t,i)=>`<section><h3><span class="O">${marks[i]}</span>　${t}</h3><div class="stack">${jobs.slice(i*3,i*3+3).map((j,k)=>{
 let id=i*3+k,r=g.record[id];return b(id===g.task?'tab:work':'view:'+id,`<span>${pad(id+1)}　${j[0]}</span><span class="O">${r?rating(r.stars):id===g.task?'进行中':I('lock')}</span>`,id===g.task?'selected':'',id>g.task)
 }).join('')}</div></section>`).join('')}</div><div class="notice">点已完成的工单可以查阅复盘。过场可从标题页的「剧情回放」重新观看。</div>`)
}
function statBars(){return `<div class="statBars">${Object.entries(stats).map(([k,t])=>`<div><div class="spread"><span>${t}</span><b class="mono">${g.s[k]}</b></div><div class="bar"><i style="width:${g.s[k]}%"></i></div></div>`).join('')}</div>`}
function profilePage(){
 return expeditionStats()+skillPanel()+`<div class="playgrid">${block(displayName()+' · '+roles[act()],'CAREER',`<div class="row space"><span class="chip">${cos[act()]}</span><span class="chip O">★ ${total()} / 36</span><span class="chip G">${g.cert?'无线优化认证已通过':'第三幕末参加认证'}</span></div>${statBars()}${profileHonors()}${lifeNote()}
 <div class="notice">技术与口碑决定去向。项目能力能提高验收分，客户关系达到 50 可缩短一天账期。团队口碑达到 45 时，每单少消耗 2 点健康。</div>
 <h3>团队事件与下班</h3>${officeHistory()}<h3>生涯选择</h3>${forkTrail()}${g.decisions.map(d=>`<p class="hint">${esc(d)}</p>`).join('')||'<p class="hint">完成本幕 3 份工单后解锁首次晋升。</p>'}
 <div class="row space">${b('tab:work','回到工单','hot')+' '+b('rest',I('moon')+' 休整','',g.s.hp===100)}</div>`)}
 ${block('专项成长','TRAINING',`<p class="hint">每份工单可选一项，消耗 1 天及 4 点健康。</p>
 <div class="stack">${perk.map(([t,k,v,p],i)=>b('train:'+i,t+`<small>${stats[k]} +${v}　−${cash(p)}</small>`,'practice',g.w.trained||g.s.hp<5||g.cash<p)).join('')}</div>
 <p class="hint">${g.w.trained?'本单已训练。':'不足 5 点健康或现金不足时无法训练。'}</p>`)}</div>`
}
function finPage(){
 return `<div class="playgrid">${block('项目现金流','ACCOUNT',`<div class="cashRow">${[['可用现金',g.cash],['应收款',money()],['周转欠款',g.debt]].map(([t,n],j)=>`<div><small>${t}</small><strong class="${['G','O','R'][j]}">${cash(n)}</strong></div>`).join('')}</div>
 <p class="hint">交付项目先支付人力与抽检费，验收签字后按合同回款。垫资不足时，按千元借入周转金并加收 5% 费用。</p>
 <h3>回款计划</h3>${g.recv.map(x=>`<div class="spread notice"><span>第 ${x.day} 天到账</span><b>${cash(x.value)}</b></div>`).join('')||'<p class="hint">目前没有未结清的应收款。</p>'}
 <div class="row space">${b('collect','催收最近一笔','',!g.recv.length)}${b('tab:work','回到工单','hot')}</div>`)}
 ${block('工作日志','LOG',`<div class="log">${g.log.map(x=>`<div>${esc(x)}</div>`).join('')}</div>`)}</div>`
}
function rest(){ask('休整一天',(g.s.hp<sim().hp?'健康不足，本单还需要 '+(sim().hp-g.s.hp)+' 点健康。':'')+'花费 ¥180 休息一天，最多恢复 '+(42+level(3)*4)+' 点健康，压力下降 '+(22+level(3)*3)+'。账期和回款日期也会推进。','restYes','休整一天')}
function resting(){
 let c=Math.min(42+level(3)*4,100-g.s.hp);pressure(-22-level(3)*3);apply({hp:c,day:1,cash:-180});log('休整一天，健康 +'+c+'，支出 ¥180。');closeBox();save();desk(sub);toast('休整完毕，健康 +'+c)
}
function question(){
 if(pendingChapter())return hub()
 if(raiseCall(g.task,'report'))return
 const s=sim()
 if(g.s.hp<s.hp)return rest()
 g.w.quiz=-1
 box(['问题点报告','变更与回退记录','交付签字','技术答辩'][act()],`<p>${job()[4]}</p>
 ${job()[5].map((t,i)=>b('answer:'+i,`<span class="label">${'ABC'[i]}</span>　${t}`,'option answer')).join('')}
 <div class="notice">${s.perfect?'全部现场目标已达标。':'未达标　'+s.goal.filter(q=>!q.pass).map(q=>q.name).join('、')+'。可返回调整，也可提交并承担返工风险。'}${act()===1?' 变更前已留存基线与回退预案。':''}</div>
 <div class="row">${b('close','返回调整','grow')}${b('submit','技术复核 '+I('next'),'grow hot',true)}</div>`)
}
function answer(i){
 g.w.quiz=+i
 document.querySelectorAll('.answer').forEach((v,j)=>v.classList.toggle('on',+i===j));$('[data-act=submit]').disabled=false
}
function submit(pick){
 if(journey().live||pendingChapter()||!Number.isInteger(pick)||pick<0||pick>2||g.phase!=='work'||g.w.quiz<0||act()===0&&!g.w.scanned)return
 const S=sim(),correct=g.w.quiz===job()[6],w=g.w
 const hard=life().hard,review=pick===reviewData(g.task)[2]
 if(!S.perfect&&w.tries<(hard?2:1)){
 w.tries++
 const fee=(act()===0?90:act()===1?260:act()===2?540:450)*(hard?2:1);pressure(9)
 apply({hp:-4,day:1,cash:-fee,rel:-1});log('工单退回整改，额外支出 '+cash(fee)+'。')
 save();desk()
 box('退回整改',`<p>未达到目标的项目包括 ${S.goal.filter(q=>!q.pass).map(q=>q.name).join('、')}。</p><p>${['补齐指定点位和时段，尽量少绕路。','已回退到基线，保留草案。请修改预测为红色的参数。','工期、验收分和毛利率都要达标。','检查投资上限，再分配各类建设资源。'][act()]}</p><div class="notice">返工消耗 1 天、4 点健康与 ${cash(fee)}。${hard&&w.tries<2?'硬核模式还需再整改一次才能请团队收尾。':'再次提交时可由团队协助收尾，降低报酬。'}</div><div class="row">${b('tip','查看提示')+b('close','继续调整','hot')}</div>`);return
 }
 let a=act(),stars=1+(S.perfect?1:0)+(correct?1:0)
 if(!S.perfect)stars=1
 if(!review&&hard)stars=Math.max(1,stars-1)
 pressure((hard?8:5)+(review?0:8)+(S.perfect?0:5))
 let earned=Math.round(S.income*[0,.62,.84,1][stars]*(review?1:.9))
 const use=S.hp,days=S.days+(S.perfect?0:1)
 let benefit={tech:(correct?5:2)+(review?1:0),hp:-use,rep:[0,1,4,6][stars],rel:[0,-2,3,5][stars],team:stars}
 const key=['field','ops','pm','inf'][a]
 benefit[key]=stars*3+3
 if(a===3){benefit.pm=2;benefit.team+=g.w.v[3];if(trust(5))benefit.inf+=3}
 if(a===2&&g.task===7&&!correct)earned=Math.round(earned*.82)
 const before=g.cash
 apply({cash:-S.cost})
 advanceDays(days)
 let due=0
 if(a===2){due=g.day+S.vals[3]+(correct?0:2);g.recv.push({day:due,value:earned});g.recv.sort((x,y)=>x.day-y.day)}
 else g.cash+=earned
 apply(benefit)
 const r={id:g.task,stars,correct,review,pick,earned,days,due,retries:w.tries,...(a===0?{route:w.route.slice()}:{params:w.v.slice()}),benefit,cost:S.cost,quiz:w.quiz,net:g.cash-before,fit:S.perfect,values:S.goal.map(q=>q.n),metrics:S.goal.map(q=>q.name+' '+(q.name==='测试时段'?periods[w.period]:q.n+q.unit))}
 g.record.push(r);log('完成「'+job()[0]+'」 '+rating(stars)+'，支出 '+cash(S.cost)+(a===2?'，应收 ':'，收入 ')+cash(earned))
 g.phase='result';route();chord(stars===3?[60,64,67,72,76]:[55,60,64])
}
function report(r,past=false){
 const J=jobs[r.id],a=Math.floor(r.id/3)
 return `<div class="grade"><b>${rating(r.stars)}</b><h3>${J[0]}</h3></div>
 <div class="notice">${r.correct?'判断正确':'复盘修正'}　·　${J[5][J[6]]}</div>
 <p>${J[7]}</p>${professionalReport(r)}${jobAdvice(r.id)}
 <div class="summary">${(r.metrics||[]).map(x=>`<span class="chip">${esc(x)}</span>`).join('')}</div>
 <p class="hint">${r.fit?'目标全部达成。':'团队协助整改，延后 1 天交付，按折扣结算。'} ${a===1?'回退预案与参数记录已归档。':''}</p>
 <div class="pay"><div><small>工期 / 支出</small><b>${r.days} 天 · ${cash(r.cost)}</b></div><div><small>${r.due?'第 '+r.due+' 天应收':'报酬已到账'}</small><b class="G">${cash(r.earned)}</b></div></div>
 <p class="hint">${esc(delta(r.benefit))}</p>
 ${!past?earnedLine():''}${past?b('close','关闭','hot'):b('after','继续 '+I('next'),'go hot')}`
}
function phaseBox(){
 if(g.phase===`crossroad`){dilemma();return}
 if(g.phase==='result'){box('工单结算',report(g.record.at(-1)),true);return}
 if(['event','gate'].includes(g.phase)){
 const a=act(),ev=g.phase==='event',data=ev?events[a][g.event]:choices[a]
 box(data[0],`<div class="sceneSlice">${sceneArt(chapter())}<span class="chip">${ev?'现场来电':'职业抉择'}</span></div><p>${data[1]}</p>${data.slice(2).map(([t,d],i)=>b('decision:'+i,t+`<small>${delta(d)}</small>`,'option')).join('')}`,true);return
 }
 if(g.phase==='exam'){examPage();return}
 if(g.phase==='select')chooseEnding()
}
function after(){
 if(g.phase!=='result')return
 if(g.task%3!==2){
 const a=act(),pool=[0,1,2].filter(i=>!g.past.includes(i+3*a))
 g.event=pool[Math.floor(Math.random()*pool.length)]??0
 g.past.push(g.event+3*a);g.phase='event'
 }else if(life().forks[act()]===-1)g.phase='crossroad'
 else if(g.task===11)g.phase='select'
 else if(g.task===8){g.phase='exam';g.quizStep=0}
 else g.phase='gate'
 route()
}
function nextJob(){
 g.task++;g.w=workInit();g.phase='show';route()
}
function decision(i){
 if(!['event','gate'].includes(g.phase))return
 const ev=g.phase==='event',a=act(),data=ev?events[a][g.event]:choices[a],[title,d]=data[+i+2]
 apply(d);log(title+'，'+delta(d))
 if(!ev){
 if(a===1)g.contract=+i
 g.decisions.push(title);apply({hp:16,day:1})
 log('晋升为'+roles[a+1]+'，入职休整，健康 +16。')
 }
 nextJob()
}
const exam=[
 ['信号很强、SINR 却很低，优先查什么？',['周边同频干扰与重叠覆盖','盲目调高发射功率'],0,'高电平不保证高质量，请先看干扰。'],
 ['窗口前需要提前准备什么？',['改完后再查历史数据','导出基线、列出回退动作及触发条件'],1,'异常时需要有原始参数可恢复。'],
 ['验收款应该何时计入可用现金？',['项目开工时','客户承诺付款时','资金实际到账时'],2,'签字后形成应收，到账才有现金。']
]
function examPage(hint=''){
 const n=g.quizStep||0,Q=exam[n]
 box('无线优化认证　'+(n+1)+' / 3',`<p>${Q[0]}</p>${Q[1].map((v,j)=>b('exam:'+j,v,'option')).join('')}<div class="notice">${hint||'答对 3 题可持证入职。答错可补考，消耗 1 天。'}</div>`,true)
}
function sit(i){
 let q=exam[g.quizStep]
 if(+i!==q[2]){g.retakes++;apply({day:1});log('认证补考，延后一天。');save();examPage(q[3]+' 再试一次。');return}
 g.quizStep++;chord([60,67,72])
 if(g.quizStep===3){g.cert=true;apply({tech:6,rep:4});log('取得无线优化认证。');g.phase='gate';route()}
 else{save();examPage()}
}
function endingPage(){
 mode='end';film=null;fxType=g.ending===PORTAL?'kingdom':'sun';const e=ends[g.ending]
 root.innerHTML=`<section class="final"><div class="art"></div><div class="shade"></div>
 <div class="wrap"><div class="epilogue"><div class="label">CAREER COMPLETE　/　${pad(g.ending+1)}</div>
 <div class="row"><span class="chip">${displayName()} · ${difficulty()}</span></div><h1>${e[0]}</h1><h3>${e[2]}</h3><p>${e[4]}</p><div class="notice">${endingReason()}</div>${g.ending===PORTAL?b("realm","信号之路 Ⅱ · 试玩第零号小区 "+I("next"),"hot go"):""}
 <div class="pay"><div><small>在岗天数</small><b>${g.day} 天</b></div><div><small>完成主线</small><b>12 / 12</b></div><div><small>生涯星级</small><b class="O">★ ${total()} / 36</b></div></div>
 <div class="finishEntry"><span>${I('flag')} 十章通关　·　${FinishRules.divisions[FinishRules.division(g)]}</span>${b('ranking',I('chart')+(scopeId?'通关排行榜':'本地通关成绩'),'hot')}</div>
 ${statBars()}${expeditionStats()}
 <div class="row">${b('atlas','查看地图')+b('inbox','分析工单')+b('dispatch',I('file')+'补完专项 '+totalCases()+' / 200')+b('badges',I('trophy')+'成就图鉴')+b('endingFiles','生涯记录')+b('rethink','其他去向')+b('home',I('home')+'回到标题','hot')}</div></div></div></section>`
 scrollTopNow()
}
Object.assign(A,{
 tab:t=>{if(t==='net')beforeView=false;desk(t)},rest,restYes:resting,question,answer,submit,after,decision,exam:sit,
 train:i=>{let [t,k,v,p]=perk[+i];if(g.w.trained||g.s.hp<5||g.cash<p)return;g.w.trained=true;g.lessons[+i]++;apply({day:1,cash:-p,hp:-4,[k]:v});log(t+'，'+stats[k]+' +'+v);save();desk('profile');toast(stats[k]+' +'+v)},
 view:i=>box('工单复盘',report(g.record[+i],true)),
 collect:()=>ask('催收应收款','花 1 天跟进结算，消耗 2 点客户关系，最近一笔应收的到账日期提前 2 天。','collected','联系财务'),
 collected:()=>{if(!g.recv.length)return;g.recv[0].day-=2;apply({rel:-2,day:1});log('联系财务核对发票，跟进回款。');save();closeBox();desk('fin')},

 rethink:()=>{g.phase='select';route()},
 endingFiles:()=>box('生涯记录',`<h3>团队事件与下班</h3>${officeHistory()}<h3>职业选择</h3>${forkTrail()}${g.decisions.map(x=>'<p>'+esc(x)+'</p>').join('')}<h3>工单履历</h3>${g.record.map(r=>`<div class="spread"><span>${jobs[r.id][0]}</span><b class="O">${rating(r.stars)}</b></div>`).join('')}<div class="notice">净资产 ${cash(g.cash+money()-g.debt)}　·　已获无线优化认证</div><h3>工作日志</h3><div class="log">${g.log.map(x=>`<div>${esc(x)}</div>`).join('')}</div>`)
})
