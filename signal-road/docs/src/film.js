const movies=[
['自行车和旧电脑','迅达通信 · 入职第一天',
 ['sun','林川','毕业那年，江城在建 4G 和 5G 融合网。我进了迅达通信。算上我，一共三个人。'],
 ['office','老周','资质挂在别人那儿，活儿咱自己干。电脑有点旧，扫频仪是借的。院里那辆自行车归你骑，车得提前约。'],
 ['office','林川','我问培训在哪儿上。老周指了指窗外，顺手把一张油票塞进我手里。'],
 ['drive','老周','桥西有个卖豆浆的大姐，说她的电话走进东巷就断。你去听一听。干完就结！']],
['方向反了','港北 · 12:10',
 ['drive','林川','路上绕了个远。开到水塔下面，仪表上的方向好像也偏了。'],
 ['office','小满 · 测试搭档','我在站台，你去水塔。图纸上你那儿是 72，我这儿是 73。'],
 ['scan','林川','两边信号都满格。可我们各自报出屏幕上的号码后，电话里忽然静了。']],
['过桥以后','江城大桥 · 18:20',
 ['sun','小满','司机师傅说，每天到桥头就得把电话重拨一次。我们今天跟他跑一趟。'],
 ['drive','林川','车窗外的楼一栋栋往后退，屏幕上的主服务小区却没有换。'],
 ['scan','小满','隔着四公里的 301，还不肯把你交给桥边的 88。记下断点，我来录信令。']],
['第一次夜班','联创网络 · 00:16',
 ['office','老周','联创要人了。工具交给我，你把那张桥头报告带上。那是你挣的。'],
 ['omc','陆工 · 值班长','欢迎到后台。桌上那张单子，应该算是你的老熟人。'],
 ['clock','林川','零点三十分，江桥割接窗口。鼠标落下去之前，陆工问了我三个字。'],
 ['omc','陆工','怎么退？先留基线和回退预案，再去补你找到的那条邻区。']],
['再走一次东巷','优化组 · 15:36',
 ['scan','林川','地图上还有一个红点，很小，小到差点被报表上的平均数抹掉。'],
 ['drive','小满','我又在那家早餐摊了。大姐说，门口能接单，回后厨就听不清。'],
 ['omc','陆工','先小步电调，盯着隔壁那条街。咱们得听见两边的声音。']],
['开场倒计时','体育馆保障席 · 19:48',
 ['clock','场馆广播','距离开演还有十二分钟。请各位观众尽快入座。'],
 ['omc','小满','八万人同时发视频，主载波快满了。备用层还有空位，可上行也有杂音。'],
 ['scan','陆工','今晚你指挥。看两边的负荷，给散场的人留点余地。']],
['名字写在第一行','联创项目部 · 周一早会',
 ['meeting','许工 · 客户代表','恭喜，项目经理。你现在负责这片区域所有站点。周五之前，能交多少？'],
 ['paper','林川','我翻到最后一页。验收人签名下面，回款日期那一栏还是空的。'],
 ['meeting','小满','两支队在等你排班。交得快当然好，别让兄弟们垫着油钱跑。']],
['雨越下越大','临时项目部 · 暴雨',
 ['rain','许工','临时再加八站，签证下周补。今天不进场，可要赶不上开通了。'],
 ['paper','林川','多出来的站、人和车，我在纸上挨个画圈。那张纸差点被雨点打穿。'],
 ['meeting','小满','客户就在隔壁。我们带着变更单过去，把工期和钱都说清楚。']],
['迟到的一笔钱','江城 · 月末',
 ['rain','小满','这两台车，怎么会在同一秒开过同一个水坑？日志我核过了，连漂移都一样。'],
 ['meeting','许工','按新口径补抽，我陪你们跑。今天签不下来，下一次结算就得再等一轮。'],
 ['paper','林川','我在返测单上签下名字，给财务拨了电话。还有一件事，那张证书，我也准备好去考了。']],
['玻璃门后的海','菊花厂 · 方案部',
 ['omc','林川','拿到工牌的那天，我把当年桥头的日志从旧硬盘里拷了出来。'],
 ['board','顾总监','这次客户买的是一整条海岸线的覆盖。你做过路测，那就跟大家讲讲，海边的车会怎么走。'],
 ['globe','林川','投影幕上，海岛一个接一个亮起来。我第一次觉得，地图能比江城大这么多。']],
['另一边的凌晨','联合值班室 · 03:07',
 ['globe','林川','七个时区以外，刚入行的小安发来一条消息。她的第一场割接遇到了麻烦。'],
 ['omc','小安 · 当地工程师','总部的人走了以后，下一个窗口我能自己做吗？'],
 ['board','林川','能。今天你来操作，我陪你走一遍。下一次，换你带新人。']],
['最后一票','联合工作组 · 终审',
 ['board','评审主席','如果一片城区的平均速率很漂亮，只有几条小巷经常掉话，这份报告能算合格吗？'],
 ['drive','林川','我想起那辆方向盘跑偏的车，想起送到后厨就听不清的订单。'],
 ['sun','小满','还记得东巷吗？大姐刚发来语音。她说，粥都盛好了，电话还没挂。'],
 ['board','林川','我打开那份保存了很多年的日志。各位，我想从这里开始回答。']]
]
const artNames=['office','omc','meeting','board']
function art(k,css=''){
 const i=artNames.indexOf(k)
 return i<0?`<div class="art ${css}"></div>`:`<div class="still ${css}" style="--x:${i%2?'99.7':'0.3'}%;--y:${i>1?'99.7':'0.3'}%"><i></i></div>`
}
function story(i){
 if(i<12)return movies[i]
 return futureStory(i-12)
}
function play(id,replay=false){
 closeBox();scrollTopNow();mode='film';film={id,replay,i:0,t:0,seq:story(id),paused:!pref.auto,mul:pref.speed};hold=false
 root.innerHTML=`<section class="film"><div class="frame" id="stage"></div>
 <div class="filmShade"></div><div class="heading"><span class="filmTag"><i></i>${id<12?'第 '+(jobChapter[id]+1)+' 章　/　'+chapterNames[jobChapter[id]]:'尾声　/　'+ends[id-12][0]}</span>
 <div class="tools">${icon('audio',pref.sound?'audio':'mute','声音')}${b('voice',pref.voice?'语音开':'语音关','glass btnS',!speechAvailable())}${b('fast',film.mul+'×','glass btnS')}${b('pause',I(film.paused?'play':'pause'),'glass btnS',false,film.paused?'自动播放':'暂停自动播放')}${b('skip','跳过 '+I('more'),'glass btnS')}</div></div>
 <div class="sceneCaption"><div class="label">${film.seq[1]}</div><h2>${film.seq[0]}</h2></div>
 <div class="dialogue"><div id="dub"></div><div class="spread"><div class="strips"></div>${b('next','继续 '+I('next'),'clean')}</div></div>
 <div class="transition"></div></section>`
 shot();chord(id>=12?[52,59,64,68,71,76]:[48,55,62,64])
}
function shot(){
 const f=film,[k,who,txt]=f.seq[f.i+2]
 fxType=k;f.t=0;f.duration=clamp(3350+txt.length*89,4850,8600)
 const base={scan:'omc',clock:'omc',globe:'board',paper:'meeting',rain:'meeting',drive:'sun'}[k]||k
 $('#stage').innerHTML=filmImage(f,k,base)+(!['sun',...artNames].includes(k)?`<div class="night ${k}"></div>`:'')
 $('#dub').innerHTML=`<div class="speaker">${actorIndex(who)>=0?portrait(actorIndex(who)):""}${who==="林川"?displayName():who}</div><p class="speak">${txt}</p>`
 $('.strips').innerHTML=f.seq.slice(2).map((_,i)=>`<i><u style="width:${i<f.i?100:0}%" ${i===f.i?'id="playing"':''}></u></i>`).join('')
 $('.sceneCaption').classList.toggle('tiny',f.i!==0)
 $('.dialogue [data-act=next]').innerHTML=(f.i===f.seq.length-3?(f.replay?'结束回放':f.id>=12?'查看履历':'进入工单'):'继续')+I('next')
 speakLine(txt,actorIndex(who))
 if(f.i)tone(k==='clock'?55:67,0,.5,.09)
}
function advance(){
 if(!film)return
 if(film.i>=film.seq.length-3){leaveFilm();return}
 film.i++;shot()
}
function leaveFilm(){
 if(!film)return
 silence();const {id,replay}=film;film=null;fxType=''
 if(replay){home();galleryPage();return}
 unlock(id)
 if(id>=12){g.phase='end';route();return}
 g.phase='work';route()
}
Object.assign(A,{next:advance,skip:leaveFilm,
 pause:()=>{if(!film)return;film.paused=!film.paused;let z=$('[data-act=pause]');z.innerHTML=I(film.paused?'play':'pause');z.ariaLabel=z.title=film.paused?'自动播放':'暂停自动播放';toast(film.paused?'自动翻页已暂停':'已恢复自动翻页')},
 fast:()=>{if(!film)return;film.mul=film.mul===1?2:1;$('[data-act=fast]').textContent=film.mul+'×'}})
