// Run the career tests in bundled and standalone browser-script order.
const vm=require('node:vm');
const {bundle,read}=require('./offline.cjs');
const original=read('index.html');
const packaged=bundle();
const files=[...original.matchAll(/<script src="\.\/(src\/\w+\.js)"><\/script>/g)].map(m=>m[1]);
const originals=files.map(file=>read(file));
const inlines=[...packaged.matchAll(/<script>\n'use strict';\n([\s\S]*?)\n<\/script>/g)].map(m=>m[1]);
require('node:assert').deepEqual(inlines,originals);
require('node:assert').equal(files.length,28);
require('node:assert')(!packaged.includes('./art/')&&!packaged.includes('./src/'));
const setup=`const assert=require('node:assert')
const store=new Map()
const localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}
let clock=0,tickRoad=null
const noop=()=>{},setTimeout=fn=>fn(),setInterval=fn=>{tickRoad=fn;return 1},clearInterval=()=>{tickRoad=null},clearTimeout=noop
const performance={now:()=>clock},innerWidth=1024
const el={classList:{toggle:noop},querySelector:()=>null,getContext:()=>null,getBoundingClientRect:()=>({top:0}),style:{},focus:noop}
const els=new Map()
const document={querySelector:s=>{if(!els.has(s))els.set(s,{...el});return els.get(s)},querySelectorAll:()=>[],addEventListener:noop,documentElement:el,body:el},window={scrollTo:noop}
let seed=72
Math.random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
`;
const context=vm.createContext({require,console});
vm.runInContext(setup,context);
for (let i=0;i<files.length;i++)vm.runInContext("'use strict';\n"+originals[i],context,{filename:files[i]});
const tests=`
const strategies=[[0,1,2],[1,2,3],[2,4,5],[2,160,1],[4,2,0],[30,1,1],[3,0,50],[4,1,70],[4,1,90],[3,2,1,1],[2,3,3,3],[3,3,3,3]]
let checkedFinishes=0,standardClear
function verifyFinish(){
 const score=FinishRules.score(FinishRules.proof(g))
 assert(score,'Bad clear '+JSON.stringify(FinishRules.proof(g)))
 assert.deepEqual([score.stars,score.checks,score.days,score.ending],[total(),rightReviews(),g.day,g.ending])
 if(!standardClear&&score.division===0)standardClear=JSON.stringify({game:g,gallery})
 checkedFinishes++
}
let testcount=0
function snapshot(){
 const d=JSON.parse(JSON.stringify(g));assert(valid(d),'invalid save '+d.phase+' '+d.task);testcount++;g=d;
}
let good=true
const futures=new Set()
assert.equal(ends.length,18)
assert.equal(BadgeBook.items.length,46)
assert(validName('阿澄-17'));assert(!validName('<script>'))
registration()
const branches=[[0,0,0,0],[1,1,1,1],[0,2,0,1],[2,2,2,2],[0,1,1,0],[0,0,0,0]]

function clearPrerequisites(){
 const c=chapter(),t=trail(),ex=chapterExam(c);t.office[c]=0
 t.marks.fill(3,c*20,c*20+quota(c));if(ex!==-1)t.certs[ex]=8
}

function testPlay(fail=false,contract=1,number=0){
 newGame('江海'+number,number%2===1)
 assert.equal(heroName(),'江海'+number)
 const chosen=branches[number%branches.length]
 for(let id=0;id<12;id++){
 assert.equal(g.task,id);assert.equal(g.phase,'show')
 snapshot();while(film)advance();assert.equal(g.phase,'work')
 filesPage();finPage();profilePage();chooseEnding(true)
 if(available()>0)upgrade(+(level(0)>=2))
 assert(available()>=0)

 if(g.s.hp<30)resting()
 const field=id<3
 if(field){g.w.route=strategies[id].slice();g.w.scanned=true;g.w.period=id}
 else g.w.v=strategies[id].slice()
 let best=sim();if(!best.perfect){console.log('BAD OPTIMUM',id,JSON.stringify(best));good=false}
 if(fail){
 if(field){g.w.route=[0,3,5];g.w.period=(id+1)%3}
 else g.w.v=configs().map(y=>y[2])
 }
 if(number%2){if(g.s.hp>=5&&g.cash>=500)A.train(id%4)}
 g.w.quiz=(job()[6]+(fail?1:0))%3
 snapshot()
 if(g.s.hp<sim().hp)resting()
 const pick=(reviewData(id)[2]+Number(fail))%3
 clearPrerequisites()
 checkQuestion();submit(pick)
 while(g.phase==='work'){
  assert(fail);assert(g.w.tries<=2);snapshot()
  if(g.s.hp<sim().hp)resting()
  submit(pick)
 }
 assert.equal(g.record[id].review,!fail)
 if(fail)assert.equal(g.record[id].retries,life().hard?2:1)
 assert.equal(g.phase,'result')
 snapshot()
 if(!fail)assert.equal(g.record.at(-1).stars,3)
 after();snapshot()
 if(g.phase==='crossroad'){
  takeFork(chosen[act()]);snapshot()
 }

 if(g.phase==='exam'){if(fail)sit(1);for(let i of [0,1,2]){sit(i);snapshot()}}
 if(g.phase==='event'||g.phase==='gate')decision(id===5?contract:(number+id)%2)
 }
 snapshot();assert.equal(g.phase,'select');assert(g.cert&&g.record.length===12)
 let opts=requirements().map(x=>x[0])
 if(number===0)console.log('run',fail,contract,g.day,g.cash,g.debt,g.s,opts)
 if(fail&&life().hard){assert(opts[6]);assert(!opts[5]);assert(!opts[4])}
 if(!fail&&number===0)assert(opts[5])
 if(!fail&&number===3){assert(opts[6]);assert(!opts[5])}
 if(!fail&&number===1){assert(opts[7]);assert(opts[8]);assert(!opts[9])}
 if(!fail&&number===0)assert(opts[9])
 for(let i=0;i<ends.length;i++){
 if(opts[i]){
  futures.add(i);A.end(i);if(i===PORTAL){assert(!film);A.portalYes()}
  advance();leaveFilm();snapshot();assert.equal(g.phase,'end');assert.equal(g.ending,i);verifyFinish()
  if(i===PORTAL){
   A.realm();assert.equal(realmBoard(),false);A.crystal(0,1);A.crystal(1,1);A.crystal(1,1)
   A.crystal(1,0);A.crystal(2,0);assert.equal(realmBoard(),true);A.realmWin();assert(life().otherworld)
  }
  home();route();A.rethink()
 }
 }
 assert.equal(g.phase,'select')
}
for(let i=0;i<9;i++){testPlay(false,i%3,i);testPlay(true,i%3,i)}
assert(good);console.log('Saves verified',testcount,'Gallery',gallery.length);assert.equal(futures.size,12,JSON.stringify([...futures]));assert.equal(gallery.length,24)
assert.equal(Array.from({length:24},(_,i)=>story(i).length-2).reduce((sum,n)=>sum+n,0),78);
`;
vm.runInContext(tests,context,{filename:'careers.cjs'});

