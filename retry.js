/* Real DOM button over the game on defeat, using the existing level reset. */
(function(root){
 function mount({canvas,reset,canRetry}){
  const button=document.createElement('button');
  button.id='retryLevel';button.type='button';button.textContent='↻ TRY AGAIN';button.hidden=true;
  button.setAttribute('aria-label','Restart this level');
  canvas.after(button);
  function position(){
   const rect=canvas.getBoundingClientRect?.();if(!rect||!rect.width||!rect.height)return;
   button.style.left=(rect.left+rect.width/2)+'px';
   // Below the canvas message, within the playing field; never over the controls.
   button.style.top=(rect.top+Math.min(rect.height*.81,Math.max(rect.height/2,rect.height-24)))+'px';
  }
  function sync(over,label="↻ TRY AGAIN"){
   if(button.textContent!==label){button.textContent=label;button.setAttribute("aria-label",label)}
   const show=!!over&&canRetry();
   if(!show){button.hidden=true;return}
   if(button.hidden)button.hidden=false;
   position();
  }
  button.onclick=()=>{if(button.hidden||!canRetry())return;button.hidden=true;reset()};
  return {sync,button};
 }
 root.GameRetry={mount};
})(window);
