// Large interactive schematic maps. All places and geometry are fictional.
const carto={
 water:[
 'M-8 365 Q170 283 275 304 T550 241 T835 115 L1050 67',
 'M345 -25 Q479 88 390 210 T562 416 L710 560',
 'M0 383 C266 380 264 86 538 209 S798 140 1020 256',
 'M-5 120 Q192 260 394 226 T635 284 Q752 351 1030 338',
 'M70 225 Q278 341 466 298 T734 435 L991 481'
 ],
 roads:[
 'M-45 475 L120 328 320 218 460 219 680 156 880 318 1065 318M45 29L170 104 300 432 510 354 650 447 880 318 932 0M170 104L420 99 680 156 820 73M0 188L320 218 510 354 680 156 650 447',
 'M12 217Q47 145 90 166T250 312L440 182 630 322 890 224M-5 49Q135 79 210 78L440 182 470 416 630 322 700 104 890 224 1040 122M120 406L250 312 470 416 850 426 890 224',
 'M0 420L110 344 260 130 480 250 690 120 870 333 1050 440M260 130L510 73 850 187 870 333 640 406 330 421 110 344 140 208 260 130M140 208L480 250 330 421M640 406L480 250 850 187M690 120L640 406M110 344L480 250 870 333',
 'M75 404L180 406 350 302 370 109 620 78 880 146 860 416 700 364 470 437 350 302 150 229 370 109M150 229L180 406M560 213L620 78 700 364 350 302 560 213 880 146',
 'M120 260L310 99 470 234 680 177 840 328 560 338 400 426 230 385 120 260M310 99L680 177 820 83 840 328 700 452 560 338 470 234 230 385M680 177L560 338M120 260L470 234'
 ],
 land:[
 'M0 0H1000V520H0Z','M0 0H1000V520H0Z','M0 0H1000V520H0Z',
 'M0 0H928L941 77L925 109L954 171L911 202L955 312L889 367L917 423L841 475L826 520H0Z',
 'M38 193L131 141L216 153L280 45L359 59L431 31L545 121L695 73L772 27L893 39L957 95L888 147L949 220L902 247L923 298L868 360L779 368L752 419L654 401L596 466L456 456L403 498L330 461L203 430L131 382L99 325L32 292Z M675 440L713 421L744 464L684 493Z'
 ]
}
let atlasZoom=1,atlasLevel=-1,atlasFocus=-1,orderView=0,planDraft=null,surveyRun=null
function atlasSvg(level){
 const r=carto.roads[level],sea=carto.water[level]
 const ground=['#203e50','#214842','#213e53','#254844','#244851'][level]
 let decoration=''
 for(let j=0;j<175;j++){
  const x=Math.floor(rand(81+j*17+level)*1024),y=Math.floor(rand(71+j*89)*530)
  if(level===0||level===2){
   decoration+=`<g transform="translate(${x} ${y}) rotate(-16)"><rect width="44" height="24" rx="3" fill="${j%8?'#182f43':'#296452'}"/><path d="M4 19V5H18M25 6H39V18" fill="none" stroke="#48647b" opacity=".4" stroke-width="5"/></g>`
  }else if(j%5===0){
   decoration+=`<g transform="translate(${x} ${y}) rotate(${j%3*18})" fill="none" stroke="#77a98b" opacity=".25">${[12,24,36,48].map(a=>`<ellipse rx="${a*1.6}" ry="${a}"/>`).join('')}</g>`
  }
 }
 const borders=level>2?'M210 0L243 106 193 162 284 233 319 349 270 520 M491 0L427 137 540 264 430 345 498 520 M705 0L655 104 724 254 681 332 617 520M0 184L193 162 370 255 540 264 724 254 899 283M0 394L319 349 430 345 681 332 872 423':''
 const tracks=atlasPoints[level].map(([x,y])=>[x*10,y*5.2])
 return `<svg viewBox="0 0 1000 520" preserveAspectRatio="none" aria-hidden="true">
 <defs><pattern id="meshGrid" width="46" height="46" patternUnits="userSpaceOnUse"><path d="M46 0H0V46" fill="none" stroke="#9ccdec" stroke-opacity=".11"/></pattern>
 <clipPath id="regionClip"><path d="${carto.land[level]}"/></clipPath></defs>
 <rect width="1000" height="520" fill="#0e304b"/><path d="${carto.land[level]}" fill="${ground}" stroke="#619f9a" stroke-width="3"/>
 <g clip-path="url(#regionClip)">${decoration}
 <path d="${borders}" stroke="#99c1ad" opacity=".56" stroke-dasharray="7 4" fill="none"/>
 <path d="${sea}" stroke="#377386" stroke-width="${[45,32,54,24,16][level]}" fill="none"/>
 <path d="${sea}" stroke="#125075" stroke-width="${[40,28,47,21,12][level]}" fill="none"/></g>
 <rect width="1000" height="520" fill="url(#meshGrid)"/>
 <path d="${r}" stroke="#10283d" stroke-width="11" fill="none" stroke-linejoin="round"/><path d="${r}" stroke="#76939e" stroke-width="4.2" fill="none"/>
 <path d="${r}" stroke="#f7d49f" stroke-opacity=".7" stroke-dasharray="4 9" stroke-width="1.4" fill="none"/>
 ${tracks.map(([x,y],i)=>{
 const id=level*10+i,done=journey().tickets[id]>0&&journey().samples[id]
 return siteUnlocked(id)?`<g transform="translate(${x} ${y})" fill="${done?'#62ebbb':'#ffb161'}"><circle r="55" opacity=".09"/><circle r="40" opacity=".09"/><circle r="54" fill="none" stroke="currentColor" opacity=".23" stroke-dasharray="5 5"/></g>`:''
 }).join('')}</svg>`
}
function atlasBoard(level){
 return `<div class="mapPort" id="mapPort"><div class="atlasCanvas" style="--zoom:${atlasZoom}">${atlasSvg(level)}
 ${places.filter(p=>p.level===level).map(({xy,id,name,ch})=>{
  const ready=siteUnlocked(id),done=journey().samples[id]&&journey().tickets[id]>0
  return `<div class="geoPin ${ready?done?'green':journey().samples[id]?'blue':'':''}" style="left:${xy[0]}%;top:${xy[1]}%">${b('visit:'+id,I(ready?done?'done':'mast':'lock')+'<strong>'+name+(ready?'':' · 第'+(ch+1)+'章')+'</strong>','',!ready)}</div>`
 }).join('')}</div></div>`
}
function atlas(level=geoLevel(),focus=-1){
 if(level<0||level>geoLevel()||!Number.isInteger(level))return
 if(level!==atlasLevel)atlasZoom=1
 cue('map');atlasLevel=level;atlasFocus=focus
 const sites=places.filter(p=>p.level===level&&siteUnlocked(p.id)),t=journey()
 box('信号地图',`<div class="regionTabs">${districts.map(([name],i)=>b('atlas:'+i,name+'<small>'+[1,3,5,7,9][i]+' 章</small>','btnS '+(i===level?'selected':''),i>geoLevel())).join('')}</div>
 <div class="spread geoHead"><b>${districts[level][1]} <small>${districts[level][2]}</small></b>
 <div class="row">${b('magnify:-1','−','btnS',atlasZoom<=1)+b('magnify:0',Math.round(100*atlasZoom)+'%','btnS')+b('magnify:1','＋','btnS',atlasZoom>=2.5)}</div></div>
 ${atlasBoard(level)}
 <div class="geoLegend"><span>● 待采样</span><span>● 已采样</span><span>● 采样与分析完成</span><small>拖动地图 · 点站址　/　示意图</small></div>
 <div class="spread"><b>本层已开放 ${sites.length} / 10</b><small>累计采样 ${surveyCount()} / 50　分析 ${solvedCount()} / 50</small></div>
 <div class="siteGrid">${sites.map(p=>b('visit:'+p.id,p.name+'<small>'+zoneStatus(p.id)+'</small>','btnS')).join('')}</div>`,false,true)
 dialog.querySelector('.box')?.classList.add('atlasDialog')
 const port=$('#mapPort')
 if(!port?.addEventListener)return
 if(siteUnlocked(focus)){
  const [x,y]=places[focus].xy
  port.scrollLeft=port.scrollWidth*x/100-port.clientWidth/2;port.scrollTop=port.scrollHeight*y/100-port.clientHeight/2
 }
 enablePan(port)
}
function enablePan(port){
 let start=null
 port.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='mouse'||e.button||e.target.closest('button'))return
  start=[e.clientX,e.clientY,port.scrollLeft,port.scrollTop];port.setPointerCapture(e.pointerId)
 })
 port.addEventListener('pointermove',e=>{
  if(!start)return
  port.scrollLeft=start[2]-e.clientX+start[0];port.scrollTop=start[3]-e.clientY+start[1]
 })
 port.addEventListener('lostpointercapture',()=>{start=null})
}
function magnify(d){
 const port=$('#mapPort')
 const left=(port.scrollLeft+port.clientWidth/2)/port.scrollWidth,top=(port.scrollTop+port.clientHeight/2)/port.scrollHeight
 atlasZoom=d?clamp(atlasZoom+d*.5,1,2.5):1;atlas(atlasLevel)
 const next=$('#mapPort')
 next.scrollLeft=next.scrollWidth*left-next.clientWidth/2;next.scrollTop=next.scrollHeight*top-next.clientHeight/2
}
function visit(id){
 if(!siteUnlocked(id))return
 const p=places[id],t=journey(),code=t.samples[id],s=sitePlan(id),done=t.tickets[id]>0,can=isActive()
 const rr=code?(code-1)%6:0,kk=code?Math.floor((code-1)/6):0
 const report=code?sitePlan(id,rr,kk):s
 const scene=`<div class="sceneSlice">${sceneArt(p.ch)}<span class="chip">${districts[p.level][1]}　/　${zoneStatus(id)}</span></div>`
 box(p.name,`${scene}<p>${p.evidence}</p>
 ${code?'<small>已归档 · 以下为首次实测记录</small>':'<small>本地巡测 · 已到驻地，按 3 个采样点估算。'+(s.minutes>90?'超 90 分钟需额外 1 天。':'当天完成。')+'</small>'}
 ${travelLabel(report)}
 <div class="row space">${!code&&can?b('gear:1:'+id,'换装备','grow')+b('survey:'+id,'开始巡测 +'+cash(260+50*p.level),'hot grow',g.s.hp<=s.hp||g.cash<s.cost):''}</div>
 ${!code&&can&&(g.s.hp<=s.hp||g.cash<s.cost)?'<p class="R">体力或现金不足，先休整或选更省钱的出行方式。</p>':''}
 ${b('ticket:'+id,(done?'查阅':'处理')+'分析工单　'+I('next'),'go')}
 <h3>附近专项任务</h3><div class="siteGrid">${dispatches.slice(4*id,4*id+4).map(x=>b('localCase:'+x.id,(trail().marks[x.id]>0?'✓ ':'')+x.title,'btnS')).join('')}</div>
 ${b('atlas:'+p.level+':'+id,'返回地图','go')}`)
}
function survey(id){
 if(!isActive()||!siteUnlocked(id)||journey().samples[id]||surveyRun)return
 const s=sitePlan(id),p=places[id]
 if(g.s.hp<=s.hp||g.cash<s.cost)return toast('健康或现金不足')
 const ms=pref.reduce?50:tripSpeed(s)
 box('区域巡测',`<div class="sceneSlice">${sceneArt(p.ch)}<span class="chip">${p.name}</span></div>
 ${travelLabel(s)}<div class="scanTrack" style="--time:${ms}ms"><i>${I(rideIcons[s.ride])}</i></div>
 <small>沿线取样　·　定点复核　·　汇总日志</small>`,true)
 cue('scan')
 const token=surveyRun={id,game:g}
 setTimeout(()=>{
  if(token!==surveyRun)return
  surveyRun=null
  if(g!==token.game||!isActive()||journey().samples[id])return
  const pay=260+50*p.level
  const t=journey();t.samples[id]=1+s.ride+6*s.kit;t.minutes+=s.minutes
  apply({cash:pay-s.cost,day:Number(s.minutes>90),hp:-s.hp,field:1})
  log(p.name+' · 巡测 '+s.minutes+' 分，净收入 '+cash(pay-s.cost))
  save();refreshCareerUI();visit(id);cue('success');toast('巡测归档　净收入 '+cash(pay-s.cost))
 },ms)
}
function tripSpeed(p){return Math.round(460+Math.min(p.travel,160)*24+p.sample*56)}
function geoQuick(){
 return `<div class="geoTools">${b('atlas',I('globe')+districts[geoLevel()][1]+' · 大地图','geoPrimary')+b('gear',I('shop')+'商店')+b('contacts',I('team')+'通讯录')+b('inbox',I('file')+'分析工单')}</div>`
}
Object.assign(A,{atlas:(l=geoLevel(),id=-1)=>atlas(+l,+id),magnify:d=>magnify(+d),visit:i=>visit(+i),survey:i=>survey(+i),localCase:i=>{dispatchUI.chapter=dispatches[i].ch;dispatchUI.filter=0;dispatchUI.scroll=0;openCase(+i)}})
