const periods=['早高峰','午间','晚高峰']
const configs=()=>act()===1?tuning[g.task-3]:act()===2?scheme:act()===3?design:[]
function workInit(){return {period:0,route:[],v:configs().map(x=>x[4]),scanned:false,quiz:-1,tries:0,trained:false}}
const round=n=>Math.round(n*10)/10
const duration=()=>routePlan().minutes
function readings(id){
 const f=fieldData[g.task],r=f.data[id],n=g.w.period-f.time
 return [r[0]-Math.abs(n),r[1]-Math.max(0,n)*2,r[2]]
}
function baseline(k){return sim(tuning[k-3].map(r=>r[4]),k).goal}
function sim(v=g.w.v,k=g.task){
 const [x,y,z,u]=v,J=jobs[k],chapter=Math.floor(k/3)
 let goal=[],cost=0,income=J[8],days=J[9],hp=J[10]-(g.s.team>=45?2:0),minutes=0,head='',brief='',vals=[],extra='',alert='',score=0
 const test=(name,n,target,unit='',less=false)=>goal.push({name,n:round(n),target,unit,less,pass:less?round(n)<=target:round(n)>=target})
 if(!chapter){
 const F=fieldData[k],hit=F.need.filter(i=>g.w.route.includes(i)).length
 const route=routePlan();minutes=route.minutes;cost=route.cost;hp+=route.hp
 test('目标点',hit,F.need.length,' 处');test('测试时段',+(F.time===g.w.period),1);test('路线耗时',minutes,[68,80,82][k],' 分',true)
 head='采样要求';brief='选满 3 个点，顺序、出行方式与终端共同决定耗时。再次点击可取消。';extra='交通与采集费'
 }else if(chapter===1){
 if(k===3){
 let risk=Math.abs(x-2)+Math.abs(y-160)/80
 test('切换成功率',clamp(99.5-(z?0:10)-risk*.9),98,'%');test('掉话率',.22+(1-z)*2+risk*.24,.6,'%',true);test('乒乓率',.7+Math.max(0,2-x)*.95+Math.max(0,160-y)/80,1.5,'%',true)
 minutes=9+z*8+(5-x>0?5-x:0)+Math.abs(400-y)/80*2
 alert='4G 邻区缺失 301 → 88 · 桥头切换失败';brief='双向邻区是前提。适当降低偏置、缩短触发时长，过早又会增加乒乓切换。'
 }else if(k===4){
 let gain=(8-x)*1.5+y-z*1.8
 test('巷内 RSRP',-116+gain,-108,' dBm');test('邻街 SINR',16-Math.max(gain,0)*.84-Math.max(y-2,0)*1.5,8,' dB');test('接入成功率',clamp(92+gain*.75),98,'%')
 minutes=9+Math.abs(8-x)+Math.abs(y)*2+Math.abs(z)*16
 alert='桥西 31 · 住宅遮挡，巷内电平低';brief='减小下倾可以扩大覆盖。先用电调，功率过高会抬升干扰，动机械下倾会增加费用和工时。'
 }else{
 test('主层 PRB',96-x*.8,76,'%',true);test('备用层 PRB',clamp(55+x*1.15-y*22),78,'%',true);test('上行底噪',-94-10*z,-101,' dBm',true)
 minutes=8+x/5+y*6+z*8
 alert='体育馆 5G · 高负荷 / 上行干扰';brief='主层需要分流，备用层也有上限。按需开载波，同时检查干扰源。'
 }
 minutes=Math.max(1,minutes-level(0)-(trust(2)?3:0));head='OMC 预演';cost=minutes*16+(k===4?Math.abs(z)*430:0);extra='变更成本'
 test('维护窗口',minutes,30,' 分',true)
 if(minutes>30){hp+=5;days++}
 }else if(chapter===2){
 const [n,limit,quality]=plans[k-6],field=Math.ceil(n/(2*(x+y))),audit=z>=70?2:1
 days=field+audit
 const rate=clamp(Math.round(77+z*.26-y*2.2+Math.min(5,g.s.pm/10)+level(1)))
 const contract=contracts[g.contract];income=Math.round(income*contract[1])
 cost=field*(x*480+y*355)+z*20+450+x*150
 test('交付工期',days,limit,' 天',true);test('验收质量',rate,quality,' 分');test('预计毛利率',100*(income-cost)/income,18,'%')
 head='项目排期';brief='每队每日 2 站。抽检低于 70% 用 1 天，其余用 2 天。分包便宜，但会增加返工风险。';extra='垫付成本'
 vals=[n,field,audit,Math.max(1,contract[2]-(trust(3)?1:0)-(g.s.rel>=50?1:0)-(level(1)>=2?1:0)+(life().hard?2:0))];alert=contract[0]+'　·　'+n+' 站　·　签字 '+vals[3]+' 天后到账'
 if(days>limit)hp+=4
 }else{
 let [a,b1,c,d,limit]=targets[k-9],capex=3*x+4*y+2*z+u*2
 test('道路覆盖',clamp(41+x*10+y*2),a,'%');test('热点容量',clamp(28+13*y+2*x+z*3),b1,' 分');test('室内体验',clamp(34+z*13+2*y),c,' 分');test('当地班组',u,d,' 组');test('首期投资',capex,limit,' 百万',true)
 head='投标沙盘';brief='每组低频、中频、室分分别投入 3、4、2 百万元。每期培训再投入 2 百万元，培养一个本地班组。';extra='投标差旅'
 let revenue=round(((goal[0].n-41)*.21+(goal[1].n-28)*.29+(goal[2].n-34)*.24+u*.7)*1.43)
 vals=[capex,revenue,capex?round(100*(revenue-capex)/capex):0]
 cost=600-(trust(4)?240:0)-level(2)*100+u*180+(x+y+z)*85;alert='投资上限 '+limit+' 百万元　·　'+['公路优先','室内优先','综合评审'][k-9]
 }
 hp=Math.max(3,hp+(life().hard?4:0)+(life().stress>=70?4:0)-level(3)*2)
 score=goal.filter(q=>q.pass).length
 return {goal,score,perfect:score===goal.length,cost,minutes,income,days,hp,head,brief,extra,alert,vals}
}
function block(title,code,body,cl=''){return `<section class="panel ${cl}"><div class="ph"><h3>${title}</h3><span class="label">${code}</span></div>${body}</section>`}
function mapBoard(overview=false){
 let r=overview?[]:g.w.route,seen=overview||g.w.scanned,network=overview?networkData(beforeView):null
 const line=[[22,128],...r.map(i=>coords[i])].map(x=>x.join(',')).join(' ')
 let streets='',houses=''
 for(let j=0;j<6;j++)for(let i=0;i<11;i++){
 let x=i*65-32+(j%2)*8,y=j*62-10
 houses+=`<rect x="${x}" y="${y}" width="56" height="52" rx="4" fill="${rand(i+j*3)>.87?'#224842':'#233a4c'}"/>`
 for(let h=0;h<4;h++)houses+=`<rect x="${x+3+25*(h%2)}" y="${y+4+22*Math.floor(h/2)}" width="${12+rand(i+h)*10}" height="16" fill="#142637" opacity=".48" rx="1.7"/>`
 }
 const path='M-30 130L155 77 352 94 550 74 680 22M-12 211L72 206 254 225 468 232 640 160M-20 55L72 206 102 350M58 -18L155 77 254 225 265 327M380 -15L352 94 255 225M576 -35L550 74 468 232 452 318M21 128L72 206 155 77M468 232L352 94'
 for(const [c,w] of [['#193145',13],['#415973',7],['#7d91a0',.7]])streets+=`<path d="${path}" fill="none" stroke="${c}" stroke-width="${w}" />`
 const marks=coords.map(([x,y],i)=>{
 let j=r.indexOf(i),picked=j>=0,obs=seen&&(picked||overview),col=obs?(overview?network.rows[i][5]?'#65e3bc':'#ff8477':readings(i)[0]<=-105?'#ff8477':'#65e3bc'):picked?'#ffb258':'#d0edff'
 let tag=`<span style="--pin:${col}"><em>${picked?j+1:I('mast')}</em><strong>${points[i]}</strong></span>`
 return `<div class="node" style="left:${x/6.2}%;top:${y/3.1}%">${b((overview?'site:':'point:')+i,tag,'point '+(overview&&locationIndex===i?'focusMark':''),false,points[i])}</div>`
 }).join('')
 return `<div class="mapView">
 <svg width="100%" height="100%" viewBox="0 0 620 310" preserveAspectRatio="none" aria-hidden="true">
 <defs><radialGradient id="range"><stop stop-color="#3bcba6" stop-opacity=".4"/><stop offset="1" stop-color="#45bfa6" stop-opacity="0"/></radialGradient></defs>
 <g transform="rotate(-8 300 180)">${houses}</g>
 <path d="M488 -30C449 105 372 148 373 188Q378 266 334 334" stroke="#344c60" stroke-width="68" fill="none"/><path d="M488 -30C449 105 372 148 373 188Q378 266 334 334" stroke="#0b3954" stroke-width="53" fill="none"/>
 ${streets}
 ${coords.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="74" fill="url(#range)"/><circle cx="${x}" cy="${y}" r="53" stroke="#78dcca40" fill="none" stroke-dasharray="6 5"/>`).join('')}
 ${overview?'':`<polyline points="${line}" fill="none" stroke="#111f35" stroke-width="7"/><polyline points="${line}" fill="none" stroke="#ffad52" stroke-width="3.5" stroke-dasharray="10 5" class="trail"/><circle cx="22" cy="128" r="6" fill="#ffac49" stroke="#fff" stroke-width="2"/>`}
 <text x="370" y="275" fill="#71abc8" font-size="12" transform="rotate(-67 370 275)">江　水</text></svg>
 ${marks}<div class="mapName">${I('pin')} ${districts[geoLevel()][1]} · 江城路线</div>${overview?'':'<span class="car" hidden>⦿</span>'}</div>`
}
function fieldPanel(){
 const w=g.w,s=w.scanned
 const sample=s?`<div class="table"><div><span>采样点</span><span>RSRP</span><span>SINR</span><span>PCI</span></div>
 ${w.route.map(i=>{let [p,q,k]=readings(i);return `<div><b>${points[i]}</b><span class="${p<=-105?'R':'G'}">${p} dBm</span><span class="${q<3?'R':''}">${q} dB</span><span>${k}</span></div>`}).join('')}</div>
 <p class="hint">${['对比巷内与街口的电平。数值越负，信号越弱。','图纸规划　水塔 72 / 站台 73。实测时终端固定在主瓣方向。','桥头邻区 PCI 88 为 −94 dBm，服务小区 301 的邻区列表中未发现 88。'][g.task]}</p>`:`<div class="stripInfo" id="carLog">${I('signal')} GPS 已定位 · 终端就绪 · 等待采样</div>`
 return block('路测地图','DT / CQT',fieldTools()+mapBoard()+`<div class="spread mapRoute"><span class="flex"><i class="led"></i>${w.route.length?w.route.map(i=>points[i]).join(' → '):'点击地图，规划三个采样点'}</span>${b('resetRoute',I('redo')+'重选','clean btnS',!w.route.length)}</div>`+sample,'field')
}
function trend(data,color='#70dfcb'){
 let d=data.map((p,i)=>(i?'L':'M')+(i*500/(data.length-1)).toFixed(1)+' '+(115-clamp(p)*.98).toFixed(1)).join(' ')
 return `<svg viewBox="0 0 500 127" preserveAspectRatio="none" class="trend"><defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".27"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
 ${[20,48,76,104].map(y=>`<path stroke="#6d899747" stroke-dasharray="3 5" d="M0 ${y}H500"/>`).join('')}
 <path fill="url(#fill)" d="${d} L500 125H0Z"/><path fill="none" stroke="${color}" stroke-linejoin="round" stroke-width="2.7" d="${d}"/>
 <circle cx="496" cy="${115-clamp(data[data.length-1])*.98}" r="4" fill="${color}"/></svg>`
}
function metric(q,j,base){
 const score=q.name==='测试时段'?periods[g.w.period]:q.n+q.unit,limit=q.name==='测试时段'?periods[fieldData[g.task].time]:(q.less?'≤ ':'≥ ')+q.target+q.unit
 return `<div class="metric"><span>${I(q.pass?'done':'flag')} ${q.name}</span><b class="${q.pass?'G':'R'}">${score}</b><small>${base?'初值 '+base[j].n+base[j].unit+' · 目标 ':'目标 '}${limit}</small></div>`
}
function instant(S){
 return S.goal.map(q=>`<span class="${q.pass?'G':'R'}">${q.name} ${q.n}${q.unit} ${q.pass?'✓':'!'}</span>`).join('')
}
function meter(S){
 return `<div class="targets">${S.goal.map((q,i)=>metric(q,i,act()===1?baseline(g.task):null)).join('')}</div>`
}
function graphic(S){
 if(act()===1){
 const base=baseline(g.task),index=g.task===4?2:0,start=base[index].n,end=S.goal[index].n
 const seq=Array.from({length:32},(_,i)=>{let x=i<15?start:start+(end-start)*Math.min(1,(i-14)/11);return (i===31?0:(rand(i)-.54)*13)+(index===0&&g.task===5?(x-35)*1.34:(x-80)*4.5)})
 return `<div class="plot"><div class="spread"><small>${S.goal[index].name} · 调整前 / 预测</small><b class="mono G">${start}% → ${end}%</b></div>${trend(seq)}<i></i></div>`
 }
 if(act()===2){
 let [cnt,field,qa,period]=S.vals,[n,deadline]=plans[g.task-6],max=Math.max(S.days,deadline)+1
 return `<div class="gantt"><div class="spread"><b>站点交付进度</b><small>承诺 ${deadline} 天</small></div>${[['现场测试',0,field],['抽检复核',field,qa],['签字',S.days,.9]].map(([t,x,l],i)=>`<div class="flex"><small>${t}</small><div class="grow"><i style="width:${l*100/max}%;left:${x*100/max}%;background:${['#5f9ccc','#6bdabc','#ffab5b'][i]}"></i></div></div>`).join('')}
 <div class="spread"><small>合同 ${cash(S.income)}</small><small>支出 ${cash(S.cost)}</small><b class="G">毛利 ${cash(S.income-S.cost)}</b></div></div>`
 }
 const [cost,ret,roi]=S.vals
 return `<div class="budget"><div class="spread"><small>投资构成 · 百万元</small><b>${cost} / ${targets[g.task-9][4]}</b></div>
 <div class="budgetBar">${g.w.v.map((x,i)=>`<i style="background:${['#70dfcb','#76a3ef','#ffb55b','#c6a5f2'][i]};width:${x*[3,4,2,2][i]*100/Math.max(cost,targets[g.task-9][4])}%"></i>`).join('')}</div>
 <div class="row">${['低频','中频','室分','培训'].map((x,i)=>`<small style="color:${['#70dfcb','#76a3ef','#ffb55b','#c6a5f2'][i]}">● ${x}</small>`).join('')}</div>
 <div class="spread"><small>三年收益估算 ${ret} 百万元</small><b class="${roi>=0?'G':'R'}">ROI ${cost?roi+'%':'—'}</b></div></div>`
}
function controls(){
 return configs().map(([label,unit,min,max,init,step=1],i)=>{
 let x=g.w.v[i]
 return max===1?`<div class="spread checkRow"><span>${label}</span>${b('switch:'+i,x?I('done')+'已启用':'未启用','btnS '+(x?'selected':''))}</div>`:`<label class="slider"><div class="spread">${label}<strong id="val${i}" class="mono O">${x}${unit}</strong></div><input aria-label="${label}" data-slide="${i}" type="range" min="${min}" max="${max}" step="${step}" value="${x}"></label>`
 }).join('')
}
function opsPanel(S){
 return block(['','参数调整','资源调度','方案配置'][act()],['','RADIO','SCHEDULE','STRATEGY'][act()],`<div class="hint alert">${I('flag')} ${S.alert}</div><div class="controls">${controls()}</div><div id="instant">${instant(S)}</div><p class="hint">${S.brief}</p><div id="plot">${graphic(S)}</div>`)
}
function settlement(S){
 return `<div class="fees"><div class="spread"><span>${I('clock')} 用时 ${S.days} 天</span><span>${I('bolt')} 健康 −${S.hp}</span></div><div class="spread"><span>${S.extra}</span><b>${cash(S.cost)}</b></div><div class="spread"><span>${act()===2?'签约金额':'满星报酬'}</span><b class="G">${cash(S.income)}</b></div></div>`
}
function actionPanel(S){
 const w=g.w,field=act()===0
 const btn=field&&!w.scanned?b('drive',I('play')+'开始测试　'+w.route.length+' / 3','hot go',w.route.length<3):pendingChapter()?b('dispatch',pendingChapter()+'　'+I('next'),'hot go'):b('question',['填写问题报告','提交变更','提交验收','参加答辩'][act()]+I('next'),'hot go')
 return block(field?'测试计划':'目标核对',act()===0?'PLAN':act()===1?'KPI':act()===2?'DELIVERY':'ROI',`${field?`<div class="row periods">${periods.map((p,i)=>b('period:'+i,p,'grow btnS '+(i===w.period?'selected':''))).join('')}</div><p class="hint">${S.brief}</p>`:''}
 <div id="meters">${meter(S)}</div>
 <div id="fees">${settlement(S)}</div>
 ${btn}
 <div class="spread assist">${b('tip',I('book')+'师傅提示','clean btnS')}${act()?b('resetParams',I('redo')+'恢复初始','clean btnS'):b('manual','查阅术语','clean btnS')}</div>`,'planPanel')
}
function working(){
 let S=sim()
 return `<div class="playgrid">${act()?opsPanel(S):fieldPanel()}${actionPanel(S)}</div>`
}
function refreshWork(){save();$('#work').innerHTML=working()}
function startDrive(startAt=0){
 if(g.w.route.length!==3)return
 const el=$('.car'),pts=[[22,128],...g.w.route.map(i=>coords[i])]
 if($('.mapView').getBoundingClientRect().top<0)$('.mapView').scrollIntoView({block:'center',behavior:pref.reduce?'instant':'smooth'})
 const plan=routePlan(),ms=pref.reduce?60:tripSpeed(plan)/3
 el.innerHTML=I(rideIcons[plan.ride]);el.hidden=false;hold=true;let start=performance.now(),stage=-1
 cue(plan.ride===0?'walk':plan.ride===1?'bike':'motor')
 runId=setInterval(()=>{
 let p=Math.min(3,startAt+(performance.now()-start)/ms),i=Math.min(2,Math.floor(p))
 if(p>=2&&g.task<3&&journey().alerts[g.task]===-1){
  clearInterval(runId);hold=false;el.hidden=true
  raiseCall(g.task,'road');return
 }
 if(stage!==i){tone(69+i*4,0,.25,.09);stage=i}
 let a=pts[i],d=pts[i+1]
 el.style.left=(a[0]+(d[0]-a[0])*(p-i))/6.2+'%';el.style.top=(a[1]+(d[1]-a[1])*(p-i))/3.1+'%'
 $('#carLog').innerHTML=I('signal')+' 正在采样　'+points[g.w.route[i]]+'　'+(i+1)+' / 3'
 if(p>=3){clearInterval(runId);hold=false;g.w.scanned=true;refreshWork();if(innerWidth<810)$('.table').scrollIntoView({block:'center',behavior:pref.reduce?'instant':'smooth'});chord([60,67,72]);toast('采样完成，查看日志并填写报告')}
 },24)
}
Object.assign(A,{point:i=>{i=+i;let w=g.w,j=w.route.indexOf(i);if(j>=0)w.route.splice(j,1);else if(w.route.length<3)w.route.push(i);else return toast('已选 3 站，点选中的站点可取消')
 w.scanned=false;refreshWork()},
 resetRoute:()=>{g.w.route=[];g.w.scanned=false;refreshWork()},
 period:i=>{if(+i!==g.w.period){g.w.period=+i;g.w.scanned=false;refreshWork()}},drive:startDrive,
 switch:i=>{g.w.v[i]=1-g.w.v[i];refreshWork();listenPlan()},resetParams:()=>{g.w.v=configs().map(x=>x[4]);refreshWork()},
 tip:()=>life().hard?box('师傅提示',`<p>硬核难度不直接提供参数。${sim().brief}</p><p>你还需要检查　${sim().goal.filter(x=>!x.pass).map(x=>x.name).join('、')||'目标全部达标，准备复核。'}</p>${b('manual','工程手册','hot')}`):box('师傅提示',`<p>${['选早高峰，路线可以按街口、水塔、东巷的顺序跑。留意信号最弱的位置。','午间从水塔经东巷去站台，记下水塔和站台的 PCI，跟图纸对比。','晚高峰依次经过东巷、桥头和体育馆，检查强邻区是否接管。','补双向邻区，A3 试 2 dB，触发时长试 160 ms。','电下倾调到 4°，功率加 2 dB，保持机械角不变。','先开备用载波，处理干扰，再把分流比例调到 30%。','调 3 支自有队，不需要分包，抽检 50%。','4 支自有队与 1 支分包队协作，抽检 70%。','试试 4 支自有队与 1 支分包队，抽检 90%。','低频 3 组，中频 2 组，室内 1 组，培训 1 期。','低频 2 组，中频 3 组，室内 3 组，培训 3 期。','低频 3 组，中频 3 组，室内 3 组，培训 3 期。'][g.task]}</p><p class="hint">本单答题要点　${job()[7]}</p>${b('close','回到现场','hot')}`)})
document.addEventListener('input',e=>{
 const i=e.target.dataset.slide;if(i==null||mode!=='desk')return
 g.w.v[i]=Number(e.target.value);$('#val'+i).textContent=g.w.v[i]+configs()[i][1];const S=sim()
 $('#instant').innerHTML=instant(S);$('#plot').innerHTML=graphic(S);$('#meters').innerHTML=meter(S);$('#fees').innerHTML=settlement(S);save()
})