vm.runInContext(`
assert.equal(medalCount(),38,JSON.stringify(medalList().filter(m=>!m.open).map(x=>x.id)))
A.badges();A.medal('first');A.setMedal('first');assert.equal(g.honors.title,'first')
newGame();leaveFilm();A.setMedal('lab');assert.equal(g.honors.pin,'lab')
const beforeTraining=[g.day,g.cash,g.s.hp,g.record.length]
for(const [i,v] of [[0,[4,2,0]],[1,[9,0,0]],[2,[2,1,-2]]]){
 openLab(i);assert.equal(submitLab(),false);labState.v=v;assert(submitLab());assert(submitLab())
 assert.equal(g.honors.labs.length,i+1)
}
assert.equal(g.honors.pin,'')
assert.deepEqual(beforeTraining,[g.day,g.cash,g.s.hp,g.record.length])
clearPrerequisites()
g.w.route=[1,3,5];g.w.scanned=true;g.w.quiz=job()[6];submit(reviewData(0)[2])
assert.equal(g.w.tries,1)
g.w.route=[0,1,2];submit(reviewData(0)[2]);assert(medalById('rescue').open)
assert.equal(medalCount(),40);assert(valid(g));assert(!BadgeBook.update(g,gallery).length)
const legacy=JSON.parse(JSON.stringify(g));delete legacy.honors;delete legacy.journey;delete legacy.trail;delete legacy.life;delete legacy.retakes;delete legacy.lessons
assert(valid(legacy));BadgeBook.update(legacy,[0],true)
assert.equal(legacy.honors.earned.first,0)
const broken=JSON.parse(JSON.stringify(g));broken.life.name='<img>';assert(!valid(broken))
const bad=JSON.parse(JSON.stringify(g));bad.honors.title='<untrusted>';assert(!valid(bad))
assert.equal(BadgeBook.merge(legacy.honors,g.honors).labs.length,3)
loadCareer({game:legacy,gallery:[0]});assert.equal(medalCount(),40);assert.equal(heroName(),'林川')
assert(valid(g));assert.equal(life().legacy,true)
for(const item of BadgeBook.items){showMedal(item.id)}
console.log('Original 40 achievements verified, including training, rework and v1.0 migration')
`,context);


