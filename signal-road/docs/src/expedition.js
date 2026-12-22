// Devices, transport, project team and the persistent regional survey ledger.
const devices=[
 ['旧款单卡机',0,8,'1 路采集 · 随入职发放'],
 ['巡测 T2',720,5,'双卡并测 · 缩短驻点等待'],
 ['多频 T5',2350,3,'多频同步 · 加快区域验证'],
 ['勘界 Pro',5200,2,'并行扫频 · 驻点用时最短']
]
// Name, purchase cost, speed, fixed cost, mileage, fatigue per km.
const rides=[
 ['步行',0,4.5,0,0,1.6],['自行车',0,15,0,0,.82],['电动车',480,24,4,.45,.42],
 ['租测试车',0,42,140,2.4,.1],['自有测试车',3100,46,18,1.2,.08],['四驱工程车',7200,54,28,1.65,.04]
]
function newJourney(){
 return {devices:[0],rides:[0,1,3],kit:0,ride:1,contacts:[0,0,0,0,0,0],called:Array(6).fill(-1),
  tickets:Array(50).fill(-1),samples:Array(50).fill(0),alerts:Array(22).fill(-1),live:null,
  minutes:0,spent:0,assists:0}
}
function journey(){return g.journey??=newJourney()}
const surveyCount=()=>journey().samples.filter(Boolean).length
const solvedCount=()=>journey().tickets.filter(x=>x>0).length
const trust=i=>journey().contacts[i]>=3
const rideIcons=['person','bike','bolt','car','car','truck']
Object.assign(paths,{
 bike:'M5 20A4 4 0 1 1 5 12A4 4 0 1 1 5 20M19 20A4 4 0 1 1 19 12A4 4 0 1 1 19 20M5 16L9 8H16L12 16H5M8 5L12 16M6 5H10M19 16L15 4H18',
 car:'M3 18V11L6 5H18L21 11V18ZM3 11H21M7 14H8M16 14H17M5 18V20M19 18V20',
 truck:'M3 16V5H14V16H9M14 9H19L22 13V16H20M6 19A2 2 0 1 1 6 15A2 2 0 1 1 6 19M18 19A2 2 0 1 1 18 15A2 2 0 1 1 18 19',
 phone:'M6 3Q6 2 8 2H16Q18 2 18 4V20Q18 22 16 22H8Q6 22 6 20ZM11 18H13M10 5H14',
 shop:'M3 11L5 4H19L21 11Q19 15 15 11Q12 15 9 11Q5 15 3 11M5 14V21H19V14M10 21V16H14V21',
 sound:'M3 8V16M8 4V20M13 6V18M18 9V15M22 11V13'
})
function travelPlan(km,stops,land,ride=journey().ride,kit=journey().kit,help=trust(0)){
 const r=rides[ride],sample=stops*devices[kit][2]
 // Urban parking and transfers can eliminate a car's advantage on a short survey.
 const speed=r[2]*(land===1?(ride===5?.95:.7):land===0&&ride>=3?.65:1)
 const transfer=ride>=3&&land===0?stops*6:ride>=3?3:0
 const travel=Math.ceil(60*km/speed)+transfer
 const cost=Math.round(r[3]+km*r[4])+stops*6
 const hp=Math.max(1,Math.ceil(km*r[5]*(land===1?1.25:1)+sample/12)-(help?2:0))
 return {km,travel,sample,minutes:travel+sample,cost,hp,ride,kit}
}
function routePlan(){
 const r=g.w.route
 const pixels=r.reduce((a,i,j)=>{const [x,y]=j?coords[r[j-1]]:[22,128];return a+Math.hypot(x-coords[i][0],y-coords[i][1])},0)
 return travelPlan(round(pixels*[.0065,.011,.013][g.task]),r.length,[0,1,2][g.task])
}
function travelLabel(p){
 return `<div class="tripInfo"><b>${I(rideIcons[p.ride])} ${rides[p.ride][0]}　·　${devices[p.kit][0]}</b>
 <span>${p.km} km　路程 ${p.travel} 分＋采集 ${p.sample} 分</span>
 <span>合计 ${p.minutes} 分　·　${cash(p.cost)}　·　额外健康 −${p.hp}</span></div>`
}
const shopPrice=(kind,i)=>Math.floor((kind?rides:devices)[i][1]*(trust(1)?.9:1))
function equipment(kind=0,site=-1){
 if(g.phase!=='work')return
 const t=journey(),items=kind?rides:devices,owned=kind?t.rides:t.devices,wear=kind?t.ride:t.kit
 const plan=(r,k)=>site>=0?sitePlan(site,r,k):act()===0&&g.w.route.length?travelPlan(routePlan().km,g.w.route.length,[0,1,2][g.task],r,k):travelPlan(8,3,2,r,k)
 box('装备商店',`<div class="spread"><span class="label">资产　/　${cash(g.cash)}</span><small>${trust(1)?'老周 · 采购九折':'按现金结算，购入自动装备'}</small></div>
 <div class="row space">${['测试终端','出行工具'].map((s,k)=>b('gear:'+k+':'+site,I(k?'car':'phone')+s,'grow '+(kind===k?'selected':''))).join('')}</div>
 <p class="hint">${site>=0?places[site].name:act()===0&&g.w.route.length?'当前已选路线':'试算 · 平路 8 公里、3 站'}，预测时间包含采集和交通。城区停车每站 6 分钟，山地会降低车速。更换装备后主线路测需重新采样。</p>
 <div class="storeGrid">${items.map((v,i)=>{
  const got=owned.includes(i),price=shopPrice(kind,i),p=plan(kind?i:t.ride,kind?t.kit:i)
  const desc=kind?v[2]+' km/h　'+cash(v[3])+' 起＋'+v[4]+' 元/km':v[3]+' · '+v[2]+' 分/站'
  return `<div class="goods ${wear===i?'worn':''}"><b>${I(kind?rideIcons[i]:'phone')} ${v[0]}</b><small>${desc}</small>
  <span>${p.minutes} 分　${cash(p.cost)}　健康 −${p.hp}</span>
  ${b('equip:'+kind+':'+i+':'+site,wear===i?'使用中':got?'切换使用':cash(price)+' 购入','btnS '+(got?'':'hot'),wear===i||!got&&g.cash<price)}</div>`
 }).join('')}</div>
 <small>单次费用含每站 ¥6 耗材。自行车可借用，租车按次付费。采购累计 ${cash(t.spent)}。</small>
 ${b(site>=0?'visit:'+site:'close',site>=0?'返回地址':'回到工作台','go')}`,false,true)
}
function equip(kind,i,site){
 if(g.phase!=='work'||!(kind?rides:devices)[i])return
 const t=journey(),a=kind?t.rides:t.devices
 if(!a.includes(i)){
  const price=shopPrice(kind,i)
  if(g.cash<price)return toast('余额不足，未扣款')
  a.push(i);g.cash-=price;t.spent+=price
  log('购入'+(kind?rides:devices)[i][0]+' · '+cash(price));cue('buy')
 }
 t[kind?'ride':'kit']=i
 if(act()===0)g.w.scanned=false
 save();refreshCareerUI();equipment(kind,site)
}
const crew=[
 ['小满','现场搭档',0,'协同采样，每次少消耗 2 点出行健康',
  ['我的轨迹在早餐摊断了一截。你还能找到那张打印的底图吗？','你在雨里跑的那段路，我把拐点和时间都补进了交接表。','新同事也会独立复测了。以后咱们各带一台终端，同点同时采。']],
 ['老周','迅达老板',0,'采购终端和车辆享九折',
  ['今天车又被借走了。仓库有辆自行车，你先骑，别忘了把票留着。','那笔油钱拖了好久。我翻出旧账本，这回当面和你对清。','我把常合作的设备商介绍给你。按我们老客户的价格走。']],
 ['陆工','网管值班长',3,'每次后台变更准备时间减少 3 分钟',
  ['值班第一件事，先把回退的负责人问清楚。','上次交接班那张跨天表，好多人都在用。能一起再改一版吗？','基线已存，回退脚本也复核过了。准备时间可以省下一点。']],
 ['许工','客户代表',5,'项目账期缩短 1 天',
  ['忙时现场用不了网，可报表全绿。我要一张能说明问题的图。','分包催款，我这边也要原始证据。能按楼栋分批签收吗？','资料齐了。我把你们的验收排到前面，款可以早一天走。']],
 ['顾总监','方案负责人',7,'投标差旅费减少 ¥240',
  ['你有多少把握让同一套方法在另一个省跑通？','这次标书我只看最后一页。项目撤场以后，谁还能接得住？','评委同意异地连线一场，你们不用再买一趟机票了。']],
 ['阿远','海外驻点',7,'跨区协同，每张主线增加 3 点行业影响',
  ['我和小安轮班，每次都要把凌晨的窗口换算三遍。','我们画了一张双语时区表，连节假日也标进去了。','今晚我当主操作。请你在线旁听，明早一起把案例交给评审组。']]
]
function portrait(i){return `<i class="portrait" style="--px:${(i%3)*50}%;--py:${Math.floor(i/3)*100}%"></i>`}
function contacts(){
 const t=journey()
 box('通讯录',`<p>每章可与每位已结识的人联系一次。共同处理问题可建立信任，达到 3 点获得长期协助。</p>
 <div class="phoneBook">${crew.map(([name,role,c,perk],i)=>b('talk:'+i,portrait(i)+`<span>${name}　<small>${role}</small><small>${chapter()<c?'第 '+(c+1)+' 章结识':perk}</small></span><b>${chapter()<c?I('lock'):t.contacts[i]+' / 3'}<small>${t.called[i]===chapter()?'已联络':trust(i)?'已协作':''}</small></b>`,'',chapter()<c)).join('')}</div>
 <small>紧急来电时，获得信任的同事还可以协助处理。</small>`,false,true)
}
function talk(i){
 if(g.phase!=='work'||chapter()<crew[i][2])return
 const t=journey(),[name,role,,perk,lines]=crew[i],n=t.contacts[i],line=lines[Math.min(n,2)]
 box(name,`<div class="callFace">${portrait(i)}<div class="label">${role}　/　信任 ${n} / 3</div></div>
 <p class="bubble">${line}</p><div class="notice">${trust(i)?'已生效':'信任满级后'} · ${perk}</div>
 ${t.called[i]===chapter()?'<p>本章已经联系过了。</p>':b('reply:'+i+':0',n===3?'联动复盘 · 技术 +1，健康 −3':'一起排查 · 信任 +1，健康 −3','option',g.s.hp<4)+b('reply:'+i+':1','约杯咖啡 · '+(n<3?'信任 +1，':'')+'现金 −120，压力 −5','option',g.cash<120)}
 ${b('contacts','返回通讯录','go')}`)
 cue('call');speakLine(line,i)
}
function reply(i,k){
 const t=journey()
 if(g.phase!=='work'||chapter()<crew[i][2]||t.called[i]===chapter()||(k?g.cash<120:g.s.hp<4))return
 const n=t.contacts[i]
 if(k){apply({cash:-120});pressure(-5)}else apply({hp:-3,tech:n===3?1:0})
 t.called[i]=chapter();t.contacts[i]=Math.min(3,n+1)
 log('联系'+crew[i][0]+' · '+(k?'咖啡时间':'联合排查')+'，信任 '+t.contacts[i])
 save();refreshCareerUI()
 const line=n===2?crew[i][4][2]:['我来标出上次掉线的位置，你复核时间。','票据我留了一份，月末一起核对。','交接记录收到了，我再查一遍基线。','我来找签字的人，别让班组白跑。','下次评审我会给你留十分钟。','收到。小安也会来参加复盘。'][i]
 box('收到回复',`<div class="callFace">${portrait(i)}<b>${crew[i][0]}　·　${t.contacts[i]} / 3</b></div>
 <p class="bubble">${line}</p>${trust(i)?'<div class="notice">'+crew[i][3]+'</div>':''}${b('contacts','通讯录','go hot')}`);speakLine(line,i)
}
Object.assign(A,{contacts,talk:i=>talk(+i),reply:(i,k)=>reply(+i,+k),gear:(kind=0,site=-1)=>equipment(+kind,+site),equip:(k,i,s)=>equip(+k,+i,+s)})

