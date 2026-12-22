// An independent inbox. Technical exercise answers never close an incident.
function inbox(filter=0){
 orderView=filter
 const t=journey(),list=places.filter(p=>siteUnlocked(p.id)&&(!filter||(filter===1?t.tickets[p.id]<=0:t.tickets[p.id]>0)))
 box('分析工单',`<div class="dispatchTop"><b>已归档 ${solvedCount()} / 50</b><span class="label">INCIDENT DESK</span></div>
 <p>每个地址都有独立的异常记录。依次判断根因、选择措施、确定验收依据。完成专项任务不会关闭这里的工单，工单也不会卡住主线。</p>
 <div class="row space">${['全部','待处理','已归档'].map((s,k)=>b('inbox:'+k,s,'btnS '+(k===filter?'selected':''))).join('')}</div>
 <div class="orderList">${list.sort((a,b)=>b.ch-a.ch||a.id-b.id).map(p=>b('ticket:'+p.id,
 `<span><b>${pad(p.id+1)}　${p.name}</b><small>${p.evidence}</small></span><strong class="${t.tickets[p.id]>0?'G':'O'}">${t.tickets[p.id]>0?'已归档':t.tickets[p.id]===0?'复核':'分析'}</strong>`)).join('')||'没有符合条件的工单。'}</div>`,false,true)
}
function ticket(id){
 if(!siteUnlocked(id))return
 planDraft={id,picks:[]}
 showPlan()
}
function showPlan(){
 const {id,picks}=planDraft,p=places[id],step=picks.length,t=journey()
 const labels=['根因研判','处理措施','复测依据'],fields=['cause','action','check'],done=t.tickets[id]>0
 const menu=b('inbox:'+orderView,'工单列表','btnS')+b('visit:'+id,'查看地址','btnS')
 const summary=`<div class="spread"><span class="label">INC ${pad(id+1)} / ${districts[p.level][1]}</span><b class="G">${done?'已归档':(step+1)+' / 3'}</b></div>
 <div class="notice">${p.evidence}</div>`
 const select=labels.map((n,i)=>i>=step&&!done?'':`<div class="pathStep"><small>${n}</small>${places[done?id:picks[i]][fields[i]]}</div>`).join('')
 if(done){
  box(p.name+' · 闭环报告',summary+select+'<div class="row space">'+menu+'</div>');return
 }
 const low=p.ch*5,m=(id-low),keys=shuffleCase([id,low+(m+1+step)%5,low+(m+2+step)%5],id*23+29+step)
 box(p.name+' · '+labels[step],summary+select+`<h3>${labels[step]}</h3>
 ${keys.map(k=>b('plan:'+k,places[k][fields[step]],'option')).join('')}
 <div class="row space">${step?b('undoPlan','上一步','btnS'):''}${menu}</div>`)
}
function planPick(k){
 if(!planDraft)return
 const {id,picks}=planDraft,t=journey()
 if(!siteUnlocked(id)||t.tickets[id]>0)return
 picks.push(k)
 if(picks.length<3)return showPlan()
 const bad=picks.findIndex(n=>n!==id),p=places[id],first=t.tickets[id]===-1
 planDraft=null
 t.tickets[id]=bad<0?first?2:1:0
 let effect='复盘记录已保存。'
 if(isActive()){
  if(bad<0){
   const pay=(first?180:90)+p.level*30
   apply({cash:pay,ops:1,rep:first?1:0})
   effect='分析费 '+cash(pay)+'　·　后台分析 +1'
   log(p.name+' · '+p.action+'，'+p.check+'。')
  }else if(first){pressure(3);effect='首次退回 · 压力 +3'}
 }
 save();refreshCareerUI();cue(bad<0?'success':'error')
 box(bad<0?'方案已归档':'分析退回',`<span class="label">${p.name}　/　${effect}</span>
 <p>${p.evidence}</p>
 ${['根因','措施','复测'].map((name,j)=>`<div class="pathStep"><b class="${picks[j]===id?'G':'R'}">${name} · ${picks[j]===id?'通过':'需修订'}</b><small>${p[['cause','action','check'][j]]}</small></div>`).join('')}
 <div class="row space">${b('inbox:'+orderView,'工单列表','grow')+b((bad<0?'visit:':'ticket:')+id,bad<0?'查看地址':'重新分析','hot grow')}</div>`)
}
function jobAdvice(id){
 const address=[0,5,10,10,0,20,25,30,35,42,43,49][id],p=places[address]
 if(id>=6)return `<details class="reviewNote"><summary>分析措施 · ${jobs[id][1]}</summary><p>现场　${jobs[id][3]}</p><p>措施　${jobs[id][5][jobs[id][6]]}</p><p>验证　${jobs[id][7]}</p></details>`
 return `<details class="reviewNote"><summary>分析措施 · ${p.name}</summary><p>现象　${p.evidence}</p><p>判断　${p.cause}</p><p>措施　${p.action}</p><p>复测　${p.check}</p></details>`
}
Object.assign(A,{inbox:(k=0)=>inbox(+k),ticket:id=>ticket(+id),plan:i=>planPick(+i),undoPlan:()=>{planDraft.picks.pop();showPlan()}})
