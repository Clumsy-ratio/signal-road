// Illustrated after-hours road, the transition, and the floating islands.
function realmFX(kind,t,w,h){
 const sky=cx.createLinearGradient(0,0,0,h)
 sky.addColorStop(0,'#090b2b');sky.addColorStop(.5,kind==='truck'?'#29405b':'#4c4389')
 sky.addColorStop(1,kind==='truck'?'#10192a':'#c98487');rect(0,0,w,h,sky)
 for(let i=0;i<115;i++)dot(rand(12+i)*w,rand(42+i)*h*.7,rand(i)*1.4+.28,'#fffaddb8')
 if(kind==='truck'){
  for(let j=0;j<34;j++){
   const x=j*w/34,y=h*(.36+rand(j)*.21)
   rect(x,y,w/34+1,h*.69-y,'#112239')
   for(let k=0;k<4;k++)rect(x+3,y+6+k*10,w/100,3,rand(j+k)>.56?'#ffc17690':'#8dbde344')
  }
  rect(0,h*.61,w,h*.41,'#081523')
  for(let i=0;i<14;i++)rect(i*w/14,h*.68,w/25,3,'#ffdf9595')
  const u=Math.min(1,t/3.5),scale=Math.min(w/486,h/405)
  cx.save();cx.translate(w*(1.48-1.02*u),h*.59);cx.scale(scale,scale)
  const dark='#0a1425',gold='#ef993d'
  rect(-153,-20,305,26,'#243647')
  poly([-28,-108,167,-108,143,-25,-15,-25],'#ad6b2e')
  for(let j=0;j<5;j++)line(-5+j*34,-101,3+j*34,-32,'#ffc15d',6)
  line(-30,-110,172,-110,'#ffbf59',7)
  poly([-154,-20,-154,-54,-128,-116,-48,-116,-33,-10,-152,-10],gold)
  poly([-144,-56,-123,-108,-64,-108,-64,-56],'#16344c')
  line(-106,-100,-126,-64,'#537693',5);rect(-161,-13,94,13,dark)
  rect(-154,-39,30,9,'#fff7c7')
  poly([-154,-39,-440,-61,-440,32,-154,-30],'#fff4b651')
  for(let x of [-108,56,113]){
   dot(x,0,25,'#020819');dot(x,0,14,'#576779');dot(x,0,7,dark)
   for(let k=0;k<5;k++)dot(x+10*Math.cos(k*tau/5-t*8),10*Math.sin(k*tau/5-t*8),1.7,'#dfdfe6')
  }
  cx.restore()
  cx.globalAlpha=pref.reduce?.12:clamp((t-2.6)*.86,0,.95);rect(0,0,w,h,'#e1f5ff')
  return
 }
 if(kind==='rift'){
  const x=w*.5,y=h*.444,z=Math.max(h,w)
  for(let i=0;i<140;i++){
   const r=(rand(i)*1.1+t*.34)%1,a=rand(i+99)*tau+t*.3
   line(x+r*r*z*Math.cos(a),y+r*r*z*Math.sin(a),x+r*r*z*.78*Math.cos(a),y+r*r*z*.78*Math.sin(a),i%2?'#b6ecff98':'#ffcf9990',.5+r*2)
  }
  for(let k=0;k<7;k++)dot(x,y,(.8+.06*Math.sin(t+k))*Math.min(w,h)*(.045+k*.025),'#93efffaa',1+k*.28)
  dot(x,y,13+Math.sin(t*3)*2,'#f8fffd');return
 }
 const moon=w*.73
 dot(moon,h*.27,Math.min(w,h)*.12,'#fdf4ca');dot(moon-14,h*.25,Math.min(w,h)*.099,'#5e528d')
 for(let i=0;i<8;i++){
  let x=(w*(rand(i+4)+.12)+t*4)%(w+150)-75,y=h*(.27+rand(i+68)*.39)
  poly([x-63,y,x-32,y+24,x-20,y+65,x+7,y+26,x+42,y+8,x+59,y],'#38355a')
 }
 const pts=[[.16,.59,.65],[.5,.49,1],[.83,.58,.7]]
 const z=Math.min(w/650,h/480,1.7)
 for(const [j,[xx,yy,size]] of pts.entries()){
  const x=w*xx,y=h*yy+Math.sin(t+j)*5*z,s=z*size
  if(j>0){
   const xx0=w*pts[j-1][0],yy0=h*pts[j-1][1]-pts[j-1][2]*z*94
   line(xx0,yy0,x,y-94*s,'#f5cb87ab',2)
   const p=(t*.47)%1;dot(xx0+(x-xx0)*p,yy0+(y-94*s-yy0)*p,3*z,'#fffaad')
  }
  cx.save();cx.translate(x,y);cx.scale(s,s)
  poly([-102,0,-52,27,-29,79,2,98,35,48,70,34,98,0],'#1a2043')
  poly([-63,13,-34,33,-29,79,1,98,-9,5],'#313261')
  poly([-107,0,-85,-10,13,-19,101,0,26,12,-34,9],'#498a91')
  for(let k=-1;k<2;k++){
   let sy=k?-45:-95
   rect(k*29-10,sy,20,-sy-9,'#202345')
   poly([k*29-15,sy,k*29,sy-32,k*29+15,sy],'#7fd6da')
   rect(k*29-3,sy+10,6,13,'#ffdf90')
  }
  for(let k=0;k<3;k++)dot(0,-110,24+((k*20+t*14)%60),'#afffff80',1.6)
  dot(0,-122,5,'#faffc5');cx.restore()
 }
}
const realms=['雾港','王城','云岭']
let crystal=null
function realmBoard(){
 const x=crystal
 const need=[2,3,1],spent=x.power.reduce((a,n)=>a+n,0)
 const conflicts=[x.color[0]===x.color[1],x.color[1]===x.color[2]]
 const weak=x.power.some((v,i)=>v<need[i]),bad=conflicts.some(Boolean)
 const valid=spent<=6&&!weak&&!bad
 const help=spent>6?'魔力透支。三座塔共有 6 格能量。':weak?'功率不足。把每座塔的能量调到最低需求。':bad?'相邻塔同频。雾港和云岭隔山，可以复用，王城要与两侧错开。':'三个村落都收到信号了。可以开通！'
 box('信号之路 Ⅱ · 第零号小区',`<div class="realmHeader"><div class="label">序章　/　浮空群岛</div>
 <h2>村长的第一通电话</h2><p>扫频仪只剩 3% 电量。给三座水晶塔分配 6 格能量和两种频色。相邻岛屿不得同频。</p>
 <svg viewBox="0 0 400 132" aria-label="雾港与王城相连，王城与云岭相连">
 ${conflicts.map((same,i)=>`<path d="M${62+138*i} ${i?30:64}l138 ${i?34:-34}" stroke="${same?'#ff8474':'#adffd8'}" stroke-width="3" stroke-dasharray="6 4"/>`).join('')}
 ${realms.map((_,i)=>`<g transform="translate(${62+138*i} ${i===1?34:66})"><path d="M-51 20L-24 37 -8 62 12 54 23 36 51 20Z" fill="#1a1f45"/><path d="M-51 20L0 11 51 20 0 30Z" fill="#71b9ad"/><path d="M-10 17V-8L0 -26 10 -8V17Z" fill="${x.color[i]?'#ffb654':'#7eecff'}"/><circle r="25" fill="none" stroke="#fff8" stroke-width="1.2"/></g>`).join('')}</svg></div>
 <div class="realmControls">${realms.map((t,i)=>`<div><b>${t}</b><small>至少 ${need[i]} 格</small>
 ${b('crystal:'+i+':0',x.color[i]?'琥珀频':'冰蓝频','btnS '+(x.color[i]?'O':'G'))}
 <div>${b('crystal:'+i+':-1','−','btnS',x.power[i]===0,t+'减少能量')}<b>${x.power[i]}</b>${b('crystal:'+i+':1','+','btnS',x.power[i]>=4,t+'增加能量')}</div></div>`).join('')}</div>
 <div class="notice">已分配 ${spent} / 6　·　${help}</div>${b('realmWin','接通水晶塔','hot go',!valid)}`)
 return valid
}
Object.assign(A,{
 realm:()=>{crystal={color:[0,0,1],power:[1,1,1]};realmBoard()},
 crystal:(i,n)=>{if(+n)crystal.power[i]=clamp(crystal.power[i]+Number(n),0,4);else crystal.color[i]=1-crystal.color[i];realmBoard()},
 realmWin:()=>{
  if(!crystal||!realmBoard())return
  life().otherworld=true;save();chord()
  box('第零号小区 · 接通',`<div class="labSuccess">${badgeGlyph(medalById('magic'))}<h2>水晶塔亮了</h2></div>
  <p>王城传来杂音。村长问，勇者，听得见我吗？</p>
  <p>你说，先别挂。走到厨房里，再说一遍。</p>
  <div class="notice">信号之路 Ⅱ · 试玩序章完。异世界的第一张问题单，也来自一家早餐摊。</div>${b('close','回到结局','hot go')}`)
 }
})
