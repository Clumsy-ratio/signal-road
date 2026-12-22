// Embedded scene atlas and a small synthesizer for field sounds. Speech uses the device's Chinese voice.
function sceneArt(id,css=''){
 return `<div class="still newScene ${css}" style="--x:${.35+(id%3)*49.65}%;--y:${.35+Math.floor(id/3)*33.1}%"><i></i></div>`
}
function sceneSlice(i,label){
 return `<div class="sceneSlice">${sceneArt(i)}<span class="chip">${label}</span></div>`
}
const actorIndex=who=>crew.findIndex(([name])=>who.startsWith(name))
const speechAvailable=()=>!!(window.speechSynthesis&&window.SpeechSynthesisUtterance)
let speechId=0,voicing=false,lastSpoken=null
function silence(){
 speechId++;voicing=false
 if(speechAvailable())window.speechSynthesis.cancel()
}
function speakLine(line,actor=-1,preview=false){
 silence()
 if(!pref.voice||!speechAvailable())return
 const speech=window.speechSynthesis,voices=speech.getVoices(),usable=voices.filter(x=>/^zh|^cmn/i.test(x.lang)&&x.localService)
 if(voices.length&&!usable.length){if(preview)toast('设备暂无本地中文语音，保留字幕');return}
 const utter=new window.SpeechSynthesisUtterance(line.replace(/5G/g,'五 G').replace(/4G/g,'四 G').replace(/PCI/g,'P C I').replace(/MOCN/g,'M O C N'))
 if(usable.length)utter.voice=usable[(actor+1)%usable.length]
 utter.lang=utter.voice?.lang||'zh-CN'
 utter.pitch=[1.15,.83,1.04,.88,1.08,1][actor]||.99
 utter.rate=(film&&film.mul===2?1.52:1.03)*(actor===1?.92:1)
 const id=speechId
 utter.onend=()=>{if(id===speechId)voicing=false}
 utter.onerror=()=>{if(id===speechId){voicing=false;if(preview)toast('朗读不可用，请检查系统中文语音')}}
 lastSpoken=utter;voicing=true
 try{speech.speak(utter)}catch{voicing=false}
}
function voiceToggle(){
 if(!speechAvailable())return toast('此浏览器没有朗读功能，已保留字幕')
 pref.voice=!pref.voice;put('-config',pref)
 if(film){
  const [,who,line]=film.seq[film.i+2]
  speakLine(line,actorIndex(who),true)
  const el=$('[data-act=voice]');if(el){el.textContent=pref.voice?'语音开':'语音关'}
 }else{settings();speakLine('收到，测试终端和地图已经就绪。',0,true)}
}
const cues={
 scan:[[61,0,.13],[69,.12,.15],[76,.26,.25]],buy:[[74,0,.09],[83,.12,.1],[86,.21,.38]],
 call:[[69,0,.13],[74,.13,.14],[69,.34,.12],[74,.47,.16]],alert:[[81,0,.17],[76,.16,.24],[81,.4,.14],[76,.55,.2]],
 success:[[60,0,.2],[67,.14,.3],[71,.22,.36],[76,.35,.5]],error:[[59,0,.15],[52,.17,.33]],
 map:[[55,0,.18],[74,.08,.24]],office:[[62,0,.07],[65,.08,.08],[69,.2,.22]],night:[[52,0,.62],[56,.15,.67],[63,.4,.72]],
 bike:[[85,0,.23],[88,.08,.35]],motor:[[38,0,.4],[43,.2,.45],[45,.48,.42]],walk:[[42,0,.12],[45,.26,.12],[42,.51,.13]]
}
function cue(id){
 if(!pref.sound||pref.effects===false)return
 for(const [note,at,len] of cues[id]||[])tone(note,at,len,.09,id==='motor'?'triangle':'sine')
}
function filmImage(f,k,base){
 if(f.id>=12&&f.id!==23){
  const idx=[3,5,6,9,10,9,0,1,5,7,11,0,8,1,7,10,6,4][f.id-12]
  if(f.i===0&&idx!==undefined)return sceneArt(idx,'zoom')
 }
 if(f.id<12){
  const location=[0,1,2,3,0,4,5,6,7,8,8,9][f.id]
  if(!f.i||k==='drive'&&f.id<=2)return sceneArt(location,'zoom')
  if(f.id===5&&f.i===2)return sceneArt(4,'zoom')
 }
 return art(base,'zoom')
}
Object.assign(A,{voice:voiceToggle,effects:()=>{pref.effects=pref.effects===false;put('-config',pref);settings();cue('scan')}})
