/* Shared pause overlay. ESC / Pause / hold controller Select. No simulation while open. */
window.GamePause=(()=>{
 function mount({qaEquipment=true,getPlayers=()=>[],getBench=()=>[],leave,rejoin,save,exit,more,onPause=()=>{},onResume=()=>{},canOpen=()=>true,allowEmpty=false,buttonId='openMenu'}={}){
  const main=document.querySelector('main'),button=document.getElementById(buttonId);
  const overlay=document.createElement('div'),card=document.createElement('section');
  overlay.id='gamePauseOverlay';overlay.hidden=true;overlay.style.cssText='position:fixed;inset:0;z-index:9000;display:none;overflow:auto;background:#080916df;padding:14px;box-sizing:border-box;place-items:center;overscroll-behavior:contain';
  card.id='gamePauseCard';card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');card.setAttribute('aria-label','Game paused');card.style.cssText='display:block;margin:0;width:min(100%,840px);max-height:94dvh;overflow:auto;box-sizing:border-box;background:#19182e;color:#fff;border:3px solid #b68bd5;box-shadow:6px 6px #090612;padding:clamp(12px,2vw,24px);font:14px monospace;text-align:left;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:0 12px';
  overlay.append(card);document.body.append(overlay);
  let opened=false,suspended=false,consumed=false,previous=null,oldInert=false,oldOverflow='',oldInput=false,confirmation=null,buttons=[],message='',screen='main',selectedPad=0,restartConfirm=false,menuPad=null;
  function elem(tag,txt){const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;return e}
  function text(txt,color='#c9c0df'){const p=elem('p',txt);p.style.cssText='font:13px monospace;line-height:1.5;color:'+color+';margin:8px 0;grid-column:1/-1';return p}
  function choice(label,fn,primary=false){const b=elem('button',label);b.type='button';b.style.cssText='display:block;width:100%;text-align:left;box-sizing:border-box;margin:7px 0;padding:12px;border:2px solid '+(primary?'#ffefb2':'#6d608d')+';background:'+(primary?'#ffda78':'#302441')+';color:'+(primary?'#25162d':'#f2e5ff')+';font:bold 14px monospace;cursor:pointer;outline-offset:2px;box-shadow:none;border-radius:0';b.onclick=()=>{if(opened&&!suspended&&!Arcade.isCapturing())fn()};buttons.push(b);return b}
  function title(s){const h=elem('h2',s);h.style.cssText='font:bold 24px monospace;color:#ffe28b;margin:0 0 10px;grid-column:1/-1';card.append(h)}
  function fail(e){message=e?.message||'Unable to save progress.';confirmation=null;render()}
  function act(fn,success){try{fn();message=success||'';confirmation=null;render()}catch(e){fail(e)}}
  const el=id=>document.getElementById(id);
  // Legacy action targets remain in the DOM for callbacks, but settings are exposed only here.
  const exists=id=>!!document.querySelector('#'+id);
  function invoke(id,closeFirst=false){const b=el(id);if(!b||b.disabled)return;if(closeFirst)close();b.click()}
  function nav(next){screen=next;message='';restartConfirm=false;render()}
  function option(label,id,closeFirst=false){if(exists(id)){const b=choice(label,()=>invoke(id,closeFirst));b.disabled=!!el(id)?.disabled;card.append(b)}}
  const actionNames={left:'MOVE LEFT',right:'MOVE RIGHT',up:'MOVE UP',down:'MOVE DOWN',strike:'HIT / MALLET',puck:'SHOOT PUCK',jump:'JUMP / MENU CONFIRM',dodge:'DODGE',zig:'ZIG ZAG PUCK',energy:'ENERGY GRENADE',block:'BLOCK / PARRY',start:'START / JOIN',select:'SELECT / HOLD TO PAUSE'};
  function renderSettings(){
   title('⚙ SETTINGS');
   if(qaEquipment&&window.GameTest?.active){card.append(text('QA MODE • TEST SAVES ONLY','#ffe28b'),choice('TEST MALLET: '+GameTest.mallet(),()=>{GameTest.cycle('mallet');getPlayers().forEach(GameTest.equip);render()}),choice('TEST FAMILIAR: '+GameTest.familiar(),()=>{GameTest.cycle('familiar');getPlayers().forEach(GameTest.equip);render()}));}
   card.append(choice('CONTROLLER MAPPING',()=>nav('controller'),true));
   if(window.MobileLayout){card.append(text('TOUCH CONTROL LAYOUT','#8eece2'),choice('TOUCH: '+(MobileLayout.mode()==='split'?'CLASSIC SPLIT':'COMPACT DOCK'),()=>{MobileLayout.setMode(MobileLayout.mode()==='split'?'dock':'split');render()}));}
   if(window.GameAudio){
    card.append(text('♪ AUDIO MIXER'+(GameAudio.title()?'  •  '+GameAudio.title():''),'#8eece2'));
    const musicToggle=choice(GameAudio.volume('music')>0?'♪ MUTE MUSIC':'♪ UNMUTE MUSIC',()=>{GameAudio.toggleMusic();render()});card.append(musicToggle);
    for(const [key,label] of [['music','MUSIC'],['fx','SOUND EFFECTS']]){
     const row=elem('div');row.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:0 8px;grid-column:1/-1';
     const value=text(label+'  '+GameAudio.volume(key)+'%','#ffe28b');
     value.setAttribute('aria-live','polite');value.style.margin='4px 0';
     const meter=elem('div');meter.style.cssText='grid-column:1/-1;height:8px;background:#0d0a1a;border:1px solid #6d608d;margin-bottom:4px';
     const fill=elem('div');fill.style.cssText='height:100%;background:#63d5ef;width:'+GameAudio.volume(key)+'%';meter.append(fill);
     const set=v=>{GameAudio.setVolume(key,v);value.textContent=label+'  '+GameAudio.volume(key)+'%';fill.style.width=GameAudio.volume(key)+'%';if(key==='fx')GameAudio.fx(550,.09,'triangle',.045);else musicToggle.textContent=GameAudio.volume('music')>0?'♪ MUTE MUSIC':'♪ UNMUTE MUSIC'};
     row.append(value,meter,choice('− '+label,()=>set(GameAudio.volume(key)-10)),choice('+ '+label,()=>set(GameAudio.volume(key)+10)));card.append(row);
    }
    card.append(text('Music is on by default. Mute or adjust either volume at any time; your preferences are saved on this device. Music is quieter during pause. If your browser blocks autoplay, your first tap or key press starts audio.'))
   }
   card.append(choice(document.fullscreenElement?'EXIT FULL SCREEN':'FULL SCREEN',()=>{
    try{const op=document.fullscreenElement?document.exitFullscreen?.():document.documentElement?.requestFullscreen?.();if(!op){message='Use the browser full-screen shortcut or kiosk mode.';render()}else Promise.resolve(op).then(render,()=>{message='Full screen unavailable. Use browser full screen.';render()})}catch{message='Full screen unavailable.';render()}
   }));
   card.append(choice('CONTROLS / KEYBOARD HELP',()=>nav('help')));
   option('JOIN NEXT PLAYER','joinNext',true);option('ASSIGN PLAYER 1 CONTROLLER','claimP1',true);
   option('LOAD SAVED TEAM','loadTeam',true);option('CONTINUE SAVED GAME','continueGame',true);option('IMPORT SAVE FILE','importGame',true);
   option('DOWNLOAD SAVE FILE','backup',true);if(!exists('backup')&&window.GameSave?.local?.())card.append(choice('DOWNLOAD LOCAL SAVE',()=>{try{GameSave.download(GameSave.local());message='Local save exported.';render()}catch(e){fail(e)}}));
   if(exists('restart'))card.append(choice(restartConfirm?'CONFIRM RESTART LEVEL':'RESTART LEVEL',()=>{if(restartConfirm){close();el('restart').click()}else{restartConfirm=true;render()}}));
   option('REPLAY CUTSCENE','replay',true);option('SKIP CUTSCENE','skip',true);
   card.append(choice('BACK TO PAUSE',()=>nav('main')));
  }
  function renderController(){
   title('🎮 CONTROLLER LOCKER');
   const devices=Arcade.rawPads();
   if(selectedPad>=devices.length)selectedPad=0;
   const gp=devices[selectedPad];
   card.append(text('All standard controllers use the same physical layout, regardless of printed A/B/X/Y labels. Hold Select / Back for 0.75 seconds to pause. Custom mappings are saved by controller model.'));
   if(!gp){card.append(text('NO CONTROLLER DETECTED','#ffe28b'),choice('REFRESH CONTROLLERS',render,true))}
   else{
    card.append(text((gp.name||gp.id)+'  •  DEVICE '+(selectedPad+1)+' OF '+devices.length,'#8eece2'));
    if(gp.mapping!=='standard'&&!gp.rawButtons)card.append(text('Nonstandard browser controller: physical positions may differ. Map each action once; Select is unassigned until calibrated.','#ffe28b'));
    if(devices.length>1)card.append(choice('NEXT CONTROLLER',()=>{selectedPad=(selectedPad+1)%devices.length;render()}));
    card.append(text('Arcade stick presets use physical button indexes. Adjust directions, Start and Pause if your encoder uses a different layout. Six-button: Hit, Puck, Block / Jump, Dodge, Zig. Eight-button: Hit, Puck, Block, Zig / Jump, Dodge, Energy, Start.'));
    for(const [layout,label] of [['six','6 BUTTON FIGHT STICK'],['eight','8 BUTTON FIGHT STICK']]){const b=choice(label,()=>{const ok=Arcade.preset(gp,layout);message=ok?'Fight stick preset saved. Test and remap auxiliary buttons.':'Preset unavailable: needs more buttons or local storage.';render()});b.disabled=(gp.rawButtons||gp.buttons||[]).length<(layout==='six'?6:8);card.append(b)}
    const grid=elem('div');grid.style.cssText='display:grid;grid-column:1/-1;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:0 10px';
    for(const a of Arcade.actions){
     const b=choice(actionNames[a]+': '+Arcade.describe(gp,a),()=>{
      const label='PRESS AND RELEASE: '+actionNames[a];b.textContent=label;message='Waiting for input…';status.textContent=message;
      Arcade.capture(gp,a,(binding,saved)=>{message=binding?(saved?'Mapping saved.':'Mapped for this session; storage unavailable.'):'No input received or controller disconnected.';render()})
     },a==='strike');grid.append(b)
    }
    card.append(grid,choice('RESET THIS CONTROLLER TO AUTO',()=>{Arcade.reset(gp);message='Default mapping restored.';render()}));
   }
   const status=text(message||'Choose an action, then press and release the desired button or D-pad direction.','#ffe28b');card.append(status);
   card.append(choice('RESET ALL CONTROLLERS TO DEFAULT',()=>{Arcade.resetAll();message='All controller mappings restored to physical-position defaults.';render()}),choice('BACK TO SETTINGS',()=>nav('settings')));
  }
  function renderHelp(){
   title('CONTROLS');
   card.append(text('Gamepad: D-pad / left stick move • WEST (left face) hit • EAST (right face) puck • SOUTH (bottom face) jump / confirm • NORTH (top face) dodge • L1 block • R1 zig zag puck • R2 energy grenade • START join • HOLD SELECT / BACK 0.75s pause. Printed letters vary by controller.'));
   card.append(text('P1: WASD · F hit · G puck · SPACE jump · E dodge · C zig · V energy · Q block'),text('P2: arrows · / hit · . puck · Right Shift jump · Enter dodge · , zig · ’ energy · ; block'),text('P3: IJKL · U hit · O puck · P jump · H dodge · N zig · B energy · Y block'),text('P4: Numpad 4/6/8/2 · 7 hit · 9 puck · 0 jump · 1 dodge · 3 zig · 5 energy · decimal block'),text('M joins a player. ESC or Pause opens the menu. Touch controls appear automatically on touch screens. Hold BLOCK for 80% protection; tap just before impact for a perfect parry.'));
   card.append(choice('BACK TO SETTINGS',()=>nav('settings'),true))
  }
  function render(){
   card.replaceChildren();buttons=[];
   if(screen!=='main'){if(screen==='settings')renderSettings();else if(screen==='controller')renderController();else renderHelp();if(message&&screen!=='controller')card.append(text(message,'#ffe28b'));buttons.find(b=>!b.disabled)?.focus();return}
   title('Ⅱ PAUSED');const party=getPlayers();
   card.append(text(party.length+' ACTIVE PLAYER'+(party.length===1?'':'S')+'  •  ESC / HOLD SELECT TO RESUME','#8eece2'));
   if(confirmation){
    const {p,last}=confirmation;card.append(text(last?'Save the game and return to the locker room?':p.name+' will leave. Their profile and progress will be saved.'));
    card.append(choice(last?'SAVE & LEAVE SESSION':'CONFIRM LEAVE P'+p.id,()=>act(()=>last?exit():leave(p.id),last?'Game saved.':p.name+' left the team.'),true),choice('CANCEL',()=>{confirmation=null;render()}));
   }else{
    card.append(choice('▶ RESUME',close,true),choice('⚙ SETTINGS',()=>nav('settings')));
    option('CHARACTER LOCKERS','characters',true);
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
  function open(){if(opened||!canOpen())return;opened=true;screen='main';confirmation=null;message='';previous=document.activeElement;oldInert=!!main?.inert;oldOverflow=document.body.style.overflow;oldInput=!!window.coopInputPaused;window.coopInputPaused=true;if(main)main.inert=true;document.body.style.overflow='hidden';onPause();window.GameAudio?.setPaused(true);overlay.hidden=false;overlay.style.display='grid';render()}
  function close(){if(!opened||suspended)return;opened=false;menuPad=null;Arcade.cancelCapture();consumed=true;overlay.hidden=true;overlay.style.display='none';if(main)main.inert=oldInert;document.body.style.overflow=oldOverflow;window.coopInputPaused=oldInput;onResume();window.GameAudio?.setPaused(false);previous?.focus?.({preventScroll:true});requestAnimationFrame(()=>{consumed=false})}
  function suspend(){if(!opened)return;suspended=true;overlay.hidden=true;overlay.style.display='none'}
  function restore(){if(!opened)return;suspended=false;overlay.hidden=false;overlay.style.display='grid';render()}
  function toggle(){if(suspended)return;if(opened)close();else open()}
  function focusMove(d){const active=buttons.filter(b=>!b.disabled);const i=active.indexOf(document.activeElement);active[(i<0?0:(i+d+active.length)%active.length)]?.focus()}
  if(button){button.textContent='Ⅱ PAUSE';button.onclick=open}
  addEventListener('keydown',e=>{
   if(suspended)return;
   if(Arcade.isCapturing()){if(e.code==='Escape'){e.preventDefault();Arcade.cancelCapture();message='Mapping canceled.';render()}return}
   if((e.code==='Escape'||e.code==='Pause')&&!e.repeat){if(!opened&&!canOpen())return;e.preventDefault();if(opened&&screen!=='main'){nav(screen==='settings'?'main':'settings')}else toggle();return}
   if(!opened)return;
   if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code)){e.preventDefault();focusMove(['ArrowUp','ArrowLeft'].includes(e.code)||e.shiftKey?-1:1)}
   if(e.code==='Enter'&&!e.repeat){e.preventDefault();document.activeElement?.click?.()}
  });
  Arcade.edge((k,gp)=>{if(suspended)return;const id=gp.index+':'+gp.id;if(menuPad&&!Arcade.pads().some(p=>p.index+':'+p.id===menuPad))menuPad=null;if(opened&&menuPad&&menuPad!==id)return;if(k==='select'){if(!opened){open();if(opened)menuPad=id}else if(screen!=='main')nav(screen==='settings'?'main':'settings');else close();return}if(!opened)return;if(k==='back'){if(confirmation){confirmation=null;render()}else if(screen!=='main')nav(screen==='settings'?'main':'settings');else close()}else if(k==='ok')document.activeElement?.click?.();else if(['left','up','right','down'].includes(k))focusMove(['left','up'].includes(k)?-1:1)});
  document.addEventListener?.('visibilitychange',()=>{if(document.hidden)open()});
  return {open,openSettings:()=>{open();if(opened)nav('settings')},close,isOpen:()=>opened,blocked:()=>opened||consumed,suspend,restore};
 }
 return{mount};
})();
