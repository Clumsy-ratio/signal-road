// Run the career tests in bundled and standalone browser-script order.
const vm=require('node:vm');
const {bundle,read}=require('./offline.cjs');
const original=read('index.html');
const packaged=bundle();
const files=[...original.matchAll(/<script src="\.\/(src\/\w+\.js)"><\/script>/g)].map(m=>m[1]);
const originals=files.map(file=>read(file));
const inlines=[...packaged.matchAll(/<script>\n'use strict';\n([\s\S]*?)\n<\/script>/g)].map(m=>m[1]);
require('node:assert').deepEqual(inlines,originals);
require('node:assert').equal(files.length,14);
require('node:assert')(!packaged.includes('./art/')&&!packaged.includes('./src/'));
const setup=`const assert=require('node:assert')
const store=new Map()
const localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}
const noop=()=>{},setTimeout=noop,setInterval=noop,clearInterval=noop,clearTimeout=noop
const el={classList:{toggle:noop},querySelector:()=>null,getContext:()=>null,style:{},focus:noop}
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
let testcount=0
function snapshot(){
 const d=JSON.parse(JSON.stringify(g));assert(valid(d),'invalid save '+d.phase+' '+d.task);testcount++;g=d;
}
let good=true
const futures=new Set()
assert.equal(ends.length,12)
assert.equal(BadgeBook.items.length,40)
assert(validName('阿澄-17'));assert(!validName('<script>'))
registration()
const branches=[[0,0,0,0],[1,1,1,1],[0,2,0,1],[2,2,2,2],[0,1,1,0],[0,0,0,0]]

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
  advance();leaveFilm();snapshot();assert.equal(g.phase,'end');assert.equal(g.ending,i)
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
g.w.route=[1,3,5];g.w.scanned=true;g.w.quiz=job()[6];submit(reviewData(0)[2])
assert.equal(g.w.tries,1)
g.w.route=[0,1,2];submit(reviewData(0)[2]);assert(medalById('rescue').open)
assert.equal(medalCount(),40);assert(valid(g));assert(!BadgeBook.update(g,gallery).length)
const legacy=JSON.parse(JSON.stringify(g));delete legacy.honors;delete legacy.life;delete legacy.retakes;delete legacy.lessons
assert(valid(legacy));BadgeBook.update(legacy,[0],true)
assert.equal(legacy.honors.earned.first,0)
const broken=JSON.parse(JSON.stringify(g));broken.life.name='<img>';assert(!valid(broken))
const bad=JSON.parse(JSON.stringify(g));bad.honors.title='<untrusted>';assert(!valid(bad))
assert.equal(BadgeBook.merge(legacy.honors,g.honors).labs.length,3)
loadCareer({game:legacy,gallery:[0]});assert.equal(medalCount(),40);assert.equal(heroName(),'林川')
assert(valid(g));assert.equal(life().legacy,true)
for(const item of BadgeBook.items){showMedal(item.id)}
console.log('All 40 achievements verified, including training, rework and v1.0 migration')
`,context);

