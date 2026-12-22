// Twelve operational calls and ten milestones. Once raised, an incident survives reloading.
const hotCalls=[
 ['巷口临时围挡','走到第二个采样点，巷子封了一半。摊主说十分钟后就要收摊。','绕到后门复核','登记断点，约摊主明早再测',0],
 ['水塔平台上锁','站台数据正常，第二点到水塔时，物业要求出示新的上站函。','让驻场协调授权','改天携新函复测',1],
 ['江桥临时分流','车队到第二点，广播通知前方分流。司机问能不能换方向测。','安排替代路线与同向复测','保留原计划，等道路恢复',0],
 ['源站版本冲突','邻区清单核对了一半，白班已更新过源站版本。','加急核对最新基线','取消本窗口，重走审批',2],
 ['隔壁街来电','第一轮调整预演后，隔壁小区报告边缘速率下降。','追加一组双街对照','先冻结调整，次日联合复测',2],
 ['提前开场','第一批参数就绪，主办方把开场时间提前了四十分钟。','调动临时保障队','重新协调分流时段',2],
 ['分包少了一队','排班草案刚交，分包队长说两个人已调往别的城市。','协调外地班组补位','拆分批次申请延期',3],
 ['追加站址清单','预算测算时新收到一张盖章清单，里面混进了已验收站。','请商务组加急对账','退回清单重新签认',3],
 ['原始轨迹缺页','抽检名单定了，客户却找不到北片原始轨迹的附件。','调归档专员核实','延后验收，重新取证',3],
 ['沿海站租变动','预算草案提交前，码头业主提高了首年租金。','委托当地团队重新议价','推迟一轮，改用备选址',4],
 ['伙伴交接中断','当地小组刚进入演练，原定的双语协调员临时请假。','调跨区译员接力','等下一班联合演练',5],
 ['终审样本质疑','最后一次预算评审，有委员指出小样本区域被平均数掩盖。','追加第三方分层核验','延后发布并组织联合复算',4],
 ['采样日志断档','一段 GPS 轨迹缺了时间戳，客户正在等第一版地图。','补派同事复采','次日自己重走',0],
 ['图纸换版','安装方在午间补发了方向图，纸版图纸已经作废。','请设计组立即核对','重新安排现场核查',1],
 ['桥面施工','路段清单被改了，跨江路线要在两个路口之间增加采样。','协调增派一组','拆成两趟补测',0],
 ['邻区投诉升温','两批投诉用了不同网格边界，合并图出现一条假空洞。','增派制图人员','重做统一网格',2],
 ['场馆断电演练','保障途中，场馆突然宣布进行应急电源演练。','加派备勤核对状态','延后次要保障演练',2],
 ['地物数据更新','旧版地物把新建写字楼当成草地，预测需要修订。','取得新底图补算','延期一日重做评审',3],
 ['双网口径冲突','双方对同一资源池的分母定义不同，联合表格被打回。','请双方计量员对账','重开口径确认会',3],
 ['灰度批次冻结','试点包复测留下一个异常，负责人暂停扩批。','加调实验室复现','推迟批次，补充验证',4],
 ['外派行程改签','当地客户把签收会提前到了首班航班抵达前。','安排当地代表先行沟通','协调改签下一场会议',5],
 ['缺少复核见证','全国验收的一个争议样本只有单方签字。','增派独立代表复核','提交联合复测日程',4]
]
function raiseCall(id,step){
 const t=journey()
 if(!isActive()||t.alerts[id]!==-1||t.live)return false
 t.live={id,step};save();presentCall();return true
}
function callTerms(id){
 const ch=id<12?jobChapter[id]:id-12
 return [{cash:-(100+ch*45),rep:2},{day:1,rel:-1,team:2},{team:3,rel:2}]
}
function presentCall(){
 const {id,step}=journey().live,[title,text,a,b1,i]=hotCalls[id],cost=callTerms(id)
 const progress=id>=12?'专项第 '+completeCount(id-12)+' 项完成':step==='road'?'沿线采样 · 2 / 3':step==='plan'?'方案预演中':'提交前复核'
 const support=trust(i)&&crew[i][2]<=chapter()
 box('紧急来电',`<div class="sceneSlice">${sceneArt(id<12?jobChapter[id]:id-12)}<span class="chip">${progress}</span></div>
 <div class="callFace">${portrait(i)}<b>${crew[i][0]}　·　${title}</b></div><p class="bubble">${text}</p>
 <small>当前现金 ${cash(g.cash)}　·　压力 ${life().stress}</small>
 ${[a,b1,crew[i][0]+' 协助处理'].map((s,k)=>b('respond:'+k,s+'<small>'+(k===2&&!support?'需要与该同事建立 3 点信任':delta(cost[k])+'　压力 '+signed([3,6,-5][k]))+'</small>','option',k===2&&!support||k===0&&g.cash< -cost[0].cash)).join('')}`,true)
 cue('alert');speakLine(text,i)
}
function respond(k){
 const t=journey()
 if(!t.live||!isActive())return
 const {id,step}=t.live,who=hotCalls[id][4],cost=callTerms(id)[k]
 if(!cost||k===2&&(!trust(who)||crew[who][2]>chapter())||k===0&&g.cash< -cost.cash)return
 t.alerts[id]=k;t.live=null
 if(k===2)t.assists++
 apply(cost);pressure([3,6,-5][k])
 log(hotCalls[id][0]+' · '+(k===2?crew[who][0]+'协助':hotCalls[id][k+2]))
 save();closeBox();desk()
 if(step==='road'&&g.w.route.length===3){startDrive(2);return}
 if(step==='report'){question();return}
 if(step==='case'){hub(id-12);return}
 toast('来电已处理 · 方案草稿已保留')
}
function milestone(x){
 if(!isActive()||chapter()!==x.ch)return false
 const threshold=Math.ceil(quota(x.ch)/2)
 return completeCount(x.ch)===threshold&&journey().alerts[12+x.ch]===-1
}
function listenPlan(){
 if(!g||mode!=='desk'||sub!=='work'||!isActive()||!act()||dialog.innerHTML)return
 const count=g.w.v.filter((x,i)=>x!==configs()[i][4]).length
 if(count>=Math.ceil(g.w.v.length/2))raiseCall(g.task,'plan')
}
document.addEventListener('change',e=>{if(e.target.dataset?.slide!=null)listenPlan()})
Object.assign(A,{respond:k=>respond(+k),caseCall:()=>presentCall()})
