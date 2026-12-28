/* Explicit viewport geometry; never measure a flex child to size its parent. */
(function(root){
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 function calculate(width,height,count=1,all=false,room=false,safe={},mode="split"){
  const l=Math.ceil(safe.left||0),r=Math.ceil(safe.right||0),t=Math.ceil(safe.top||0),b=Math.ceil(safe.bottom||0);
  const w=Math.max(1,Math.floor(width)-l-r),h=Math.max(1,Math.floor(height)-t-b);
  const n=all?clamp(Number(count)||1,1,4):1;
  const cols=n>1&&(w>=500||(n>=3&&h<520&&w>=300))?2:1,rows=Math.ceil(n/cols);
  const pad=5,gap=4,innerGap=3,title=13,options=32,top=36,bottom=4;
  // Single selected player in landscape: thumb controls flank the canvas.
  if(mode==="split"&&n===1&&w>=480&&h>=200&&h<w*.72){
   const key=clamp(Math.floor(Math.min(52,w*.064,(w*.54-2*(pad+6)-4*innerGap)/6,(h-top-bottom-options-2*pad-gap-2*innerGap)/3)),24,52);
   const flank=3*key+2*innerGap;
   const dockY=top,dockH=h-top-bottom,panel=dockH-options-2*pad-gap;
   const gameSpace=panel-4;
   const gameW=Math.min(w-2*(flank+pad+6),Math.floor(gameSpace*16/9));
   const gameH=gameW*9/16;
   return {width:w,height:h,left:l,top:t,cols:1,rows:1,key,pad,gap,innerGap,title,options,panel,dockH,dockY,gameW,gameH,gameX:(w-gameW)/2,gameY:top+pad+(panel-gameH)/2,side:1,flank};
  }
  const panelW=(w-2*pad-gap*(cols-1))/cols;
  const minGame=Math.min(w*9/16,Math.max(70,h*.30));
  const fixed=2*pad+options+rows*gap+rows*(title+innerGap+innerGap*2);
  const maxHeightKey=Math.floor((h-top-bottom-6-minGame-fixed)/(3*rows));
  const maxWidthKey=Math.floor((panelW-(room?20:20))/(room?4:6));
  const key=clamp(Math.min(maxHeightKey,maxWidthKey),Math.min(16,Math.max(8,maxHeightKey)),52);
  const panel=title+innerGap+3*key+2*innerGap;
  const dockH=2*pad+options+rows*gap+rows*panel;
  const dockY=h-bottom-dockH;
  const gameSpace=Math.max(1,dockY-top-6);
  const gameW=Math.min(w,Math.floor(gameSpace*16/9));
  const gameH=gameW*9/16;
  return {width:w,height:h,left:l,top:t,cols,rows,key,pad,gap,innerGap,title,options,panel,dockH,dockY,gameW,gameH,gameX:(w-gameW)/2,gameY:mode==="split"?dockY-6-gameH:top+(gameSpace-gameH)/2,side:0,flank:3*key+2*innerGap};
 }
 const pref="10k-touch-layout";
 function mode(){try{return root.localStorage.getItem(pref)==="dock"?"dock":"split"}catch{return "split"}}
 let fallbackMode=null;
 function currentMode(){return fallbackMode||mode()}
 function setMode(value){fallbackMode=value==="dock"?"dock":"split";try{root.localStorage.setItem(pref,fallbackMode)}catch{}update();return fallbackMode}
 // iOS can ignore viewport zoom limits. Guard the whole page while playing,
 // not just the canvas/buttons: empty grid cells have no pointer handler.
 function installTouchGuard(doc,isPlaying){
  const prevent=e=>{if(e.cancelable)e.preventDefault()};
  const targetFor=e=>e.target?.closest?e.target:e.target?.parentElement;
  const ordinaryControl=e=>{
   const target=targetFor(e);
   // Gameplay buttons are handled by pointerdown/up, not synthetic clicks.
   if(target?.closest('button[data-action]'))return false;
   return !!target?.closest('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),label,[role="button"],[contenteditable="true"]');
  };
  const options={capture:true,passive:false};
  // Cancel empty-area gestures at their start as well as their end.
  // Leave pointer-controlled action starts alone for simultaneous inputs.
  doc.addEventListener('touchstart',e=>{
   if(isPlaying()&&!targetFor(e)?.closest('button[data-action]:not([disabled])')&&!ordinaryControl(e))prevent(e);
  },options);
  doc.addEventListener('touchend',e=>{
   if(isPlaying()&&!ordinaryControl(e))prevent(e);
  },options);
  doc.addEventListener('touchmove',e=>{if(isPlaying())prevent(e)},options);
  for(const name of ['gesturestart','gesturechange','gestureend','dblclick','contextmenu','selectstart','dragstart']){
   doc.addEventListener(name,e=>{if(isPlaying())prevent(e)},options);
  }
 }
 // A visual viewport becomes smaller when the browser zooms. Never treat
 // that as a new phone size or move/shrink the controls to match it.
 function viewportSize(vv,width,height){
  const scale=Number.isFinite(vv?.scale)&&vv.scale>0?vv.scale:1;
  return {width:vv?.width>0?vv.width*scale:width,height:vv?.height>0?vv.height*scale:height};
 }
 let surface,dock,media,probe,frame=0;
 function layout(){
  frame=0;if(!surface||!dock)return;
  const html=document.documentElement;
  const mobile=media.matches;
  html.classList.toggle('mobile-arcade',mobile);
  if(!mobile)return;
  const vv=root.visualViewport;
  const style=root.getComputedStyle(probe);
  const safe={left:parseFloat(style.paddingLeft)||0,right:parseFloat(style.paddingRight)||0,top:parseFloat(style.paddingTop)||0,bottom:parseFloat(style.paddingBottom)||0};
  const size=viewportSize(vv,root.innerWidth,root.innerHeight);
  const a=calculate(size.width,size.height,Number(dock.dataset.count),dock.dataset.all==='true',surface.id==='room',safe,currentMode());
  surface.classList.toggle("mobile-side-controls",!!a.side);
  surface.classList.toggle("mobile-split-controls",currentMode()==="split");
  for(const [k,v] of Object.entries(a))surface.style.setProperty('--ml-'+k.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()),['cols','rows'].includes(k)?String(v):v+'px');
 }
 function schedule(){if(!frame)frame=root.requestAnimationFrame(layout)}
 function mount(){
  if(surface||typeof root.matchMedia!=='function'||typeof root.getComputedStyle!=='function')return;
  surface=document.querySelector('main');dock=document.getElementById('touchControls');
  if(!surface||!dock){surface=null;return}
  media=root.matchMedia('(pointer:coarse),(max-width:800px)');
  installTouchGuard(document,()=>media.matches&&!root.coopInputPaused&&!surface.inert);
  probe=document.createElement('div');probe.style.cssText='position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.append(probe);
  root.addEventListener('resize',schedule);root.addEventListener('orientationchange',schedule);
  root.visualViewport?.addEventListener('resize',schedule);root.visualViewport?.addEventListener('scroll',schedule);
  if(media.addEventListener)media.addEventListener('change',schedule);else media.addListener?.(schedule);
  layout();
 }
 function update(){if(!surface)mount();else layout()}
 root.MobileLayout={calculate,mount,update,mode:currentMode,setMode,installTouchGuard,viewportSize};
})(typeof window!=='undefined'?window:globalThis);
