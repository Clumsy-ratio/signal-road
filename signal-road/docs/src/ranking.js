// GitHub Pages and offline copies use device-local results; explicitly self-hosted account servers use their own board.
const rankings=(()=>{
 const account=document.querySelector('meta[name=road-mode]')?.content==='online'&&!!scopeId
 const rules=FinishRules
 const title='通关排行榜'
 let division=0,serial=0,board=null,writing=false
 async function api(group,action,alias){
  if(!account)throw Error('当前版本不连接排名服务器。')
  const url='/api/clears?division='+group
  let data
  if(action!=='read'){
   const rev=action==='post'?await window.syncForRanking():undefined
   data={action,uid:scopeId,rev,alias}
  }
  const headers={'Content-Type':'application/json','X-Road-Client':'1'}
  const call=new AbortController(),timer=setTimeout(()=>call.abort(),12000)
  let response,value
  try{
   response=await fetch(url,{cache:'no-store',credentials:'same-origin',referrerPolicy:'same-origin',
    signal:call.signal,...(data?{method:'POST',headers,body:JSON.stringify(data)}:{})})
   value=await response.json()
  }catch{throw Error('暂时连不上排名服务器。请检查网络后刷新，生涯进度不受影响。')}
  finally{clearTimeout(timer)}
  if(!response.ok)throw Error(value.error||'排行榜暂时不可用。')
  if(value.division!==group||!Array.isArray(value.rows))throw Error('排行榜数据未就绪，请重试。')
  return value
 }
 function row(x){
  return `<div class="rankItem ${x.mine?'mine':''}">
   <strong>${pad(x.place)}</strong><span>${esc(x.alias)}${x.mine?'<em>我</em>':''}<small>${rules.endings[x.ending]}</small></span>
   <span class="O">★ ${x.stars}<small>复核 ${x.checks} / 12</small></span><span>${x.days} 天</span></div>`
 }
 const line=x=>`★ ${x.stars}　复核 ${x.checks} / 12　·　${x.days} 天　·　${rules.endings[x.ending]}`
 function scoreboard(status='',error=false){
  const mine=board?.mine,actual=rules.score(rules.proof(g)),here=actual?.division===division
  const buttons=rules.divisions.map((v,i)=>b('division:'+i,v,division===i?'selected':'',writing)).join('')
  let progress=!g?'完成十章并选定结局后，就能在这里提交成绩。':
    g.phase!=='end'?'本局主线 '+g.record.length+' / 12　·　选定结局并看完或跳过片尾后可上榜。':
    !actual?'存档缺少完整的工单、考试或团队记录，无法核验通关成绩。':
    !here?'本局属于「'+rules.divisions[actual.division]+'」组。':line(actual)
  let actions=''
  if(board){
   if(here)actions=rules.better(actual,mine)?b('rankConfirm',mine?'更新最佳成绩':'提交通关成绩','hot btnS'):'<small class="G">已保留个人最佳</small>'
   if(actual&&!here)actions=b('division:'+actual.division,'查看本局组别','btnS')
   if(mine)actions+=b('rankRemove','撤下本组成绩','btnS')
  }
  box(title,`<div id="clearBoard" data-load="${serial}">
   <div class="spread boardTop"><b>${I('globe')} 本服　·　${board?board.count+' 人':'服务器排名'}</b>${b('rankRefresh',I('redo')+'刷新','btnS',writing)}</div>
   <div class="divisionBar">${buttons}</div>
   <div class="boardSelf"><div>${here?'本次通关　':''}${progress}</div>
   ${mine?'我在本组排第 '+mine.place+' 名　·　'+esc(mine.alias)+'<small>'+line(mine)+'</small>':''}
   ${actions?'<div class="row">'+actions+'</div>':''}</div>
   <div role="status" class="${error?'R':'G'}">${esc(status)}</div>
   ${board?board.rows.length?`<div class="rankRows">${board.rows.map(row).join('')}</div>`:
    '<div class="clearEmpty">'+I('trophy')+'<b>这个组别还没有通关记录</b>第一位上榜的工程师会是谁？</div>':''}
   <div class="hint">前 50 名按星数、复核答对数从高到低排列，同分时游戏天数少者优先，完全相同则先提交者在前。每个账号每组只保留最佳。仅供交流。</div>
  </div>`,false,true)
 }
 function savedBest(){
  const all=get('-local-clear-best',{})
  return all&&typeof all==='object'&&!Array.isArray(all)?all:{}
 }
 function localBoard(status=''){
  const records=savedBest(),actual=rules.score(rules.proof(g))
  const valid=x=>x&&Number.isInteger(x.ending)&&x.ending>=0&&x.ending<rules.endings.length&&Number.isInteger(x.stars)&&x.stars>=0&&x.stars<=36&&Number.isInteger(x.checks)&&x.checks>=0&&x.checks<=12&&Number.isInteger(x.days)&&x.days>0
  box('本地通关成绩',`<div class="notice"><b>仅本机成绩 · 非公共排行榜</b><p>网页版由 GitHub Pages 托管，已停用原公共排名服务，不会联网提交成绩。离线版也可使用本地最佳成绩。</p></div>
   <div class="boardSelf"><b>本局通关</b><div>${actual?line(actual):'完成十章并选定结局后，可保存本次通关成绩。'}</div>
   ${actual&&rules.better(actual,valid(records[actual.division])?records[actual.division]:null)?b('localRankSave','保存本机最佳成绩','hot btnS'):''}</div>
   <div role="status">${esc(status)}</div>
   <h3>四组个人最佳</h3><div class="rankRows">${rules.divisions.map((label,i)=>`<div class="rankItem"><b>${label}</b><span>${valid(records[i])?line(records[i]):'暂无成绩'}</span></div>`).join('')}</div>
   <p class="hint">成绩仅保存在该浏览器，不代表全服排名；不同设备、网页版和单机版的本地成绩不自动同步。</p>`,false,true)
 }
 async function show(d=rules.division(g),action='read',alias){
  if(writing)return
  if(!account){localBoard();return}
  const id=++serial
  division=+d;board=null;writing=action!=='read'
  scoreboard(writing?'正在保存…':'正在读取服务器排名…')
  const current=()=>serial===id&&!!dialog.querySelector('#clearBoard')
  try{
   const result=await api(division,action,alias)
   if(id!==serial)return
   board=result;writing=false
   if(action==='post'&&result.changed)put('-rank-alias',alias)
   if(!current())return
   scoreboard(action==='read'?'':action==='remove'?'本组成绩已撤下。':result.changed?'成绩已提交，当前排名 #'+result.mine.place:'已有同等或更好成绩，保留原排名。')
   if(action==='post'&&result.changed)cue('success')
  }catch(e){
   if(id!==serial)return
   writing=false
   if(current())scoreboard(e.message,true)
  }
 }
 function confirm(){
  if(!account)return localBoard()
  const actual=rules.score(rules.proof(g))
  if(actual?.division!==division||writing)return
  box('确认公开通关成绩',`<div class="joinCard"><b>${rules.divisions[division]}　·　${line(actual)}</b>
   <label>上榜昵称<input id="rankAlias" maxlength="24" value="${esc(get('-rank-alias',''))}" autocomplete="off" placeholder="取个昵称，无需真实姓名"></label>
   <small>1 至 12 个汉字、字母、数字、间隔号、短横线或下划线。</small></div>
   <p>仅在本服展示。服务器从你已同步的存档核算成绩。公开内容为昵称、组别、结局、星数、复核答对数和游戏天数。</p>
   <div class="notice">可以用同一账号撤榜，进度榜的公开设置不受影响。新开生涯会保留已提交的最佳成绩。</div>
   <div class="row">${b('rankRefresh','取消','grow')+b('postScore','确认提交','hot grow')}</div>`,true)
 }
 Object.assign(A,{
  ranking:()=>show(),division:d=>show(+d),rankRefresh:()=>show(division),rankConfirm:confirm,
  localRankSave:()=>{
   if(account)return
   const actual=rules.score(rules.proof(g)),best=savedBest()
   if(!actual)return localBoard('本局尚未完成，无法保存。')
   if(!rules.better(actual,best[actual.division]))return localBoard('已有同等或更好的本机成绩。')
   best[actual.division]=actual
   return localBoard(put('-local-clear-best',best)?'本机最佳已保存。':'浏览器禁止本地存储，保存失败。')
  },
  postScore:()=>{
   if(!account)return localBoard()
   const alias=$('#rankAlias')?.value.trim().normalize('NFC')
   if(!rules.aliasOK(alias))return toast('请使用 1 至 12 个字的昵称，避免空格和特殊符号。')
   return show(division,'post',alias)
  },
  rankRemove:()=>ask('撤下本组成绩','将删除「'+rules.divisions[division]+'」组的个人最佳。其他组别和游戏存档不受影响。','unrank','确认撤榜','rankRefresh'),
  unrank:()=>show(division,'remove')
 })
 return {show}
})()
