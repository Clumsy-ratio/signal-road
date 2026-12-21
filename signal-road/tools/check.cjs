// Run the career tests in bundled and standalone browser-script order.
const vm=require('node:vm');
const {bundle,read}=require('./offline.cjs');
const original=read('index.html');
const packaged=bundle();
const files=[...original.matchAll(/<script src="\.\/(src\/\w+\.js)"><\/script>/g)].map(m=>m[1]);
const originals=files.map(file=>read(file));
const inlines=[...packaged.matchAll(/<script>\n'use strict';\n([\s\S]*?)\n<\/script>/g)].map(m=>m[1]);
require('node:assert').deepEqual(inlines,originals);
require('node:assert').equal(files.length,7);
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
function testPlay(fail=false,contract=1,number=0){
 newGame()
 for(let id=0;id<12;id++){
 assert.equal(g.task,id);assert.equal(g.phase,'show')
 snapshot();while(film)advance();assert.equal(g.phase,'work')
 filesPage();finPage();profilePage()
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
 submit()
 if(g.phase==='work'){assert(fail);assert.equal(g.w.tries,1);snapshot();submit()}
 assert.equal(g.phase,'result')
 snapshot()
 if(!fail)assert.equal(g.record.at(-1).stars,3)
 after();snapshot()
 if(g.phase==='exam'){if(fail)sit(1);for(let i of [0,1,2]){sit(i);snapshot()}}
 if(g.phase==='event'||g.phase==='gate')decision(id===5?contract:(number+id)%2)
 }
 snapshot();assert.equal(g.phase,'select');assert(g.cert&&g.record.length===12)
 let opts=requirements().map(x=>x[0])
 if(number===0)console.log('run',fail,contract,g.day,g.cash,g.debt,g.s,opts)
 for(let i=0;i<5;i++){
 if(opts[i]){A.end(i);advance();leaveFilm();snapshot();assert.equal(g.phase,'end');home();route();A.rethink()}
 }
 assert.equal(g.phase,'select')
}
for(let i=0;i<9;i++){testPlay(false,i%3,i);testPlay(true,i%3,i)}
assert(good);console.log('Saves verified',testcount,'Gallery',gallery.length);assert(gallery.length===17)
assert.equal(Array.from({length:17},(_,i)=>story(i).length-2).reduce((sum,n)=>sum+n,0),54);
`;
vm.runInContext(tests,context,{filename:'careers.cjs'});
