// Career v1.3.0. A run owns its studies, decisions and setbacks.
const skillTree=[
 ['无线研判','signal','技术 +4、后台 +2。每级缩短后台变更准备时间 1 分钟。'],
 ['交付统筹','case','项目 +3、客户 +2。每级增加 1 点验收质量，二级起账期缩短 1 天。'],
 ['人才培养','team','团队 +4、行业影响 +2。每级降低投标差旅费 ¥100。'],
 ['轮班管理','moon','每张工单少消耗 2 点健康。每级提高休整恢复量 4 点，多缓解 3 点压力。']
]
function createLife(name='林川',hard=false,legacy=false){
 return {name,hard,legacy,stress:0,skills:[0,0,0,0],forks:[-1,-1,-1,-1],otherworld:false}
}
function life(){
 if(!g)return null
 return g.life??=createLife('林川',false,true)
}
function heroName(){return g?life().name:'林川'}
function displayName(){return esc(heroName())}
const difficulty=()=>life()?.hard?'硬核':'标准'
const level=i=>life()?.skills[i]||0
const rightReviews=()=>g.record.filter(r=>r.review===true).length
const wrongReviews=()=>g.record.filter(r=>r.review===false).length
const credits=()=>1+Math.floor(g.record.length/2)+Number(!!g.cert)+Number(rightReviews()>=8)+Number(g.honors?.labs.length===3)+trail().certs.filter(v=>v>=examCut()).length+Number(totalCases()>=50)
const available=()=>credits()-life().skills.reduce((a,x)=>a+x,0)
const pressure=n=>{life().stress=clamp(life().stress+n)}
const riskCount=()=>life().forks.filter(x=>x===2).length+Math.floor(trail().office.filter(x=>x===2).length/2)
function registration(rename=false){
 const label=rename?'修改姓名':'入职登记'
 const current=heroName()
 box(label,`<div class="joinCard"><div>${I('mast')} SIGNAL ROAD　/　${rename?'档案':'迅达通信'}</div><h3>${rename?'工程师档案':'前台路测员 · 报到'}</h3>
 <label>角色姓名<input id="newName" autocomplete="off" maxlength="24" value="${esc(current)}" placeholder="输入姓名"></label>
 <small>1 至 12 个汉字、字母、数字、间隔号、短横线或下划线。姓名只用于游戏。</small></div>
 ${rename?'':`<div class="hardPick"><label><input type="radio" name="difficulty" value="0" checked><strong>标准</strong><small>起步 ¥2,600。技术复核答错会减少报酬，仍可靠实操争取三星。</small></label>
 <label><input type="radio" name="difficulty" value="1"><strong>硬核</strong><small>起步 ¥1,500。更高体力成本、更长账期、加重返工。复核答错不能满星，累计错 6 次会失业。</small></label></div>
 <label class="allTasks"><input type="checkbox" id="teachMe" ${!g&&!get('-induction',false)?'checked':''}><span>先玩新手教程 · 老街晨测<small>跟小满完成 7 步实操，随时可跳过，不影响排名。</small></span></label>
 <label class="allTasks"><input type="checkbox" id="allTasks"><span>全勤挑战 · 每章完成全部 20 项专项<small>不勾选时专项可选，分析工单不限制主线进度。</small></span></label>
 <p class="hint">${DEMO?'前三章试玩，共 60 项专项。可导出存档转入本体。':'十章生涯，共 200 项专项。'}入职后难度固定，姓名可改。${g?'确认报到后替换原生涯，保留图鉴及剧情。':''}</p>`}
 <div class="row">${b('close','取消','grow')}${b(rename?'rename':'join',rename?'保存姓名':'领取工牌 '+I('next'),'hot grow')}</div>`)
}
function confirmIdentity(rename){
 const name=$('#newName').value.trim()
 if(!validName(name))return toast('请填写 1 至 12 个符合要求的字符')
 if(rename){
  life().name=name;save();closeBox();refreshCareerUI();toast('角色姓名已更新')
 }else newGame(name,$('input[name=difficulty]:checked')?.value==='1',!!$('#allTasks')?.checked,!!$('#teachMe')?.checked)
}
function skillPanel(){
 const l=life()
 return `<section class="panel cultivate">
 <div class="ph"><h3>${I('star')} 职业专长</h3><span class="chip O">可用 ${available()} / ${credits()} 点</span></div>
 <p class="hint">每两张主线工单得 1 点。专项满 50 项、每门考试通过、无线认证、复核答对 8 次、完成全部调优训练各得 1 点。每级消耗 1 点。</p>
 <div class="skills">${skillTree.map(([label,icon,desc],i)=>`<div>
 <div class="spread"><b>${I(icon)} ${label}</b><span class="mono O">Lv.${level(i)} / 3</span></div>
 <div class="skillDots">${[1,2,3].map(n=>'<i class="'+(n<=level(i)?'full':'')+'"></i>').join('')}</div>
 <small>${desc}</small>${b('skill:'+i,level(i)>=3?'已满级':'升级 · 1 点','btnS',level(i)>=3||available()<1)}</div>`).join('')}</div>
 <div class="spread space"><span class="chip">复核正确 ${rightReviews()} / 12</span>${b('future','查看结局条件 '+I('next'),'btnS')}</div>
 </section>`
}
function upgrade(i){
 if(g.phase!=='work'||level(i)>=3||available()<1)return
 life().skills[i]++
 apply([{tech:4,ops:2},{pm:3,rel:2},{team:4,inf:2},{}][i])
 log(skillTree[i][0]+' 升至 '+level(i)+' 级。')
 save();const y=window.scrollY||0;desk('profile');window.scrollTo(0,y);chord([62,69,74]);toast(skillTree[i][0]+' · Lv.'+level(i))
}
function lifeBar(){
 const l=life()
 return `<div class="lifeBar"><b>${displayName()}</b><span>${difficulty()}</span>
 <span class="${l.stress>=70?'R':''}">压力 ${l.stress}</span><span class="${riskCount()>=2?'R':''}">风险 ${riskCount()}/3</span>
 ${b('tab:profile',I('star')+'成长 '+available(),'clean btnS')}</div>`
}
function lifeNote(){
 const l=life()
 return `<div class="notice">压力达到 70，每单多消耗 4 点健康，休整可缓解压力。团队事件每两次谋私计一次风险。累计 3 次风险、周转欠款达 ¥15,000${l.hard?'、硬核复核错 6 次或最终少于 24 星':''}，终审后可能失去岗位。</div>
 <div class="spread"><small>当前压力 ${l.stress} · 风险 ${riskCount()} · 错题 ${wrongReviews()}</small>${b('renameForm','修改姓名','btnS')}</div>`
}
// Each choice changes the current ledger and becomes evidence for a later ending.
const turningPoints=[
 ['谁来垫这趟油钱','迅达通信 · 最后一次报销','凌晨一点，老周说油费和住宿费先自己垫，回款再报。租车行催着扣押金，小满把微信余额给你看，还剩四十六块。明天有一条山区投诉路线。',
  ['留好油票，等派车单和报销确认',{day:1,cash:-350,rep:5},4,'留下书面凭据，后续可走审计路线。'],
  ['跟小满坐班车跑乡镇，自己补差价',{cash:-650,hp:-6,team:8,field:6},6,'记住没有信号的村子，开启返乡路线。'],
  ['接受无单垫资，答应先冲本月站数',{cash:-1300,rel:6},16,'缺少清单，交接后难追款。']],
 ['通宵之后，谁接下一班','联创网管 · 04:37','天快亮了，群里又发来上午八点的现场保障。昨夜工时写成了“自愿学习”。新同事不敢单独回退，客户不肯缩小割接范围。',
  ['按区交接，把回退点交给白班',{day:1,ops:6,rep:3},-15,'保住休息时间，保存交接凭据。'],
  ['和新人做一次回退演练，再下班',{hp:-6,team:9,ops:4},10,'保留带教经历，开启讲师路线。'],
  ['接下连班，省掉交接换加班补助',{cash:1200,hp:-18,rel:5},30,'短期有钱，变更责任会留在自己名下。']],
 ['蓝色轨迹和红色回款单','联创项目部 · 月末封账','分包队已经两个月没领齐工资。客户临时把抽检口径从室外改成入户，楼里又不让进。上一批轨迹被复制了两份，财务说今天不签就再等一个月。',
  ['冻结异常日志，和客户签字后返测',{cash:-1800,day:2,rep:10,pm:6},7,'保住证据链，有机会参与验收标准制定。'],
  ['先结清队伍费用，按楼栋分段复测',{cash:-3100,day:1,team:12,rel:5},10,'稳定队伍，交付和创业更有把握。'],
  ['默认重复轨迹通过，提前收奖金',{cash:2800,rep:-16},25,'后续审计会追溯。失去行业巅峰、标准和审计路线。']],
 ['最后一张编制表','菊花厂 · 年末绩效会','终审答辩已经结束。海外支援只算出勤，夜间割接不折休，客户经理却要按压缩后的单价续约。部门要裁撤一个岗位。你的汇报材料该把谁写进去？',
  ['带原始数据到复盘会，争取研发编制',{tech:5,inf:8,rep:5},8,'进入技术评审，也有机会冲击行业巅峰。'],
  ['让一线骨干一起答辩，保住培训预算',{team:9,pm:4,inf:4},-12,'有利于带队和讲师路线。'],
  ['独揽功劳，接下缺少预算的保底承诺',{cash:2200,team:-14,rep:-9},24,'个人承担目标，裁员风险上升。']]
]
function dilemma(){
 const a=act(),[title,where,story,...opts]=turningPoints[a]
 box(title,`<div class="sceneSlice">${art(artNames[a])}<span class="chip">${where}</span></div>
 <p>${story}</p><small>现金 ${cash(g.cash)}　·　健康 ${g.s.hp}　·　压力 ${life().stress}　·　风险 ${riskCount()}/3</small>
 ${opts.map(([name,change,stress,reason],i)=>b('fork:'+i,name+`<small>${delta(change)}　压力 ${signed(stress)}</small><small class="${i===2?'R':'G'}">${i===2?'风险 +1　':''}${reason}</small>`,'option')).join('')}`,true)
}
function takeFork(i){
 if(g.phase!=='crossroad'||life().forks[act()]!==-1)return
 const a=act(),[text,change,stress,reason]=turningPoints[a][i+3]
 life().forks[a]=i;apply(change);pressure(stress);log(text+'。'+reason)
 if(a===3)g.phase='select'
 else if(a===2){g.phase='exam';g.quizStep=0}
 else g.phase='gate'
 route()
}
function forkTrail(){
 return life().forks.map((i,a)=>i===-1?'':`<div class="pathStep"><b>${marks[a]}　${turningPoints[a][3+i][0]}</b><small>${turningPoints[a][3+i][3]}</small></div>`).join('')
}
Object.assign(A,{
 new:()=>registration(false),join:()=>confirmIdentity(false),renameForm:()=>registration(true),rename:()=>confirmIdentity(true),
 skill:i=>upgrade(+i),fork:i=>takeFork(+i),future:()=>chooseEnding(true)
})