// Exercise the public demo and transfer the actual saved run into the full game.
// No chapter progress is pre-filled in these playthroughs.
const demo=bundle(true)
require('node:assert')(!demo.includes('// FULL_EDITION')&&!demo.includes('共享架构定界'))
const runChapters=`
const n=chapterCap*20
assert.equal(dispatches.length,n)
for(const key of ['title','text','id'])assert.equal(new Set(dispatches.map(x=>x[key])).size,n)
assert.equal(new Set(exams.flatMap(e=>e[2].map(q=>q[0]))).size,24)
for(const x of dispatches){
 assert(x.title&&x.text&&x.why&&x.opts.every(Boolean))
 assert.equal(x.opts.length,{'?':3,'#':2,'>':3,'+':4}[x.type])
 assert.equal(new Set(x.opts).size,x.opts.length)
 if(x.type==='#')assert(Number.isFinite(Number(x.opts[0])))
}
function solveCase(x){
 A.case(x.id)
 assert(dialog.innerHTML.includes(x.title))
 if(x.type==='#')$('#answerNumber').value=x.opts[0]
 else for(const p of x.type==='>'?[0,1,2]:x.type==='+'?[1,0]:[0])A.pickCase(p)
 assert(A.caseDone())
 if(journey().live){A.caseCall();A.respond(0)}
 assert(trail().marks[x.id]>0)
}
function doChapters(first,last,strategies,regional=false){
 for(let id=first;id<last;id++){
  assert.equal(g.task,id);assert.equal(mode,'film')
  leaveFilm();assert.equal(g.phase,'work')
  const c=chapter(),t=trail(),ex=chapterExam(c)
  assert.equal(c,jobChapter[id])
  if(regional){
   const state=journey()
   assert.equal(geoLevel(),Math.floor(c/2));assert.equal(places.filter(p=>siteUnlocked(p.id)).length,(c+1)*5)
   for(let i=0;i<crew.length;i++)if(crew[i][2]<=c&&state.called[i]!==c&&state.contacts[i]<3){
    A.contacts();A.talk(i);A.reply(i,0)
    const after=JSON.stringify(g);A.reply(i,0);assert.equal(after,JSON.stringify(g))
   }
   A.atlas();assert(dialog.innerHTML.includes(districts[geoLevel()][1]))
   for(const p of places.filter(x=>x.ch===c)){
    if(state.samples[p.id])continue
    if(g.s.hp<35)resting()
    const old=totalCases()
    A.visit(p.id);A.survey(p.id)
    assert(state.samples[p.id]>0);assert.equal(state.tickets[p.id],-1)
    A.inbox();A.ticket(p.id);A.plan(p.id);A.plan(p.id);A.plan(p.id)
    assert.equal(state.tickets[p.id],2);assert.equal(zoneStatus(p.id),'已核验')
    const money=g.cash;A.survey(p.id);A.ticket(p.id);assert.equal(g.cash,money)
    assert.equal(totalCases(),old);assert(valid(g))
   }
   if(id===2)A.equip(1,4,-1)
   if(id===7)for(const k of [1,2,3])A.equip(0,k,-1)
   closeBox()
  }
  if(t.office[c]===-1){
   A.dispatch();assert(dialog.innerHTML.includes(chapterNames[c]))
   A.filterCase(1);A.filterCase(2);A.filterCase(0)
   assert(pendingChapter());A.question()
   assert(dialog.innerHTML.includes('任务中心'))
   const rows=dispatches.filter(x=>x.ch===c)
   assert.equal(rows.length,20)
   if(!c){
    const x=rows[0];openCase(0);A.pickCase(2);assert(!A.caseDone())
    assert.equal(t.marks[0],-1)
    solveCase(x);assert.equal(t.marks[0],2)
    const money=g.cash;solveCase(x);assert.equal(money,g.cash)
    assert.equal(totalCases(),1)
   }
   for(const x of rows)if(!t.marks[x.id])solveCase(x)
   assert.equal(completeCount(c),20)
   assert.equal(pendingChapter(),'待处理团队事件')
   A.dispatch();A.office();A.officePick(c%2)
   const balance=g.cash;A.officePick(2);assert.equal(g.cash,balance)
   if(ex>=0){
    assert(pendingChapter().includes('考试'));A.papers()
    if(!ex){
     for(let i=0;i<8;i++){A.paper(ex);A.gradePaper(2)}
     assert(!examPassed(ex));const before=g.day;A.paper(ex);assert.equal(g.day,before+1)
    }
    for(let i=0;i<8;i++){
     A.paper(ex);assert.equal(t.paper.n,i);A.gradePaper(0)
     assert(valid(JSON.parse(JSON.stringify(g))))
     if(i===3){closeBox();A.papers()}
    }
    assert(examPassed(ex));assert.equal(t.certs[ex],8)
   }
   A.social();A.relax(c%2);assert.equal(t.evenings[c],c%2)
   const cashNow=g.cash;A.relax(c%2);assert.equal(g.cash,cashNow)
   assert(valid(g))
  }
  assert.equal(pendingChapter(),'')
  closeBox()
  if(id<3){
   g.w.route=strategies[id].slice();g.w.period=id
   if(regional){
    A.bigField();A.bigDrive();clock+=5000;tickRoad()
    assert.equal(journey().live.step,'road')
    assert(valid(g));route();assert(dialog.innerHTML.includes('紧急来电'))
    A.respond(trust(hotCalls[id][4])?2:0);clock+=5000;tickRoad()
    assert(g.w.scanned);assert(!journey().live)
   }else g.w.scanned=true
  }
  else g.w.v=strategies[id].slice()
  if(g.s.hp<sim().hp)resting()
  assert(sim().perfect)
  if(regional&&id>2){
   listenPlan()
   if(journey().live){assert.equal(journey().live.step,'plan');A.respond(trust(hotCalls[id][4])?2:0)}
  }
  A.question();if(journey().live)A.respond(regional&&trust(hotCalls[id][4])?2:0);A.answer(job()[6]);A.submit();A.review(reviewData(id)[2])
  assert.equal(g.phase,'result');assert(valid(g))
  A.after()
  if(g.phase==='crossroad')A.fork(0)
  if(g.phase==='exam')for(const k of [0,1,2])A.exam(k)
  if(g.phase==='gate'||g.phase==='event')A.decision(0)
  assert(valid(g))
 }
}
`
const web=vm.createContext({require,console})
vm.runInContext(setup,web)
for(const m of demo.matchAll(/<script>\n'use strict';\n([\s\S]*?)\n<\/script>/g))vm.runInContext(m[1],web)
web.strategies=JSON.parse(vm.runInContext('JSON.stringify(strategies)',context))
vm.runInContext(runChapters+`
assert(DEMO);assert.equal(chapterCap,3)
newGame('长桥测试',true,true)
doChapters(0,3,strategies)
assert.equal(mode,'demo');assert(!film);assert.equal(g.task,3);assert.equal(totalCases(),60)
assert(root.innerHTML.includes('导出存档'));assert(root.innerHTML.includes('第 4 章'))
A.home();A.resume();assert.equal(mode,'demo')
A.gallery();assert(!dialog.innerHTML.includes('replay:3'));A.close()
A.dispatch();assert(!dialog.innerHTML.includes('ch:3'));A.returnDesk()
A.replay(3);assert.equal(mode,'demo');assert(!film)
console.log('Legacy demo verified, 3 chapters with 60 distinct orders and a transferable save')
`,web)
context.demoSave=vm.runInContext('JSON.stringify({game:g,gallery})',web)
vm.runInContext(runChapters+`
assert(!DEMO);assert.equal(chapterCap,10)
loadCareer(JSON.parse(demoSave))
assert.equal(heroName(),'长桥测试');assert.equal(mode,'film');assert.equal(chapter(),3)
assert.equal(totalCases(),60);assert(trail().all)
doChapters(3,12,strategies)
assert.equal(totalCases(),200);assert.equal(g.phase,'select');assert(valid(g))
assert.equal(trail().certs.join(','),'8,8,8')
assert.equal(trail().office.filter(x=>x>=0).length,10)
A.end(4);leaveFilm();assert.equal(g.phase,'end');verifyFinish()
A.dispatch();A.ch(0);solveCase(dispatches[1]);A.returnDesk();assert.equal(mode,'end')
const invalidTrail=JSON.parse(JSON.stringify(g));invalidTrail.trail.marks.pop();assert(!valid(invalidTrail))
newGame('轮班',false,false);leaveFilm()
assert.equal(quota(0),4);assert.equal(quota(9),13)
trail().office[1]=2;A.officePick(2);assert.equal(riskCount(),1)
newGame('硬核',true,false);assert.equal(quota(0),11);assert.equal(quota(9),20)
console.log('Transfer, 10 chapters, 200 distinct orders, 3 exams, office politics, bar, SPA and difficulty checks passed')
`,context)


