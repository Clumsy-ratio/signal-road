// A repeatable, fictional network exercise. Its free trials do not edit career KPIs.
const labCases=[
 {name:'东巷深处',note:'加深巷内覆盖，保护邻街通话。窗口很短，优先远程电调。',base:[8,0,0],rs:-116,si:16,loss:.84,target:[-108,8,20],hint:'把电下倾减至 4° 左右，再少量加功率。'},
 {name:'长桥北岸',note:'桥面信号越过江，北岸干扰高。收拢覆盖，同时保住桥头电平。',base:[5,0,0],rs:-98,si:3,loss:1.1,target:[-105,9,16],hint:'保持功率不变，把电下倾向 9° 调整。'},
 {name:'高铁南站',note:'站台被雨棚遮挡，远程电调余量有限。可安排现场配合，注意时间。',base:[7,0,0],rs:-118,si:19,loss:.73,target:[-106,9,50],hint:'优先把电下倾调到最小，机械角也需适当减小。功率变化会消耗时间。'}
]
let labState
function labForecast(i,values){
 const c=labCases[i],[tilt,power,mech]=values
 const gain=(c.base[0]-tilt)*1.5+power-mech*1.8
 const rs=round(c.rs+gain),si=round(c.si-(i===1?gain:Math.max(0,gain))*c.loss-Math.max(0,power-(i===1?0:2))*(i===2?2:1.5))
 const minutes=9+Math.abs(tilt-c.base[0])+Math.abs(power)*2+Math.abs(mech)*16
 const rows=[rs,si,minutes].map((n,j)=>({n,ok:j<2?n>=c.target[j]:n<=c.target[j]}))
 return {rs,si,minutes,rows,ok:rows.every(q=>q.ok)}
}
function labMap(i,data,metric){
 const c=labCases[i],rs=metric===0,t=c.target[metric],n=rs?data.rs:data.si
 let cells=''
 for(let row=0;row<5;row++)for(let col=0;col<8;col++){
  const d=Math.hypot(col-(rs?4:6),row-(rs?2:1))
  const value=n+(d?round((rs?1.8:1)*d+(rand(col+8*row)-.5)*3):0)
  const fill=value<t-(rs?5:3)?'#da5644':value<t?'#e49347':value<t+(rs?4:3)?'#3f9486':'#238087'
  const x=col*50,y=row*50
  cells+=`<rect x="${x+1}" y="${y+1}" width="48" height="48" rx="3" fill="${fill}" opacity=".83"/>
   <path d="M${x+5} ${y+6}h16v27h-16z M${x+26} ${y+9}h14v11h-14z M${x+26} ${y+24}h16v17h-16z" fill="#041d34" opacity=".14"/>`
 }
 const mark=(x,y,s,active)=>`<g transform="translate(${x},${y})"><circle r="17" stroke="${active?'white':'#bcdde1'}" stroke-width="${active?3:1}" fill="#10223b"/><text y="6" fill="${active?'#ffd192':'white'}" font-weight="bold" text-anchor="middle" font-size="18">${s}</text></g>`
 return `<svg viewBox="0 0 400 250" aria-label="20 米教学栅格，A 为目标点，B 为邻区测点" role="img">${cells}
 <path d="M0 94L111 102 202 146 363 161 405 179M100 255L138 121 168 -8M286 -1L289 57 280 150 328 260" fill="none" stroke="#ecf9ff" opacity=".3" stroke-width="6"/>
 <path d="M48 178L325 75 225 125Z" fill="#fffdca" opacity=".15"/>
 <path d="M48 178L325 75 M48 178L225 125" stroke="#fff6c3" stroke-width="1.5" stroke-dasharray="5 4"/>
 <path d="M36 193L48 159L60 193M40 183H56M37 156Q29 162 37 169M59 156Q67 162 59 169" fill="none" stroke="white" stroke-width="3"/>
 ${mark(225,125,'A',rs)}${mark(325,75,'B',!rs)}</svg>`
}
function labOutput(){
 const {i,v,base,metric}=labState,c=labCases[i],pred=labForecast(i,v),old=labForecast(i,c.base)
 const units=[' dBm',' dB',' 分'],d=base?old:pred
 const sub=['A 点电平','B 点质量','窗口用时']
 return `<div class="labView"><div class="labToolbar">
 <div>${['调整前','当前预测'].map((t,j)=>b('labCompare:'+j,t,'btnS '+(base===!j?'selected':''))).join('')}</div>
 <div>${['RSRP','SINR'].map((t,j)=>b('labLayer:'+j,t,'btnS '+(metric===j?'selected':''))).join('')}</div></div>
 ${labMap(i,d,metric)}
 <div class="labLegend"><span><i></i>未达标　<i></i>达标</span><strong>${sub[metric]}　${d.rows[metric].n}${units[metric]}</strong></div></div>
 <div class="labKpi"><div><small>目标</small><small>调整前</small><small>预测</small><small>要求</small></div>
 ${pred.rows.map((q,j)=>`<div><span>${sub[j]}</span><span>${old.rows[j].n}</span><b class="${q.ok?'G':'R'}">${q.ok?'✓':'×'} ${q.n}</b><span>${j===2?'≤':'≥'}${c.target[j]}${units[j]}</span></div>`).join('')}</div>`
}
function labPanel(){
 const {i,v}=labState,c=labCases[i]
 const buttons=labCases.map((r,k)=>b('lab:'+k,(g.honors.labs.includes(k)?'✓ ':'')+r.name,'btnS '+(i===k?'selected':''))).join('')
 const sliders=tuning[1].map(([name,unit,min,max],j)=>`<label class="slider"><div class="spread">${name}<strong class="O mono" id="labVal${j}">${v[j]}${unit}</strong></div><input type="range" aria-label="${name}" min="${min}" max="${max}" data-lab="${j}" value="${v[j]}"></label>`).join('')
 box('调优训练',`<div class="labTabs">${buttons}</div>
 <div class="labBody"><div id="labOut">${labOutput()}</div>
 <div class="labSide"><div class="label">TRAINING　/　0${i+1}</div><p>${c.note}</p>
 <div class="controls">${sliders}</div><div class="labNote" id="labNote" role="status">A、B 两点和维护窗口均需达标。可不限次数试调。</div>
 <div class="row">${b('lab:'+i,I('redo')+'重置','btnS')+b('labCheck','提交验证','hot grow')}</div>
 <div class="spread">${b('medal:lab',I('trophy')+' 成就 '+g.honors.labs.length+'/3','clean btnS')}${b('labHint','师傅提示','clean btnS')}</div>
 <small>20 米示意栅格，仅供游戏练习。训练不消耗经费、天数或健康。</small></div></div>`,false,true)
 dialog.querySelector('.box')?.classList.add('labBox')
}
function openLab(k){
 if(!g)return
 const next=labCases.findIndex((_,j)=>!g.honors.labs.includes(j))
 const i=k===undefined?Math.max(0,next):+k
 labState={i,v:labCases[i].base.slice(),base:false,metric:i===1?1:0}
 labPanel()
}
function submitLab(){
 const {i,v}=labState,result=labForecast(i,v)
 if(!result.ok){
  const n=result.rows.findIndex(q=>!q.ok)
  $('#labNote').textContent=['A 点信号不足，尝试减小电下倾或加功率。','B 点受干扰，试试收拢覆盖或降低功率。','维护超时，尽量少动机械角或功率。'][n]
  labState.base=false;labState.metric=n===1?1:0;$('#labOut').innerHTML=labOutput();return false
 }
 const seen=g.honors.labs.includes(i)
 if(!seen){
  g.honors.labs=BadgeBook.union(g.honors.labs,[i])
  save()
  refreshCareerUI()
 }
 const next=labCases.findIndex((_,j)=>!g.honors.labs.includes(j))
 box('训练通过',`<div class="labSuccess">${badgeGlyph({...medalById('lab'),open:true})}<h2>${labCases[i].name}</h2><p>${seen?'复测通过':'首次达标'}　·　${g.honors.labs.length} / 3 个场景</p></div>
 <div class="notice">A 点 ${result.rs} dBm　·　B 点 ${result.si} dB　·　${result.minutes} 分钟</div>
 <div class="row">${b('close','退出训练','grow')+b('lab:'+i,'再练一次','grow')+(next<0?b('medal:lab','查看成就','hot grow'):b('lab:'+next,'下一关','hot grow'))}</div>`)
 return true
}
Object.assign(A,{lab:openLab,labCheck:submitLab,
 labHint:()=>$('#labNote').textContent=labCases[labState.i].hint,
 labCompare:n=>{labState.base=+n===0;$('#labOut').innerHTML=labOutput()},
 labLayer:n=>{labState.metric=+n;$('#labOut').innerHTML=labOutput()}
})
document.addEventListener('input',e=>{
 const k=e.target.dataset.lab
 if(k==null||!labState)return
 const value=+e.target.value
 labState.v[k]=value;labState.base=false
 $('#labVal'+k).textContent=value+tuning[1][k][1]
 $('#labNote').textContent=labForecast(labState.i,labState.v).ok?'全部达标，可以提交验证。':'继续调整，留意预测栏的红色指标。'
 $('#labOut').innerHTML=labOutput()
})
