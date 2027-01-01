/* Original temporary soundtrack and shared audio mixer. Replace individual MP3s when composers join. */
window.GameAudio=(()=>{
 const KEY='10k.audioMixer.v1';
 const tracks=[
 null,
 ['01-clubhouse','Clubhouse Courtship (of the Puck)'],
 ['02-super-rad','Scuba in the Soda Fountain'],
 ['03-chicago','Puck Around the Prairie'],
 ['04-idaho','The Spudfather’s Campaign March'],
 ['05-photon','Blitz, Please'],
 ['06-state','State of Emergency (Bring Mallets)'],
 ['07-worlds','Ten Thousand Hours Later'],
 ['08-locker','Mallets in the Locker'],
 ['09-intermission','Escalators, Temporarily Stairs'],
 ['10-shop','Pucks, Bucks & Bad Decisions'],
 ['11-arizona','High Noon at the Puck Corral']
 ];
 const clamp=v=>Math.max(0,Math.min(100,Math.round(Number(v)||0)));
 const DEFAULT_MUSIC=45;
 let prefs={music:DEFAULT_MUSIC,fx:100,lastMusic:DEFAULT_MUSIC};try{const p=JSON.parse(localStorage.getItem(KEY)||'null');if(p){prefs={music:clamp(p.music??DEFAULT_MUSIC),fx:clamp(p.fx??100),lastMusic:clamp(p.lastMusic??(p.music||DEFAULT_MUSIC))||DEFAULT_MUSIC}}}catch{}
 // Preserve earlier players' explicit SFX mute preference.
 try{if(localStorage.getItem('10k.sound')==='0')prefs.fx=0}catch{}
 let context=null,musicBus=null,fxBus=null,source=null,track=null,bytes=null,buffer=null,loading=null,button=null,paused=false,hidden=false,opening=null,lastAttempt=-Infinity,disposed=false,showFallback=false;
 const supported=()=>typeof (window.AudioContext||window.webkitAudioContext)==='function';
 const volume=k=>prefs[k]??0;
 function save(){try{localStorage.setItem(KEY,JSON.stringify(prefs))}catch{}}
 function gain(node,value){if(node&&context){try{node.gain.cancelScheduledValues(context.currentTime);node.gain.setTargetAtTime(value,context.currentTime,.035)}catch{node.gain.value=value}}}
 function mix(){gain(musicBus,prefs.music/100*.72*(paused ? .25 : 1)*(hidden?0:1));gain(fxBus,prefs.fx/100*1.4*(hidden?0:1))}
 function setVolume(k,value){if(k!=='music'&&k!=='fx')return;const was=prefs[k];prefs[k]=clamp(value);if(k==='music'&&prefs.music>0)prefs.lastMusic=prefs.music;if(k==='fx'&&window.Arcade)Arcade.setSound(prefs.fx>0);save();mix();if(k==='music'&&prefs.music>0&&was===0)wake(true);updateButton()}
 function toggleMusic(){setVolume('music',prefs.music>0?0:prefs.lastMusic||DEFAULT_MUSIC)}
 function ensure(){if(!context&&supported()){context=new (window.AudioContext||window.webkitAudioContext)();musicBus=context.createGain();fxBus=context.createGain();musicBus.connect(context.destination);fxBus.connect(context.destination);mix()}return context}
 function updateButton(){
  if(!button)return;
  button.hidden=!showFallback||!track||(!prefs.music&&!prefs.fx)||context?.state==='running'||disposed;
 }
 function offer(){
  if(button||!track||!document.createElement||!document.body||!supported())return;
  button=document.createElement('button');button.type='button';button.textContent='♪ TAP FOR SOUND';
  button.setAttribute('aria-label','Start sound if your browser blocked autoplay');
  button.style.cssText='position:fixed;left:max(5px,env(safe-area-inset-left));top:max(5px,env(safe-area-inset-top));z-index:8;border:1px solid #eace86;background:#21132ce8;color:#ffe6a1;padding:5px 8px;font:bold 10px monospace;touch-action:manipulation;cursor:pointer';
  button.onclick=()=>wake(true);document.body.append(button);updateButton();
  // Only show a fallback if automatic playback is still blocked after startup.
  if(typeof setTimeout==='function')setTimeout(()=>{showFallback=true;updateButton()},1200);else{showFallback=true;updateButton()}
 }
 function load(){
  if(!track||typeof fetch!=='function'||loading)return;
  const current=track;loading=fetch('music/'+current[0]+'.mp3').then(r=>{if(!r.ok)throw Error('Track unavailable');return r.arrayBuffer()}).then(b=>{if(track===current)bytes=b;return b}).catch(()=>null)
 }
 async function play(){
  if(!track||!context||context.state!=='running'||hidden||disposed||source||opening||prefs.music===0)return;
  const current=track,token={};opening=token;
  try{load();const data=bytes||await loading;if(!data||track!==current||disposed)return;
   const decoded=buffer||await context.decodeAudioData(data.slice(0));
   if(track!==current||opening!==token||disposed||hidden||source||context.state!=='running'||prefs.music===0)return;buffer=decoded;
   const s=context.createBufferSource();s.buffer=buffer;s.loop=true;s.connect(musicBus);s.start(0);source=s;mix()
  }catch{}finally{if(opening===token)opening=null}
 }
 function wake(force=false){
  if(disposed||hidden||!supported()||(!prefs.music&&!prefs.fx))return;
  const now=typeof performance!=='undefined'?performance.now():Date.now();if(!force&&now-lastAttempt<900)return;lastAttempt=now;
  try{const c=ensure();if(!c)return;const result=c.state==='running'?Promise.resolve():c.resume();Promise.resolve(result).then(()=>{updateButton();play()}).catch(()=>updateButton())}catch{}
 }
 function start(level){if(!tracks[level]||track===tracks[level])return;try{source?.stop()}catch{}source=null;bytes=null;buffer=null;loading=null;opening=null;track=tracks[level];offer();updateButton();if(supported()){load();wake(true)}}
 function setPaused(value){paused=!!value;mix()}
 function fx(freq=320,dur=.07,type='square',vol=.035){
  if(!prefs.fx||hidden||disposed||window.Arcade&&!Arcade.sound(true))return;
  try{const c=ensure();if(!c)return;if(c.state!=='running'){wake();return}const o=c.createOscillator(),v=c.createGain();o.type=type;o.frequency.setValueAtTime(freq,c.currentTime);o.frequency.exponentialRampToValueAtTime(Math.max(60,freq*.65),c.currentTime+dur);v.gain.setValueAtTime(Math.max(.00011,vol),c.currentTime);v.gain.exponentialRampToValueAtTime(.0001,c.currentTime+dur);o.connect(v);v.connect(fxBus);o.start();o.stop(c.currentTime+dur)}catch{}
 }
 function syncVisibility(){hidden=!!document.hidden;mix();if(hidden){try{context?.suspend()?.catch(()=>{})}catch{}}else{wake(true);updateButton()}}
 function stop(){disposed=true;try{source?.stop()}catch{}try{context?.close()?.catch(()=>{})}catch{}}
 if(typeof addEventListener==='function'){
  for(const event of ['pointerdown','pointerup','keydown','touchstart','touchend','click'])addEventListener(event,()=>wake(true),{capture:true,passive:true});
  addEventListener('pagehide',stop);addEventListener('pageshow',e=>{if(e.persisted){disposed=false;source=null;opening=null;context=null;musicBus=null;fxBus=null;wake(true);updateButton()}});
  addEventListener('storage',e=>{if(e.key!==KEY)return;try{const v=JSON.parse(e.newValue||'null');if(v){prefs={music:clamp(v.music??DEFAULT_MUSIC),fx:clamp(v.fx??100),lastMusic:clamp(v.lastMusic??(v.music||DEFAULT_MUSIC))||DEFAULT_MUSIC};mix();if(prefs.music>0)wake(true);updateButton()}}catch{}});
  document.addEventListener?.('visibilitychange',syncVisibility)
 }
 return {tracks,start,volume,setVolume,toggleMusic,setPaused,wake,fx,title:()=>track?.[1]||'',isPlaying:()=>!!source&&context?.state==='running'};
})();
