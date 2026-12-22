'use strict';
const card=document.querySelector('#card'),note=document.querySelector('#message');
let state,messageTimer;
function warn(text){
 clearTimeout(messageTimer);note.hidden=false;note.textContent=text;
 messageTimer=setTimeout(()=>note.hidden=true,5000);
}
async function api(path,data){
 const r=await fetch('/api/'+path,data?{method:'POST',headers:{'Content-Type':'application/json','X-Road-Client':'1'},body:JSON.stringify({...data,uid:state?.user?.uid})}:{cache:'no-store'});
 const v=await r.json();
 if(!r.ok)throw Error(v.error||'无法连接，请稍后重试');
 return v;
}
function button(k,label,c=''){return `<button type="button" data-go="${k}" class="${c}">${label}</button>`}
function form(action){
 const first=action==='setup',login=action==='login';
 card.innerHTML=`<h2>${first?'创建站主账号':login?'登录生涯':'注册新账号'}</h2>
 <p>${first?'首次设置需要启动服务时显示的一次性初始化码。':login?state.mode==='private'?'私人存档空间，仅供站主本人访问。':'登录后可跨设备接着玩。':'本服务器保存昵称与进度，默认不参与公开排名。'}</p>
 <form data-action="${action}">
 ${first?'<label>初始化码<input type="password" name="setup" autocomplete="off" required></label>':''}
 <label>玩家昵称<input type="text" name="name" minlength="2" maxlength="24" placeholder="2 至 24 个字符" autocomplete="username" required></label>
 <label>密码<input type="password" name="password" minlength="12" maxlength="128" placeholder="至少 12 个字符" autocomplete="${login?'current-password':'new-password'}" required></label>
 <button type="submit" class="hot">${first?'完成设置':login?'登录':'创建账号'}</button></form>
 ${login&&state.signup?button('register','没有账号？注册新玩家','light'):action==='register'?button('login','返回登录','light'):''}`;
}
function profile(){
 const u=state.user,online=state.mode==='online';
 card.innerHTML=`<div class="line"><h2>${u.name}</h2>${button('logout','退出登录')}</div>
 <p>${u.revision?'第 '+u.days+' 天　·　'+u.completed+' / 12 张工单　·　★ '+u.stars+' / 36':'尚无云端进度，进入游戏后可以导入离线存档。'}</p>
 <a class="hot" href="/play/">${u.revision?'继续生涯':'开始游戏'}　→</a>
 ${online?'<div class="row">'+button('clears','通关榜')+button('rank','进度榜')+(u.admin?button('admin','后台管理'):'')+'</div>':''}
 <p>进度自动同步到本服务器。共用设备时，游玩后请退出登录。</p>`;
}
async function clears(division=0){
 const result=await api('clears?division='+division);
 const label=['标准','硬核','标准全勤','硬核全勤'];
 card.innerHTML=`<h2>服务器通关榜</h2>
 <p>选择组别查看前 50 名。完成十章后，在游戏结局页主动提交。每个账号每组保留一份最佳成绩。</p>
 <div class="row divisions">${label.map((s,i)=>button('clears:'+i,s,i===division?'hot':'')).join('')}</div>
 <p>本组共 ${result.count} 人　·　${result.mine?'我的名次 #'+result.mine.place:'尚未上榜'}</p>
 <div class="board">${result.rows.map(t=>`<div class="line"><b>${t.place}　${t.alias}${t.mine?' · 我':''}</b><small>★ ${t.stars} · 复核 ${t.checks} · ${t.days} 天</small></div>`).join('')||'等待第一位通关的工程师'}</div>
 <a href="/play/">在游戏内查看及管理成绩</a>${button('return','返回账户','light')}`;
}
function ranking(){
 card.innerHTML=`<h2>生涯进度榜</h2><p>按当前存档星数排序，同星数时先看工单数，再看用时。仅作趣味交流。</p>
 <div class="board">${state.ranks.map((t,i)=>`<div class="line"><b>${i+1}　${t.name}</b><small>★ ${t.stars} · ${t.completed} 单 · ${t.days} 天</small></div>`).join('')||'等待第一位上榜的工程师'}</div>
 ${button('rankChange',state.user.listed?'退出排名':'公开昵称与成绩并加入排名','hot')+button('return','返回账户','light')}`;
}
function admin(){
 card.innerHTML=`<h2>后台管理</h2><p>共 ${state.members.length} 名普通玩家。停用后会注销该玩家的登录，存档保留。</p>
 <div class="line"><b>新玩家注册</b>${button('signChange',state.signup?'暂停注册':'开放注册')}</div>
 <div class="board">${state.members.map(t=>`<div class="line"><b>${t.name}</b><small>★ ${t.stars}</small>${button('member:'+t.uid,t.blocked?'恢复':'停用')}</div>`).join('')}</div>
 ${button('return','返回账户','light')}`;
}
async function start(view){
 state=await api('state');
 document.querySelector('#kind').textContent=state.mode==='private'?'私人版':'在线版';
 if(!state.user)return form(state.first?'setup':'login');
 if(view==='admin'&&state.user.admin&&state.mode==='online')return admin();
 if(view==='rank'&&state.mode==='online')return ranking();
 profile();
}
card.addEventListener('submit',async e=>{
 e.preventDefault();const f=e.target,s=f.querySelector('button');s.disabled=true;
 try{await api(f.dataset.action,Object.fromEntries(new FormData(f)));f.reset();await start()}catch(err){warn(err.message)}finally{s.disabled=false}
});
card.addEventListener('click',async e=>{
 const b=e.target.closest('[data-go]');if(!b)return;
 const [act,id]=b.dataset.go.split(':');b.disabled=true;
 try{
  if(['register','login'].includes(act))return form(act);
  if(act==='clears')return await clears(Number(id||0));
  if(act==='rankChange'){await api('ranking',{enabled:!state.user.listed});return await start('rank')}
  if(act==='signChange'){await api('signup',{enabled:!state.signup});return await start('admin')}
  if(act==='member'){
    const item=state.members.find(t=>t.uid===id);
    if(!item.blocked&&!confirm('确认停用玩家 '+item.name+'？'))return;
    await api('member',{target:id,enabled:!!item.blocked});return await start('admin');
  }
  if(act==='logout'){
    await api('logout',{});
    try{for(const k of Object.keys(localStorage))if(k.startsWith('signal-road/career/v1/'+state.user.uid))localStorage.removeItem(k)}catch{}
  }
  await start(act);
 }catch(err){warn(err.message)}finally{b.disabled=false}
});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
start().catch(()=>card.textContent='连接暂时不可用，请刷新页面重试。');
