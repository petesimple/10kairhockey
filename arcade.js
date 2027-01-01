// Standard browser Gamepad API with an optional RetroPie bridge and per-device remapping.
window.Arcade=(()=>{
 let remote=[],online=false,last=0,capturing=false,captureToken=0;
 const local=location.hostname==='127.0.0.1'&&location.port==='8765',KEY='10k.controllerProfiles.v2';
 let profiles={};try{profiles=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{}
 const actions=['left','right','up','down','strike','puck','jump','dodge','start','select','zig','energy','block'];
 const slots={left:14,right:15,up:12,down:13,strike:2,puck:1,jump:0,dodge:3,start:9,select:8,zig:6,energy:7,block:11};
 const PAUSE_HOLD_MS=750;
 const defaults={left:[14],right:[15],up:[12],down:[13],strike:[2],puck:[1],jump:[0],dodge:[3],start:[9],select:[8],zig:[5],energy:[7],block:[4]};
 const directions={left:[0,-1],right:[0,1],up:[1,-1],down:[1,1]};
 async function poll(){
  try{const r=await fetch('/pads',{cache:'no-store',signal:AbortSignal.timeout(800)});if(!r.ok)throw Error();remote=await r.json();online=true;last=performance.now()}catch{online=false;remote=[]}
  setTimeout(poll,online?25:1200)
 }
 if(local)poll();
 function rawPads(){
  if(online&&remote.length&&performance.now()-last<500)return remote;
  try{return Array.from(navigator.getGamepads?.()||[]).filter(Boolean)}catch{return []}
 }
 const key=g=>JSON.stringify([g.rawButtons?'linux':'browser',g.name||g.id,g.mapping||'',g.rawButtons?.length??g.buttons?.length??0,g.rawButtons?g.rawButtonMap||[]:[]]);
 const map=g=>profiles[key(g)]||{};
 const rawButtons=g=>g.rawButtons||g.buttons||[],rawAxes=g=>g.rawAxes||g.axes||[];
 const pressed=b=>typeof b==='number'?b>.5:!!(b?.pressed||b?.value>.5);
 const binding=(g,a)=>map(g)[a]||null;
 const sig=b=>b.type+':'+b.index+':'+(b.sign||0);
 function save(){try{localStorage.setItem(KEY,JSON.stringify(profiles));return true}catch{return false}}
 function assign(g,a,b){
  if(!actions.includes(a))return false;
  const p={...map(g)};if(b){for(const k of actions)if(p[k]&&sig(p[k])===sig(b))delete p[k];p[a]=b}else delete p[a];
  profiles[key(g)]=p;return save()
 }
 function preset(g,layout){
  if(!['six','eight'].includes(layout))return false;
  const count=rawButtons(g).length,rows=layout==='six'?['strike','puck','block','jump','dodge','zig']:['strike','puck','block','zig','jump','dodge','energy','start'];
  if(count<rows.length)return false;
  const p={};rows.forEach((a,index)=>p[a]={type:'button',index});
  const axes=rawAxes(g);if(axes.length>=2)for(const [a,[index,sign]] of Object.entries(directions))p[a]={type:'axis',index,sign};
  if(g.mapping==='standard'&&!g.rawButtons){for(const [a,index] of Object.entries({start:9,select:8}))if(!p[a]&&count>index)p[a]={type:'button',index};}
  // Linux bridges and generic USB encoders may have unusual auxiliary buttons.
  // Preserve previous explicitly assigned directions/auxiliary buttons if they do not collide.
  const existing=map(g);
  for(const a of ['left','right','up','down','start','select','energy'])if(existing[a]&&!Object.values(p).some(b=>sig(b)===sig(existing[a]))&&!rows.includes(a))p[a]=existing[a];
  profiles[key(g)]=p;return save()
 }
 function reset(g){delete profiles[key(g)];return save()}
 function resetAll(){profiles={};return save()}
 function mapped(g,a){
  const p=map(g),v=p[a],rb=rawButtons(g),ra=rawAxes(g);
  if(v)return v.type==='axis'?(Number(ra[v.index])||0)*v.sign>.48:pressed(rb[v.index]);
  // Explicit bindings take precedence over overlapping automatic browser defaults.
  const owned=(type,index,sign)=>actions.some(k=>{
   const other=p[k];if(k===a||!other)return false;
   if(g.rawButtons&&type==='button'&&other.type==='axis')return other.sign>0&&g.rawAxisButtonMap?.[other.index]===index;
   if(other.type!==type)return false;
   if(g.rawButtons)return type==='button'?g.rawButtonMap?.[other.index]===index:other.index===index&&other.sign===sign;
   return other.index===index&&(type==='button'||other.sign===sign)
  });
  // Unknown browser layouts cannot safely infer a dedicated Select/Back button.
  // A manual binding is still supported, and Start remains available for joining.
  if(a==='select'&&g.mapping!=='standard'&&!g.rawButtons)return false;
  if(defaults[a]?.some(i=>!owned('button',i,0)&&pressed(g.buttons?.[i])))return true;
  const d=directions[a];return !!d&&!owned('axis',d[0],d[1])&&(Number(g.axes?.[d[0]])||0)*d[1]>.35
 }
 function pads(){
  return rawPads().map(g=>{
   const buttons=Array.from({length:17},()=>({pressed:false,value:0}));
   for(const a of actions){const on=mapped(g,a);buttons[slots[a]]={pressed:on,value:on?1:0}}
   return {id:g.id,index:g.index,mapping:g.mapping,buttons,axes:[0,0]}
  })
 }
 function describe(g,a){const b=binding(g,a);if(!b){if(a==='select'&&g.mapping!=='standard'&&!g.rawButtons)return 'NOT ASSIGNED';return 'AUTO · '+({left:'D-PAD / STICK',right:'D-PAD / STICK',up:'D-PAD / STICK',down:'D-PAD / STICK',strike:'LEFT FACE',puck:'RIGHT FACE',jump:'BOTTOM FACE',dodge:'TOP FACE',start:'START',select:'SELECT (HOLD)',zig:'R1',energy:'R2',block:'L1'}[a]||'DEFAULT')};return b.type==='button'?'BUTTON '+(b.index+1):'AXIS '+(b.index+1)+(b.sign<0?' −':' +')}
 function signals(g){const out=[];Array.from(rawButtons(g)).forEach((b,index)=>{if(pressed(b))out.push({type:'button',index})});Array.from(rawAxes(g)).forEach((v,index)=>{if(Number.isFinite(v)&&Math.abs(v)>.65&&Math.abs(v)<=1.05)out.push({type:'axis',index,sign:v<0?-1:1})});return out}
 // Wait for neutral/new physical input and release; never dispatch a captured press to the menu.
 function capture(g,a,done){
  const token=++captureToken;capturing=true;let previous=new Set(signals(g).map(sig)),chosen=null,elapsed=0;
  function tick(){
   if(token!==captureToken)return;
   const current=rawPads().find(x=>x.index===g.index&&key(x)===key(g));
   if(!current||++elapsed>1800){capturing=false;done(null,false);return}
   const now=signals(current),set=new Set(now.map(sig));
   if(!chosen)chosen=now.find(b=>!previous.has(sig(b)))||null;
   else if(!set.has(sig(chosen))){const ok=assign(current,a,chosen);capturing=false;done(chosen,ok);return}
   previous=set;requestAnimationFrame(tick)
  }requestAnimationFrame(tick)
 }
 function cancelCapture(){captureToken++;capturing=false}
 // Digital navigation edges; pause is a single deliberate 750ms hold, never a tap.
 function edge(callback){
  const previous=new Map(),holds=new Map();let pauseLatched=false;
  function tick(timestamp){
   const now=Number.isFinite(timestamp)?timestamp:performance.now();
   const next=new Map(),live=new Set();let anySelect=false;
   for(const gp of pads()){
    const id=gp.index+':'+gp.id,old=previous.get(id),b=i=>!!gp.buttons[i]?.pressed;
    live.add(id);const keys={up:b(12),down:b(13),left:b(14),right:b(15),ok:b(0),back:b(1),start:b(9),select:b(8)};
    next.set(id,keys);anySelect=anySelect||keys.select;
    if(document.hidden||capturing){holds.delete(id);continue}
    if(!keys.select){holds.delete(id)}
    else if(old&&!old.select){holds.set(id,now)}
    else if(holds.has(id)&&!pauseLatched&&now-holds.get(id)>=PAUSE_HOLD_MS){pauseLatched=true;callback('select',gp)}
    // No event on first sight of a controller; held Start/Select on reconnect is ignored.
    for(const k of ['up','down','left','right','ok','back','start'])if(!keys.select&&old&&keys[k]&&!old[k]){window.GameAudio?.wake();callback(k,gp)}
   }
   for(const id of holds.keys())if(!live.has(id))holds.delete(id);
   if(!anySelect)pauseLatched=false;
   previous.clear();for(const [id,keys] of next)previous.set(id,keys);
   requestAnimationFrame(tick)
  }requestAnimationFrame(tick)
 }
 function sound(fallback=true){try{const v=localStorage.getItem('10k.sound');return v===null?fallback:v==='1'}catch{return fallback}}
 function setSound(on){try{localStorage.setItem('10k.sound',on?'1':'0')}catch{}}
 return{pads,rawPads,edge,actions,assign,preset,reset,resetAll,describe,key,capture,cancelCapture,isCapturing:()=>capturing,PAUSE_HOLD_MS,sound,setSound}
})();
