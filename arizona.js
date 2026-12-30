/* Arizona Battle Royal: isolated, equal-loadout, local PvP. No campaign writes. */
(()=>{
 const $=id=>document.getElementById(id),exit=()=>location.href=GameTest.link('index.html?team=1&map=1&v=1.6.12');
 $('battleExit').onclick=()=>{if(confirm('Leave Arizona Battle Royal? Your campaign victory stays saved.'))exit()};$('lockedExit').onclick=exit;
 const save=GameSave.local(),roster=save?.scene?.battleRoster;
 if(save?.level!==7||!save.scene?.win||!save.checkpoint.cleared.includes(7)||!(roster?.length>=2&&roster.length<=4)){
  $('lockedNotice').hidden=false;$('openMenu').hidden=true;$('battleExit').hidden=true;return;
 }
 $('lockedNotice').hidden=true;$('battleAction').hidden=true;
 const g=$('game').getContext('2d'),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const players=roster.map(p=>({id:p.id,name:p.name,pad:p.pad,padId:p.padId,wins:0,zig:true,energy:true,lives:1,continues:0,hp:100}));
 let phase='countdown',ticks=180,round=1,tiebreak=false,champion=null,roundWinner=null,shots=[],bombs=[],bursts=[],fx=[],frame=0,allowed=players.map(p=>p.id);
 const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 const text=(s,x,y,size=14,color='#fff',align='center')=>{g.font='bold '+size+'px monospace';g.textAlign=align;g.fillStyle='#1b102c';g.fillText(s,x+2,y+2);g.fillStyle=color;g.fillText(s,x,y)};
 const flash=(x,y,color='#ffe6a2',count=7)=>{for(let i=0;i<count;i++)fx.push({x,y,color,vx:(Math.random()-.5)*7,vy:-Math.random()*5,life:18+Math.random()*12})};
 const audio=(hz,d=.07)=>GameAudio.fx(hz,d);
 const color=p=>Coop.heroes[p.id-1].color;
 const controls=Coop.attach({getPlayers:()=>players,join:()=>null,canJoin:()=>false});
 // An unassigned controller can reclaim an existing participant, never add an entrant.
 const startHeld=new Map();
 function bindPads(){const pads=Arcade.pads();for(const gp of pads){const start=!!gp.buttons[9]?.pressed;if(start&&!startHeld.get(gp.index)&&!players.some(p=>p.pad===gp.index&&(!p.padId||p.padId===gp.id))){const target=players.find(p=>p.padId===gp.id&&!pads.some(q=>q.index===p.pad&&q.id===p.padId))||players.find(p=>p.pad==null||!pads.some(q=>q.index===p.pad&&(!p.padId||q.id===p.padId)));if(target){target.pad=gp.index;target.padId=gp.id;controls.refresh()}}startHeld.set(gp.index,start)}for(const id of startHeld.keys())if(!pads.some(p=>p.index===id))startHeld.delete(id)}
 function newRound(ids=players.map(p=>p.id)){
  allowed=[...ids];shots=[];bombs=[];bursts=[];fx=[];roundWinner=null;phase='countdown';ticks=180;
  const spots=ids.length===2?[[216,435],[744,435]]:ids.length===3?[[205,408],[755,408],[480,492]]:[[205,398],[755,398],[345,490],[615,490]];
  for(const p of players){const i=ids.indexOf(p.id),pos=spots[i]||[480,320];Object.assign(p,{hp:i>=0?100:0,lives:i>=0?1:0,continues:0,x:pos[0],y:pos[1],z:0,vz:0,face:pos[0]<480?1:-1,cd:0,shot:0,dodge:0,dashCD:0,inv:0,atk:0,zigCD:0,energyCD:0,guarding:false,guardHeld:false,parryCD:0,parryWindow:0,guardFX:0,upgrade:0,zig:true,energy:true,freeze:0,walk:0})}
  controls.clear();controls.refresh();
 }
 function damage(p,amount,source){
  if(p.hp<=0||p.inv>0)return 'miss';
  if(p.guarding&&p.z<=0){
   if(p.parryWindow>0){p.parryWindow=0;p.guardFX=22;p.guardResult='PARRY';p.inv=12;if(source)source.cd=Math.max(source.cd||0,35);flash(p.x,p.y-40,'#fff4a0',12);audio(780);return 'parry'}
   amount=Math.max(1,Math.ceil(amount*.2));p.guardFX=18;p.guardResult='BLOCK';flash(p.x,p.y-40,'#90eaff',7);
  }else flash(p.x,p.y-p.z-40,'#ff887c',9);
  p.hp=Math.max(0,p.hp-amount);p.inv=15;audio(125);
  if(!p.hp){p.lives=0;p.guarding=false;flash(p.x,p.y-45,color(p),20);audio(70,.2);controls.refresh()}
  return 'hit';
 }
 function endRound(){
  const standing=players.filter(p=>p.hp>0);if(standing.length>1)return;
  roundWinner=standing[0]||null;shots=[];bombs=[];phase='result';ticks=150;
  if(roundWinner){if(!tiebreak)roundWinner.wins++;if(tiebreak||roundWinner.wins>=2){champion=roundWinner;phase='champion';ticks=0;$('battleAction').hidden=false;audio(660,.25)}else audio(440,.15)}
 }
 function nextRound(){
  if(!roundWinner){newRound(allowed);return}
  if(round<3){round++;newRound();return}
  const best=Math.max(...players.map(p=>p.wins)),leaders=players.filter(p=>p.wins===best);
  if(leaders.length===1){champion=leaders[0];phase='champion';$('battleAction').hidden=false;return}
  tiebreak=true;newRound(leaders.map(p=>p.id));
 }
 function resetMatch(){for(const p of players)p.wins=0;champion=null;round=1;tiebreak=false;$('battleAction').hidden=true;newRound()}
 $('battleAction').onclick=()=>{if(phase==='champion'&&!menu.blocked())resetMatch()};
 const menu=GamePause.mount({qaEquipment:false,getPlayers:()=>players,onPause:()=>{controls.clear();GameAudio.setPaused(true)},onResume:()=>{controls.clear();GameAudio.setPaused(false)}});
 GameAudio.start(7);newRound();
 Arcade.edge(key=>{if(key==='ok'&&phase==='champion'&&!menu.blocked())resetMatch()});
 function update(){
  bindPads();controls.poll();frame++;
  if(phase==='countdown'){if(--ticks<=0){phase='fight';controls.clear();audio(600,.14)}return}
  if(phase==='result'){if(--ticks<=0)nextRound();return}
  if(phase!=='fight')return;
  const strikes=[];
  for(const p of players){
   if(p.hp<=0)continue;
   for(const k of ['cd','shot','dodge','dashCD','inv','atk','zigCD','energyCD'])p[k]=Math.max(0,p[k]-1);
   Combat.guard(p,controls);
   let dx=+controls.held(p,1)-+controls.held(p,0),dy=+controls.held(p,3)-+controls.held(p,2);
   if(dx)p.face=Math.sign(dx);
   if(controls.trigger(p,7,!p.dashCD&&!p.guarding,false)){p.dodge=10;p.dashCD=43;p.inv=Math.max(p.inv,12);if(!dx&&!dy)dx=p.face;audio(200)}
   if(controls.trigger(p,6,p.z===0&&!p.guarding,false)){p.vz=12.5;p.z=1;audio(400)}
   if(p.z>0){p.z+=p.vz;p.vz-=.72;if(p.z<=0){p.z=0;p.vz=0}}
   const len=Math.hypot(dx,dy)||1,speed=p.dodge?8:p.guarding?1.15:3.45;
   p.x=clamp(p.x+dx/len*speed,55,905);p.y=clamp(p.y+dy/len*speed*.72,335,505);p.walk=dx||dy?Math.floor(frame/6)%4:0;
   if(!p.guarding&&!p.dodge){
    if(controls.trigger(p,4,!p.cd)){p.cd=24;p.atk=12;strikes.push(p);audio(170)}
    if(controls.trigger(p,5,!p.shot)){p.shot=32;shots.push(Combat.launch(p));audio(470)}
    if(controls.trigger(p,8,!p.zigCD)){p.zigCD=65;const q=Combat.launch(p);q.zig=true;q.baseY=q.floorY;q.vx=p.face*10;shots.push(q);audio(530)}
    if(controls.trigger(p,9,!p.energyCD,false)){p.energyCD=185;bombs.push({owner:p,x:p.x+p.face*20,y:p.y,z:p.z+28,vz:7,vx:p.face*4.7,life:63});audio(240)}
   }
  }
  // Resolve attacks after each participant has had the same opportunity to move.
  const hits=[];
  for(const p of strikes)for(const q of players){if(q!==p&&q.hp>0&&Math.abs(p.x-q.x)<77&&Math.abs(p.y-q.y)<38&&Math.abs(p.z-q.z)<43&&(q.x-p.x)*p.face>=-13)hits.push([q,p]);}
  for(const [q,p] of hits)damage(q,24,p);
  for(const q of shots){
   Combat.step(q,flash);
   if(q.zig&&q.z<=0){q.floorY=clamp(q.baseY+Math.sin(q.age*.25)*40,330,505);q.y=q.floorY}
   if(q.x<24||q.x>936){q.x=clamp(q.x,24,936);q.vx=-q.vx;q.life-=20}
   for(const p of players){if(p===q.owner||p.hp<=0||p.inv||Math.abs(q.x-p.x)>27||Math.abs(q.floorY-(p.y-5))>25||Math.abs(q.z-p.z)>25)continue;
    const result=damage(p,q.zig?17:16,q.owner);if(result==='parry'){Combat.reflect(q,p);q.zig=false}else if(result!=='miss')q.life=0;break}
  }
  for(const b of bombs){b.x+=b.vx;b.life--;b.z+=b.vz;b.vz-=.7;if(b.z<=0){b.z=0;b.vz=Math.abs(b.vz)*.42;b.vx*=.7}if(b.x<45||b.x>915){b.x=clamp(b.x,45,915);b.vx*=-.7}if(!b.life){bursts.push({x:b.x,y:b.y,life:24});flash(b.x,b.y,'#a9ff69',20);audio(65,.18);for(const p of players)if(p!==b.owner&&Math.hypot(p.x-b.x,(p.y-b.y)*1.5)<85&&p.z<35)damage(p,32,b.owner)}}
  shots=shots.filter(q=>q.life>0);bombs=bombs.filter(b=>b.life>0);bursts=bursts.filter(b=>--b.life>0);
  for(const f of fx){f.x+=f.vx;f.y+=f.vy;f.vy+=.25;f.life--}fx=fx.filter(f=>f.life>0);
  endRound();
 }
 // Original pixel-art Arizona arena. Copper lattice, desert sunset, packed stands and rink.
 function background(){
  r(0,0,960,540,'#130d26');for(let y=75;y<270;y+=5){const t=(y-75)/195;r(0,y,960,5,'rgb('+Math.round(43+t*147)+','+Math.round(24+t*46)+','+Math.round(77+t*20)+')')}
  r(434,98,92,92,'#ffad69');r(446,86,68,116,'#ffad69');r(422,110,116,68,'#ffad69');
  for(let i=0;i<16;i++){let h=35+(i*37%92);g.fillStyle=i%2?'#5e3056':'#713953';g.beginPath();g.moveTo(i*68-60,255);g.lineTo(i*68+15,255-h);g.lineTo(i*68+88,255);g.fill()}
  for(const x of [65,167,810,903]){r(x,177,10,63,'#304d45');r(x-12,188,7,25,'#304d45');r(x-12,207,16,7,'#304d45');r(x+9,195,15,7,'#304d45');r(x+17,179,7,23,'#304d45')}
  // Dome silhouette and cross bracing.
  g.lineWidth=7;g.strokeStyle='#38233f';g.beginPath();g.ellipse(480,290,470,230,0,Math.PI,Math.PI*2);g.stroke();
  g.strokeStyle='#aa684f';g.lineWidth=3;for(let x=40;x<950;x+=80){g.beginPath();g.moveTo(x,277);g.lineTo(480+(x-480)*.40,79+Math.abs(x-480)*.16);g.stroke();g.beginPath();g.moveTo(x,277);g.lineTo(Math.min(x+80,950),207);g.stroke()}
  for(let y=216;y<321;y+=22){r(0,y,960,19,y%44===18?'#3d2944':'#2b203c');r(0,y+17,960,3,'#8d4c5b');for(let x=8;x<960;x+=23){const n=(x*17+y*3)%5;r(x+3,y+3,5,5,['#f0af85','#d28972','#a36658','#e0b28e','#c6a0b7'][n]);r(x,y+8,11,9,['#a67de4','#4f8bb4','#d85a70','#b4a06b','#6cbb94'][n])}}
  r(0,310,960,14,'#291b34');r(0,310,960,4,'#ecaf68');r(0,324,960,216,'#86606b');
  for(let y=329;y<540;y+=22){r(0,y,960,21,y%44===21?'#805d70':'#755568');r(0,y,960,2,'#a77b83');for(let x=(y%44?0:48);x<960;x+=96)r(x,y,2,22,'#513e59')}
  g.strokeStyle='#f9cf8c';g.lineWidth=3;g.strokeRect(34,329,892,191);g.strokeStyle='#bc8391';g.beginPath();g.ellipse(480,425,120,66,0,0,Math.PI*2);g.stroke();r(478,330,4,190,'#c08b93');
  for(let x=10;x<950;x+=95){r(x,309,20,20,'#321b32');r(x+3,309,14,5,'#ffe5a2')}
  r(290,134,380,51,'#1d1231');r(294,138,372,4,'#f4b95f');r(294,177,372,4,'#f4b95f');
  text('ARIZONA BATTLE ROYAL',480,158,24,'#ffe8a1');text('THE PUCK STOPS HERE',480,173,10,'#f3a3ab');
 }
 function draw(){
  background();
  for(const b of bombs){g.strokeStyle=b.life<20?'#ff6b56':'#d4ff85';g.lineWidth=2;g.beginPath();g.ellipse(b.x,b.y,65,32,0,0,Math.PI*2);g.stroke();r(b.x-9,b.y-b.z-15,18,22,'#4d8a43');r(b.x-6,b.y-b.z-14,12,4,'#d6ff9e');r(b.x-5,b.y-b.z-7,10,12,'#a7eb69')}
  for(const b of bursts){g.strokeStyle=b.life>12?'#eaff98':'#ffa45e';g.lineWidth=5;g.beginPath();g.ellipse(b.x,b.y,(25-b.life)*3.7,(25-b.life)*1.8,0,0,Math.PI*2);g.stroke()}
  for(const q of shots)Combat.drawPuck(g,q,0);
  for(const p of [...players].sort((a,b)=>a.y-b.y)){
   if(p.hp<=0)continue;
   r(p.x-24,p.y-2,48,6,'#342638');g.save();if(p.inv>0&&frame%4<2)g.globalAlpha=.55;
   const state=p.atk?3:p.z>0?2:p.dodge?1:p.walk?1:0;
   if(heroAtlas.complete&&(heroAtlas.naturalWidth||heroAtlas.width))Coop.sprite(g,heroAtlas,p.id,p.atk?Math.min(3,Math.floor((12-p.atk)/3)):p.z>0?(p.vz>4?0:p.vz>0?1:p.vz<-4?2:3):p.walk||Math.floor(frame/12)%4,state,p.x,p.y-p.z,82,96,p.face<0);else{r(p.x-13,p.y-p.z-65,26,26,color(p));r(p.x-14,p.y-p.z-38,28,37,'#15142b')}
   g.restore();Combat.drawGuard(g,p,0);text('P'+p.id+' '+p.name,p.x,p.y-p.z-99,12,color(p));
  }
  for(const f of fx)r(f.x,f.y,4,4,f.color);
  r(0,0,960,75,'#130e26');const w=960/players.length;
  players.forEach((p,i)=>{let x=i*w+8;r(x,7,w-16,61,'#291c3a');text('P'+p.id+' '+p.name,x+8,23,15,color(p),'left');r(x+8,30,w-32,9,'#4c3049');r(x+8,30,(w-32)*p.hp/100,9,p.hp>25?'#84f39b':'#ff6c73');text((p.hp>0?'1 LIFE':'OUT')+'   '+p.wins+' WINS',x+8,55,12,'#ffe8ad','left');r(x+w-82,45,25,5,p.zigCD?'#513d5b':'#68e7ff');r(x+w-49,45,25,5,p.energyCD?'#513d5b':'#a6f079')});
  text(tiebreak?'SUDDEN DEATH • TIED LEADERS ONLY':'ROUND '+round+' / 3  •  FIRST TO 2 WINS',480,92,16,'#fff0bc');
  if(phase!=='fight'){
   r(170,195,620,112,'#160f28');r(174,199,612,3,'#ffdf85');r(174,300,612,3,'#ffdf85');
   if(phase==='countdown'){text('LAST WOMAN STANDING',480,229,24,'#ffe69c');text('GET READY!  '+Math.ceil(ticks/60),480,270,30,'#fbad78')}
   else if(phase==='result'){text(roundWinner?roundWinner.name.toUpperCase()+' TAKES THE ROUND!':'DOUBLE K.O. • ROUND REPLAY',480,241,25,'#ffe69c');text(roundWinner?'FRIENDSHIP IS TEMPORARILY SUSPENDED.':'EVERYONE LOSES. EVERYONE TRIES AGAIN.',480,271,13,'#cce8ef')}
   else{ text(champion.name.toUpperCase()+' IS THE CHAMPION!',480,224,25,'#fff0a6');text('THE LAST WOMAN STANDING',480,245,14,'#8ff6e9');text('10,000 HOURS. ZERO MERCY.',480,295,13,'#fa9fbb')}
  }
 }
 const clock=ArcadeMotion.clock();function loop(ts){clock.tick(ts,!menu.isOpen()&&!document.hidden,update);draw();requestAnimationFrame(loop)}requestAnimationFrame(loop);
})();