vm.runInContext(`
assert.equal(places.length,50)
for(const field of ['name','evidence','cause','action','check'])assert.equal(new Set(places.map(x=>x[field])).size,50)
assert.equal(hotCalls.length,22)
newGame('测量员',false,false);leaveFilm()
assert(!siteUnlocked(5));assert(siteUnlocked(4))
A.officePick(0);assert(!pendingChapter());assert.equal(totalCases(),0)
A.ticket(0);A.plan(1);A.undoPlan();A.plan(0);A.plan(1);A.plan(2);assert.equal(journey().tickets[0],0)
A.ticket(0);A.plan(0);A.plan(0);A.plan(0);assert.equal(journey().tickets[0],1)
assert.equal(totalCases(),0);assert.equal(surveyCount(),0)
let balanceBefore=g.cash
A.equip(1,5,-1);assert.equal(g.cash,balanceBefore)
g.w.route=[0,1,2];const baseTrip=routePlan()
A.gear(0);A.equip(0,1,-1);assert(routePlan().minutes<baseTrip.minutes)
assert(tripSpeed(routePlan())<tripSpeed(baseTrip));assert.equal(g.cash,balanceBefore-720)
A.equip(0,1,-1);assert.equal(g.cash,balanceBefore-720)
assert(travelPlan(20,3,1,4).minutes<travelPlan(20,3,1,1).minutes)
assert(travelPlan(2,3,0,1).minutes<travelPlan(2,3,0,4).minutes)
const invalidAsset=JSON.parse(JSON.stringify(g))
invalidAsset.journey.ride=5;assert(!valid(invalidAsset))
newGame('踏遍山河',true,true)
doChapters(0,12,strategies,true)
assert.equal(g.phase,'select');assert.equal(geoReach(),5)
assert.equal(surveyCount(),50);assert.equal(solvedCount(),50);assert.equal(totalCases(),200)
assert(regionalRules().every(r=>r[0]),JSON.stringify(regionalRules()))
assert.equal(journey().alerts.filter(x=>x>=0).length,22);assert(valid(g))
for(let i=12;i<18;i++){
 assert(requirements()[i][0]);A.end(i)
 while(film)advance()
 assert.equal(g.ending,i);assert.equal(g.phase,'end');verifyFinish()
 assert(root.innerHTML.includes(ends[i][0]));assert(valid(g));A.rethink()
}
assert.equal(medalCount(),46);assert.equal(gallery.length,30)
assert.equal(Array.from({length:30},(_,i)=>story(i).length-2).reduce((s,n)=>s+n,0),96)
console.log('Verified 50 surveys and incident reports, 22 calls, 6 partners, shop, 18 endings, 46 medals and 96 shots')
`,context);

