// Deploy the already committed static game. Never upload local files or change repository visibility.
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {spawnSync}=require('node:child_process');
const {setTimeout:wait}=require('node:timers/promises');
const {createHash}=require('node:crypto');
const original='Clumsy-ratio/-', repoId=1505507335, ownerId=144799592;
const check=(ok,reason)=>{if(!ok)throw Error(reason)};
const run=(args,input,stdio='pipe')=>spawnSync('gh',args,{
  encoding:'utf8',stdio,input,maxBuffer:8388608,
  env:{...process.env,GH_HOST:'github.com',GH_PAGER:'cat'}
});
function api(route,method='GET',value,optional=false){
 const args=['api','--hostname','github.com','--method',method,route];
 if(value)args.push('--input','-');
 const r=run(args,value?JSON.stringify(value):undefined);
 if(r.error)throw r.error;
 if(r.status){
  if(optional&&/HTTP 404\b/.test(r.stderr))return null;
  throw Error(route+' '+r.stderr.trim());
 }
 return r.stdout.trim()?JSON.parse(r.stdout):null;
}
const blob=bytes=>createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
async function main(){
 check(!run(['--version']).error,'请先从 https://cli.github.com/ 安装 GitHub CLI。');
 const auth=run(['api','--hostname','github.com','user','--jq','.login']);
 if(auth.status!==0){
  console.log('请在 GitHub 官方页面登录。请勿将令牌或密码发送给别人。');
  check(run(['auth','login','--hostname','github.com','--web','--git-protocol','https'],undefined,'inherit').status===0,'未完成登录。');
 }
 const me=api('user');
 check(me.id===ownerId,'请使用 Clumsy-ratio 登录，已停止。');
 const target='Clumsy-ratio/signal-road';
 const renamed=api('repos/'+target,'GET',null,true);
 const repo=renamed?.id===repoId?renamed:api('repos/'+original);
 check(repo.id===repoId&&repo.owner.id===ownerId&&!repo.archived&&repo.permissions?.admin,'仓库或管理权限与预期不符，已停止。');
 const base='repos/'+repo.full_name;
 if(process.argv.includes('--rename')){
  if(repo.full_name===target){console.log('现有名称已符合要求。'+repo.html_url);return}
  check(repo.full_name===original&&!renamed,'名称已被占用或源仓库已改名，没有执行变更。');
  check(!repo.has_pages,'仓库已有 Pages 站点。请先确认站点地址的变化，再通过设置页手动改名。');
  const previous=api(base+'/commits/main');
  check(api(base).id===repoId,'仓库已变更，请重新检查。');
  const updated=api(base,'PATCH',{name:'signal-road'});
  check(updated.id===repoId&&updated.full_name===target&&repo.private===updated.private,'请检查 GitHub 设置，未能核对改名结果。');
  const after=api('repos/'+target+'/commits/main');
  check(after.sha===previous.sha,'改名后发现 main 分支已更新，请检查最近提交。');
  console.log('仓库已改名，main 提交和可见性保持不变。'+updated.html_url);
  return;
 }
 const settings=repo.html_url+'/settings/pages';
 const source={branch:'main',path:'/docs'};
 const head=api(base+'/commits/main');
 const tree=api(base+'/git/trees/'+head.commit.tree.sha+'?recursive=1');
 const files=tree.tree.filter(x=>x.path.startsWith('docs/'));
 check(!tree.truncated&&files.length===3&&files.every(x=>x.mode==='100644'&&x.type==='blob'&&['docs/index.html','docs/RIGHTS.txt','docs/.nojekyll'].includes(x.path)),'发布目录已变化，请检查 main 分支的 docs 内容。');
 const index=files.find(x=>x.path==='docs/index.html');
 const single=tree.tree.find(x=>x.path==='signal-road/单机版/信号之路_网优工程师.html');
 check(single&&index.sha!==single.sha,'请分别打包三章试玩版和十章本体。');
 const actual=api(base+'/git/blobs/'+index.sha);
 const bytes=Buffer.from(actual.content,'base64');
 check(blob(bytes)===index.sha&&bytes.includes('<title>信号之路：网优工程师</title>'),'远端游戏文件核对失败。');
 const full=Buffer.from(api(base+'/git/blobs/'+single.sha).content,'base64');
 const version=data=>data.toString().match(/<meta name="game-version" content="([^"]+)">/)?.[1];
 check(blob(full)===single.sha&&version(bytes)&&version(full)===version(bytes),'两版本的文件或版本号不一致。');
 check(bytes.includes('const DEMO=true')&&!bytes.includes('// FULL_EDITION')&&full.includes('const DEMO=false')&&full.includes('// FULL_EDITION'),'版本标记不符，请重新打包。');
 console.log('已核对 '+repo.full_name+' 版本 '+head.sha.slice(0,8)+'。仓库为'+(repo.private?'私有':'公开')+'。');
 let pages=api(base+'/pages','GET',null,true);
 if(!pages){
  check(!repo.has_pages,'已有 Pages 站点但无法读取，请检查 '+settings);
  check(api(base+'/commits/main').sha===head.sha,'检查期间 main 分支有新提交，请重新运行。');
  try{pages=api(base+'/pages','POST',{source,build_type:'legacy'})}
  catch(e){
   console.error('无法开启 Pages，请检查 '+settings);
   if(repo.private)console.error('免费个人账号需要公开仓库才能使用 Pages。此工具不会改变可见性。公开前请检查仓库中的 LICENSE、文件及所有提交记录。');
   throw e;
  }
 }
 const validate=p=>check(p?.source?.branch==='main'&&p.source.path==='/docs'&&!p.cname&&p.build_type!=='workflow','Pages 来源或域名与预期不同，请检查 '+settings);
 validate(pages);
 console.log('正在核验 GitHub 返回的试玩地址，通常需要几分钟。');
 for(let i=0;i<60;i++){
  pages=api(base+'/pages');validate(pages);
  check(pages.status!=='errored','构建失败，请查看 '+repo.html_url+'/actions');
  if(pages.status==='built'&&pages.html_url){
   const url=new URL(pages.html_url);
   check(url.hostname==='clumsy-ratio.github.io'&&!url.username&&!url.password&&!url.port,'站点域名不符，请检查 '+settings);
   url.protocol='https:';
   let ok=false;
   try{
    const r=await fetch(url,{redirect:'follow',cache:'no-store',signal:AbortSignal.timeout(12000)});
    ok=r.ok&&new URL(r.url).origin===url.origin&&Buffer.from(await r.arrayBuffer()).equals(bytes);
   }catch{}
   if(ok){
    const info='试玩网址 '+url.href+'\r\n源码仓库 '+repo.html_url+(repo.private?'（私有）':'')+'\r\n已核对版本 '+head.sha+'\r\n';
    fs.writeFileSync(path.join(__dirname,'URL.txt'),'\ufeff'+info);
    console.log(info);return;
   }
  }
  if(i%5===4)console.log('尚未核实目标版本，继续等待…');
  await wait(10000);
 }
 throw Error('尚未确认上线。请稍后重试或查看 '+settings);
}
main().catch(e=>{console.error('发布未完成。'+e.message);process.exitCode=1});