// Atmospheric effects and illustrated animated interludes
const canvas=$('#fx'),cx=canvas.getContext('2d'),tau=2*Math.PI
let fw=0,fh=0,dpr=1,oldTime=0,fxT=0,prevFX='',localT=0
function rand(i){const n=Math.sin(i*125.63+4.426)*48271;return n-Math.floor(n)}
function rect(x,y,w,h,c){cx.fillStyle=c;cx.fillRect(x,y,w,h)}
function line(x,y,u,v,c,l=1){cx.strokeStyle=c;cx.lineWidth=l;cx.beginPath();cx.moveTo(x,y);cx.lineTo(u,v);cx.stroke()}
function dot(x,y,r,c,b=0){cx.beginPath();cx.arc(x,y,r,0,tau);if(b){cx.strokeStyle=c;cx.lineWidth=b;cx.stroke()}else{cx.fillStyle=c;cx.fill()}}
function poly(a,c){cx.beginPath();for(let i=0;i<a.length;i+=2)cx.lineTo(a[i],a[i+1]);cx.closePath();cx.fillStyle=c;cx.fill()}
function txt(x,y,text,size,color='#fff',align='center'){cx.font='bold '+size+'px sans-serif';cx.textAlign=align;cx.fillStyle=color;cx.fillText(text,x,y)}
function resizeFX(){dpr=Math.min(window.devicePixelRatio||1,1.65);fw=innerWidth;fh=innerHeight;canvas.width=fw*dpr;canvas.height=fh*dpr;cx.setTransform(dpr,0,0,dpr,0,0)}
function startFX(){resizeFX();window.addEventListener('resize',resizeFX);requestAnimationFrame(tick)}
function tick(now){
 requestAnimationFrame(tick)
 if(now-oldTime<1000/32)return
 let dt=Math.min(85,now-oldTime);oldTime=now
 if(document.hidden)return
 if(film&&!film.paused){film.t+=dt*film.mul;const p=$('#playing');if(p)p.style.width=clamp(film.t/film.duration*100)+'%';if(film.t>=film.duration&&(!voicing||film.t>=film.duration+12000))advance()}
 if(fxType!==prevFX){localT=0;cx.clearRect(0,0,fw,fh);prevFX=fxType}
 if(!fxType)return
 const sp=film?.mul||1;fxT+=dt*.001;localT+=dt*.001*sp
 cx.clearRect(0,0,fw,fh)
 if(pref.reduce&&['sun',...artNames].includes(fxType))return
 const t=pref.reduce?3.5:localT,w=fw,h=fh
 cx.save()
 if(['truck','rift','kingdom'].includes(fxType))realmFX(fxType,t,w,h)
 else if(['drive','rain'].includes(fxType))drive(t,w,h,fxType==='rain')
 else if(['scan','paper','clock','globe'].includes(fxType)){cx.translate(w*(w>820?.595:.5),h*(h>600?.43:.415));let s=Math.min(w/570,h/580,1.6);cx.scale(s,s);insertFX(fxType,t)}
 else if(fxType==='sun')sky(pref.reduce?0:fxT,w,h)
 else interior(fxType,t,w,h)
 cx.restore()
}
function sky(t,w,h){
 const z=Math.max(w/1672,h/941),x0=(w-1672*z)*(w<620?.69:w/h<=1.1?.71:.65),y0=(h-941*z)/2
 cx.save();cx.translate(x0,y0);cx.scale(z,z)
 for(let i=0;i<24;i++){
 let x=480+((i*40+t*(i%2?28:-26))%578+578)%578
 dot(x,671-(x-480)*.063+4*(i%2),1.1,i%2?'#ffeac0':'#ff9161')
 }
 for(let i=0;i<9;i++){
 let x=1400-((t*31+500+i*19)%1500),y=165+16*Math.sin(t*.7+i*.29)+rand(i)*50+.035*x,r=3+rand(i+7)*5,wing=Math.sin(t*4+i)*r*.56
 cx.strokeStyle='#162034bb';cx.lineWidth=1.45;cx.beginPath();cx.moveTo(x-r,y-wing);cx.quadraticCurveTo(x-r*.32,y-wing,x,y+2);cx.quadraticCurveTo(x+r*.32,y-wing,x+r,y-wing+1);cx.stroke()
 }
 for(let i=0;i<57;i++){cx.globalAlpha=.18+.39*(.5+.5*Math.sin(2*t+i));let x=rand(i)*959;dot(x,529+rand(i+35)*283,1.1,'#ffbd6f')}
 cx.globalAlpha=1;cx.restore()
 for(let i=0;i<48;i++){cx.globalAlpha=(.6+.4*Math.sin(t+i))*.65;dot((rand(i+52)*w+t*(3+rand(i+1)*9))%w,(rand(i)*h-t*(i%4+2)%h+h)%h,rand(i)*1.75+.4,'#ffdb91')}
}
function interior(k,t,w,h){
 if(k==='omc'||k==='board'){
 cx.globalAlpha=.11
 for(let j=0;j<2;j++){let x=w*(.66+.17*j),y=h*(.31+.06*j);dot(x,y,13,'#9cf7fa');dot(x,y,(t*35+j*33)%90,'#b1fdff',2)}
 }else{
 for(let i=0;i<65;i++){cx.globalAlpha=.35+Math.sin(t*2+i)*.24;dot((rand(i)*w+t*9)%w,(rand(i+7)*h+9*t)%h,rand(i+10)*2,'#ffe6a8')}
 }
}
function drive(t,w,h,rain){
 const s=Math.min(w/620,h/495,1.55),base=h*.62,view=w/s
 cx.translate(w/2,base);cx.scale(s,s)
 for(let j=0;j<2;j++){
 const gap=62+j*29,period=gap*48,shift=t*(26+j*65)
 for(let i=0;i<48;i++){
 const x=((i*gap-shift)%period+period)%period-period/2,y=-42-rand(i+j*34)*(95+70*(1-j)),c=j?'#18283a':'#2e4356'
 if(Math.abs(x)>view/2+100)continue
 rect(x,y,gap-3,2-y,c);rect(x+14,y-9,15,10,c)
 for(let l=0;l<5;l++)for(let m=0;m<-y/16-1;m++)if(rand(l*m+i+l)>.49)rect(x+9+l*10,y+12+m*15,5,6,(i+l)%2?'#f8b0639c':'#99cbd180')
 if(i%6===0){line(x+10,y-58,x+10,y,'#24394b',3);rect(x+3,y-47,5,18,'#20374c');rect(x+13,y-47,5,18,'#20374c');dot(x+10,y-58,2.7,Math.sin(t*5)>0?'#f55':'#842539')}
 }}
 rect(-view/2,-7,view,300,'#111f31');rect(-view/2,-7,view,4,'#5d6770')
 for(let i=0;i<38;i++)rect((i-19)*105-(t*360)%105,29,65,4,'#f5d59da6')
 for(let i=-4;i<=4;i++){
 let x=410*i-(t*195)%410
 rect(x,-216,5,210,'#132234');line(x,-212,x-27,-231,'#142436',5);rect(x-54,-234,30,6,'#ffe4ad');poly([x-28,-228,x-55,-228,x-180,-5,x+75,-5],'#ffdca112')
 }
 cx.save();cx.translate(-28+24*Math.sin(t*.84)+Math.min(0,t*310-295),-5)
 cx.translate(0,Math.sin(t*20)*.64)
 rect(-118,-70,156,69,'#b4c8d2')
 poly([30,-70,66,-68,100,-33,126,-24,128,0,25,0],'#d6e3df')
 rect(-112,-65,139,34,'#1d3349')
 poly([37,-65,62,-63,91,-32,37,-32],'#293c4d')
 poly([52,-63,63,-63,89,-34,70,-34],'#628492')
 rect(-118,-23,244,10,'#fe892f');rect(-119,-8,247,8,'#3d5262');rect(-120,-24,8,12,'#ef4b39')
 rect(112,-23,16,6,'#fff7c0');poly([126,-23,281,-5,275,9,126,-15],'#ffe5a433')
 for(let i=0;i<3;i++)rect(-80+i*48,-69,4,43,'#c4d0dc')
 rect(-86,-80,96,9,'#202e3d');rect(-61,-89,40,9,'#dde6e7');line(-70,-79,-83,-125,'#223143',2)
 for(let j=0;j<3;j++){cx.strokeStyle='rgba(255,226,153,'+(1-((t*.75+j/3)%1))+')';cx.lineWidth=2;cx.beginPath();cx.arc(-83,-125,9+((t*.75+j/3)%1)*76,Math.PI*1.1,Math.PI*1.9);cx.stroke()}
 for(let x of [-72,76]){dot(x,0,19,'#08121d');dot(x,0,10,'#8293a0');line(x-8*Math.cos(t*19),-8*Math.sin(t*19),x+8*Math.cos(t*19),8*Math.sin(t*19),'#354855',5);dot(x,0,3,'#d8d5c9')}
 cx.restore()
 if(rain)for(let i=0;i<260;i++){let x=rand(i)*view-view/2,y=(rand(i+88)*850+t*540)%850-570;line(x,y,x-9,y+28,'#d0eeff69',1.1)}
}
function insertFX(k,t){
 const show=clamp(t*1.65,0,1);cx.globalAlpha=show
 if(k==='paper'){
 cx.translate(0,100*(1-show));cx.rotate(-.13+.02*show);rect(-150,-133,310,320,'#182431');rect(-160,-145,310,320,'#f4eddb');rect(-140,-122,266,5,'#254660')
 txt(-136,-78,'江城网络  /  项目交付单',19,'#18354d','left')
 for(let i=0;i<7;i++){rect(-138,-49+24*i,255,1,'#8b9ca6');rect(-136,-42+24*i,30+rand(i)*50,8,'#3f6176');rect(-14,-42+24*i,100*clamp(t-.13*i,0,1),8,'#859499')}
 if(t>1.1){cx.translate(74,87);cx.rotate(.34);const hit=1+1.4*Math.max(0,1-(t-1.1)*5);cx.scale(hit,hit)
 dot(0,0,54,'#d94f3f',4);dot(0,0,47,'#d94f3f',1.5);txt(0,7,film?.id===7?'变更':'复核',25,'#d94f3f')}
 }else if(k==='clock'){
 dot(0,0,139,'#071526cd');dot(0,0,141,'#a2d4e299',2)
 for(let i=0;i<60;i++){cx.rotate(tau/60);rect(-1,-135,2,i%5===0?14:6,i%5===0?'#ffb87f':'#b0c3d5')}
 cx.strokeStyle='#ffa058';cx.lineWidth=5;cx.beginPath();cx.arc(0,0,147,-Math.PI/2,-Math.PI/2+tau*(.15+.82*Math.min(1,t/6)));cx.stroke()
 txt(0,-36,'CUTOVER',14,'#95b9d4');txt(0,17,(film?.id===5?'11:':'29:')+pad(59-Math.floor(t)%60),52,'#ffe6b9');txt(0,58,'窗口剩余时间',16)
 }else if(k==='scan'){
 rect(-246,-116,492,239,'#091b2def')
 for(let i=0;i<13;i++)line(-226+i*37,-66,-226+i*37,87,'#2f465b')
 for(let i=0;i<5;i++)line(-226,-66+i*38,226,-66+i*38,'#2f465b')
 txt(-222,-84,'LIVE    /    RSRP',16,'#68d9ce','left')
 let p=Math.min(1,t/2.85),last=0
 for(let i=0;i<=p*141;i++){let x=-223+i*3.14,y=-33+Math.cos(i*.12)*10+rand(i)*10+95*Math.exp(-(((i-89)/15)**2))
 if(i)line(x-3.14,last,x,y,y>23?'#ff936e':'#69e1cc',3);last=y}
 dot(-223+Math.floor(p*141)*3.14,last,5,'#fff');txt(218,-84,Math.round(-90-last*.33)+' dBm',17,'#fca363','right');txt(-220,110,'江城   /   信号采样',14,'#a9c6dd','left')
 }else{
 const r=154,rot=t*.32
 dot(0,0,r,'#0a3050e0');dot(0,0,r,'#6cdad9',2)
 for(let j=-11;j<=11;j++)for(let i=0;i<48;i++){
 let a=j*.124,z=i*tau/48+rot,x=r*Math.cos(a)*Math.sin(z),y=r*Math.sin(a)
 if(Math.cos(z)<=0)continue
 const land=Math.cos(i*.44+j*.31)+Math.sin(i*.7-j*.43)+Math.cos(i*.21+j*.59)
 dot(x,y,land>.2?2.6:1.3,land>.2?'#69d2c4':'#589fc6')
 }
 for(let [x,y,a,d] of [[-120,-10,88,68],[0,74,116,-28],[-125,43,44,-69]]){
 let px=x,py=y,p=(t*.35+Math.abs(x)*.01)%1
 for(let i=1;i<=48;i++){let u=i/48,nx=x+(a-x)*u,ny=y+(d-y)*u-79*Math.sin(Math.PI*u)
 line(px,py,nx,ny,'#ffa750',1.7);if(Math.abs(u-p)<.011)dot(nx,ny,5,'#fff8cb');px=nx;py=ny}
 dot(x,y,4,'#ffc469');dot(a,d,4,'#ffc469')
 }
 }
}
