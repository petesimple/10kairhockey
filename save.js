/* 10K HOURS: versioned local saves and portable JSON save files. */
(() => {
 const LOCAL=GameTest.key('tenkhours_save_v1'),PENDING=GameTest.key('tenkhours_restore_v1'),FORMAT='10K HOURS SAVE',VERSION=1;
 const levels=['','7•6 Clubhouse','Super Rad Bar & Games','Chicago Bowling Alley','Idaho Potato State Games','Photon Blitz','State Event','World Championship'];
 const files=['','LVL1.html','LVL2.html','LVL3.html','LVL4.html','LVL5.html','LVL6.html','LVL7.html'];
 const ARENA=GameTest.key('tenkhours_arizona_v1'),PROFILE=GameTest.key('tenkhours_characters_v1'),defaults=['Barb','Pat','Niki','Jeorgia'];
 const cleanName=(name,id)=>typeof name==='string'&&name.trim()?Array.from(name.trim().replace(/[\x00-\x1f\x7f]/g,'')).slice(0,12).join('')||defaults[id-1]:defaults[id-1];
 const profileId=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(v)?v:'';
 const clears=v=>Array.isArray(v)?[...new Set(v.filter(n=>[1,2,3,4,5,6,7].includes(n)))].sort():[];
 const qualified=v=>[1,2,3].every(n=>Array.isArray(v)&&v.includes(n));
 const photonQualified=v=>[1,2,3,4].every(n=>Array.isArray(v)&&v.includes(n));
 const worldsQualified=v=>[1,2,3,4,5,6].every(n=>Array.isArray(v)&&v.includes(n));
 const stateQualified=v=>[1,2,3,4,5].every(n=>Array.isArray(v)&&v.includes(n));
 const record=(v)=>v&&typeof v==='object'&&!Array.isArray(v);
 const limit=(v,d,min,max)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):d;
 const n=(v,d=0,min=0,max=99999999)=>limit(v,d,min,max);
 const flag=v=>v===true;
 function check(cond,msg){if(!cond)throw Error(msg)}
 function player(p,full=false){
  check(record(p)&&Number.isInteger(p.id)&&p.id>=1&&p.id<=4,'Invalid player in save.');
  let x={id:p.id,name:cleanName(p.name,p.id),profileId:profileId(p.profileId),coins:Math.trunc(n(p.coins,0,0,999999)),score:n(p.score),hp:n(p.hp,100,0,100),lives:LifeSystem.count(p.lives),continues:LifeSystem.count(p.continues),upgrade:n(p.upgrade,0,0,9),zig:flag(p.zig),energy:flag(p.energy),creamy:flag(p.creamy),golden:flag(p.golden),familiar:['puckling','birdie','mite'].includes(p.familiar)?p.familiar:'',pad:Number.isInteger(p.pad)&&p.pad>=0&&p.pad<32?p.pad:null,padId:typeof p.padId==='string'?p.padId.slice(0,200):''};
  if(full)Object.assign(x,{x:n(p.x,100,30,2965),y:n(p.y,410,360,505),face:p.face===-1?-1:1,cd:n(p.cd,0,0,1000),shot:n(p.shot,0,0,1000),dodge:n(p.dodge,0,0,1000),inv:n(p.inv,0,0,1000),atk:n(p.atk,0,0,1000),z:n(p.z,0,0,500),vz:n(p.vz,0,-40,40),land:n(p.land,0,0,1000),freeze:n(p.freeze,0,0,600),zigCD:n(p.zigCD,0,0,55),energyCD:n(p.energyCD,0,0,210),jumpHeld:false,guarding:false,guardHeld:false,parryWindow:0,parryCD:n(p.parryCD,0,0,30),guardFX:0,walkMoving:flag(p.walkMoving),walk:n(p.walk,0,0,3)});
  return LifeSystem.normalize(x);
 }
 function party(a,full=false){check(Array.isArray(a)&&a.length>=1&&a.length<=4,'Invalid player roster.');const out=a.map(p=>player(p,full));check(new Set(out.map(p=>p.id)).size===out.length,'Duplicate player slot.');return out.sort((a,b)=>a.id-b.id)}
 function enemy(e){check(record(e)&&['coach','rules','champ','boss','buddy','tot','spud','crew1','crew2','screen','sammy','chelsea','robbin1','robbin2','robbin3','billy1','billy2','statechamp','statecaptain','puckboss','puckbuddy','scubaboss','potatoprez','worldchamp'].includes(e.type),'Invalid enemy.');return{type:e.type,x:n(e.x,100,-500,3500),y:n(e.y,410,360,510),hp:n(e.hp,1,1,10000),max:n(e.max,100,1,10000),speed:n(e.speed,1,0,10),damage:n(e.damage,8,0,1000),face:e.face===-1?-1:1,cd:n(e.cd,0,0,1000),hit:n(e.hit,0,0,1000),attack:n(e.attack,0,0,1000),inv:n(e.inv,0,0,1000),dead:false,phase:n(e.phase,0,0,100000),throwWindup:n(e.throwWindup,0,0,48),throwCooldown:n(e.throwCooldown,75,0,1000),guard:n(e.guard,0,0,60),guardCD:n(e.guardCD,0,0,500),grenadier:flag(e.grenadier),special:n(e.special,0,0,500),windup:n(e.windup,0,0,100),move:typeof e.move==='string'&&['strike','slam','puck','zig','grenade','lightning','dash'].includes(e.move)?e.move:'',parry:n(e.parry,0,0,60)}}
 function puck(p,ids){check(record(p)&& (p.enemy===true||ids.includes(p.ownerId)),'Invalid puck owner.');const out={x:n(p.x,0,-5000,8000),y:n(p.y,0,-1000,1000),vx:n(p.vx,0,-50,50),ownerId:p.enemy?null:p.ownerId,life:n(p.life,1,1,500),enemy:flag(p.enemy)};if(!out.enemy){out.floorY=n(p.floorY,out.y+39,355,515);out.z=n(p.z,0,0,500);out.vz=n(p.vz,0,-40,40);out.age=n(p.age,0,0,500);out.y=out.floorY-out.z}if(Number.isInteger(p.rainbow)&&p.rainbow>=0&&p.rainbow<=4)out.rainbow=p.rainbow;if(['arrow','can','mini','zig','worldpuck','redgiant'].includes(p.kind))out.kind=p.kind;if(p.kind==='zig'){out.baseY=n(p.baseY,out.y,300,505);out.age=n(p.age,0,0,500);}return out}
 function drop(d){check(record(d)&&['mallet','heart','coin','sack','zig','energy'].includes(d.kind),'Invalid collectible.');return{x:n(d.x,0,-500,3500),y:n(d.y,410,0,540),kind:d.kind,value:Math.floor(n(d.value,1,1,30)),life:n(d.life,1,1,10000000),bob:n(d.bob,0,0,7)}}
 function arr(a,max,fn){check(Array.isArray(a)&&a.length<=max,'Invalid saved object list.');return a.map(fn)}
 function validate(v){
  check(!v?.qa||GameTest.active,'Test-mode saves cannot be loaded in normal mode.');
  check(record(v)&&v.format===FORMAT&&v.version===VERSION,'Not a supported 10K HOURS save file.');
  check(Number.isInteger(v.level)&&v.level>=1&&v.level<=7,'This floor is not available in this demo.');
  check(record(v.checkpoint),'Missing checkpoint.');
  const cp={version:2,nextLevel:v.level,players:party(v.checkpoint.players),hours:n(v.checkpoint.hours,124),cleared:GameTest.clears(clears(v.checkpoint.cleared))};
  if(v.level===4)check(qualified(cp.cleared),'Clear Levels 1–3 to unlock Idaho.');
  if(v.level===5)check(photonQualified(cp.cleared),'Clear Levels 1–4 to unlock Photon Blitz.');
  if(v.level===6)check(stateQualified(cp.cleared),'Clear Levels 1–5 to unlock the State Event.');
  if(v.level===7)check(worldsQualified(cp.cleared),'Clear Levels 1–6 to unlock Worlds.');
  let scene=null;
  if(v.scene!==null&&v.scene!==undefined){
   const s=v.scene;check(record(s),'Invalid save scene.');const ps=party(s.players,true);
   scene={players:ps,enemies:arr(s.enemies,100,enemy),pucks:arr(s.pucks,500,p=>puck(p,ps.map(x=>x.id))),drops:arr(s.drops,100,drop),camera:n(s.camera,0,0,2040),t:n(s.t,0,0,99999999),stage:n(s.stage,0,0,100),spawned:n(s.spawned,0,0,8),bossSpawn:flag(s.bossSpawn),win:flag(s.win),over:flag(s.over),sound:s.sound!==false};
   scene.gear={shots:arr(s.gear?.shots||[],120,q=>{check(record(q)&&['zig','energy'].includes(q.kind)&&ps.some(p=>p.id===q.ownerId),'Invalid gear projectile.');return {kind:q.kind,ownerId:q.ownerId,x:n(q.x,100,-500,3500),y:n(q.y,430,365,505),baseY:n(q.baseY,430,365,505),vx:n(q.vx,0,-20,20),vy:n(q.vy,0,-20,20),z:n(q.z,0,0,500),vz:n(q.vz,0,-40,40),life:n(q.life,1,1,105),age:n(q.age,0,0,105)}}),bursts:arr(s.gear?.bursts||[],80,b=>({x:n(b.x,150,0,3000),y:n(b.y,430,365,505),life:n(b.life,1,1,24)}))};
   if(v.level===5){scene.miniSpawn=flag(s.miniSpawn);scene.miniCleared=flag(s.miniCleared);scene.lightning=arr(s.lightning||[],30,q=>({x:n(q.x,150,30,2970),y:n(q.y,430,365,505),life:n(q.life,1,1,110),hit:flag(q.hit)}))}
   if(v.level===7){
    scene.battleRoster=scene.win?(Array.isArray(s.battleRoster)?(s.battleRoster.length>=2?party(s.battleRoster):[]):(ps.length>=2?party(ps):[])):[];
    scene.rankings=Array.isArray(s.rankings)&&s.rankings.length===10?s.rankings.map(x=>typeof x==='string'?x.trim().slice(0,70):''):null;
    if(scene.rankings&&(!scene.rankings.every(Boolean)||new Set(scene.rankings).size!==10))scene.rankings=null;
    scene.rankDate=typeof s.rankDate==='string'?s.rankDate.slice(0,30):'';
    scene.rankSource=['live','cache','snapshot'].includes(s.rankSource)?s.rankSource:'snapshot';
    scene.lightning=arr(s.lightning||[],30,q=>({x:n(q.x,150,30,2970),y:n(q.y,430,365,505),life:n(q.life,1,1,110),hit:flag(q.hit)}));
   }
   if(v.level===6)scene.host=['TX','IL','NC','ID','CA','CO','NY','OR'].includes(s.host)?s.host:'TX';
   if(v.level===4||v.level===6||v.level===7){
    scene.grenades=arr(s.grenades||[],30,q=>{check(record(q),'Invalid potato projectile.');return{x:n(q.x,150,30,2970),y:n(q.y,430,365,505),z:n(q.z,0,0,500),vx:n(q.vx,0,-20,20),vy:n(q.vy,0,-20,20),vz:n(q.vz,0,-40,40),life:n(q.life,1,1,108),bounces:n(q.bounces,0,0,5),kind:q.kind==='impeach'?'impeach':'potato'}});
    scene.blasts=arr(s.blasts||[],30,b=>{check(record(b),'Invalid blast.');return{x:n(b.x,150,30,2970),y:n(b.y,430,365,505),life:n(b.life,1,1,23),kind:b.kind==='impeach'?'impeach':'potato'}})
   }
  }
  const activeIds=(scene?.players||cp.players).map(p=>p.id);
  cp.bench=[];if(Array.isArray(v.checkpoint.bench))for(const p of v.checkpoint.bench.slice(0,4)){const x=player(p);if(!activeIds.includes(x.id)&&!cp.bench.some(b=>b.id===x.id))cp.bench.push(x)}
  if(scene?.win)cp.cleared=clears([...cp.cleared,v.level]);
  const shop=v.level===3&&scene?.win&&record(v.shop)?{finished:flag(v.shop.finished),items:[1,2,3,4].map(id=>({id})).map(p=>Array.isArray(v.shop.items?.[p.id-1])?[...new Set(v.shop.items[p.id-1].filter(i=>[0,1,2].includes(i)))]:[])}:null;
  return{...(GameTest.active?{qa:true}:{}),shop,news:v.level===6&&!scene&&v.news===true,proShop:v.level===6&&scene?.win&&v.proShop===true,format:FORMAT,version:VERSION,level:v.level,savedAt:typeof v.savedAt==='string'&&Number.isFinite(Date.parse(v.savedAt))?v.savedAt:new Date().toISOString(),checkpoint:cp,scene};
 }
 function make(level,checkpoint,scene=null){return validate({format:FORMAT,version:VERSION,level,savedAt:new Date().toISOString(),checkpoint,scene})}
 function local(){try{const raw=localStorage.getItem(LOCAL);return raw?validate(JSON.parse(raw)):null}catch{return null}}
 function profiles(){try{const data=JSON.parse(localStorage.getItem(PROFILE)||'[]');return Array.isArray(data)?data.flatMap(p=>{try{const x=player(p);return x.profileId?[x]:[]}catch{return []}}):[]}catch{return []}}
 function newCharacter(id){return player({id,name:defaults[id-1],profileId:(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)),hp:100})}
 function saveCharacters(players){const all=profiles();for(const p of players){const x=player(p);if(!x.profileId)continue;const i=all.findIndex(a=>a.profileId===x.profileId);if(i>=0)all[i]=x;else all.push(x)}localStorage.setItem(PROFILE,JSON.stringify(all));return all}
 // The multiplayer championship reward is independent of the active campaign slot.
 function arenaRecord(){try{const a=JSON.parse(localStorage.getItem(ARENA)||'null');if(a?.version!==1||a.qa!==GameTest.active||!Array.isArray(a.roster)||a.roster.length<2)return null;return party(a.roster)}catch{return null}}
 function recordArenaVictory(roster,cleared){if(!Array.isArray(roster)||roster.length<2||roster.length>4||!worldsQualified(cleared)||!cleared.includes(7))return null;const team=party(roster);localStorage.setItem(ARENA,JSON.stringify({version:1,qa:GameTest.active,roster:team}));return team}
 function completedArena(v){return v?.level===7&&v.scene?.win&&v.checkpoint?.cleared?.includes(7)&&v.scene.battleRoster?.length>=2?v.scene.battleRoster:null}
 function arenaRoster(){const existing=arenaRecord();if(existing)return existing;const v=local(),team=completedArena(v);if(team){try{recordArenaVictory(team,v.checkpoint.cleared)}catch{}return team}return null}
 function store(data){const v=validate(data);try{arenaRoster();const team=completedArena(v);if(team)recordArenaVictory(team,v.checkpoint.cleared)}catch{}localStorage.setItem(LOCAL,JSON.stringify(v));try{saveCharacters([...v.checkpoint.bench,...(v.scene?.players||v.checkpoint.players)])}catch{}return v}
 function checkpoint(level,players,hours,cleared=[],bench=[]){return store(make(level,{players,hours,cleared,bench}))}
 function fresh(level){return make(level,{players:[GameTest.active?GameTest.player():newCharacter(1)],hours:124,cleared:GameTest.clears()})}
 function clearRun(){for(const k of [GameTest.key('tenkhours_run_v1'),GameTest.key('tenkhours_run_v2'),PENDING])try{sessionStorage.removeItem(k)}catch{}}
 function launch(data){
  const v=validate(data);sessionStorage.setItem(PENDING,JSON.stringify(v));
  for(const k of [GameTest.key('tenkhours_run_v1'),GameTest.key('tenkhours_run_v2')])try{sessionStorage.removeItem(k)}catch{}
  return GameTest.link((v.news?'transition5-6.html':v.proShop?'transition6-7.html':v.shop?'transition3-4.html':files[v.level])+'?resume=1&v=1.6.16');
 }
 function take(level){const q=new URLSearchParams(location.search);if(!q.has('resume'))return null;let v=null;try{const p=sessionStorage.getItem(PENDING);v=p?validate(JSON.parse(p)):null;sessionStorage.removeItem(PENDING)}catch{}if(!v)v=local();return v?.level===level?v:null}
 async function importFile(file){check(file&&file.size<=500000,'Choose a 10K HOURS JSON save file (under 500 KB).');let data;try{data=JSON.parse(await file.text())}catch{throw Error('This is not a readable JSON save file.')}return validate(data)}
 function download(data){const v=validate(data),url=URL.createObjectURL(new Blob([JSON.stringify(v,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=(GameTest.active?'10K-HOURS-QA-L':'10K-HOURS-L')+v.level+'-'+v.savedAt.slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 function summary(data){const p=data.scene?.players||data.checkpoint.players,h=data.checkpoint.hours+Math.floor((data.scene?.t||0)/20);return{floor:levels[data.level],players:p.length,score:p.reduce((sum,x)=>sum+x.score,0),hours:h,coins:p.reduce((s,x)=>s+x.coins,0),mode:data.news?'State Event news break':data.proShop?'Worlds pro shop':data.shop?'Stairway shop':data.scene?'Mid-level save':'Floor checkpoint',date:new Date(data.savedAt).toLocaleString()}}
 function mount({initial=false,save,onPause=()=>{},onResume=()=>{},getPlayers,getBench,leave,rejoin}){
  const saveButton=document.getElementById('saveGame'),status=document.getElementById('saveStatus');
  const overlay=document.createElement('div');overlay.id='startOverlay';overlay.hidden=true;overlay.style.cssText='position:fixed;inset:0;z-index:10000;background:#110b24;display:none';
  const frame=document.createElement('iframe');frame.title='10K HOURS main menu';frame.allow='gamepad';frame.style.cssText='border:0;display:block;width:100%;height:100%';overlay.append(frame);document.body.append(overlay);
  let advanced=false;
  function openAdvanced(){advanced=true;pause.suspend();overlay.hidden=false;overlay.style.display='block';frame.src=GameTest.link('Start.html?overlay=1&active=1&v=1.6.16');frame.focus()}
  function closeAdvanced(){advanced=false;overlay.hidden=true;overlay.style.display='none';frame.src='about:blank';pause.restore();pause.close()}
  function performSave(){try{save();if(status)status.textContent='GAME SAVED LOCALLY';return 'GAME SAVED LOCALLY'}catch(e){const msg='Save failed: '+(e.message||'Browser storage unavailable.');if(status)status.textContent=msg;return msg}}
  function returnLocker(map=false){save();location.href=GameTest.link('index.html?team=1&v=1.6.16'+(map?'&map=1':''))}
  const pause=GamePause.mount({getPlayers,getBench,leave,rejoin,save,exit:returnLocker,more:openAdvanced,onPause,onResume});
  if(saveButton)saveButton.onclick=performSave;
  addEventListener('message',e=>{
   if(!advanced||e.source!==frame.contentWindow||(location.origin!=='null'&&e.origin!==location.origin)||e.data?.type!=='10k-menu')return;
   const action=e.data.action;
   if(action==='resume')closeAdvanced();
   if(action==='save')frame.contentWindow.postMessage({type:'10k-save-result',message:performSave()},location.origin==='null'?'*':location.origin);
   if(action==='locker'){try{returnLocker(e.data.map)}catch(e){frame.contentWindow.postMessage({type:'10k-save-result',message:'Save failed: '+e.message},location.origin==='null'?'*':location.origin)}}
   if(action==='navigate'&&/^(?:(?:LVL1|LVL2|LVL3|LVL4|LVL5|LVL6|LVL7|transition3-4|transition5-6|transition6-7)\.html\?resume=1(?:&v=1\.6\.(?:[0-9]|1[0-6]))?|index\.html(?:\?map=1)?|Intro\.html)$/.test(String(e.data.url).replace(/&test=invincibleairhockeytest101$|\?test=invincibleairhockeytest101$/,'')))location.href=GameTest.link(e.data.url);
  });
  if(initial)pause.open();return pause;
 }
 window.GameSave={arenaRoster,recordArenaVictory,levels,files,cleanName,clears,qualified,photonQualified,stateQualified,worldsQualified,profiles,newCharacter,saveCharacters,validate,make,local,store,checkpoint,fresh,clearRun,launch,take,importFile,download,summary,mount};
})();
