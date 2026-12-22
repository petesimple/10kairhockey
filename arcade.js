// Standard Gamepad API on the web. Optional loopback joystick service on RetroPie.
window.Arcade=(()=>{
 let remote=[],online=false,last=0;
 const local=location.hostname==='127.0.0.1'&&location.port==='8765';
 async function poll(){
  try{const r=await fetch('/pads',{cache:'no-store',signal:AbortSignal.timeout(800)});if(!r.ok)throw Error();remote=await r.json();online=true;last=performance.now()}catch{online=false;remote=[]}
  setTimeout(poll,online?25:1200)
 }
 if(local)poll();
 function pads(){
  if(online&&remote.length&&performance.now()-last<500)return remote;
  try{return Array.from(navigator.getGamepads?.()||[]).filter(Boolean)}catch{return []}
 }
 function edge(callback){
  let first=true,previous={};
  function tick(){
   const next={};
   for(const gp of pads()){
    const b=i=>!!gp.buttons[i]?.pressed,x=gp.axes[0]||0,y=gp.axes[1]||0;
    const keys={up:b(12)||y<-.55,down:b(13)||y>.55,left:b(14)||x<-.55,right:b(15)||x>.55,ok:b(0),back:b(1),start:b(9),select:b(8)};
    for(const [key,v] of Object.entries(keys)){const id=gp.index+':'+key;next[id]=v;if(!first&&v&&!previous[id]&&!document.hidden)callback(key,gp)}
   }
   previous=next;first=false;requestAnimationFrame(tick)
  }requestAnimationFrame(tick)
 }
 return{pads,edge}
})();
