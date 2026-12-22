'use strict';
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const assert = require('node:assert/strict');
const {once}=require('node:events');
const {randomBytes}=require('node:crypto');
const badges=require('../docs/src/badges.js');
const {openGame}=require('../server/server.cjs');
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'road-test-'));
const password=randomBytes(20).toString('hex');
const snapshot={game:{version:1,task:0,day:2,phase:'result',s:{tech:13,field:15,ops:1,pm:2,rel:20,rep:15,hp:89,team:15,inf:0},cash:3512,debt:0,
record:[{id:0,stars:3,correct:true,days:1,earned:1100,cost:188,due:0,benefit:{tech:5},metrics:[],values:[2,1,54]}],
log:[],extra:[],recv:[],past:[],decisions:[],contract:1,event:0,ending:-1,cert:false,
w:{period:0,route:[0,1,2],v:[],quiz:1,tries:0,scanned:true,trained:false}},gallery:[0]};
async function test(mode){
 const start=async()=>{
   const {server,setup}=openGame({mode,dir:folder,origin:'https://road.test'});
   server.listen(0,'127.0.0.1');await once(server,'listening');
   return {server,setup,prefix:'http://127.0.0.1:'+server.address().port};
 };
 let instance=await start();
 const close=async()=>{const s=instance.server;s.close();s.closeAllConnections();await once(s,'close')};
 async function client(url,cookie='',body=null,code=200){
   const headers={cookie,origin:'https://road.test','Content-Type':'application/json','X-Road-Client':'1'};
   const res=await fetch(instance.prefix+url,{method:body?'POST':'GET',headers,body:body?JSON.stringify(body):null,redirect:'manual'});
   const buf=Buffer.from(await res.arrayBuffer());
   assert.equal(res.status,code,url+' '+buf.toString().slice(0,128));
   return {cookie:res.headers.get('set-cookie')?.split(';')[0],data:url.startsWith('/api/')?JSON.parse(buf):buf};
 }
 try{
   assert((await client('/api/state')).data.first);
   await client('/play/','',null,303);
   await client('/play/src/main.js','',null,401);
   const admin={name:'本机站主',password};
   const a=(await client('/api/setup','',{...admin,setup:instance.setup})).cookie;
   assert(a);
   const user=(await client('/api/state',a)).data.user;
   assert.equal(user.admin,1);
   const uid=user.uid;
   const html=(await client('/play/',a)).data.toString();
   assert(html.includes('/sync.js')&&html.includes(uid)&&!html.includes('<script>boot()'));
   for(const item of html.matchAll(/(?:href|src)="\.\/([^"]+)"/g)){
     const f=item[1];assert((await client('/play/'+f,a)).data.equals(fs.readFileSync(path.resolve(__dirname,'../docs',f))));
   }
   const otherDevice=(await client('/api/login','',admin)).cookie;
   const write={uid,rev:0,data:snapshot};
   assert.equal((await client('/api/save',a,write)).data.rev,1);
   await client('/api/save',otherDevice,write,409);
   assert.deepEqual((await client('/api/save',otherDevice)).data.data,snapshot);
   await client('/api/save',a,{uid,rev:1,data:{}},400);
   const upgraded=structuredClone(snapshot);
   assert.deepEqual(badges.update(upgraded.game,upgraded.gallery,true).map(m=>m.id),['first']);
   upgraded.game.trail={marks:Array(200).fill(0),certs:[-1,-1,-1],paper:null,office:Array(10).fill(-1),evenings:Array(10).fill(-1),all:false};
   upgraded.game.trail.marks[1]=3;upgraded.game.trail.office[0]=0;upgraded.game.trail.evenings[0]=1;
   upgraded.game.honors.title='first';upgraded.game.honors.pin='streak';
   upgraded.game.journey={devices:[0,1],rides:[0,1,3],kit:1,ride:1,contacts:[1,0,0,0,0,0],called:[0,-1,-1,-1,-1,-1],tickets:Array(50).fill(-1),samples:Array(50).fill(0),alerts:Array(22).fill(-1),live:null,minutes:23,spent:720,assists:0};
   upgraded.game.journey.samples[0]=8;upgraded.game.journey.tickets[0]=2;
   upgraded.gallery.push(29);
   const bad=structuredClone(upgraded);
   bad.game.journey.ride=5;
   await client('/api/save',a,{uid,rev:1,data:bad},400);
   bad.game.journey=structuredClone(upgraded.game.journey);
   bad.game.trail.marks.pop();
   await client('/api/save',a,{uid,rev:1,data:bad},400);
   bad.game.trail=structuredClone(upgraded.game.trail);
   bad.game.honors.earned.unknown=42;
   await client('/api/save',a,{uid,rev:1,data:bad},400);
   bad.game.honors=structuredClone(upgraded.game.honors);bad.game.honors.labs=[0,0];
   await client('/api/save',a,{uid,rev:1,data:bad},400);
   assert.equal((await client('/api/save',a,{uid,rev:1,data:upgraded})).data.rev,2);
   assert.deepEqual((await client('/api/save',otherDevice)).data.data,upgraded);
   await client('/api/save',otherDevice,{...write,rev:1},409);
   const player={name:'实习工程师',password};
   if(mode==='private'){
      await client('/api/register','',player,403);
      await client('/api/ranking',a,{uid,enabled:true},403);
   }else{
      const b=(await client('/api/register','',player)).cookie;
      const s=(await client('/api/state',b)).data;
      assert(!s.members&&s.user.admin===0&&s.user.revision===0);
      await client('/api/signup',b,{uid:s.user.uid,enabled:false},403);
      await client('/api/save',b,write,403);
      await client('/api/save',b,{...write,uid:s.user.uid});
      assert.equal((await client('/api/state',a)).data.ranks.length,0);
      await client('/api/ranking',b,{uid:s.user.uid,enabled:true});
      assert.equal((await client('/api/state',a)).data.ranks[0].stars,3);
      await client('/api/signup',a,{uid,enabled:false});
      await client('/api/register','',{name:'新员工',password},403);
      await client('/api/member',a,{uid,target:s.user.uid,enabled:false});
      await client('/api/save',b,null,401);
      await client('/api/member',a,{uid,target:s.user.uid,enabled:true});
      await client('/api/login','',player);
   }
   await client('/api/logout',a,{uid});
   await client('/api/save',a,null,401);
   await close();instance=await start();
   assert(!instance.setup);
   const newCookie=(await client('/api/login','',admin)).cookie;
   assert.deepEqual((await client('/api/save',newCookie)).data.data,upgraded);
   console.log(mode,'OK');
 }finally{await close()}
}
(async()=>{try{await test('private');await test('online')}finally{fs.rmSync(folder,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exitCode=1});
