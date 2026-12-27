/* 10K HOURS: shared local co-op, gamepad and progression system. */
window.Coop=(()=>{
 const KEY='tenkhours_run_v2',OLD='tenkhours_run_v1';
 const heroes=[
 {name:'Barb',skin:'#c98753',hair:'#432322',outfit:'#32b7eb',trim:'#fff0d2',color:'#51dfff',atlas:0,filter:'none'},
 {name:'Pat',skin:'#d59b72',hair:'#ef5eac',outfit:'#a13bc8',trim:'#ffdb75',color:'#e594ff',atlas:1,filter:'none'},
 {name:'Niki',skin:'#c98753',hair:'#432322',outfit:'#36c998',trim:'#fff0d2',color:'#73f6a0',atlas:0,filter:'hue-rotate(315deg)'},
 {name:'Jeorgia',skin:'#d59b72',hair:'#ef5eac',outfit:'#e15b72',trim:'#ffdb75',color:'#ff9e73',atlas:1,filter:'hue-rotate(75deg)'}
 ];
 const maps=[
 ['KeyA','KeyD','KeyW','KeyS','KeyF','KeyG','Space','KeyE','KeyC','KeyV','KeyQ'],
 ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Slash','Period','ShiftRight','Enter','Comma','Quote','Semicolon'],
 ['KeyJ','KeyL','KeyI','KeyK','KeyU','KeyO','KeyP','KeyH','KeyN','KeyB','KeyY'],
 ['Numpad4','Numpad6','Numpad8','Numpad2','Numpad7','Numpad9','Numpad0','Numpad1','Numpad3','Numpad5','NumpadDecimal']
 ];
 const actions=['left','right','up','down','strike','puck','jump','dodge','zig','energy','block'];
 const num=(v,d,min,max)=>v===null||v===undefined||v===''||!Number.isFinite(Number(v))?d:Math.max(min,Math.min(max,Math.trunc(Number(v))));
 const cleanName=(v,id)=>typeof v==='string'&&v.trim()?Array.from(v.trim().replace(/[\x00-\x1f\x7f]/g,'')).slice(0,12).join('')||heroes[id-1].name:heroes[id-1].name;
 const cleanClears=v=>Array.isArray(v)?[...new Set(v.filter(n=>[1,2,3,4,5,6,7].includes(n)))].sort():[];
 const clean=(p,id)=>({id,name:cleanName(p?.name,id),profileId:typeof p?.profileId==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(p.profileId)?p.profileId:'',coins:num(p?.coins,0,0,999999),score:num(p?.score,0,0,99999999),hp:num(p?.hp,100,0,100),upgrade:num(p?.upgrade,0,0,9),zig:p?.zig===true,energy:p?.energy===true,creamy:p?.creamy===true,golden:p?.golden===true,familiar:['puckling','birdie','mite'].includes(p?.familiar)?p.familiar:'',pad:Number.isInteger(p?.pad)&&p.pad>=0?p.pad:null,padId:typeof p?.padId==='string'?p.padId:''});
 function cleanBench(list,players=[]){return Array.isArray(list)?list.slice(0,4).filter(p=>p&&Number.isInteger(p.id)&&p.id>=1&&p.id<=4&&!players.some(a=>a.id===p.id)).filter((p,i,a)=>a.findIndex(x=>x.id===p.id)===i).map(p=>clean(p,p.id)):[]}
 function park(p,bench){const x=clean(p,p.id);if(!x.profileId)x.profileId=GameSave.newCharacter(p.id).profileId;GameSave.saveCharacters([x]);return [...bench.filter(a=>a.id!==p.id),x].sort((a,b)=>a.id-b.id)}
 function takeBench(id,bench,players){const p=bench.find(a=>a.id===id);if(!p)return null;const x={...p};if(players.some(a=>a.pad!=null&&a.pad===x.pad)){x.pad=null;x.padId=''}return x}
 function read(level){
  let saved=null;try{saved=JSON.parse(sessionStorage.getItem(KEY)||sessionStorage.getItem(OLD)||'null')}catch{}
  if(Number(saved?.nextLevel)!==level)saved=null;
  const q=new URLSearchParams(location.search),fromURL=q.has('p1')||q.has('roster');
  const ids=fromURL?(q.get('roster')||[1,2,3,4].filter(i=>q.has('p'+i)).join(',')).split(',').map(Number):saved?.players?.map((p,i)=>Number(p.id??i+1))||[1];
  const valid=[...new Set(ids.filter(i=>Number.isInteger(i)&&i>=1&&i<=4))].sort((a,b)=>a-b);
  if(!valid.length)valid.push(1);
  const players=valid.map(id=>{const old=saved?.players?.find((p,i)=>Number(p.id??i+1)===id);return clean(fromURL?{...old,name:q.get('n'+id)??old?.name,profileId:q.get('ch'+id)??old?.profileId,coins:q.get('c'+id)??old?.coins,score:q.get('p'+id),hp:q.get('h'+id),upgrade:q.get('u'+id),zig:q.has('z'+id)?q.get('z'+id)==='1':old?.zig,energy:q.has('en'+id)?q.get('en'+id)==='1':old?.energy,creamy:q.has('cream'+id)?q.get('cream'+id)==='1':old?.creamy,golden:q.has('gold'+id)?q.get('gold'+id)==='1':old?.golden,familiar:q.get('fam'+id)??old?.familiar}:old,id)});
  let bench=saved?.bench||[];if(q.has('bench'))try{bench=JSON.parse(q.get('bench'))}catch{bench=[]}
  return {version:2,nextLevel:level,players,bench:cleanBench(bench,players),hours:num(fromURL?q.get('hours'):saved?.hours,124,0,99999999),cleared:cleanClears(q.has('cleared')?q.get('cleared').split(',').map(Number):saved?.cleared)};
 }
 function write(data){try{sessionStorage.setItem(KEY,JSON.stringify(data));sessionStorage.removeItem(OLD)}catch{}}
 function go(target,level,players,hours,cleared=[],bench=[]){
  const data={version:2,nextLevel:level,players:players.map(p=>clean(p,p.id)),hours:num(hours,124,0,99999999),cleared:cleanClears(cleared),bench:cleanBench(bench,players)};
  write(data);location.href=url(target,data)
 }
 function url(target,data){const q=new URLSearchParams({roster:data.players.map(p=>p.id).join(','),hours:data.hours,cleared:data.cleared.join(','),v:'1.6.2'});if(data.bench?.length)q.set('bench',JSON.stringify(data.bench));
  for(const p of data.players){q.set('n'+p.id,p.name);q.set('ch'+p.id,p.profileId);q.set('c'+p.id,p.coins);q.set('p'+p.id,p.score);q.set('h'+p.id,p.hp);q.set('u'+p.id,p.upgrade);q.set('z'+p.id,p.zig?'1':'0');q.set('en'+p.id,p.energy?'1':'0');q.set('gold'+p.id,p.golden?'1':'0');q.set('cream'+p.id,p.creamy?'1':'0');q.set('fam'+p.id,p.familiar||'')}
  return target+'?'+q.toString();
 }
 function sprite(ctx,atlas,id,frame,state,x,y,w,h,flip=false){
  const hro=heroes[id-1];ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);ctx.filter=hro.filter;ctx.drawImage(atlas,frame*96,(hro.atlas*5+state)*112,96,112,-w/2,-h,w,h);ctx.restore();
 }
 function attach({getPlayers,getBench=()=>[],join,canJoin,onUpdate}){
  const keyboard=new Set(),touch=new Map(),pads=new Map();let startHeld=new Map(),claimP1=false,selected=1,all=false,tick=0;const buffered=new Map(),previous=new Map();
  const bufferable=[4,5,6,7,8,9];const inputKey=(id,a)=>id+":"+a;
  function queue(id,a){if(bufferable.includes(a))buffered.set(inputKey(id,a),tick+8)}
  const root=document.getElementById('coopControls');const mobile=document.getElementById('touchControls');
  // Size the locker-room artwork exactly to remaining space so its exit hit regions stay aligned.
  function fitRoom(){
   const room=document.getElementById('room'),stage=room?.querySelector('.stage');
   if(!stage||!mobile||typeof matchMedia!=='function')return;
   if(!matchMedia('(pointer:coarse),(max-width:800px)').matches){stage.style.removeProperty('width');stage.style.removeProperty('height');stage.style.removeProperty('max-height');return}
   const available=room.clientHeight-mobile.offsetHeight-4, width=Math.max(1,Math.min(room.clientWidth,available*16/9));
   stage.style.width=width+'px';stage.style.height=width*9/16+'px';stage.style.maxHeight='none';
  }
  if(typeof ResizeObserver!=='undefined'&&mobile){const observer=new ResizeObserver(fitRoom);observer.observe(mobile);if(document.getElementById('room'))observer.observe(document.getElementById('room'))}
  addEventListener('resize',fitRoom);
  const player=id=>getPlayers().find(p=>p.id===id);
  function next(pad=null){const parked=getBench().filter(p=>!player(p.id));return parked.find(p=>pad&&p.pad===pad.index&&(!p.padId||p.padId===pad.id))?.id||parked[0]?.id||[1,2,3,4].find(i=>!player(i))}
  function add(id=next(),pad=null){if(!id||!canJoin())return null;let p=player(id)||join(id);if(p&&pad){p.pad=pad.index;p.padId=pad.id||''}refresh();return p}
  function refresh(){
   const list=getPlayers();if(!root)return;if(!list.some(p=>p.id===selected))selected=list[0]?.id||1;
   root.querySelector('#partyStatus').textContent=list.length+'/4 PLAYERS  •  '+list.map(p=>'P'+p.id+' '+p.name+(p.pad!=null?' 🎮':'')).join('  |  ');
   root.querySelector('#joinNext').disabled=list.length>=4||!canJoin();
   root.querySelector('#claimP1').textContent=claimP1?'Press START on P1 controller':'Assign P1 controller';
   if(mobile){mobile.dataset.all=String(all);mobile.dataset.count=String(list.length);mobile.querySelectorAll('[data-select]').forEach(b=>{let id=Number(b.dataset.select);b.hidden=id>0&&!player(id);if(id>0&&player(id))b.textContent='P'+id+' '+player(id).name;b.classList.toggle('selected',id===selected&&!all||id===0&&all)});mobile.querySelectorAll('.touchPanel').forEach(p=>{let id=Number(p.dataset.panel);p.hidden=!player(id)||(!all&&selected!==id);const title=p.querySelector('.touchTitle');if(title&&player(id))title.textContent='P'+id+' '+player(id).name;p.querySelectorAll('.special').forEach(b=>{const enabled=Number(b.dataset.action)===8?player(id)?.zig:player(id)?.energy;b.disabled=!enabled;b.title=enabled?'Special attack ready':'Collect equipment in Photon Blitz'})});}
   onUpdate?.();fitRoom();
  }
  function poll(){
   tick++;for(const [k,end] of buffered)if(end<tick)buffered.delete(k);
   let gamepads=[];try{gamepads=Array.from(Arcade.pads()||[]).filter(Boolean)}catch{}
   pads.clear();for(const gp of gamepads)pads.set(gp.index,gp);
   if(gamepads.some(g=>g.buttons.some(b=>b.pressed)))window.GameAudio?.wake();
   for(const gp of gamepads){
    const start=!!gp.buttons[9]?.pressed;const previous=startHeld.get(gp.index)||false;
    if(start&&!previous){
     const existing=getPlayers().find(p=>p.pad===gp.index&&(!p.padId||p.padId===gp.id));
     if((claimP1||(!existing&&player(1)?.pad==null&&!window.keyboardPilot&&getPlayers().length===1))&&player(1)){if(existing&&existing.id!==1){existing.pad=null;existing.padId=''}player(1).pad=gp.index;player(1).padId=gp.id;claimP1=false;refresh()}
     else if(!existing){const reconnect=getPlayers().find(p=>p.pad!=null&&!pads.has(p.pad)&&p.padId===gp.id);if(reconnect){reconnect.pad=gp.index;refresh()}else add(next(gp),gp)}
    }startHeld.set(gp.index,start);
   }
   for(const i of startHeld.keys())if(!pads.has(i))startHeld.delete(i);
   for(const p of getPlayers())for(const a of bufferable){const k=inputKey(p.id,a),now=!!held(p,a);if(now&&!previous.get(k))queue(p.id,a);previous.set(k,now)}
  }
  function held(p,a){
   if(p.id===1&&p.pad==null&&!window.keyboardPilot){
    const first=[...pads.values()].find(g=>!getPlayers().some(q=>q.pad===g.index)&&(g.buttons.slice(0,8).some(b=>b.pressed)||g.buttons[11]?.pressed||g.buttons.slice(12,16).some(b=>b.pressed)||g.axes.slice(0,2).some(v=>Math.abs(v)>.4)));
    if(first){p.pad=first.index;p.padId=first.id;refresh()}
   }
   if(keyboard.has(maps[p.id-1][a])||[...touch.values()].some(x=>x.id===p.id&&x.action===a))return true;
   const gp=pads.get(p.pad);if(!gp||(p.padId&&gp.id!==p.padId))return false;
   const b=i=>!!gp.buttons[i]?.pressed, x=gp.axes[0]||0,y=gp.axes[1]||0;
   return [x<-.35||b(14),x>.35||b(15),y<-.35||b(12),y>.35||b(13),b(2),b(1),b(0),b(3)||b(5),b(6),b(7),b(11)][a];
  }
  function trigger(p,a,ready,repeat=true){const k=inputKey(p.id,a);if(!ready)return false;const queued=buffered.has(k)&&buffered.get(k)>=tick;if(!queued&&!(repeat&&held(p,a)))return false;buffered.delete(k);return true}
  function clear(){keyboard.clear();buffered.clear();previous.clear();for(const gp of Arcade.pads())startHeld.set(gp.index,!!gp.buttons[9]?.pressed);for(const [id,x] of touch){x.button.classList.remove('pressed');touch.delete(id)}}
  addEventListener('keydown',e=>{if(window.coopInputPaused||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName||''))return;if(e.code==='KeyM'&&!e.repeat){e.preventDefault();add();return}if(maps.some(m=>m.includes(e.code))){e.preventDefault();if(maps[0].includes(e.code))window.keyboardPilot=true;if(!keyboard.has(e.code))for(let i=0;i<maps.length;i++){const a=maps[i].indexOf(e.code);if(a>=0)queue(i+1,a)}keyboard.add(e.code)}});
  addEventListener('keyup',e=>keyboard.delete(e.code));addEventListener('blur',clear);addEventListener('pagehide',clear);
  if(root){root.querySelector('#joinNext').onclick=()=>add();root.querySelector('#claimP1').onclick=()=>{claimP1=!claimP1;refresh();
    let n=document.getElementById('consoleNotice');if(!n){n=document.createElement('div');n.id='consoleNotice';document.body.append(n)}n.textContent=claimP1?'PRESS START ON THE PLAYER 1 CONTROLLER':'Controller assignment canceled.';n.hidden=false;setTimeout(()=>{n.hidden=true},6500)
   }}
  if(mobile){
   const gameSurface=document.querySelector('main');
   // Safari can scroll the whole viewport during a multi-touch press even on touch-action:none.
   gameSurface?.addEventListener('touchmove',e=>{if(!window.coopInputPaused&&e.cancelable)e.preventDefault()},{passive:false});
   for(const event of ['gesturestart','gesturechange','gestureend'])gameSurface?.addEventListener(event,e=>e.preventDefault(),{passive:false});
   for(const event of ['selectstart','contextmenu','dragstart'])mobile.addEventListener(event,e=>e.preventDefault());
   mobile.innerHTML='<div class="touchOptions"><span>TOUCH CONTROLS</span>'+heroes.map((h,i)=>'<button data-select="'+(i+1)+'">P'+(i+1)+' '+h.name+'</button>').join('')+'<button data-select="0">ALL</button><button id="touchJoin">JOIN +</button></div>'+heroes.map((h,i)=>{const id=i+1,button=(a,label,cls='')=>'<button class="'+cls+'" data-player="'+id+'" data-action="'+a+'">'+label+'</button>';return '<div class="touchPanel" data-panel="'+id+'"><div class="touchTitle">P'+id+' '+h.name+'</div><div class="pad"><span></span>'+button(2,'▲')+'<span></span>'+button(0,'◀')+'<span></span>'+button(1,'▶')+'<span></span>'+button(3,'▼')+'<span></span></div><div class="actions">'+button(4,'HIT','attack')+button(6,'JUMP','jump')+button(5,'PUCK','puck')+button(7,'DODGE','dodge')+button(10,'BLOCK','block')+button(8,'ZIG','special zig')+button(9,'ENERGY','special energy')+'</div></div>'}).join('');
   mobile.querySelectorAll('[data-select]').forEach(b=>b.onclick=()=>{clear();all=b.dataset.select==='0';if(!all)selected=Number(b.dataset.select);refresh()});
   mobile.querySelector('#touchJoin').onclick=()=>{const p=add();if(p){selected=p.id;all=getPlayers().length>1;refresh()}};
   mobile.querySelectorAll('[data-action]').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();if(b.disabled||(e.pointerType==='mouse'&&e.button!==0))return;try{b.setPointerCapture(e.pointerId)}catch{}queue(Number(b.dataset.player),Number(b.dataset.action));touch.set(e.pointerId,{id:Number(b.dataset.player),action:Number(b.dataset.action),button:b});b.classList.add('pressed')});for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,e=>{const old=touch.get(e.pointerId);touch.delete(e.pointerId);if(old&&![...touch.values()].some(x=>x.button===old.button))old.button.classList.remove('pressed')});b.addEventListener('contextmenu',e=>e.preventDefault())});
  }
  refresh();return {poll,held,trigger,refresh,clear};
 }
 return {heroes,maps,read,write,go,url,park,takeBench,cleanBench,sprite,attach};
})();
