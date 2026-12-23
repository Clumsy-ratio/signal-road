const DEMO=false
const $=s=>document.querySelector(s),root=$('#root'),dialog=$('#dialogs')
const clamp=(x,a=0,b=100)=>Math.max(a,Math.min(b,x)),fmt=n=>Math.round(n).toLocaleString('zh-CN'),cash=n=>'¥'+fmt(n),pad=n=>String(n).padStart(2,'0')
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const paths={
 trophy:'M6 3H18V8C18 17 6 17 6 8ZM6 5H2V7Q2 12 8 12M18 5H22V7Q22 12 16 12M12 15V19M7 21H17M9 19H15',
 globe:'M2 12A10 10 0 1 1 22 12A10 10 0 1 1 2 12M2 12H22M12 2Q3 12 12 22Q21 12 12 2Z',
 bridge:'M2 17H22M6 21V4M18 21V4M2 14Q6 10 6 6Q12 18 18 6Q19 10 22 14M10 12V17M14 12V17',
 team:'M12 12A4 4 0 1 0 12 4A4 4 0 1 0 12 12M5 21V19Q5 15 12 15T19 19V21M19 4Q24 8 19 11M5 4Q0 8 5 11',
 route:'M8 6A3 3 0 1 1 2 6A3 3 0 1 1 8 6H18Q24 9 18 12H6Q0 15 6 18H16M16 18A3 3 0 1 0 22 18A3 3 0 1 0 16 18',
 tune:'M3 6H9M13 6H21M3 12H14M18 12H21M3 18H6M10 18H21M9 4H13V8H9ZM14 10H18V14H14ZM6 16H10V20H6Z',
 star:'M12 2L15 8L22 9L17 14L18 21L12 18L6 21L7 14L2 9L9 8Z',
play:'M6 4v16l14-8Z',next:'M4 12h16M13 5l7 7-7 7',more:'m5 5 7 7-7 7m8-14 7 7-7 7',
pause:'M8 5v14M16 5v14',audio:'M3 10h4l5-5v14l-5-5H3z M16 8q4 4 0 8m3-11q7 7 0 14',mute:'M3 10h4l5-5v14l-5-5H3zM16 9l6 6m-6 0 6-6',
full:'M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5',close:'m6 6 12 12M6 18 18 6',
gear:'M9.7 3h4.6l.7 2.5 2.2 1.3 2.5-.6 2.2 3.7-1.9 1.9v1.4l1.6 1.7-2.1 3.6-2.5-.6-2.1 1.3-.6 2.1H9.7l-.6-2.1-2.1-1.3-2.5.6-2.1-3.6L4 13.2v-1.8L2.2 9.7l2.2-3.6 2.4.7L9 5.5z M15.3 12A3.3 3.3 0 1 1 8.7 12a3.3 3.3 0 0 1 6.6 0',
book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
film:'M3 4h18v16H3z M7 4v16m10-16v16M3 9h4m10 0h4M3 15h4m10 0h4M7 12h10',
pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 0 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
file:'M5 3h10l4 4v14H5z M9 12h6m-6 4h6m-6-8h2',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',moon:'M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11',done:'M4 12l6 6L21 6',home:'m3 10 9-7 9 7v11h-6v-8H9v8H3z',
chart:'M3 4v16h18M6 15l4-6 4 3 7-8',flag:'M5 21V4m0 1q3-3 7-1t8 0v10q-4 2-8 0t-7 1',wallet:'M20 8V5H5q-2 0-2 3v11h18V9H3m18 3h-6v4h6',
save:'M4 3h13l4 4v14H3V3zM7 3v6h9V3m-9 18v-8h10v8',bolt:'M14 2 4 14h7l-1 8L20 9h-7z',person:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 8 0 0 1 16 0',
lock:'M7 10V8a5 5 0 0 1 10 0v2M5 10h14v11H5zM12 14v3',redo:'M4 11a8 8 0 1 1 2 7M4 5v6h6',signal:'M4 20v-3m5 3v-7m5 7V9m5 11V4',case:'M3 7h18v13H3zM9 7V4h6v3M3 12q9 3 18 0m-9 0v3'
}
function I(k){return k==='mast'?'<svg class="ic" viewBox="0 0 40 40"><use href="#mast"/></svg>':`<svg class="ic" aria-hidden="true" viewBox="0 0 24 24" fill="${k==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="${k==='pause'||k==='signal'?3:1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]||paths.next}"/></svg>`}
function b(a,t,c='',dis=false,title=''){return `<button type="button" class="${c}" data-act="${a}" ${title?'title="'+title+'" aria-label="'+title+'"':''} ${dis?'disabled':''}>${t}</button>`}
function icon(a,k,t,c=''){return b(a,I(k),'sqr '+c,false,t)}
const tools=()=>`<div class="tools">${icon('forum','team','玩家论坛')}${icon('audio',pref.sound?'audio':'mute',pref.sound?'关闭声音':'开启声音')}${document.fullscreenEnabled?icon('full','full','切换全屏'):''}${icon('settings','gear','设置与存档')}</div>`
const brand=()=>`<div class="brand">${I('mast')}SIGNAL ROAD</div>`
const money=()=>g.recv.reduce((s,x)=>s+x.value,0)
let g=null,mode='',hold=false,toastId,audioCtx,mix,beat=0,fxType='',canSave=true,film=null,runId,sub='work',cutTimer=null
const scopeId=document.querySelector('meta[name=road-user]')?.content||''
const KEY='signal-road/career/v1'+(scopeId?'/'+scopeId:'')
function get(k,d){try{return JSON.parse(localStorage.getItem(KEY+k))??d}catch(e){canSave=false;return d}}
function put(k,v){try{localStorage.setItem(KEY+k,JSON.stringify(v));return true}catch(e){canSave=false;return false}}
let pref={sound:false,effects:true,voice:false,auto:true,speed:1,reduce:!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,...get('-config',{})}
let gallery=get('-movies',[]);if(!Array.isArray(gallery))gallery=[];else gallery=gallery.filter(i=>Number.isInteger(i)&&i>=0&&i<30)
let newMedals=[]
function persist(){if(g)put('',g);put('-movies',gallery);if(g)window.queueRoadSave?.()}
function save(){
 newMedals=g?BadgeBook.update(g,gallery):[]
 persist()
 if(newMedals.length)announceMedals(newMedals)
}
function restoreHonors(){
 if(!g)return
 const old=JSON.stringify(g.honors),added=BadgeBook.update(g,gallery,true)
 newMedals=[]
 if(old!==JSON.stringify(g.honors))persist()
 if(added.length)toast('已根据存档补记 '+added.length+' 项成就')
}
function loadCareer(data){
 const earlier=g?.honors
 gallery=BadgeBook.union(gallery,data.gallery.filter(i=>Number.isInteger(i)&&i>=0&&i<30))
 g=data.game
 g.honors=BadgeBook.merge(g.honors,earlier)
 const added=BadgeBook.update(g,gallery,true)
 route()
 toast('已载入生涯'+(added.length?' · 补记 '+added.length+' 项成就':''))
}
function unlock(id){if(!gallery.includes(id)){gallery.push(id);put('-movies',gallery)}}
function boot(initial){
 const old=initial===undefined?get('',null):initial;try{if(valid(old))g=old}catch(e){}
 if(!old)put('-config',pref)
 restoreHonors();home();startFX()
 if(old&&!g)toast('旧进度无法识别，可在设置中导入备份。')
}
const act=()=>Math.floor(g.task/3),job=()=>jobs[g.task]
function newGame(name='林川',hard=false,all=false,teach=false){
 locationIndex=2;beforeView=false
 g={version:1,journey:newJourney(),trail:freshTrail(all),life:createLife(name,hard),honors:g?.honors||BadgeBook.empty(),lessons:[0,0,0,0],retakes:0,task:0,phase:'show',s:{tech:8,field:3,ops:1,pm:2,rel:15,rep:9,hp:100,team:12,inf:0},day:1,cash:hard?1500:2600,debt:0,recv:[],record:[],log:[],past:[],extra:[],decisions:[],contract:1,event:0,ending:-1,cert:false}
 g.w=workInit();log('入职迅达通信。领到一台旧电脑、一部测试终端和一辆借来的自行车。')
 save()
 if(teach){home();A.tutorial('start')}else route()
}
function log(t){g.log.unshift('D'+pad(g.day)+'　'+t);if(g.log.length>120)g.log.length=120}
function home(){
 closeBox();mode='home';fxType='sun';film=null;clearInterval(runId);hold=false
 const transfer=DEMO&&g&&g.task>=3
 const current=g&&(transfer||g.phase!=='end')
 root.innerHTML=`<section class="home">
 <div class="art"></div><div class="shade"></div>
 <header class="heading">${brand()}${tools()}</header>
 <div class="homeMain">
 <h1 class="titleBlock" aria-label="信号之路：网优工程师">
 <svg viewBox="-35 -20 4720 1040" aria-hidden="true">
 <use href="#mainlogo" color="#0b172b" y="52" x="-8"/>
 <use href="#mainlogo" color="#fffaf0"/>
 <g transform="translate(4260,45) skewX(-10)" fill="#ff993b">
 <path d="M44 285h108v160H44zM200 171h108v274H200zM356 34h108v411H356z"/></g></svg>
 <div class="titleText">网优工程师</div></h1>
 <div class="stack menu">
 ${b(current?'resume':'new',I('play')+(transfer?'转入完整版':current?'继续生涯':g?'再次启程':'开始生涯')+I('more'),'big hot')}
 <div class="pair onboard">${b('tutorial',I('route')+'新手教程','glass')}${b('ranking',I('chart')+(scopeId?'通关榜':'本地成绩'),'glass')}</div>
 <div class="pair">${b('manual',I('book')+'工程手册','glass')}${b('gallery',I('film')+'剧情回放','glass')}</div>
 ${honorEntry()}
 ${b('forum',I('team')+'玩家论坛 · 游戏建议','glass wide')}
 ${transfer?`<div class="resume">已保存进度　·　可导出后在十章本体继续</div>`:current?`<div class="resume">${displayName()}　·　第 ${g.day} 天　·　${cos[act()]}　/　${roles[act()]}</div>`:g?b('resume','回看结局　'+ends[g.ending][0],'glass btnS'):''}
 </div></div>
 <footer class="foot"><span class="flex"><i class="led"></i>${scopeId?'<button class="clean btnS" data-act="lobby">账户中心 · 同步</button>':canSave?'本地自动存档':'临时进度 · 请导出存档'}</span><span class="right flex">${I('pin')}${DEMO?'三章试玩':'十章本体'} <span class="edition">v1.6.0</span></span></footer></section>`
 scrollTopNow()
}
function scrollTopNow(){window.scrollTo(0,0)}
function route(){
 closeBox();clearInterval(runId);hold=false;save()
 if(DEMO&&g.task>=3)return demoFinish()
 if(g.phase==='show')play(g.task)
 else if(g.phase==='end')endingPage()
 else{desk();if(g.phase!=='work')phaseBox();else if(journey().live)presentCall()}
}
function box(title,html,mandatory=false,wide=false){
 $('#toast').className='';root.inert=true
 dialog.innerHTML=`<div class="backdrop" data-stay="${+mandatory}"><section role="dialog" aria-modal="true" aria-label="${title}" class="box ${wide?'wide':''}"><div class="boxTitle"><h2>${title}</h2>${mandatory?'':icon('close','close','关闭','clean')}</div><div class="boxBody">${html}</div></section></div>`
 document.body.style.overflow='hidden'
 if(!mandatory)dialog.querySelector('button')?.focus({preventScroll:true})
}
function closeBox(){silence();root.inert=false;dialog.innerHTML='';document.body.style.overflow=''}
function toast(t){clearTimeout(toastId);$('#toast').textContent=t;$('#toast').className='on';toastId=setTimeout(()=>$('#toast').className='',3000)}
function ask(title,txt,action,label,back='close'){box(title,`<p>${txt}</p><div class="row">${b(back,'取消','grow')}${b(action,label,'grow hot')}</div>`,true)}
function audioInit(){
 if(!pref.sound)return
 try{if(!audioCtx){audioCtx=new (window.AudioContext||window.webkitAudioContext)();mix=audioCtx.createGain();mix.gain.value=.52;mix.connect(audioCtx.destination)}
 if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{})}catch(e){pref.sound=false;toast('当前浏览器无法播放音效')}
}
function tone(m,dt=0,len=.18,v=.11,type='sine'){
 if(!pref.sound||!audioCtx||document.hidden)return
 const t=audioCtx.currentTime+dt,a=audioCtx.createOscillator(),vol=audioCtx.createGain()
 a.type=type;a.frequency.value=440*2**((m-69)/12)
 vol.gain.setValueAtTime(.0001,t);vol.gain.exponentialRampToValueAtTime(v,t+Math.min(.025,len/4));vol.gain.exponentialRampToValueAtTime(.0001,t+len)
 a.connect(vol);vol.connect(mix);a.start(t);a.stop(t+len+.015)
}
function chord(ns=[60,64,67,72]){ns.forEach((n,j)=>tone(n,j*.11,.82,.12))}
setInterval(()=>{
 if(!pref.sound||!audioCtx||document.hidden)return
 let bar=Math.floor(beat/8)%4,n=[48,43,45,41][bar],p=beat%8
 if(!p){tone(n-12,0,3.2,.092);tone(n+7,0,2.5,.044);tone(n+(bar===2?3:4),.04,2.2,.035)}
 if(p%2===0||p===3)tone(n+[12,0,19,24,bar===2?15:16,0,19,0][p],0,1.3,.034)
 beat++
},465)
function settings(){
 if(scopeId)queueMicrotask(()=>window.showSyncState?.())
 box('设置与存档',`<div class="settingsRow">音乐与音效${b('audio',I(pref.sound?'audio':'mute')+(pref.sound?'开启':'关闭'),'btnS')}</div>
 <div class="settingsRow">现场音效${b('effects',pref.effects!==false?'开启':'关闭','btnS')}</div>
 <div class="settingsRow">中文剧情语音${b('voice',!speechAvailable()?'设备不支持':pref.voice?'已开启':'开启并试听','btnS',!speechAvailable())}</div>
 <p class="hint">语音独立于音乐开关，使用设备中文语音。无可用语音包时保留字幕。现场音效随主声音开关启停。</p>
 <div class="settingsRow">过场播放<div class="row">${b('auto',pref.auto?'自动翻页':'手动翻页','btnS')}${b('speed',pref.speed+'× 速度','btnS')}</div></div>
 <div class="settingsRow">减少动态效果${b('motion',pref.reduce?'已开启':'已关闭','btnS')}</div>
 ${scopeId?'<hr><div class="settingsRow"><span id="syncinfo">正在读取存档状态</span>'+b('lobby','账户中心','btnS')+'</div>':''}
 ${!film?'<hr><div class="row">'+b('tutorial',I('route')+'新手教程','grow')+b('ranking',I('chart')+(scopeId?'通关榜':'本地成绩'),'grow')+'</div>':''}
 <hr><div class="label">SAVE DATA　/　v1.6.0</div><h3>${g?displayName()+' · 第 '+g.day+' 天 · '+cos[act()]+' · '+roles[act()]:'尚未开始生涯'}</h3>
 <p class="subtle">${canSave?'本浏览器自动保存进度。更换设备、移动文件或清理缓存前，请导出存档。':'本地存储不可用。关闭网页前，请先导出存档。'}</p>
 <div class="row">${b('export',I('save')+'导出存档','grow',!g)}${b('import',I('file')+'导入存档','grow')}</div>
 <div class="row" style="margin-top:10px">${g?b('renameForm','修改姓名','grow'):''}${mode!=='home'?b('home',I('home')+'回到标题','grow'):''}${g?b('new',I('redo')+'重新开始','grow R'):''}</div>
`)
}
function manual(){
 box('工程手册',`<div class="row">${b('tutorial',I('route')+'新手教程','grow')+b('ranking',I('chart')+(scopeId?'通关榜':'本地成绩'),'grow')}</div><p>你是刚入行的${displayName()}。${DEMO?'网页版可玩前三章，含 60 项专项任务，第三章后导出存档可转入十章本体。':'十章本体包括 4 幕、12 份主线工单和 200 项专项任务。'}先处理团队事件与本章考试，再交主线。专项与分析工单各自独立，只有全勤挑战需要完成全部专项。主线每单最多获 3 星，实操和报告都正确可获三星，硬核还要答对技术复核。首次未达标会退回整改，仍可补做。进入「全网」切换优化前后的地图与指标。</p>
 <h3>任务中心与下班</h3><p>每章有 20 项专项，标准推荐从 4 项起，硬核推荐从 11 项起，以后每章多 1 项。全勤挑战每章需做完 20 项。做错可重试，已通过的项目只能复习。每章可安排一次下班活动。团队事件中每两次选择个人私利，增加 1 次职业风险。${DEMO?'第三章有网络安全考试。':'第三、六、九章分别考网络安全、仿真规划、外派交付。'}</p>
 <h3>地图、设备与人脉</h3><p>第 1、3、5、7、9 章依次开放区、县、市、省、全国。每章新增 5 个地址，可独立巡测和分析工单。同一站址采样与分析都完成会变绿。各地先抵达驻点，再按当地路程计时。地图可放大、拖动，也能从地址列表定位。</p>
 <p>商店可换终端、步行、骑自行车或电动车、租车及买车。城区停车慢，山路对车辆有额外影响。采样前可看时间、花费和健康。每章都能联系已结识的伙伴，信任达到 3 点会获得专长加成和紧急支援。设置里可独立开启中文语音。</p>
 <h3>成就与称号</h3><p>标题页和工作台可查看 46 项成就。点选未解锁的徽章可追踪进度，点选已解锁的徽章能佩戴称号。重新启程时保留获得的成就、场景训练、事件收集与合同记录。单局挑战重新计数。调优训练在「全网」中，也可从成就图鉴进入。</p> <h3>成长与压力</h3><p>在成长页分配专长点，查看各个去向的条件。压力满 70 会增加健康消耗，休整可以降低压力。每幕末的选择会留下长期记录，三次高风险选择可能丢掉岗位。上岗时可以选择硬核难度，起始资金更少，项目账期增加两天，第二次整改后才允许团队收尾。</p>
 <h3>技术复核速查</h3><p>同频 A3 简化判定中，邻区领先量应严格大于偏置与迟滞之和，并持续满足触发时长。LTE 的 RSRQ（dB）等于 10 log₁₀(N) + RSRP（dBm）− RSSI（dBm）。汇总资源利用率要按可用资源加权，最低抽检站数向上取整。复核题会在结算页给出解释，历史工单也可以回看。</p>
 <h3>Ⅰ　路测与定点</h3><p>DT 是沿路采样，CQT 是定点测试。选时段，在地图上依次点三个点。先看任务要求，再读采样日志。RSRP 表示参考信号强度，负数越接近零越强。SINR 越高通常越好。PCI 用于识别物理小区，结合站点位置和邻区表判断切换。</p>
 <h3>Ⅱ　后台优化</h3><p>对照红色指标调整参数，绿色表示达到本单目标。A3 偏置和触发时长影响切换时机。PRB 利用率反映资源占用。电调可以远程操作，机械调整需要现场配合。改动超出窗口会增加成本。</p>
 <h3>Ⅲ　带队交付</h3><p>调配自有队、分包队和抽检比例。覆盖工期、质量和利润三个目标。支出先垫付，验收后产生应收款，账期到了才入账。现金不足时自动申请周转，后续来款优先偿还。第三幕末完成认证考试即可晋升。</p>
 <h3>Ⅳ　规划与答辩</h3><p>为覆盖、容量、室内与本地团队分配投资，平衡预算与需求。职业履历会开启不同去向。每份工单前可做一次专项训练。休整会消耗天数与经费。</p>
 <div class="notice">点过场画面或按空格继续，Esc 关闭弹窗。游戏采用虚构城市和简化数值，仅供娱乐。支持本地存档，跨设备可在设置中导出和导入。</div>${b('close','明白了 '+I('done'),'hot')}`,false,true)
}
function galleryPage(){
 box('剧情回放',`<p>每完成一段剧情就能在这里重看。回放不会改变当前生涯。</p><div class="reels">${(DEMO?jobs.slice(0,3):[...jobs,...ends]).map((x,i)=>{
 const open=gallery.includes(i)||i===0
 return b('replay:'+i,`<span class="chip">${open?I('play'):I('lock')} ${pad(i+1)}</span> ${open?(i<12?movies[i][0]:x[0]):(i<12?'第 '+marks[Math.floor(i/3)]+' 幕':'未解锁结局')}`,'reel',!open)
 }).join('')}</div>`,false,true)
}
let staged=null
$('#restore').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;e.target.value=''
 try{if(file.size>700000)throw 0;const d=JSON.parse(await file.text());if(!valid(d.game)||!Array.isArray(d.gallery))throw 0
 staged=d;ask('载入存档','导入第 '+d.game.day+' 天的记录将覆盖当前生涯，已获得的成就与剧情会合并保留。','load','确认载入','settings')
 }catch{toast('无法读取，请选择本游戏导出的 JSON 存档')}
}
const A={close:closeBox,home,settings,manual,gallery:galleryPage,resume:route,new:()=>g?ask('开始新的生涯','新进度会替换现有生涯。已解锁的剧情、成就和跨生涯收集会保留。本局未达成的单局进度将重置。','fresh','重新开始'):newGame(),fresh:newGame,
 audio:()=>{pref.sound=!pref.sound;if(pref.sound){audioInit();chord()}else if(audioCtx)audioCtx.suspend().catch(()=>{});put('-config',pref);document.querySelectorAll('[data-act="audio"]').forEach(el=>{let k=pref.sound?'audio':'mute';el.innerHTML=I(k)+(el.closest('.box')?(pref.sound?'开启':'关闭'):'');el.title=el.ariaLabel=pref.sound?'关闭声音':'开启声音'})},
 full:async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('当前窗口暂不支持全屏')}},
 motion:()=>{pref.reduce=!pref.reduce;document.documentElement.classList.toggle('stillMode',pref.reduce);put('-config',pref);settings()},
 auto:()=>{pref.auto=!pref.auto;put('-config',pref);settings()},
 speed:()=>{pref.speed=pref.speed===1?2:1;put('-config',pref);settings()},
 export:()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({game:g,gallery})],{type:'application/json'}));a.download='信号之路-第'+g.day+'天.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('已请求下载存档，请在下载列表中确认')},
 import:()=>$('#restore').click(),load:()=>{if(!staged)return;loadCareer(staged);staged=null},
 replay:i=>{if(!DEMO||+i<3)play(+i,true)}}
document.addEventListener('click',e=>{
 const element=e.target.closest('button[data-act]')
 if(!element){if(e.target.matches('.backdrop[data-stay="0"]'))closeBox();else if(mode==='film'&&e.target.closest('.film')&&!dialog.innerHTML)advance();return}
 if(element.disabled||hold&&element.dataset.act!=='audio'||dialog.innerHTML&&!dialog.contains(element))return
 const [k,...v]=element.dataset.act.split(':')
 if(k!=='audio'){audioInit();tone(74,0,.08,.054)}
 if(Object.hasOwn(A,k))A[k](...v)
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('.medalDetail')){A.bookBack();return}
 if(e.key==='Escape'&&$('.backdrop[data-stay="0"]')){closeBox();return}
 if(dialog.innerHTML||e.repeat)return
 if(mode==='film'&&[' ','ArrowRight','Enter'].includes(e.key)&&(!e.target.closest('button')||e.key!=='Enter')){e.preventDefault();advance()}
})
document.documentElement.classList.toggle('stillMode',pref.reduce)
