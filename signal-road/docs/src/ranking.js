// An offline file never contacts the public service. Account servers use their own board.
const rankings=(()=>{
 const publicSite='https://signal-road-ranks.solarteal16385.chatgpt.site'
 const gameSite='https://clumsy-ratio.github.io/signal-road/'
 const account=document.querySelector('meta[name=road-mode]')?.content==='online'&&!!scopeId
 const web=!scopeId&&window.location?.origin==='https://clumsy-ratio.github.io'
 const service=account?'':publicSite
 const rules=FinishRules
 const title='通关排行榜'
 const link=(url,label)=>`<a class="boardLink" href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`
 let division=0,serial=0,board=null,writing=false
 function key(make=false){
  let code=get('-rank-key','')
  if(/^[a-f0-9]{64}$/.test(code))return code
  if(!make)return ''
  code=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('')
  if(!put('-rank-key',code)||get('-rank-key','')!==code)throw Error('浏览器无法保存撤榜凭据，请先允许本地存储。')
  return code
 }
 async function api(group,action,alias){
  const url=service+'/api/clears?division='+group
  let data
  if(account){
   if(action!=='read'){
    const rev=action==='post'?await window.syncForRanking():undefined
    data={action,uid:scopeId,rev,alias}
   }
  }else if(web){
   const code=key(action==='post')
   if(code)data={action,key:code,alias,proof:action==='post'?rules.proof(g):undefined}
  }else throw Error('请在联网版本中打开通关榜。')
  const headers=account?{'Content-Type':'application/json','X-Road-Client':'1'}:{'Content-Type':'text/plain'}
  const call=new AbortController(),timer=setTimeout(()=>call.abort(),12000)
  let response,value
  try{
   response=await fetch(url,{cache:'no-store',credentials:account?'same-origin':'omit',referrerPolicy:account?'same-origin':'no-referrer',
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
   <div class="spread boardTop"><b>${I('globe')} ${account?'本服':'公开服'}　·　${board?board.count+' 人':'服务器排名'}</b>${b('rankRefresh',I('redo')+'刷新','btnS',writing)}</div>
   <div class="divisionBar">${buttons}</div>
   <div class="boardSelf"><div>${here?'本次通关　':''}${progress}</div>
   ${mine?'我在本组排第 '+mine.place+' 名　·　'+esc(mine.alias)+'<small>'+line(mine)+'</small>':''}
   ${actions?'<div class="row">'+actions+'</div>':''}</div>
   <div role="status" class="${error?'R':'G'}">${esc(status)}</div>
   ${board?board.rows.length?`<div class="rankRows">${board.rows.map(row).join('')}</div>`:
    '<div class="clearEmpty">'+I('trophy')+'<b>这个组别还没有通关记录</b>第一位上榜的工程师会是谁？</div>':''}
   <div class="hint">前 50 名按星数、复核答对数从高到低排列，同分时游戏天数少者优先，完全相同则先提交者在前。每${account?'个账号':'个浏览器'}每组只保留最佳。仅供交流。</div>
   ${web?link(publicSite,'在独立页面查看排行榜'):''}
  </div>`,false,true)
 }
 async function show(d=rules.division(g),action='read',alias){
  if(writing)return
  if(!web&&!account){
   const priv=!!scopeId
   box(title,`<div class="clearEmpty">${I('trophy')}<b>${priv?'私人版不公开成绩':'当前为离线或独立副本'}</b></div>
    <p>${priv?'私人存档不接入公开排行榜。':'从「设置与存档」导出通关存档，再到正式网页版导入。仅在你确认提交后公开昵称和成绩。'}</p>
    ${priv?'':link(gameSite,'打开正式网页版')+'　'+link(publicSite,'查看服务器榜单')}${g?b('export','导出本局存档','go'):''}`);return
  }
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
  const actual=rules.score(rules.proof(g))
  if(actual?.division!==division||writing)return
  box('确认公开通关成绩',`<div class="joinCard"><b>${rules.divisions[division]}　·　${line(actual)}</b>
   <label>上榜昵称<input id="rankAlias" maxlength="24" value="${esc(get('-rank-alias',''))}" autocomplete="off" placeholder="取个昵称，无需真实姓名"></label>
   <small>1 至 12 个汉字、字母、数字、间隔号、短横线或下划线。</small></div>
   <p>${web?'公开榜对所有人可见。上传通关核验数据和随机的本机凭据，不上传角色姓名、工作日志或完整存档。':'仅在本服展示。服务器从你已同步的存档核算成绩。'}公开内容为昵称、组别、结局、星数、复核答对数和游戏天数。</p>
   <div class="notice">${web?'同一浏览器可随时撤榜。清除网站数据会丢失撤榜凭据，导出的游戏存档不含该凭据。':'可以用同一账号撤榜，进度榜的公开设置不受影响。'}新开生涯会保留已提交的最佳成绩。</div>
   <div class="row">${b('rankRefresh','取消','grow')+b('postScore','确认提交','hot grow')}</div>`,true)
 }
 Object.assign(A,{
  ranking:()=>show(),division:d=>show(+d),rankRefresh:()=>show(division),rankConfirm:confirm,
  postScore:()=>{
   const alias=$('#rankAlias')?.value.trim().normalize('NFC')
   if(!rules.aliasOK(alias))return toast('请使用 1 至 12 个字的昵称，避免空格和特殊符号。')
   return show(division,'post',alias)
  },
  rankRemove:()=>ask('撤下本组成绩','将删除「'+rules.divisions[division]+'」组的个人最佳。其他组别和游戏存档不受影响。','unrank','确认撤榜','rankRefresh'),
  unrank:()=>show(division,'remove')
 })
 return {show}
})()
