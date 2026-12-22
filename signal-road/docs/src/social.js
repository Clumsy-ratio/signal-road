// A workplace conflict and one optional evening per chapter.
const disputes=[
 ['日报上没有你的名字','你在雨里跑完 46 公里，领队却把采集人改成亲戚。小满愿意证明，但怕下周被撤班。','拿原始工单私下核对署名','让小满一起向老板说明分工','接受挂名，换优先派车'],
 ['谁弄反了馈线','安装队说图纸过时，设计组说现场偷懒。两个组长都想把原因写成测试失误。','组织三方按版本和照片核查','陪安装队再上站，补联合记录','签下模糊结论，先拿验收奖'],
 ['测试车争夺战','同事把车钥匙藏进抽屉，想让自己的路段先完工。另一队已经在公交站等了一小时。','公开按路段和工期重新排车','两组共乘，帮对方补一段轨迹','找熟人直接把车调给自己'],
 ['夜班背锅','白班改了参数没写交接，夜间指标下滑，群里已经有人点名让你写检讨。','按变更时间线澄清责任','先协同恢复，再与白班联合复盘','替值班长扛下责任换绩效'],
 ['保障补贴去哪了','名单里有三位没到现场的人，真正值了一夜的新人却没有补贴。','按签到和现场记录复核','发起团队联名申请重算','保住自己的份额，不再追问'],
 ['规划成果被抢','投标会上，同事把你的校准结果写成自己的方案，转头要你通宵改图。','出示版本记录协商共同署名','请评审让两个人分别讲方法','单独找客户，抢回汇报机会'],
 ['两家运营商，两套说法','甲方经理想让你把公共故障全部推给乙方，许诺明年续签。','拿同一份根因记录联合确认','和乙方一起列明各自影响','接受口头许诺先按甲方结案'],
 ['升级名额','骨干不愿教新人，担心脚本移交后自己被替代。经理要你偷偷拿走他的资料。','明确署名与授权后交接','给骨干争取导师工时再带教','顺着经理，把对方踢出评审'],
 ['外派日补争执','两份差旅单里只有一份计入转机夜。驻场队和总部互指对方虚报。','按实际行程共同核对天数','暂缓自己的结算帮驻场队补材料','先给自己走特殊审批'],
 ['晋升只有一个名额','你的搭档也进入最后名单。有人暗示只要递交一封匿名抱怨，就能把他挤下去。','拒绝传言，用交付档案竞聘','提议两人分别答辩，互写贡献说明','让流言发酵，争取短期支持']
]
const eveningStories=[
 ['吧台的油票','小满点了杯无酒精饮料，把发票一张张摊在桌上。你们终于算清这周谁垫了多少钱。','肩颈放松','按摩师问你为什么右肩总比左肩紧。你想起背着测试包走过的六条街，第一次把工作群静音。'],
 ['同一个队的两桌人','安装队和设计组坐在酒吧两头。你端着气泡水过去，把一张画反的图纸翻了个面。','二楼等候区','小满在 SPA 二楼等位，教你怎么和施工队核对挂高。两个人约定以后一起签现场记录。'],
 ['江桥的灯','酒吧有一扇临江的窗。司机老许说，桥头最难受的其实是忙时不敢接家里电话。','腿脚休整','按摩放松后，老许递来热茶。你们重新规划长途测试的换班时间。'],
 ['凌晨不谈指标','同事把手机反扣在吧台上。十分钟后，大家第一次聊起值夜班错过的生日。','同事的辞职信','二楼休息区里，同事说想离职。你没有劝他熬一熬，只帮他把最近的项目经历梳理了一遍。'],
 ['散场以后','酒吧正在重播演唱会。你们在场外站了六小时，这才第一次听到歌。','保障后的热茶','做完肩背按摩，新人把被退回的补贴单给你看，你教他把排班记录附上。'],
 ['老工程师的笔记','吧台边的老工程师拿杯垫画了条山脊，讲起第一次仿真和实测差了十几分贝。','打个盹','在二楼躺椅上睡了半小时。醒来发现搭档把你的电脑收好了，还替你挡了一次无效会议。'],
 ['两网一桌','甲乙两组下班后坐到一起。大家约好明天用同一张测试矩阵，不在公共场所谈用户数据。','二楼的默契','隔壁工位的同事也来放松。你们聊起两边都被客户催单的日子，决定轮流主持例会。'],
 ['回退之后','一杯柠檬苏打下肚，版本工程师承认自己也怕按那个确认键。你们约好下次互相复核。','把闹钟关掉','做完按摩才发现，你还设着十几个割接提醒。搭档接走值班机，让你睡一个整觉。'],
 ['异国街角','当地伙伴教你用他的语言说“辛苦了”。第二天的交班会，气氛松了许多。','给家里回电话','在二楼窗边等候时，家里打来视频。你跟同事商量，把两个人的休息日都排进表里。'],
 ['最后一轮','小满举起一杯果汁。十年前你们为一辆测试车争过，今天终于能笑着讲出来。','旧同事重逢','做完按摩，你在茶水台遇到老周。他掏出一张泛黄的油票，说当年那笔钱终于有了着落。']
]
const officeCosts=[{day:1,rep:4,pm:2},{team:6,rel:2,hp:-4},{cash:550,team:-7,rep:-4}]
function officeEvent(){
 const c=chapter(),q=disputes[c]
 if(g.phase!=='work'||trail().office[c]>=0)return
 cue('office');box(q[0],`${sceneSlice(c,chapterNames[c])}<div class="label">团队事件　/　${chapterNames[c]}</div><p>${q[1]}</p>
 ${q.slice(2).map((t,i)=>b('officePick:'+i,t+'<small>'+delta(officeCosts[i])+'　压力 '+signed([3,-2,9][i])+(i===2?'　·　每两次私利选择增加 1 次风险':'')+'</small>','option')).join('')}`)
}
function officePick(i){
 const c=chapter(),t=trail()
 if(g.phase!=='work'||t.office[c]>=0)return
 t.office[c]=i;pressure([3,-2,9][i]);apply(officeCosts[i])
 const outcome=['公开依据换来了清楚的责任边界，也多花了一天。','有人愿意在下一班替你接电话了。','这次得了实惠，搭档却不再主动分享现场消息。'][i]
 log(disputes[c][0]+' · '+disputes[c][i+2]);save();desk()
 box('事件结果',`<p>${outcome}</p><div class="notice">团队 ${g.s.team}　·　声望 ${g.s.rep}　·　压力 ${life().stress}　·　累计风险 ${riskCount()}</div>
 <div class="row">${b('dispatch','任务中心','grow hot')+b('close','回工作台','grow')}</div>`)
}
const relaxCost=[{cash:-160,hp:10,rel:3,team:4},{cash:-320,hp:24,team:3},{hp:13}]
function evening(){
 const t=trail(),c=chapter()
 if(g.phase!=='work'||t.evenings[c]!==-1)return
 const names=['街角酒吧 · 和搭档聊天','SPA 二楼 · 按摩与茶歇','回家早点睡']
 box('下班以后',`<div class="sceneSlice">${art('sun')}<span class="chip">江城 · 21:40</span></div><p>本章有一次自己的晚上。现金 ${cash(g.cash)}，压力 ${life().stress}。休闲不推进工期，也不用为应酬喝酒。</p>
 ${names.map((t,i)=>b('relax:'+i,t+'<small>'+delta(relaxCost[i])+'　压力 −'+[16,28,10][i]+'</small>','option',g.cash<-(relaxCost[i].cash||0))).join('')}`)
}
function relax(i){
 const c=chapter(),t=trail(),cost=relaxCost[i]
 if(g.phase!=='work'||t.evenings[c]!==-1||g.cash<-(cost.cash||0))return
 const [title,story]=i===2?['安静的一晚','你把手机放到书桌上。醒来时，窗帘边透进清晨的第一束光。']:eveningStories[c].slice(i*2,i*2+2)
 t.evenings[c]=i;apply(cost);pressure(-[16,28,10][i]);log('下班以后 · '+title);save();desk()
 cue('night');box(title,`${sceneSlice(i===1?11:i===0?10:0,['街角酒吧','SPA 二楼','回家'][i])}<p>${story}</p><div class="notice">健康 ${g.s.hp}　·　压力 ${life().stress}　·　团队 ${g.s.team}</div>${b('close','回到工作台','go hot')}`)
}
Object.assign(A,{office:officeEvent,officePick:i=>officePick(+i),social:evening,relax:i=>relax(+i)})
function officeHistory(){
 const {office,evenings}=trail()
 return office.map((i,c)=>{
  const r=evenings[c]
  if(i<0&&r<0)return ''
  const note=r===2?'回家休息':r===-1?'':(r?'SPA 二楼 · ':'酒吧 · ')+eveningStories[c][r*2]
  return `<div class="pathStep"><b>${pad(c+1)}　${chapterNames[c]}</b>
  ${i<0?'':`<small class="${i===2?'R':''}">${disputes[c][0]} · ${disputes[c][2+i]}</small>`}
  ${note?`<small>${note}</small>`:''}</div>`
 }).join('')||'<p class="hint">从任务中心处理同事间的分歧，或在工作台安排下班活动。</p>'
}
