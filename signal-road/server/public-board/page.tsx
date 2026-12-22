'use client'
import {useEffect, useState} from 'react'
import { Medal, RadioTower, RefreshCw } from 'lucide-react'
import rules from '../lib/finish.mjs'
type Entry={place:number,alias:string,checks:number,stars:number,ending:number,days:number}
type Board={division:number,count:number,rows:Entry[]}
export default function Home(){
 const [division,choose]=useState(0)
 const [tick,refresh]=useState(0)
 const [board,set]=useState<Board|null>(null)
 const [status,show]=useState('正在读取服务器成绩…')
 useEffect(()=>{
  const ac=new AbortController()
  show('正在读取服务器成绩…')
  fetch('/api/clears?division='+division,{cache:'no-store',signal:ac.signal})
   .then(async r=>{if(!r.ok)throw Error();return await r.json() as Board})
   .then(b=>{if(!ac.signal.aborted){set(b);show('')}})
   .catch(()=>{if(!ac.signal.aborted)show('暂时无法连接服务器，请刷新重试。')})
  return ()=>ac.abort()
 },[division,tick])
 const rows=board?.division===division?board.rows:[]
 return <main>
  <header><span><RadioTower size={24}/> SIGNAL ROAD</span><a href="https://clumsy-ratio.github.io/signal-road/">进入游戏</a></header>
  <section><p>信号之路　 / 　网优工程师</p><h1>通关排行榜</h1><div>完成全部十章，在结局页用昵称提交你的成绩。</div></section>
  <article>
   <nav>{rules.divisions.map((v:string,i:number)=><button key={v} aria-pressed={i===division} onClick={()=>choose(i)}>{v}</button>)}</nav>
   <div className="strip"><span>{!status&&board?.division===division?'共 '+board.count+' 人上榜　·　前 50 名':'服务器排名'}</span><button onClick={()=>refresh(tick+1)}><RefreshCw size={16}/> 刷新</button></div>
   <div role="status">{status?<div className="empty">{status}</div>:!rows.length?<div className="empty"><Medal size={44}/><strong>首席工程师，虚位以待</strong>这个组别还没有通关记录。</div>:
    <ol>{rows.map(r=><li key={r.place}><b>{String(r.place).padStart(2,'0')}</b><div><strong>{r.alias}</strong><small>{rules.endings[r.ending]}</small></div><div className="stars">★ {r.stars}<small>复核 {r.checks} / 12</small></div><span>{r.days} 天</span></li>)}</ol>}</div>
   <footer>按主线星数、复核答对数从高到低排名，同分时游戏内天数少的在前。成绩完全相同则先提交的在前。每个浏览器每组保留个人最佳，比赛仅供交流。</footer>
  </article></main>
}
