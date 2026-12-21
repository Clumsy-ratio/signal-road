'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {bundle}=require('./offline.cjs');
const project=path.resolve(__dirname,'..');
const website=path.resolve(project,'../docs');
const solo=path.join(project,'单机版');
if(!fs.existsSync(path.join(project,'RIGHTS.txt'))||!fs.existsSync(path.join(website,'RIGHTS.txt')))throw Error('请在完整的游戏仓库中运行此工具。');
const html=bundle();
if(!html.includes('信号之路：网优工程师')||html.includes('src="./src/')||html.includes('./art/'))throw Error('打包失败，请检查网页资源');
fs.mkdirSync(solo,{recursive:true});
for(const to of [path.join(solo,'信号之路_网优工程师.html'),path.join(website,'index.html')]){
 fs.writeFileSync(to,html);
 console.log(path.relative(path.dirname(project),to));
}
