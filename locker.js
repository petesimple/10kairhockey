/* Walkable team hub, character profiles and floor selection. */
(()=>{
 GameAudio.start(8);
 const $=id=>document.getElementById(id),q=new URLSearchParams(location.search),g=$('game').getContext('2d'),atlas=new Image();
 atlas.src='party.png';g.imageSmoothingEnabled=false;
 let players=[],bench=[],cleared=[],hours=124,controls,pause=null,modal='',frame=0,leaving=false,focusBefore=null;
 let statusUntil=0;const room=$('room'),panel=$('panel'),overlay=$('overlay'),say=s=>{$('status').textContent=s;statusUntil=frame+190};
 const pos=(p,i)=>({...p,x:205+i%2*46,y:214+Math.floor(i/2)*25,face:1,walk:false,z:0,vz:0,jumpHeld:false});
 function create(id){return pos(GameSave.newCharacter(id),id-1)}
 function readTeam(data){
  if(!data)return;
  players=(data.scene?.players||data.checkpoint.players).map((p,i)=>pos({...p,profileId:p.profileId||GameSave.newCharacter(p.id).profileId},i));
  bench=Coop.cleanBench(data.checkpoint.bench,players);cleared=GameSave.clears(data.checkpoint.cleared);hours=data.checkpoint.hours+Math.floor((data.scene?.t||0)/20);
  players.forEach(GameTest.equip);cleared=GameTest.clears(cleared);controls?.clear();controls?.refresh();refresh();say('Saved team loaded. Continue from either door.');
 }
 players=[GameTest.active?pos(GameTest.player(),0):create(1)];cleared=GameTest.clears(cleared);
 if(q.get('team')==='1'&&GameSave.local())readTeam(GameSave.local());
 function elem(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
 function button(label,fn,cls){const e=elem('button',label,cls);e.type='button';e.onclick=fn;return e}
 function refresh(){
  const root=$('summary');root.replaceChildren();
  for(let i=1;i<=4;i++){
   const p=players.find(p=>p.id===i),box=elem('div',undefined,'badge'+(p?'':' inactive'));
   box.style.setProperty('--accent',Coop.heroes[i-1].color);
   box.append(elem('b',p?'P'+i+' '+p.name:'P'+i+' OPEN'),elem('span',p?p.hp+' HP  •  L'+LifeSystem.count(p.lives)+' C'+LifeSystem.count(p.continues)+'  •  $'+p.coins+'  •  +'+p.upgrade+(p.zig?'  •  ZIG':'')+(p.energy?'  •  ENERGY':'')+(p.creamy?'  •  CREAMY HIGHTOP':p.golden?'  •  GOLD':'')+(p.familiar?'  •  '+p.familiar.toUpperCase():''):'Press M / START to join'));root.append(box)
  }
  $('clearCount').textContent=cleared.length+'/7 FLOORS CLEARED';
  $('loadTeam').disabled=$('continueGame').disabled=!GameSave.local();
 }
 function join(id){if(players.some(p=>p.id===id))return null;const parked=Coop.takeBench(id,bench,players);const p=parked?pos(parked,id-1):create(id);bench=bench.filter(a=>a.id!==id);players.push(p);players.sort((a,b)=>a.id-b.id);say(p.name+' joined the team.');refresh();return p}
 controls=Coop.attach({getPlayers:()=>players,getBench:()=>bench,join,canJoin:()=>!modal&&!leaving&&!pause?.isOpen(),onUpdate:refresh});
 function leavePlayer(id){const p=players.find(a=>a.id===id);if(!p)return;bench=Coop.park(p,bench);players=players.filter(a=>a.id!==id);controls.clear();controls.refresh();say(p.name+' saved and left the team.')}
 pause=GamePause.mount({getPlayers:()=>players,getBench:()=>bench,leave:leavePlayer,rejoin:join,save:()=>GameSave.saveCharacters([...bench,...players]),allowEmpty:true,canOpen:()=>!modal&&!leaving,onPause:()=>controls.clear(),onResume:()=>{controls.clear();controls.refresh()}});
 function open(kind,title){
  if(!modal)focusBefore=document.activeElement;
  modal=kind;window.coopInputPaused=true;controls.clear();room.inert=true;overlay.hidden=false;panel.replaceChildren();
  const top=elem('div',undefined,'head'),h=elem('h2',title),closeBtn=button('✕ CLOSE',close);top.append(h,closeBtn);panel.append(top);
  return top;
 }
 function close(){
  if(!modal)return;modal='';window.coopInputPaused=false;overlay.hidden=true;room.inert=false;
  for(const p of players)p.x=Math.max(70,Math.min(410,p.x));
  controls.clear();controls.refresh();panel.replaceChildren();focusBefore?.focus?.({preventScroll:true});
 }
 function focusFirst(selector='button:not(:disabled)'){panel.querySelector(selector)?.focus()}
 function announce(message){const n=panel.querySelector('.message');if(n)n.textContent=message;else panel.append(elem('p',message,'message notice'))}
 function characterMenu(){
  open('characters','CHARACTER LOCKERS');
  panel.append(elem('p','Rename your heroes, load a saved profile, or save their current gear and wallet.','hint'));
  const cards=elem('div',undefined,'cards'),saved=GameSave.profiles();
  for(let id=1;id<=4;id++){
   const p=players.find(p=>p.id===id),card=elem('section',undefined,'card');card.style.setProperty('--accent',Coop.heroes[id-1].color);
   card.append(elem('h3','P'+id+'  '+(p?p.name:Coop.heroes[id-1].name+' / OPEN')));
   if(p){
    card.append(elem('p',p.score+' PTS  •  '+p.hp+' HP  •  L'+LifeSystem.count(p.lives)+' C'+LifeSystem.count(p.continues)+'\n$'+p.coins+'  •  MALLET +'+p.upgrade+(p.zig?'  •  ZIG':'')+(p.energy?'  •  ENERGY':'')+(p.creamy?'  •  CREAMY HIGHTOP':p.golden?'  •  GOLD':'')+(p.familiar?'  •  '+p.familiar.toUpperCase():'')));
    card.append(button('RENAME',()=>rename(p)),button('SAVE CHARACTER',()=>{try{GameSave.saveCharacters([p]);characterMenu();announce(p.name+' saved locally.')}catch(e){announce(e.message)}}));
    card.append(button('LEAVE TEAM',()=>{try{leavePlayer(id);characterMenu()}catch(e){announce(e.message)}}))
   }else card.append(button('JOIN AS P'+id,()=>{join(id);controls.refresh();characterMenu()}));
   const available=saved.filter(x=>x.id===id);
   if(available.length){
    card.append(elem('p','LOAD SAVED CHARACTER','subhead'));const list=elem('div',undefined,'saved');
    for(const savedPlayer of available){
     list.append(button(savedPlayer.name+'  •  $'+savedPlayer.coins+'  •  +'+savedPlayer.upgrade,()=>{
      const old=players.find(x=>x.id===id),loaded=pos({...savedPlayer,pad:old?.pad??null,padId:old?.padId||''},id-1);
      bench=bench.filter(x=>x.id!==id);players=players.filter(x=>x.id!==id);players.push(loaded);players.sort((a,b)=>a.id-b.id);controls.refresh();characterMenu();announce(loaded.name+' loaded.');
     }));
    }card.append(list)
   }
   cards.append(card)
  }
  const teamTools=elem('div',undefined,'modalbuttons');
  const load=button('LOAD SAVED TEAM',()=>{readTeam(GameSave.local());characterMenu();announce('Saved team loaded.')});
  const resume=button('CONTINUE SAVED GAME',()=>$('continueGame').click());
  load.disabled=resume.disabled=!GameSave.local();
  teamTools.append(button('SAVE ALL CHARACTERS',()=>{try{GameSave.saveCharacters(players);characterMenu();announce('All active character profiles saved.')}catch(e){announce(e.message)}}),load,resume,button('BACK TO LOCKER ROOM',close,'primary'));
  panel.append(cards,teamTools);focusFirst('.cards button');
 }
 function rename(p){
  open('rename','RENAME P'+p.id);
  const form=elem('div',undefined,'rename-area'),input=elem('input');input.maxLength=12;input.value=p.name;input.setAttribute('aria-label','Character name');form.append(input);
  const keys=elem('div',undefined,'keyboard');
  for(const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'){
   keys.append(button(letter,()=>{if(input.value.length<12)input.value+=letter}))
  }
  const row=elem('div',undefined,'rename-footer');
  row.append(button('SPACE',()=>{if(input.value.length<12)input.value+=' '}),button('⌫',()=>input.value=input.value.slice(0,-1)),button('CLEAR',()=>input.value=''),button('DONE',()=>{p.name=GameSave.cleanName(input.value,p.id);controls.refresh();characterMenu()},'primary'),button('CANCEL',characterMenu));
  input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();p.name=GameSave.cleanName(input.value,p.id);controls.refresh();characterMenu()}};
  form.append(keys,row);panel.append(form,elem('p','Type a name or use the on-screen keyboard. Up to 12 characters.','hint'));input.focus();input.select();
 }
 const mapCoords=[[16.6,81.1,64.2,12.1],[19,69.2,60.5,10.1],[20.9,57.5,57.7,10.2],[22.4,46.6,55.4,9.6],[24.4,35,52.2,9.4],[26.4,24.1,49.3,9.1],[28.8,12.7,45.6,8.7]];
 function mapMenu(){
  open('map','CHOOSE YOUR FLOOR');
  const grid=elem('div',undefined,'mapgrid'),map=elem('div',undefined,'worldmap'),image=elem('img');image.src='10KQuest.png';image.alt='World championship tower map';map.append(image);
  for(let i=1;i<=7;i++){
   const available=i<=3||i===4&&GameSave.qualified(cleared)||i===5&&GameSave.photonQualified(cleared)||i===6&&GameSave.stateQualified(cleared)||i===7&&GameSave.worldsQualified(cleared),done=!GameTest.active&&cleared.includes(i);
   const m=available?button(done?'✓':'▶',()=>depart(i),'mapmark'):elem('div','LEVEL '+i+' · LOCKED','facade');
   if(available)m.setAttribute('aria-label','Select Level '+i+' '+GameSave.levels[i]);
   const [l,t,w,h]=mapCoords[i-1];for(const [key,v] of Object.entries({l,t,w,h}))m.style.setProperty('--'+key,v+'%');map.append(m)
  }
  const list=elem('div',undefined,'floors');
  for(let i=1;i<=7;i++){
   const b=button(('0'+i)+'  '+GameSave.levels[i],()=>depart(i),i===1?'primary':'');
   const available=i<=3||i===4&&GameSave.qualified(cleared)||i===5&&GameSave.photonQualified(cleared)||i===6&&GameSave.stateQualified(cleared)||i===7&&GameSave.worldsQualified(cleared);const desc=available?(GameTest.active?'QA · OPEN FOR TESTING':cleared.includes(i)?'CLEARED · Replay anytime':'OPEN · Select anytime'):'LOCKED · Clear levels 1–'+(i-1);
   b.append(elem('small',desc));b.disabled=!available;list.append(b)
  }
  const arena=GameSave.arenaRoster();
  if(arena){const entry=button('★ ARIZONA BATTLE ROYAL',()=>{if(!leaving){leaving=true;location.href=GameTest.link('Arizona.html?v=1.6.16')}},'primary');entry.append(elem('small','UNLOCKED · '+arena.length+' championship fighters · '+arena.map(p=>p.name).join(', ')));list.append(entry)}
  list.append(elem('p',GameTest.active?'7/7 floors unlocked in test mode.':cleared.length+'/7 floors cleared.','notice'),elem('p','Selecting a floor starts a new checkpoint with your current team.','hint'),button('RETURN TO ROOM',close));
  grid.append(map,list);panel.append(grid);focusFirst('.floors button:not(:disabled)')
 }
 function depart(level){
  if(leaving||![1,2,3,4,5,6,7].includes(level)||level===4&&!GameSave.qualified(cleared)||level===5&&!GameSave.photonQualified(cleared)||level===6&&!GameSave.stateQualified(cleared)||level===7&&!GameSave.worldsQualified(cleared))return;if(!players.length){announce('Join at least one player before choosing a floor.');return}
  // Preserve the current game until the player actually chooses a new checkpoint.
  if(!GameTest.active&&GameSave.local()&&modal!=='confirm'){
   open('confirm','START LEVEL '+level+'?');panel.append(elem('p','This replaces your active game checkpoint with the current locker room team. Saved character profiles stay available.','hint'));
   const row=elem('div',undefined,'modalbuttons');row.append(button('START '+GameSave.levels[level],()=>depart(level),'primary'),button('CANCEL',mapMenu));panel.append(row);focusFirst('.modalbuttons button');return
  }
  leaving=true;
  try{
   players.forEach(GameTest.equip);const data=GameSave.make(level,{players,bench,cleared,hours});
   GameSave.store(data);
   let url=GameSave.files[level]+'?resume=1&v=1.6.16';try{url=GameSave.launch(data)}catch{}
   location.href=GameTest.link(url);
  }catch(e){leaving=false;announce('Unable to save team: '+e.message)}
 }
 $('settingsLocker').onclick=()=>pause.openSettings();
 $('leftExit').onclick=$('rightExit').onclick=mapMenu;$('characters').onclick=characterMenu;
 $('loadTeam').onclick=()=>readTeam(GameSave.local());$('continueGame').onclick=()=>{const data=GameSave.local();if(data)try{location.href=GameSave.launch(data)}catch(e){say(e.message)}};
 $('importGame').onclick=()=>$('saveFile').click();
 $('saveFile').onchange=async()=>{const f=$('saveFile').files[0];$('saveFile').value='';if(!f)return;try{const data=await GameSave.importFile(f);if(GameSave.local()&&!confirm('Replace current local game with this imported save?'))return;GameSave.store(data);readTeam(data);say('Save imported. Continue game to resume exact position, or walk out with the loaded team.')}catch(e){say(e.message)}};
 // Pixel art environment drawn at native 480x270 resolution.
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
 function text(s,x,y,size=8,color='#eef6ff',align='center'){g.textAlign=align;g.font='bold '+size+'px monospace';g.fillStyle='#111629';g.fillText(s,x+1,y+1);g.fillStyle=color;g.fillText(s,x,y)}
 function roomArt(){
  rect(0,0,480,270,'#202a3f');rect(0,0,480,18,'#111827');rect(0,18,480,3,'#65758a');rect(0,21,480,9,'#303e56');
  for(let y=32;y<184;y+=20){rect(0,y,480,1,'#39485c');for(let x=(y%40?0:25);x<480;x+=50)rect(x,y,1,20,'#354258')}
  rect(0,180,480,90,'#41485b');rect(0,179,480,3,'#9c9eaa');rect(0,183,480,4,'#242e42');
  for(let y=190;y<270;y+=16){rect(0,y,480,1,'#2b3448');for(let x=-40;x<480;x+=40){rect(x+(y%32?20:0),y,1,16,'#2b3448');rect(x+(y%32?20:0)+2,y+2,26,1,'#555b6a')}}
  for(let x of [90,240,390]){rect(x-27,12,54,8,'#161e30');rect(x-23,14,46,3,'#c6f5f5');rect(x-19,17,38,2,'#7fceda')}
  // Two recessed doors, symmetrical exit signs, metal threshold.
  for(let x of [5,429]){
   rect(x,59,46,123,'#192033');rect(x+3,64,40,118,'#607184');rect(x+6,68,34,110,'#121b2e');rect(x+10,72,26,106,'#1d3047');rect(x+11,74,24,3,'#33475d');
   rect(x+6,178,34,4,'#b5bec8');rect(x+1,183,44,3,'#262d41');
   rect(x+1,43,44,13,'#0b2c30');rect(x+3,45,40,9,'#2b655c');text(x<100?'◀ EXIT':'EXIT ▶',x+23,52,8,'#b9f9c6');
   rect(x+8,80,2,83,'#426378');rect(x+36,80,2,83,'#435d76')
  }
  // Two banks of brushed steel lockers with ribbed vents, inset doors and individual latches.
  for(let bank=0;bank<2;bank++){
   const bx=59+bank*197;
   rect(bx-4,43,177,137,'#161c2b');rect(bx-2,40,173,4,'#b0b5c1');
   for(let i=0;i<6;i++){
    let x=bx+i*28;let light=(i+bank)%3===0?'#76899a':'#65788b';
    rect(x,46,27,129,'#313e53');rect(x+1,47,25,126,light);rect(x+2,49,2,122,'#9cadbd');rect(x+23,49,2,122,'#415166');
    rect(x+5,52,16,10,'#3a4b60');rect(x+7,54,12,6,'#c0c1b5');text(String(bank*6+i+1).padStart(2,'0'),x+13,59,5,'#334455');
    for(let k=0;k<4;k++){rect(x+6,68+k*4,15,2,'#27364a');rect(x+6,70+k*4,15,1,'#8b9aa8')}
    rect(x+18,113,4,14,'#27384b');rect(x+19,114,2,10,'#c0cad0');
    for(let k=0;k<3;k++)rect(x+6,148+k*4,15,2,'#3a4c5f');
    rect(x+1,173,25,3,'#273245')
   }
   rect(bx,176,168,4,'#222c3e');
  }
  // Dedicated settings locker: gold-edged door, engraved hardware, visible interaction.
  rect(199,46,27,129,'#30263e');rect(201,48,23,125,'#8c7655');rect(203,50,19,121,'#544b57');rect(203,50,19,20,'#d6b56b');
  text('GEAR',212,58,5,'#332039');text('⚙',212,66,8,'#332039');
  for(let k=0;k<4;k++){rect(205,75+k*4,15,2,'#29283a');rect(205,77+k*4,15,1,'#a09076')}
  rect(215,113,5,13,'#d4af62');rect(215,113,2,13,'#fff0ac');
  text('SETTINGS',212,41,7,'#ffe28b');
  // Center wall plaque, tiled dressing area and benches.
  rect(203,25,74,12,'#1e2b40');rect(205,26,70,10,'#27354a');text('TEAM LOCKERS',240,33,7,'#f4d88c');
  for(let x of [70,303]){rect(x-3,192,112,5,'#242c3d');rect(x,186,106,5,'#be9878');rect(x,191,106,6,'#735e5d');rect(x+8,196,5,13,'#384153');rect(x+92,196,5,13,'#384153');rect(x+8,207,13,3,'#2b3444');rect(x+90,207,13,3,'#2b3444')}
  rect(198,186,84,3,'#809099');rect(199,189,82,9,'#26374b');rect(201,190,78,6,'#46596a');text('10K HOURS',240,195,6,'#e5e4c6');
 }
 function nearSettings(){return players.some(p=>Math.abs(p.x-212)<35&&p.y<232)}
 function render(){
  roomArt();for(const p of [...players].sort((a,b)=>a.y-b.y)){rect(p.x-11,p.y-1,22,4,'#202637');rect(p.x-7,p.y,14,2,'#333b48');
   if(atlas.complete&&atlas.naturalWidth)Coop.sprite(g,atlas,p.id,Math.floor(frame/7)%4,p.z>0?2:p.walk?1:0,p.x,p.y-p.z,44,51,p.face<0);else{rect(p.x-8,p.y-30,16,30,Coop.heroes[p.id-1].color)}
   text('P'+p.id+' '+p.name,p.x,p.y-p.z-53,7,Coop.heroes[p.id-1].color)
  }
  text('◀ WORLD MAP',49,259,8,'#f6dfa1');text('WORLD MAP ▶',431,259,8,'#f6dfa1');text(GameTest.active?'QA MODE • ALL FLOORS OPEN':cleared.length+'/7 FLOORS CLEARED',240,10,8,'#f6dfa1');
  if(nearSettings())text('A / E: SETTINGS',212,184,7,'#ffe28b');if(frame<statusUntil&&$('status').textContent){rect(60,233,360,13,'#12152a');text($('status').textContent.slice(0,80),240,242,6,'#ffe28b')}
 }
 const frameClock=ArcadeMotion.clock();
 function tick(ts){{frameClock.tick(ts,!modal&&!leaving&&!pause.isOpen()&&!document.hidden,()=>{frame++;
  if(!modal&&!leaving&&!pause.isOpen()){controls.poll();for(const p of players){const dx=Number(controls.held(p,1))-Number(controls.held(p,0)),dy=Number(controls.held(p,3))-Number(controls.held(p,2));p.walk=!!(dx||dy);if(dx)p.face=dx;p.x=Math.max(13,Math.min(467,p.x+dx*2.07));p.y=Math.max(206,Math.min(250,p.y+dy*1.5));const jumping=controls.held(p,6);if(controls.trigger(p,6,p.z===0,false)){p.z=.1;p.vz=5.8}p.jumpHeld=jumping;if(p.z>0){p.z+=p.vz;p.vz-=.43;if(p.z<=0)p.z=0}if(p.x<=18||p.x>=462){mapMenu();break}}}
  });render()
 }requestAnimationFrame(tick)}
 function moveFocus(key){
  const nodes=[...panel.querySelectorAll('button:not(:disabled),input')].filter(b=>b.getClientRects().length),i=nodes.indexOf(document.activeElement);if(!nodes.length)return;
  const step=key==='left'||key==='up'?-1:1;
  let delta=step;if(modal==='rename'&&document.activeElement?.parentElement?.classList.contains('keyboard')&&(key==='up'||key==='down'))delta=step*10;
  nodes[(i<0?0:(i+delta+nodes.length*2)%nodes.length)]?.focus()
 }
 Arcade.edge(k=>{if(pause.blocked())return;if(!modal&&k==='ok'&&nearSettings()){pause.openSettings();return}if(modal){if(k==='back'){if(modal==='rename')characterMenu();else close()}else if(k==='ok'){if(document.activeElement?.tagName==='INPUT')panel.querySelector('.keyboard button')?.focus();else document.activeElement?.click()}else if(['left','right','up','down'].includes(k))moveFocus(k)}
  });
 addEventListener('keydown',e=>{if(pause.blocked())return;if(!modal&&e.code==='KeyE'&&!e.repeat&&nearSettings()){e.preventDefault();pause.openSettings();return}if(e.code==='Escape'){if(modal==='rename')characterMenu();else if(modal)close();else return;e.preventDefault()}else if(modal&&e.target?.tagName!=='INPUT'&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)){e.preventDefault();moveFocus(e.code.slice(5).toLowerCase())}});
 refresh();requestAnimationFrame(tick);if(q.get('map')==='1'||GameTest.active&&!q.has('team'))mapMenu();
})();
