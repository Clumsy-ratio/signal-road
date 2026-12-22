'use strict';
// One version per account. A stale tab must ask before replacing another tab's work.
(()=>{
 let revision=0,dirty=false,conflict=false,sending=null,timer,info='',sequence=0;
 const readLocal=()=>({game:get('',null),gallery:get('-movies',[])});
 const status=t=>{info=t;window.showSyncState()};
 window.showSyncState=()=>{let label=$('#syncinfo');if(label)label.textContent=info};
 const showError=t=>{status(t);toast(t)};
 function readRemote(){
   return fetch('/api/save',{cache:'no-store'}).then(async r=>{
     if(!r.ok)throw Error('请返回账户中心重新登录');
     const v=await r.json();
     if(v.uid!==scopeId)throw Error('登录账号已切换，请重新进入游戏');
     if(v.data&&!valid(v.data.game))throw Error('服务器存档版本不兼容');
     return v;
   });
 }
 function schedule(){
   if(!g)return;
   dirty=true;sequence++;put('-pending',revision);
   status(conflict?'其他设备已保存，请处理冲突':'等待同步');
   clearTimeout(timer);timer=setTimeout(()=>flush(),420);
 }
 const setClean=()=>{dirty=false;put('-pending',null);status('服务器已同步 · '+revision)};
 async function flush(){
   if(conflict||!dirty||!g)return;
   if(sending)return sending;
   const ticket=sequence;
   sending=(async()=>{
     try{
       const r=await fetch('/api/save',{method:'POST',headers:{'Content-Type':'application/json','X-Road-Client':'1'},
         body:JSON.stringify({uid:scopeId,rev:revision,data:{game:g,gallery}}),signal:AbortSignal.timeout(15000)});
       const d=await r.json();
       if(r.status===409){conflict=true;showError('另一台设备的进度有更新，请从设置进入账户中心处理');return}
       if(!r.ok){showError(d.error||'同步未完成');return}
       revision=d.rev;
       if(ticket===sequence)setClean();
       else put('-pending',revision);
     }catch{showError('服务器暂时离线，进度等待同步')}
     finally{sending=null}
   })();
   await sending;
   if(!conflict&&dirty&&ticket!==sequence)await flush();
 }
 window.syncForRanking=async()=>{
   await flush();
   while(sending)await sending;
   if(conflict||dirty)throw Error('请先在账户中心完成存档同步，再提交成绩。');
   return revision;
 };
 function applyCopy(data){
   gallery=data?.gallery||[];g=data?.game||null;
   put('',g);put('-movies',gallery);setClean();
 }
 function backup(){
   if(!g)return;
   const a=document.createElement('a');
   a.href=URL.createObjectURL(new Blob([JSON.stringify({game:g,gallery})],{type:'application/json'}));
   a.download='信号之路-未同步.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
 }
 function resolve(remote){
   conflict=true;
   box('两份进度需要选择',`<p>本机第 ${g.day} 天，完成 ${g.record.length} 单。服务器第 ${remote.data?.game.day||1} 天，完成 ${remote.data?.game.record.length||0} 单。</p>
   <p>选择后，较早的进度也可能覆盖较新的进度。可先导出本机备份。保留一份生涯时，会合并双方的成就和剧情。</p>
   <div class="stack">${b('backupLocal','下载本机备份')+b('useRemote','保留服务器进度')+b('useLocal','用本机进度替换服务器进度','hot')}</div>`,true);
   A.backupLocal=backup;
   A.useRemote=()=>{
    const other={game:g,gallery};
    revision=remote.rev;applyCopy(remote.data);conflict=false;
    if(g){
      const original=JSON.stringify({game:g,gallery});
      g.honors=BadgeBook.merge(g.honors,other.game.honors);
      gallery=BadgeBook.union(gallery,other.gallery);
      BadgeBook.update(g,gallery,true);
      if(JSON.stringify({game:g,gallery})!==original)persist();
    }
    home();
   };
   A.useLocal=async()=>{
    revision=remote.rev;conflict=false;
    g.honors=BadgeBook.merge(g.honors,remote.data?.game.honors);
    gallery=BadgeBook.union(gallery,remote.data?.gallery||[]);
    BadgeBook.update(g,gallery,true);
    persist();home();await flush();
   };
 }
 A.lobby=async()=>{
   try{
     if(!conflict){await flush();if(sending)await sending}
     if(conflict)return resolve(await readRemote());
     if(!dirty)return location.assign('/');
   }catch(e){showError(e.message)}
   box('进度尚未同步',`<p>先备份，或恢复网络后重试。返回账户中心后可重新登录。</p><div class="stack">${b('backupLocal','下载当前存档')+b('backAnyway','返回账户中心')+b('close','留在游戏','hot')}</div>`);
 };
 A.backupLocal=backup;
 A.backAnyway=()=>location.assign('/');
 window.addEventListener('online',()=>flush());
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
 setInterval(()=>{if(!document.hidden&&dirty&&!conflict)flush()},30000);
 async function init(){
   const remote=await readRemote(),local=readLocal(),previous=get('-pending',null);
   revision=remote.rev;
   window.queueRoadSave=schedule;
   if(previous!==null&&local.game&&valid(local.game)&&JSON.stringify(local)!==JSON.stringify(remote.data)){
     gallery=local.gallery;boot(local.game);dirty=true;
     if(previous!==revision)return resolve(remote);
     schedule();return;
   }
   applyCopy(remote.data);boot(g);
 }
 init().catch(e=>{
    root.innerHTML='<div class="wrap space"><h2>未能载入生涯</h2><p class="notice">'+esc(e.message)+'</p><a href="/">返回账户中心</a></div>';
 });
})();