vm.runInContext(`
assert.deepEqual(ends.map(x=>x[0]),FinishRules.endings)
assert(checkedFinishes>40)
console.log('Server scoring matched '+checkedFinishes+' real end screens')
const immutable=JSON.stringify({g,gallery})
function practice(){
 A.learnPick(0,0);assert(dialog.innerHTML.includes('客流'))
 A.learnPick(0,1);A.learnPoint(2);assert(dialog.innerHTML.includes('先去街口'))
 A.learnPoint(0);A.learnReset();for(const n of [0,1,2])A.learnPoint(n)
 A.learnRide(0);assert(dialog.innerHTML.includes('超出窗口'))
 A.learnRide(3);assert(dialog.innerHTML.includes('超过经费'))
 A.learnRide(1);A.learnSample(0);assert(dialog.innerHTML.includes('更小'))
 A.learnSample(1);A.learnPick(4,0);A.learnPick(4,1)
 A.learnPick(5,1);A.learnPick(5,0);A.learnPick(6,0);A.learnPick(6,2)
 assert(dialog.innerHTML.includes('实训通过'));assert(get('-induction',false))
}
home();A.tutorial();practice();A.learnAgain();A.learnExit()
assert.equal(JSON.stringify({g,gallery}),immutable)
g=null;A.tutorial();practice();A.learnDone()
assert(dialog.innerHTML.includes('入职登记'));assert.equal(g,null)
newGame('入职演练',false,false,true);assert(!film);A.learnExit();assert(film);leaveFilm()
const day1=JSON.stringify(g);A.tutorial();practice();A.learnDone()
assert.equal(JSON.stringify(g),day1);assert.equal(mode,'desk')
newGame('硬核新人',true,true,true);practice();A.learnDone();assert(film);leaveFilm()
assert.equal(g.cash,1500);assert.equal(g.day,1);assert.equal(g.s.hp,100);assert.equal(g.record.length,0)
assert(!FinishRules.score(FinishRules.proof(g)))
assert.equal(FinishRules.division(g),3)
A.ranking();assert(dialog.innerHTML.includes('非公共排行榜'))
assert(!dialog.innerHTML.includes('保存本机最佳成绩'))
const oldCareer=JSON.parse(standardClear)
g=oldCareer.game;const validScore=FinishRules.score(FinishRules.proof(g));assert(validScore)
A.ranking();assert(dialog.innerHTML.includes('保存本机最佳成绩'))
A.localRankSave();assert.deepEqual(get('-local-clear-best',{})[validScore.division],validScore)
assert(dialog.innerHTML.includes('本机最佳已保存'))
A.ranking();assert(dialog.innerHTML.includes('四组个人最佳'));assert(!dialog.innerHTML.includes('保存本机最佳成绩'))
assert(!dialog.innerHTML.includes('chatgpt.site'));assert.equal(JSON.stringify(g),JSON.stringify(oldCareer.game))
console.log('Tutorial and local best verified, with no external network access')
const saveBeforeForum=JSON.stringify({g,gallery})
A.forum();assert(dialog.innerHTML.includes('官方留言区'));assert(dialog.innerHTML.includes('/issues/1'))
A.forumCompose();assert(dialog.innerHTML.includes('反馈内容'));assert(dialog.innerHTML.includes('GitHub 登录'))
const feedbackURL=PlayerForum.makeURL({category:'玩法建议',title:'地图与任务',body:'建议增加道路巡测。<script>test</script>'})
assert(feedbackURL.startsWith('https://github.com/Clumsy-ratio/signal-road/issues/new?'))
assert(feedbackURL.includes('%5B%E7%8E%A9%E5%AE%B6%E5%8F%8D%E9%A6%88%5D'))
assert(feedbackURL.includes('%3Cscript%3E'));assert(!feedbackURL.includes('<script>'))
assert.throws(()=>PlayerForum.makeURL({category:'玩法建议',title:'',body:'测试'}))
assert(PlayerForum.issueLike({number:1,title:'[玩家反馈]建议'}));assert(!PlayerForum.issueLike({number:1,title:'[玩家反馈]PR',pull_request:{}}))
assert.equal(JSON.stringify({g,gallery}),saveBeforeForum)
console.log('Player forum, safe prefilled issue links and career isolation verified')
`,context)
module.exports=JSON.parse(vm.runInContext('standardClear',context))
