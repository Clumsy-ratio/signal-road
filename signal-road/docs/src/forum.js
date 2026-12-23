// GitHub Issues is the forum's only shared data store. No write token is shipped.
const PlayerForum=(()=>{
 const repo='https://github.com/Clumsy-ratio/signal-road',api='https://api.github.com/repos/Clumsy-ratio/signal-road'
 const version='1.6.0',prefix='[玩家反馈]',categories=['BUG / 故障','玩法建议','界面体验','剧情与数值','其他']
 let seq=0,cache=[],commentCache=new Map(),filter='open',memoryDraft=null
 const official=repo+'/issues/1'
 const link=(url,label)=>'<a class="forumLink" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>'
 const date=v=>typeof v==='string'?v.slice(0,10):''
 const shorten=(v,n)=>Array.from(String(v??'')).slice(0,n).join('')
 const issueLike=x=>x&&Number.isSafeInteger(x.number)&&x.number>0&&!x.pull_request&&typeof x.title==='string'&&x.title.startsWith(prefix)
 function draft(){
  const d=memoryDraft||get('-forum-draft',{})
  return {category:categories.includes(d?.category)?d.category:categories[0],title:shorten(d?.title,60),body:shorten(d?.body,700)}
 }
 function makeURL(d){
  const t=d.title.trim(),body=d.body.trim()
  if(!t||!body)throw Error('请填写标题和反馈内容。')
  if(!categories.includes(d.category)||Array.from(t).length>60||Array.from(body).length>700)throw Error('请检查分类和字数。')
  const message='分类：'+d.category+'\n游戏版本：v'+version+'\n\n'+body
  const url=repo+'/issues/new?title='+encodeURIComponent(prefix+' '+t)+'&body='+encodeURIComponent(message)
  if(url.length>7800)throw Error('内容太长，请缩短后重试。')
  return url
 }
 function readDraft(){
  const old=draft()
  return {category:$('#forumCategory')?.value||old.category,title:$('#forumTitle')?.value??old.title,body:$('#forumBody')?.value??old.body}
 }
 function saveDraft(){const d=readDraft();memoryDraft=d;return put('-forum-draft',d)}
 function compose(status='',publish=''){
  const d=draft()
  box('玩家论坛 · 发表建议',`<div id="forumPanel" class="forumPanel"><div class="notice">反馈会公开显示在 GitHub Issues。请勿填写真实身份、密码、客户数据或上传完整存档。提交前请检查内容；游戏不会上传生涯数据。</div>
   <label class="forumField">分类<select id="forumCategory">${categories.map(x=>'<option'+(x===d.category?' selected':'')+'>'+esc(x)+'</option>').join('')}</select></label>
   <label class="forumField">标题<input id="forumTitle" maxlength="60" value="${esc(d.title)}" placeholder="例如：优化路测地图"></label>
   <label class="forumField">反馈内容<textarea id="forumBody" maxlength="700" rows="6" placeholder="描述问题、复现步骤或希望增加的功能">${esc(d.body)}</textarea></label>
   <p class="hint">最多 700 字。填写后可存本地草稿；发表时由 GitHub 登录和提交，确认后才会出现在论坛。</p>
   <div class="row forumActions">${b('forum','返回论坛','btnS')}${b('forumSave','保存草稿','btnS')}${b('forumPrepare','前往 GitHub 发表','hot')}</div>
   <p role="status">${esc(status)}</p>${publish?'<div class="notice">草稿已准备。'+link(publish,'打开已填写的 GitHub Issue')+'，在 GitHub 确认创建。返回论坛刷新即可查看，未提交不算发布。</div>':''}
   </div>`,false,true)
 }
 function display(status=''){
  const shown=cache.filter(x=>filter==='all'||x.state===filter)
  box('玩家论坛',`<div id="forumPanel" class="forumPanel"><div class="forumIntro"><div><span class="label">SIGNAL ROAD / COMMUNITY</span><h3>一起把信号之路做得更好</h3><p>BUG、玩法、界面、剧情和数值建议均可参与。每天 08:00（北京时间）整理反馈，评估并推进版本迭代。</p></div>${b('forumCompose','＋ 发表建议','hot')}</div>
   <div class="notice"><b>官方留言区</b><p>玩家可通过 GitHub 登录发表或回复，确认提交后同步到公开仓库。无需额外服务器。</p>${link(official,'打开官方反馈帖 · 留言')}　${link(repo+'/issues','查看所有 GitHub Issues')}</div>
   <div class="spread"><div class="divisionBar">${[['open','待处理'],['closed','已关闭'],['all','全部']].map(([k,v])=>b('forumFilter:'+k,v,filter===k?'selected':'')).join('')}</div>${b('forumRefresh','刷新论坛','btnS')}</div>
   <p role="status">${esc(status)}</p>
   <div class="forumRows">${shown.length?shown.map(x=>`<article class="forumPost"><div class="spread"><b>${esc(shorten(x.title.replace(prefix,''),120))}</b><small class="${x.state==='closed'?'G':'O'}">${x.state==='closed'?'已关闭':'待处理'}</small></div><p>${esc(shorten(x.body,150))||'（暂无正文）'}</p><div class="spread"><small> #${x.number} · ${esc(shorten(x.user?.login||'玩家',50))} · ${date(x.updated_at)} · ${Number.isSafeInteger(x.comments)?x.comments:0} 条留言</small>${b('forumThread:'+x.number,'查看留言','btnS')}</div></article>`).join(''):'<p class="hint">点击刷新读取最新反馈。未联网时仍可撰写草稿。</p>'}</div>
   </div>`,false,true)
 }
 async function json(path){
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),10000)
  try{
   const res=await fetch(api+path,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',headers:{Accept:'application/vnd.github+json'}})
   if(!res.ok)throw Error('GitHub 暂不可用（'+res.status+'）')
   return await res.json()
  }finally{clearTimeout(timer)}
 }
 function current(id){return id===seq&&!!dialog.querySelector('#forumPanel')}
 async function refresh(){
  const id=++seq;display('正在读取 GitHub 最新反馈…')
  try{
   const data=await json('/issues?state=all&sort=updated&direction=desc&per_page=50')
   if(!Array.isArray(data))throw Error('论坛数据格式异常')
   if(!current(id))return
   cache=data.filter(issueLike);display('最近更新的反馈帖：'+cache.length+' 个')
  }catch{if(current(id))display('无法读取 GitHub。请检查网络，或打开官方留言区；已有内容与草稿不受影响。')}
 }
 function threadView(x,comments,status=''){
  box('玩家论坛 · 帖子详情',`<div id="forumPanel" class="forumPanel"><article class="forumPost"><h3>${esc(shorten(x.title,150))}</h3><small>#${x.number} · ${esc(shorten(x.user?.login||'玩家',50))} · ${date(x.created_at)}</small><p class="forumText">${esc(shorten(x.body,3000))}</p></article><div class="spread"><h3>评论区</h3>${link(repo+'/issues/'+x.number,'去 GitHub 留言 / 回复')}</div><p role="status">${esc(status)}</p>
   ${comments.map(c=>`<article class="forumPost"><small>${esc(shorten(c.user?.login||'玩家',50))} · ${date(c.created_at)}</small><p class="forumText">${esc(shorten(c.body,2000))}</p></article>`).join('')||'<p class="hint">暂无显示的评论。</p>'}
   ${b('forum','返回论坛','btnS')}</div>`,false,true)
 }
 async function thread(number){
  const n=Number(number),x=cache.find(v=>v.number===n)
  if(!x)return display('帖子不存在，请刷新。')
  const id=++seq;threadView(x,commentCache.get(n)||[],'正在读取留言…')
  try{
   const data=await json('/issues/'+n+'/comments?per_page=100')
   if(!Array.isArray(data))throw Error('留言数据异常')
   if(!current(id))return
   commentCache.set(n,data.filter(c=>c&&typeof c.body==='string'));threadView(x,commentCache.get(n),'显示最多 100 条公开留言')
  }catch{if(current(id))threadView(x,commentCache.get(n)||[],'读取失败，可在 GitHub 查看完整评论。')}
 }
 Object.assign(A,{
  forum:()=>{seq++;display();if(typeof fetch==='function'&&window.location?.protocol==='https:')refresh();},forumRefresh:refresh,forumFilter:k=>{if(['open','closed','all'].includes(k)){seq++;filter=k;display()}},
  forumCompose:()=>{seq++;compose()},forumThread:thread,
  forumSave:()=>{const ok=saveDraft();compose(ok?'本地草稿已保存。':'本地存储不可用，请先复制保存内容。')},
  forumPrepare:()=>{try{const d=readDraft(),url=makeURL(d);saveDraft();compose('请在 GitHub 登录并确认创建。',url)}catch(e){saveDraft();compose(e.message)}}
 })
 // Autosave only the feedback field contents locally, never the game save or an identity token.
 document.addEventListener('input',e=>{if(['forumTitle','forumBody','forumCategory'].includes(e.target?.id))saveDraft()})
 document.addEventListener('change',e=>{if(e.target?.id==='forumCategory')saveDraft()})
 return {makeURL,issueLike}
})()
