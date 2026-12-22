/* Shared pause overlay. ESC / Pause / controller Select. No simulation while open. */
window.GamePause=(()=>{
 function mount({getPlayers=()=>[],getBench=()=>[],leave,rejoin,save,exit,more,onPause=()=>{},onResume=()=>{},canOpen=()=>true,allowEmpty=false,buttonId='openMenu'}={}){
  const main=document.querySelector('main'),button=document.getElementById(buttonId);
  const overlay=document.createElement('div'),card=document.createElement('section');
  overlay.id='gamePauseOverlay';overlay.hidden=true;overlay.style.cssText='position:fixed;inset:0;z-index:9000;display:none;overflow:auto;background:#080916df;padding:14px;box-sizing:border-box;place-items:center;overscroll-behavior:contain';
  card.id='gamePauseCard';card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');card.setAttribute('aria-label','Game paused');card.style.cssText='display:block;margin:0;width:min(100%,480px);max-height:94dvh;overflow:auto;box-sizing:border-box;background:#19182e;color:#fff;border:3px solid #b68bd5;box-shadow:6px 6px #090612;padding:18px;font:14px monospace;text-align:left';
  overlay.append(card);document.body.append(overlay);
  let opened=false,suspended=false,consumed=false,previous=null,oldInert=false,oldOverflow='',oldInput=false,confirmation=null,buttons=[],message='';
  function elem(tag,txt){const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;return e}
  function text(txt,color='#c9c0df'){const p=elem('p',txt);p.style.cssText='font:13px monospace;line-height:1.5;color:'+color+';margin:8px 0';return p}
  function choice(label,fn,primary=false){const b=elem('button',label);b.type='button';b.style.cssText='display:block;width:100%;text-align:left;box-sizing:border-box;margin:7px 0;padding:12px;border:2px solid '+(primary?'#ffefb2':'#6d608d')+';background:'+(primary?'#ffda78':'#302441')+';color:'+(primary?'#25162d':'#f2e5ff')+';font:bold 14px monospace;cursor:pointer;outline-offset:2px;box-shadow:none;border-radius:0';b.onclick=()=>{if(opened&&!suspended)fn()};buttons.push(b);return b}
  function title(s){const h=elem('h2',s);h.style.cssText='font:bold 24px monospace;color:#ffe28b;margin:0 0 10px';card.append(h)}
  function fail(e){message=e?.message||'Unable to save progress.';confirmation=null;render()}
  function act(fn,success){try{fn();message=success||'';confirmation=null;render()}catch(e){fail(e)}}
  function render(){
   card.replaceChildren();buttons=[];title('Ⅱ PAUSED');const party=getPlayers();
   card.append(text(party.length+' ACTIVE PLAYER'+(party.length===1?'':'S')+'  •  ESC / SELECT TO RESUME','#8eece2'));
   if(confirmation){
    const {p,last}=confirmation;card.append(text(last?'Save the game and return to the locker room?':p.name+' will leave. Their profile and progress will be saved.'));
    card.append(choice(last?'SAVE & LEAVE SESSION':'CONFIRM LEAVE P'+p.id,()=>act(()=>last?exit():leave(p.id),last?'Game saved.':p.name+' left the team.'),true),choice('CANCEL',()=>{confirmation=null;render()}));
   }else{
    card.append(choice('▶ RESUME',close,true));
    if(save)card.append(choice('SAVE GAME',()=>act(save,'Game saved locally.')));
    if(leave)for(const p of party){
     const last=party.length===1&&!allowEmpty;
     if(last&&!exit)continue;
     card.append(choice('LEAVE P'+p.id+' · '+p.name+(last?' (END SESSION)':''),()=>{confirmation={p,last};render()}))
    }
    if(rejoin)for(const p of getBench().filter(p=>!party.some(a=>a.id===p.id)))card.append(choice('REJOIN P'+p.id+' · '+p.name,()=>act(()=>rejoin(p.id),p.name+' rejoined.')));
    if(exit)card.append(choice('SAVE & RETURN TO LOCKER ROOM',()=>act(exit)));
    if(more)card.append(choice('MORE GAME OPTIONS',more));
   }
   if(message)card.append(text(message,'#ffe28b'));
   buttons[0]?.focus();
  }
  function open(){if(opened||!canOpen())return;opened=true;confirmation=null;message='';previous=document.activeElement;oldInert=!!main?.inert;oldOverflow=document.body.style.overflow;oldInput=!!window.coopInputPaused;window.coopInputPaused=true;if(main)main.inert=true;document.body.style.overflow='hidden';onPause();overlay.hidden=false;overlay.style.display='grid';render()}
  function close(){if(!opened||suspended)return;opened=false;consumed=true;overlay.hidden=true;overlay.style.display='none';if(main)main.inert=oldInert;document.body.style.overflow=oldOverflow;window.coopInputPaused=oldInput;onResume();previous?.focus?.({preventScroll:true});requestAnimationFrame(()=>{consumed=false})}
  function suspend(){if(!opened)return;suspended=true;overlay.hidden=true;overlay.style.display='none'}
  function restore(){if(!opened)return;suspended=false;overlay.hidden=false;overlay.style.display='grid';render()}
  function toggle(){if(suspended)return;if(opened)close();else open()}
  function focusMove(d){const i=buttons.indexOf(document.activeElement);buttons[(i<0?0:(i+d+buttons.length)%buttons.length)]?.focus()}
  if(button){button.textContent='Ⅱ PAUSE';button.onclick=open}
  addEventListener('keydown',e=>{
   if(suspended)return;
   if((e.code==='Escape'||e.code==='Pause')&&!e.repeat){if(!opened&&!canOpen())return;e.preventDefault();toggle();return}
   if(!opened)return;
   if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code)){e.preventDefault();focusMove(['ArrowUp','ArrowLeft'].includes(e.code)||e.shiftKey?-1:1)}
   if(e.code==='Enter'&&!e.repeat){e.preventDefault();document.activeElement?.click?.()}
  });
  Arcade.edge(k=>{if(suspended)return;if(k==='select'){toggle();return}if(!opened)return;if(k==='back'){if(confirmation){confirmation=null;render()}else close()}else if(k==='ok')document.activeElement?.click?.();else if(['left','up','right','down'].includes(k))focusMove(['left','up'].includes(k)?-1:1)});
  document.addEventListener?.('visibilitychange',()=>{if(document.hidden)open()});
  return {open,close,isOpen:()=>opened,blocked:()=>opened||consumed,suspend,restore};
 }
 return{mount};
})();
