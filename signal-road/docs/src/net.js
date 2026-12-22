// The four linked views use the actual signed-off work orders for this run.
let beforeView=false,locationIndex=2
function networkData(before=false){
 const status=(i)=>!before&&g.record[i]
 const done=(i)=>!!status(i)
 const base=[baseline(3),baseline(4),baseline(5)]
 const val=(i,idx,rescue)=>{
   let r=status(i);if(!r)return base[i-3][idx].n
   return r.fit&&r.values&&Number.isFinite(r.values[idx])?r.values[idx]:rescue
 }
 let ho=val(3,0,98),drop=val(3,1,.6),rsrp=val(4,0,-108),sinr=val(4,1,8.2),access=val(4,2,98),load=val(5,0,76),noise=val(5,2,-102)
 let rows=[
 ['街口','PCI 31 · 基准点',-84,'dBm','主服务小区稳定，保留为对照点。',true],
 ['水塔','西扇区',done(1)?72:73,' PCI',done(1)?'已核对天馈连接，西侧恢复规划 PCI 72。':'规划为 PCI 72，实测方向异常。',done(1)],
 ['东巷','巷内 RSRP',rsrp,' dBm',done(4)?'巷内接入改善，相邻街道 SINR 为 '+sinr+' dB。':'室外电平偏低，等待覆盖整治。',done(4)],
 ['站台','东扇区',done(1)?73:72,' PCI',done(1)?'复测方向与图纸一致。':'规划为 PCI 73，实测方向异常。',done(1)],
 ['桥头','301 → 88 切换',ho,'%',done(3)?'已恢复邻区关系并复测，掉话率 '+drop+'%。':'邻区关系缺失，跨江切换失败。',done(3)],
 ['体育馆','主层 PRB',load,'%',done(5)?'完成备用层分流，上行底噪 '+noise+' dBm。':'忙时负荷过高，待开通分流。',done(5)]]
 return {rows,kpi:[['接入成功率',access,base[1][2].n,'%',access>=98],['掉话率',drop,base[0][1].n,'%',drop<=.6],['切换成功率',ho,base[0][0].n,'%',ho>=98],['主层 PRB',load,base[2][0].n,'%',load<=76]]}
}
function networkPage(){
 const {rows,kpi}=networkData(beforeView),[zone,title,n,unit,info,ok]=rows[locationIndex]
 const current=beforeView?0:g.record.length
 const buttons=`<div class="row netSwitch">${b('net:0','优化前','btnS '+(beforeView?'selected':''))}${b('net:1','当前','btnS '+(!beforeView?'selected':''))}</div>`
 let data=`<div class="spread netTop"><div class="flex"><b>江城试验网</b><span class="chip">${rows.filter(x=>x[5]).length} / 6 点正常</span></div>${buttons}</div>`
 const view=block('信号地图','NETWORK',mapBoard(true)+`<div class="notice"><div class="spread"><b>${zone} · ${title}</b><span class="${ok?'G':'R'}">${n}${unit}</span></div><small>${info}</small></div><small>点选任一站点查看问题与处理记录。</small>`)
 const live=block('重点区域 KPI','MONITOR',`<p class="hint">4G / 5G 融合网 · 江桥、东巷与体育馆忙时话统</p>${kpi.map(([t,x,y,u,pass])=>`<div class="netBar"><div class="spread"><span>${t}</span><small>基线 ${y}${u}</small><b class="${pass?'G':'R'}">${x}${u}</b></div><div class="bar"><i style="background:${pass?'#70ddbf':'#ef8a70'};width:${clamp(x*(t==='掉话率'?20:1))}%"></i></div></div>`).join('')}<div class="notice">红色为待改善，绿色为已达标。完成相关工单后，指标按实际方案更新。团队协助整改时采用保底值。</div>`)
 const flow=block('工单系统','ORDERS',`<div class="stack">${[1,3,4,5].map((id,i)=>`<div class="spread"><span>${['水塔 · 天馈核查','桥头 · 邻区恢复','东巷 · 弱覆盖','体育馆 · 高负荷'][i]}</span><b class="${current>id?'G':'O'}">${current>id?'已关闭':id===g.task&&!beforeView?'处理中':'待处理'}</b></div>`).join('')}</div><div class="row space">${b('lab',I('tune')+'调优训练','btnS')}${b('tab:files','全部工单','btnS')}${b('tab:work','继续工作','btnS hot')}</div>`)
 const pm=block('项目看板','PROJECT',`<div class="stack">${acts.map((t,i)=>`<div class="flex"><span>${t}</span><div class="bar grow"><i style="width:${clamp((current-i*3)/3*100)}%"></i></div><small>${clamp(current-i*3,0,3)} / 3</small></div>`).join('')}</div><div class="spread notice"><span>当前应收　${cash(money())}</span>${b('tab:fin','查看账本','btnS')}</div>`)
 return geoQuick()+expeditionStats()+data+`<div class="netGrid">${view+live+flow+pm}</div>`
}
Object.assign(A,{net:v=>{beforeView=v==='0';$('#inner').innerHTML=networkPage()},site:v=>{locationIndex=+v;$('#inner').innerHTML=networkPage()}})
