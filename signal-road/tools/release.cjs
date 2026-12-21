'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {bundle}=require('./offline.cjs');
const project=path.resolve(__dirname,'..');
const website=path.resolve(project,'../docs');
const solo=path.join(project,'单机版');
if(!fs.existsSync(path.join(project,'RIGHTS.txt'))||!fs.existsSync(path.join(website,'RIGHTS.txt')))throw Error('请在完整的游戏仓库中运行此工具。');
const full=bundle(),demo=bundle(true);
if(!demo.includes('const DEMO=true')||demo.includes('// FULL_EDITION')||!full.includes('// FULL_EDITION'))throw Error('试玩版与单机版必须分别打包。');
fs.mkdirSync(solo,{recursive:true});
for(const [to,html] of [[path.join(solo,'信号之路_网优工程师.html'),full],[path.join(website,'index.html'),demo]]){
 if(!html.includes('信号之路：网优工程师')||html.includes('src="./src/')||html.includes('./art/'))throw Error('打包失败，请检查网页资源');
 fs.writeFileSync(to,html);
 console.log(path.relative(path.dirname(project),to));
}
