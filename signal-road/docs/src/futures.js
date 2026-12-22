// The original five slots keep their save IDs. New epilogues start at slot 5.
ends.push(
 ['行业巅峰','全球技术委员会','一整座城市的刻度','大会上，屏幕没有放峰值速率。那张东巷的路测图放大了四百倍，成为新一代验收方法的第一页。','十年后，你带的工程师在三个大洲主持评审。每当有人说只差最后百分之一，你总问，那些人住在哪条街？'],
 ['失业','项目清退名单','最后一张离场单','框架缩量。客户冻结了新批次，行政让你在中午前交回门禁卡。工位上，那台扫频仪还贴着昨夜的借用条。','你把属于自己的工时和报销单整理好，走出园区。小满在公交站等你，递来一份新简历。这段工作结束了，你的人生还在继续。'],
 ['返乡建网','山口镇','山那边有人接听','当年坐班车去过的小村终于批下一笔补点预算。你带着图纸回来，在废弃水塔下重新定了站。','村医接通第一场远程会诊时，你站在屋外看那条稳定的上行曲线。这是你做过最小的一张网。'],
 ['金牌讲师','交付学院','教室里有一辆旧车','你把报废的测试车搬进教室。每个新人的第一堂课，都要在一条故意漏配邻区的路上找到断点。','有天凌晨，小安从海外发来一份独立完成的回退记录。你只回了三个字，去睡吧。'],
 ['独立稽核员','质量稽核组','不肯消失的雨点','重复轨迹的审计会上，你拿出当年的油票、签收表和原始日志。一场暴雨让两支队伍的时间线终于对上。','后来你的签字总在结算表最后一栏。项目经理偶尔嫌你慢，测试员却知道，做过的路不能白跑。'],
 ['休整一年','江城江堤','关掉凌晨的闹钟','你把抢修群逐一移交，第一次认真算了去年没休的周末。江面上的桥灯亮起来，今晚没有割接窗口。','你开始按时吃饭、学游泳，带家人坐那条熟悉的班车。近一年后，你才重新打开工程手册。'],
 ['异世界网优师','奇异支线','泥头车与第零号小区','路口一声长鸣，泥头车的灯光吞没了画面。你在江城的生命定格了，耳机里却传来一声陌生的接入请求。','你在浮空大陆醒来。背包里只剩一台电量 3% 的扫频仪，村长指着远处的魔法塔说，勇者，咱们这儿也掉话。']
)
const regionalEndings=[
 ['跨省巡测队长','全国协作网','最后一块空白','五张图折在一起，最外侧是那条海峡。你在清晨的渡口把测试车交给下一班搭档。','你的队伍可以随时走进另一个省，翻开同一本巡测规程。每一段路都能找到第一位走过它的人。','五级地图都留下了采样记录，还有一辆自己的测试车。','从第一辆自行车到跨省车队，你终于配齐了行装。'],
 ['乡村通信守望者','临江县','山里的回铃音','村医来电。暴雨后的第一个清晨，卫生室和学校的电话都能打通。','你把十个村镇的复测表贴在县站墙上，和当地队伍约定每年汛期再走一遍。','县域十处地址均已巡测与复核。','下次来，村里会有新的路牌。'],
 ['网络故障鉴定师','联合实验室','证据柜','五十个故障档案摆在你面前。最旧的一张写着，墙后听不清。','从原始现象到复测依据，你的案例库成了实验室的入门课。新同事第一次敢在评审会上问，证据在哪里？','完成全部五十份独立分析工单。','没有人再用一张峰值截图交差。'],
 ['合伙人工作室','江城江畔','六个人的来电','老周送来一张旧桌子。小满贴上新的值班表，每一班都有两个名字。','你们用协作和互信成立了自己的工作室。窗边的白板写着，先发工资，再算分红。','四位伙伴建立信任，至少三次共同处理急事。','第一次收工，大家都留下来吃了顿饭。'],
 ['无线仪表研发师','终端研发部','拆开旧测试机','你把旧终端、新终端和两段时间不同的轨迹摆到一起，指给产品经理看漏采的地方。','从配设备到做设备，你设计的新工具能提醒测试员在进隧道前检查日志。旧机器被摆进了第一个展柜。','集齐四款测试终端，完成十二处巡测，技术达到 70。','第一批样机寄给了最常抱怨它的人。'],
 ['城市应急指挥官','联合保障中心','散场之后','体育场熄灯了，最后一名观众给家里打通了电话。对讲机里传来全员撤场的报告。','你带队把二十二通紧急来电的记录编进了演练剧本。下一次告警响起时，新人也知道先找谁。','处理全部二十二次阶段突发事件，完成至少一百项专项。','这一次，值班的人也能准时回家。']
]
ends.push(...regionalEndings)
function regionalRules(){
 const t=journey()
 return [
 [geoReach()===5&&t.rides.some(i=>i>=4),'五级地图各巡测至少一处，购入自有测试车或四驱工程车'],
 [places.slice(10,20).every(p=>t.samples[p.id]&&t.tickets[p.id]>0),'县域十个地址全部采样并完成分析'],
 [solvedCount()===50,'归档 50 份分析工单，当前 '+solvedCount()+' 份'],
 [t.contacts.filter(n=>n>=3).length>=4&&t.assists>=3,'4 位伙伴信任满级，来电求助至少 3 次'],
 [t.devices.length===4&&surveyCount()>=12&&g.s.tech>=70,'集齐四款终端，巡测 12 处且技术达到 70'],
 [t.alerts.every(k=>k>=0)&&totalCases()>=100,'阶段突发事件 '+t.alerts.filter(k=>k>=0).length+' / 22，专项至少 100 项']
 ]
}
const FINAL_COUNT=ends.length
const LOST=6,PORTAL=11
function lossReasons(){
 const l=life(),r=[]
 if(riskCount()>=3)r.push('累计 '+riskCount()+' 次高风险承诺，项目审计未通过')
 if(g.debt>=15000)r.push('周转欠款达到 ¥15,000，项目资金链中断')
 if(l.hard&&wrongReviews()>=6)r.push('硬核复核累计错误 '+wrongReviews()+' 次')
 if(l.hard&&g.record.length===12&&total()<24)r.push('硬核终审少于 24 星')
 return r
}
function requirements(){
 const s=g.s,l=life(),f=l.forks,net=g.cash+money()-g.debt
 const lost=lossReasons().length>0
 const clean=f[2]!==2,quality=g.contract===1
 const old=l.legacy,radio=g.decisions[0]===choices[0][2][0],lead=g.decisions[0]===choices[0][3][0]
 const research=g.decisions[2]===choices[2][2][0],teachers=g.decisions[2]===choices[2][3][0]
 const normal=[
 [s.tech>=65&&s.ops>=28&&(old||radio||research||level(0)>=2),'技术 65、后台 28，且专攻后台、进预研组或无线研判 Lv.2'],
 [s.pm>=34&&s.team>=45&&(old||lead||teachers||level(1)>=2),'项目 34、团队 45，且带搭档、组交付队或交付统筹 Lv.2'],
 [net>=30000&&s.rel>=58&&!g.debt&&(old||!quality||f[2]===1),'净资产 3 万、客户 58、无欠款，且选低价、续签或分段复测'],
 [s.inf>=39&&s.rep>=66&&clean&&(old||quality||f[2]===0),'影响 39、声望 66、未默许重复轨迹，且选质量框架或冻结异常日志'],
 [true,'保留职业经验，自主安排下一份工作'],
 [total()>=34&&rightReviews()>=10&&riskCount()===0&&f[3]===0&&l.skills.filter(x=>x>=2).length>=2&&g.debt===0,'至少 34 星、答对 10 次复核、两项专长 Lv.2、零风险无欠款，终审争取研发编制'],
 [lost,lost?lossReasons().join('；'):'累计 3 次风险或欠款达 ¥15,000。硬核还会考核 6 次复核错误或不足 24 星'],
 [f[0]===1&&s.field>=24&&s.rel>=35,'首幕跟小满坐班车跑乡镇，现场 24、客户 35'],
 [f[1]===1&&g.lessons[1]>=2&&s.team>=45,'带新人做回退演练、至少两次带新人跑站、团队 45'],
 [f[0]===0&&f[2]===0&&rightReviews()>=8,'第一幕保留油票、第三幕冻结异常日志、复核答对 8 次'],
 [l.stress>=65||f[1]===2,'压力达到 65 或在联创接受连班'],
 [true,'平行尾声 · 深夜路口的泥头车。含意外身亡和转生情节，可跳过。']
 ]
 return normal.concat(regionalRules()).map(([ok,t],i)=>lost&&i!==LOST&&i!==PORTAL?[false,'本轮未通过留任考核。'+t]:[ok,t])
}
function chooseEnding(preview=false){
 const l=life(),lost=lossReasons().length>0,rows=requirements()
 const list=rows.map(([ok,t],i)=>({ok,t,i})).sort((a,b)=>a.i===PORTAL?1:b.i===PORTAL?-1:Number(b.ok)-Number(a.ok))
 box(preview?'职业去向预览':'最后的选择',`<p>${displayName()} · 第 ${g.day} 天 · ${difficulty()}　${preview?'这里只显示目前的履历，终审后才能选择。':lost?'留任未通过。人事部通知你办理离场手续。':'终审通过。每一封邀约，都有一段前因。'}</p>
 <div class="row"><span class="chip O">★ ${total()}/36</span><span class="chip G">复核 ${rightReviews()}/12</span><span class="chip">压力 ${l.stress}</span><span class="chip ${riskCount()?'R':''}">风险 ${riskCount()}/3</span></div>
 <p class="hint">净资产 ${cash(g.cash+money()-g.debt)}　·　${g.record.length>=7?contracts[g.contract][0]:'合同未执行'}　·　专长达 Lv.2　${l.skills.filter(x=>x>=2).length} 项</p>
 ${lost?'<div class="notice R">'+lossReasons().join(' · ')+'</div>':''}
 <details class="reviewNote"><summary>回顾选择和能力</summary>${statBars()}${forkTrail()}${g.decisions.map(d=>'<small>'+esc(d)+'</small><br>').join('')}</details>
 <div class="endings">${list.map(({ok,t,i})=>b('end:'+i,(ok?I(i===PORTAL?'bolt':'flag'):I('lock'))+' '+ends[i][0]+'<small>'+t+'</small>','option '+(i===PORTAL?'rift':ok?'unlockedEnd':'')+(preview?' previewEnd':''),!ok||preview)).join('')}</div>
 ${preview?b('close','继续生涯','hot go'):''}`,!preview,true)
}
function beginEnd(i,confirmed=false){
 if(g.phase!=='select'||!requirements()[i]?.[0])return
 if(i===PORTAL&&!confirmed){
  ask('奇异支线 · 异世界','你选择了另一条故事线。结局包含非写实交通意外和异世界转生，之后可以回来看其他已满足条件的结局。','portalYes','走进支线','goBackEnd');return
 }
 g.ending=i;play(12+i)
}
function futureStory(i){
 const e=ends[i]
 if(i===PORTAL)return [e[2],'江城 · 23:59',
 ['rain','导航','前方到达目的地。今天的十二张工单都已关闭。'],
 ['truck','林川',e[3]],
 ['rift','系统消息','未发现原服务小区。正在搜索可用世界……发现一座魔法塔。'],
 ['kingdom','村长','请问，你就是预言里会给水晶球加信号的那个人吗？'],
 ['kingdom','林川','先别给塔加功率。拿张纸来，得画一下隔壁山头的邻区。'],
 ['kingdom','信号之路 Ⅱ','浮空群岛 · 第零号小区。序章已开启。']]
 if(i>=12)return [e[2],e[1]+' · 后来',['sun',e[0],e[3]],['paper','林川',e[4]],['sun','尾声',e[6]]]
 const sets=['omc','board','office','globe','drive','board','rain','drive','office','paper','sun']
 const finalLines=['把最难接通的地方写进下一版设计。','白班接过夜班的钥匙，走廊第一次这么安静。','第三把椅子有人坐了。','新的测量表上，背街小巷终于有了一栏。','明天想走哪条路，自己选。','有人从台下举起手，想请你再讲一遍东巷。','小满发来消息，明天一起吃个早饭？','山口镇卫生室的灯还亮着。','第一批学员的名字，写满了白板。','这一次，报销单上没有被划掉的名字。','江城的天，原来亮得这么早。']
 return [e[2],e[1]+' · 后来',[sets[i],e[0],e[3]],['sun','林川',e[4]],['sun','尾声',finalLines[i]]]
}
function endingReason(){
 const f=life().forks
 const reasons=['专业能力和技术经历让实验室留下了你。','项目履历和团队积累让你接手下一片区域。','回款、客户和净资产撑起了你的第一份合同。','你把一线证据带进了标准讨论。','你选择为不同项目提供独立意见。','技术复核、专长培养和一份没有高风险承诺的履历，把你送上终审席。',lossReasons().join(' · '),'那趟去往山区的班车改变了你的方向。','凌晨的回退演练和之后的带教，让新人记住了你。','从油票到雨天的异常日志，你坚持凭据说话。',f[1]===2?'那次连班让你重新审视工时。':'连续积压的压力让你决定休息。','你选择了平行故事，原生涯的成绩仍然保留。']
 return g.ending>=12?ends[g.ending][5]:reasons[g.ending]
}
Object.assign(A,{end:i=>beginEnd(+i),portalYes:()=>beginEnd(PORTAL,true),goBackEnd:()=>chooseEnding()})
