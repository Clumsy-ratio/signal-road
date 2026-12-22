// The collection UI is independent of the active career screen.
const badgeUI={group:-1,filter:0,scroll:0,focus:'',timer:0}
const medalList=()=>BadgeBook.progress(g,gallery)
const medalById=id=>medalList().find(m=>m.id===id)
const medalCount=()=>Object.keys(g?.honors?.earned||{}).length
const shownTitle=()=>BadgeBook.items.find(m=>m.id===g?.honors?.title)
function badgeGlyph(m){
 return `<span aria-hidden="true" class="medallion tint${m.group} ${m.open?'lit':'dim'}"><i>${I(m.icon)}</i></span>`
}
function meterLine(n,max){
 return `<span class="honorMeter" aria-hidden="true"><i style="width:${Math.round(n/max*100)}%"></i></span>`
}
function honorEntry(){
 const t=shownTitle()
 return b('badges',I('trophy')+'成就图鉴'+(t?' <span class="wearName">'+t.name+'</span>':'')+
  '<span class="badgeSum mono">'+medalCount()+' / '+BadgeBook.items.length+'</span>'+I('next'),'glass honorEntry')
}
function honorTrack(){
 const t=shownTitle(),p=g.honors.pin&&medalById(g.honors.pin)
 if(!p&&!t)return ''
 return `<div class="trackLine">${t?b('medal:'+t.id,I('trophy')+t.name,'clean titleLink'):''}
 ${p?b('medal:'+p.id,I('flag')+'追踪 · '+p.name+' <span class="mono">'+p.count+'/'+p.max+'</span>'+I('next'),'clean watchLink'):''}</div>`
}
function profileHonors(){
 return `<div class="bookLink">${b('badges',I('trophy')+'成就图鉴 <span class="mono">'+medalCount()+' / '+BadgeBook.items.length+'</span>'+I('next'),'clean')}</div>`
}
function announceMedals(got){
 const box=$('#award'),last=got.at(-1)
 clearTimeout(badgeUI.timer)
 box.innerHTML=`<div class="popAward">${badgeGlyph({...last,open:true})}<span><small>成就解锁${got.length>1?' · 共 '+got.length+' 项':''}</small><b>${last.name}</b></span></div>`
 badgeUI.timer=setTimeout(()=>box.innerHTML='',3400)
 if(pref.sound)tone(84,.52,.62,.08)
}
function earnedLine(){
 if(!newMedals.length)return ''
 return `<div class="honorReceipt">${I('trophy')} 已解锁　${newMedals.map(m=>m.name).join(' · ')}</div>`
}
// Skyline, microwave links and a pair of latticed masts.
function honorArt(){
 return `<svg class="awardSky" viewBox="0 0 350 150" aria-hidden="true">
 <g fill="none" stroke="currentColor" opacity=".29" stroke-dasharray="3 5">
 ${[40,72,106,143].map(r=>`<circle cx="236" cy="36" r="${r}"/>`).join('')}</g>
 <g fill="currentColor" opacity=".18">${Array.from({length:24},(_,i)=>{
  const h=10+Math.floor(rand(i+4)*57)
  return `<rect x="${i*15}" y="${150-h}" width="14" height="${h}"/>`
 }).join('')}</g>
 <path stroke="#ffbe78" stroke-width="1.4" fill="none" stroke-dasharray="5 4" d="M0 144L106 82 236 36 350 71"/>
 ${[[236,36,1],[106,82,.65]].map(([x,y,z])=>`<g transform="translate(${x} ${y}) scale(${z})" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2.6">
 <path d="M-28 119L0 0 28 119M-17 71H17M-23 92H23M-10 40H10M-7 30L11 49 -16 70 22 92 -27 117M7 30L-11 49 16 70 -22 92 27 117M-12 21H12"/>
 <path stroke="#ffc17c" d="M-10 -10Q-20 0 -10 10M10 -10Q20 0 10 10M-17 -17Q-34 0 -17 17M17 -17Q34 0 17 17"/>
 <circle fill="#ffb459" stroke="#ffe7ae" r="4"/></g>`).join('')}</svg>`
}
function medalCard(m){
 const state=m.open?(m.id===g.honors.title?'佩戴中':'已解锁'):m.id===g?.honors?.pin?'追踪中':m.max>1?m.count+' / '+m.max:'未解锁'
 return b('medal:'+m.id,`<span class="medalTop">${badgeGlyph(m)}<span class="medalState">${I(m.open?'done':m.id===g?.honors?.pin?'flag':'lock')}${state}</span></span>
 <strong>${m.name}</strong><small>${m.desc}</small>${meterLine(m.count,m.max)}`,
 'honorCard tint'+m.group+(m.open?' lit':'')+(m.id===g?.honors?.pin?' tracked':''))
}
function honorDialog(content,extra=''){
 box('成就图鉴',content,false,true)
 dialog.querySelector('.box')?.classList.add('honorBook')
 if(extra)dialog.querySelector('.box')?.classList.add(extra)
}
function showBook(reset=false){
 if(reset)Object.assign(badgeUI,{group:-1,filter:0,scroll:0,focus:''})
 const all=medalList(),earned=medalCount(),t=shownTitle(),p=g?.honors?.pin&&medalById(g.honors.pin)
 const filtered=all.filter(m=>(badgeUI.group===-1||m.group===badgeUI.group)&&(!badgeUI.filter||m.open===(badgeUI.filter===1)))
 const label=t?'称号 · '+t.name:p?'追踪 · '+p.name:displayName()+'的职业履历'
 const tabs=['全部',...BadgeBook.categories].map((name,k)=>b('medalGroup:'+(k-1),name,'clean '+(k-1===badgeUI.group?'chosen':''))).join('')
 const filter=['全部状态','已解锁','未解锁'].map((t,k)=>b('medalFilter:'+k,t,'clean '+(k===badgeUI.filter?'on':''))).join('')
 honorDialog(`<div class="honorHead">${honorArt()}<div class="honorData">
 <div class="label">SIGNAL ROAD　/　${label}</div>
 <div class="honorTotal"><strong>${pad(earned)}</strong><b>/ ${all.length}</b> <span>已解锁</span></div>
 ${meterLine(earned,all.length)}</div>
 ${g?b('lab',I('tune')+'调优训练','btnS glass trainLink'):''}</div>
 <div class="honorNav">${tabs}</div>
 <div class="honorFilters">${filter}<small>共 ${filtered.length} 项</small></div>
 <div class="honorGrid">${filtered.map(medalCard).join('')}</div>
 ${filtered.length?'':'<p class="emptyBook">'+(badgeUI.filter===1?'还没获得这类成就，看看有哪些目标吧。':'这一类目标已全部达成！')+'</p>'}
 <div class="honorHint">点击徽章查看条件、追踪目标或佩戴称号。开启新生涯会保留已获得的成就。</div>`)
 const body=dialog.querySelector('.boxBody')
 if(body&&badgeUI.scroll)body.scrollTop=badgeUI.scroll
 if(badgeUI.focus)dialog.querySelector('[data-act="medal:'+badgeUI.focus+'"]')?.focus({preventScroll:true})
}
function collectionHint(m){
 const s=g?.honors||BadgeBook.empty()
 if(m.id==='deal')return contracts.map((x,i)=>(s.deals.includes(i)?'✓ ':'○ ')+x[0]).join('　')
 if(m.id==='lab')return labCases.map((x,i)=>(s.labs.includes(i)?'✓ ':'○ ')+x.name).join('　')
 if(m.id==='allends')return ends.slice(0,5).map((x,i)=>(gallery.includes(12+i)?'✓ ':'○ ')+x[0]).join('　')
 if(m.id==='event')return events.flat().map((x,i)=>`<span class="${s.events.includes(i)?'G':''}">${s.events.includes(i)?'✓':'○'} ${x[0]}</span>`).join('')
 if(m.id==='learn')return perk.map(([t],i)=>(g?.lessons?.[i]?'✓ ':'○ ')+t).join('　')
 if(m.id.startsWith('end')&&!g)return '入职后可在成长页查看每种结局的具体条件。'
 if(m.id.startsWith('end'))return '去向条件　'+(g?requirements()[Number(m.id.slice(3))][1]:['技术 65 · 后台 28','项目 34 · 团队 45','净资产 3 万 · 客户 58 · 无欠款','影响 39 · 声望 66','可自由选择'][+m.id.slice(3)]||'进入生涯后查看详细条件')
 return ({
  first:'在早高峰测试街口和东巷，第三站可以自己选。',field:'沿江多跑几趟，别漏掉规定的采样点和时段。',noc:'完成切换、覆盖和场馆保障三张工单。',cert:'第三幕末会有一次三题认证，答错也可以补考。',
  abroad:'分配覆盖、容量、室内和培训预算，回答海岛客户的提问。',finish:'完成终审答辩后，选择最想走的一条路。',
  map:'第一单的第三站是自由点，观察另外两单还有哪些点可以补上。',sector:'比较规划 PCI 和实测值，确认是否恰好发生互换。',bridge:'调整 A3 偏置和触发时长，也要留意切换过早带来的乒乓。',
  tilt:'先试远程电调，再小幅改变功率，留意隔街干扰。',concert:'同时控制主、备两层负荷，别漏了上行底噪。',
  profit:'注意自有团队的人天成本和抽检比例。',order:'变更的站点、工期和工作量，都需要双方确认。',paid:'在账本核对回款计划。休整或催收都能推进账期。',
  mentor:'从工作台打开「成长」，每单可以安排一次专项成长。',team:'第四幕三个标段的本地培训都算数，注意每一标的预算上限。',
  rescue:'实操不达标时会获得一次整改机会。第二次要同时答对报告和达成全部目标。',streak:'实操达标并答对报告，就能拿到三星。',exam:'考题涉及同频干扰、割接回退和验收款到账。',
  stars:'每张工单都要取得三星，返工后拿到的三星也计入。'
 })[m.id]||''
}
function showMedal(id){
 const m=medalById(id)
 if(!m)return
 if(dialog.querySelector('.honorGrid'))badgeUI.scroll=dialog.querySelector('.boxBody').scrollTop
 else if(!dialog.querySelector('.medalDetail'))Object.assign(badgeUI,{group:-1,filter:0,scroll:0})
 badgeUI.focus=id
 const on=m.open?g.honors.title===id:g?.honors?.pin===id
 const caption=m.open?(m.day?'第 '+m.day+' 天解锁':'旧存档补记'):'待解锁'
 const action=m.open?(on?'卸下称号':'佩戴称号'):(on?'取消追踪':'追踪目标')
 const content=`<section class="honorDetail tint${m.group}">
 <div class="detailArt">${honorArt()}${badgeGlyph(m)}</div>
 <div class="label">NO. ${pad(m.index+1)}　·　${BadgeBook.categories[m.group]}　/　${caption}</div>
 <h2>${m.name}</h2><p>${m.desc}</p>
 <div class="honorProgress">${meterLine(m.count,m.max)}<b class="mono">${m.count} / ${m.max}</b></div>
 <div class="detailTip ${id==='event'?'eventProof':''}">${collectionHint(m)}</div>
 <div class="detailButtons">${b('bookBack','返回图鉴','grow')}${id==='lab'&&g?b('lab','调优训练','grow'):''}
 ${g?b('setMedal:'+id,action,'grow hot'):''}</div>
 ${g?'':'<small>开始生涯后即可追踪目标。</small>'}</section>`
 honorDialog(content,'medalDetail')
}
function refreshCareerUI(){
 const y=window.scrollY||0
 if(mode==='home')home()
 else if(mode==='demo')demoFinish()
 else if(mode==='end')endingPage()
 else if(mode==='desk')desk(sub)
 window.scrollTo(0,y)
}
Object.assign(A,{
 badges:()=>showBook(true),bookBack:()=>showBook(),medal:showMedal,
 medalGroup:v=>{Object.assign(badgeUI,{group:+v,scroll:0,focus:''});showBook()},
 medalFilter:v=>{Object.assign(badgeUI,{filter:+v,scroll:0,focus:''});showBook()},
 setMedal:id=>{
  if(!g)return
  const m=medalById(id),key=m.open?'title':'pin',set=g.honors[key]!==id
  g.honors[key]=set?id:''
  save();closeBox();refreshCareerUI()
  toast(set?(m.open?'已佩戴 · ':'开始追踪 · ')+m.name:m.open?'已卸下称号':'已取消追踪')
 }
})