function expeditionStats(){
 const t=journey()
 return `<div class="expeditionStats"><span>区域足迹 <b>${geoReach()}/5</b></span><span>地址采样 <b>${surveyCount()}/50</b></span><span>工单归档 <b>${solvedCount()}/50</b></span>
 <span>专项 <b>${totalCases()}/200</b></span><span>伙伴 <b>${t.contacts.filter(x=>x>=3).length}/6</b></span><span>支援 <b>${t.assists} 次</b></span></div>`
}
function fieldTools(){
 const p=routePlan()
 return `<div class="fieldActions">${b('gear:1',I(rideIcons[p.ride])+rides[p.ride][0],'btnS')+b('gear:0',I('phone')+devices[p.kit][0],'btnS')+b('bigField',I('full')+'放大','btnS')}</div>
 <small class="tripLine">${p.km} km · 路程 ${p.travel} 分＋采集 ${p.sample} 分　${cash(p.cost)}</small>`
}
function bigField(){
 if(act()!==0||!isActive())return
 const names=g.w.route.map(i=>points[i])
 box('路测路线',`<p>${job()[3]}</p>${mapBoard().replaceAll('data-act="point:','data-act="bigPoint:')}
 <div class="spread space"><b>${names.join(' → ')||'选取三处采样点'}</b><span>${duration()} 分</span></div>
 <div class="row">${b('bigReset','重置','grow')+b('close','保留路线','grow')+b('bigDrive','开始测试','hot grow',names.length!==3)}</div>`,false,true)
 dialog.querySelector('.box')?.classList.add('atlasDialog')
}
Object.assign(A,{bigField,bigPoint:i=>{A.point(i);bigField()},bigReset:()=>{A.resetRoute();bigField()},bigDrive:()=>{closeBox();g.w.scanned=false;refreshWork();startDrive()}})
