/* Original 10K HOURS championship epilogue. No dependencies beyond the game's own sprites. */
window.ChampionshipParade=(()=>{
 const colors=['#ff526b','#ff9f45','#ffe775','#65e69e','#49c5ff','#bc85ff','#ff79c8'];
 const r=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))};
 const poly=(g,pts,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(...pts[0]);pts.slice(1).forEach(p=>g.lineTo(...p));g.closePath();g.fill()};
 const text=(g,s,x,y,size=15,c='#fff',align='left')=>{g.font='bold '+size+'px monospace';g.textAlign=align;g.fillStyle='#110f29';g.fillText(s,Math.round(x)+1,Math.round(y)+1);g.fillStyle=c;g.fillText(s,Math.round(x),Math.round(y))};
 const mod=(n,d)=>((n%d)+d)%d, clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
 const stops=[
  {name:'THE UNSOLICITED COACH',types:['rules','coach','worldchamp'],lines:['GREAT JOB, BUT YOUR WRIST','WAS WRONG THE ENTIRE PARADE.']},
  {name:'THE ROBBINS + SCUBA STEVE',types:['robbin1','scubaboss','robbin2'],lines:['MY RAINBOW METHOD WORKS ON CARS.','YOU JUST NEED TO BREATHE THROUGH IT.']},
  {name:'THE PUCK BUDDIES',types:['billy1','puckboss','puckbuddy'],lines:['PUCK YEAH, CHAMPS!','NOW PUCK OFF AND ENJOY YOUR TROPHY.']},
  {name:'POTATO PREZ',types:['tot','potatoprez','spud'],lines:['THIS PARADE WAS MY IDEA!','THOSE ARE MY CONFETTI IM-PEACHMENTS!']},
  {name:'PHOTON BLITZ SCREEN',types:['crew1','screen','crew2'],lines:['PLEASE STAND STILL FOR FIVE SECONDS.','IT IS DEFINITELY NOT LIGHTNING.']},
  {name:'SAMMY & CHELSEA',types:['sammy','chelsea','crew1'],lines:['HAVE YOU CONSIDERED DOUBLES?','ONE CAR. TWO DRIVERS. ZERO INSURANCE.']},
  {name:'STATE EVENT ALL STARS',types:['billy2','statechamp','robbin3'],lines:['IN OUR STATE WE WAVE DIFFERENTLY.','THE RULEBOOK HAS A WHOLE CHAPTER.']},
  {name:'THE WORLD CHAMPION',types:['champ','worldchamp','rules'],lines:['I WOULD HAVE WON THE PARADE.','ANYWAY, REMATCH AT THE TABLE?']},
  {name:'THE WHOLE AIR HOCKEY FAMILY',types:['crew2','tot','coach'],lines:['WAIT... CAN WE JUST PLAY AIR HOCKEY?','YES. YES WE CAN.']}
 ];
 const duration=81;
 function roster(players){return players.slice(0,4).map(p=>({...p,name:String(p.name||'PLAYER '+p.id).slice(0,12)}))}
 function create(players,hours,qa=false){
  const team=roster(players),rows=[];const add=(s,size=15,color='#e5eaff',gap=24)=>rows.push({s,size,color,gap});
  const heading=s=>add(s,19,'#ffe88b',31);
  const total=team.reduce((n,p)=>n+(p.score||0),0);
  heading(qa?'QA CHAMPIONSHIP':'WORLD CHAMPIONS!');
  add(qa?'TEST MODE • PRACTICE RUN':'SEVEN FLOORS. ONE TEAM.',13,'#82e9ff',26);
  add('TEAM SCORE  '+total.toLocaleString('en-US'),16,'#f4f7ff',25);
  add('MASTERY HOURS  '+Math.floor(hours).toLocaleString('en-US')+' / 10,000',13,'#a9d9ff',37);
  for(const p of team){
   add('P'+p.id+'  '+p.name,18,p.color||'#8ce9ff',25);
   add('SCORE '+(p.score||0).toLocaleString('en-US')+'   COINS '+(p.coins||0),14,'#f9f4df',21);
   add('HP '+Math.floor(p.hp||0)+'%    LIVES '+LifeSystem.count(p.lives)+'    CONT '+LifeSystem.count(p.continues),12,'#d9e8ff',20);
   const gear=[p.creamy?'CREAMY':p.golden?'GOLDEN':p.upgrade?'MALLET +'+p.upgrade:'BLUE MALLET',p.zig?'ZIG':null,p.energy?'ENERGY':null,p.familiar?'FAMILIAR':null].filter(Boolean);
   add(gear.join('  •  '),12,'#b8f6d4',32);
  }
  heading('THANK YOU, PLAYTESTERS!');
  add('Justin • First co-op clear',15,'#fff',24);
  add('Sammy • Jeyson • Tim',15,'#fff',24);
  add('Andrew • Raven • Wes',15,'#fff',24);
  add('To our friends & early supporters:',13,'#d1dbff',24);
  add('Goran • Alan • David • Dave',14,'#fff',23);
  add('Jeremy • Kevin • Donovan',14,'#fff',23);
  add('Chelsea • Patrick • Robb',14,'#fff',23);
  add('RyanAdam • and every friend',14,'#fff',24);
  add('who played, laughed, or',14,'#d1dbff',21);
  add('found another bug. Thank you!',14,'#d1dbff',34);
  heading('SPECIAL THANKS');
  add('UNITED STATES AIR HOCKEY',14,'#97e9ff',22);
  add('ASSOCIATION (USAA)',14,'#97e9ff',26);
  add('Air hockey players everywhere',14,'#fff',23);
  add('The clubs, volunteers, and',14,'#fff',21);
  add('everyone who shares a table.',14,'#fff',33);
  heading('EVERYONE BELONGS');
  add('Women, men, nonbinary players',13,'#fff',22);
  add('and all genders and identities.',13,'#fff',22);
  add('Our LGBTQIA+ community:',14,'#f6bcff',22);
  add('the table is yours, too.',15,'#f6bcff',31);
  add('New players: pick up a mallet.',14,'#fff',23);
  add('Find a friend. Practice.',14,'#fff',23);
  add('10,000 hours or one hour today,',13,'#ffe9a0',22);
  add('your next level starts here.',14,'#ffe9a0',35);
  heading('CREATED BY PETESIMPLE');
  add('A love letter to air hockey.',14,'#fff',25);
  add('PRACTICE. PERSISTENCE. PUCKS.',14,'#a8eaff',34);
  heading('SEE YOU AT THE TABLE!');
  add('airhockey.com',16,'#82e9ff',25);
  return {team,hours,qa,rows,total,elapsed:0,animation:0,done:false,length:duration};
 }
 function advance(state,dt){state.animation+=Math.max(0,dt);state.elapsed=Math.min(state.length,state.elapsed+Math.max(0,dt));state.done=state.elapsed>=state.length}
 function skyline(g,time){
  // Four parallax layers, all deliberately pixel-snapped.
  r(g,0,0,960,540,'#253667');r(g,0,100,960,110,'#78537b');r(g,0,184,960,108,'#e58d8a');
  r(g,776,87,68,68,'#f9c889');r(g,768,103,84,36,'#f9c889');
  for(let i=-1;i<11;i++){const x=i*125-mod(time*11,125),h=55+mod(i*47,90);r(g,x,240-h,105,h,'#484669');r(g,x+8,230-h,89,8,'#6a607c')}
  for(let i=-1;i<10;i++){const x=i*133-mod(time*29,133),h=92+mod(i*53,80);r(g,x,278-h,118,h,'#263050');r(g,x+7,278-h+7,104,5,'#465982');for(let xx=x+13;xx<x+110;xx+=19)for(let yy=278-h+19;yy<265;yy+=23)r(g,xx,yy,8,11,mod(xx+yy+i,5)<2?'#ffe1a0':'#596e9c')}
  for(let i=-1;i<9;i++){const x=i*160-mod(time*50,160);r(g,x,249,156,56,'#30485e');r(g,x+7,253,142,7,'#9f7280');r(g,x+9,278,142,22,'#232d47');r(g,x+19,280,43,20,'#58778f');r(g,x+70,280,70,20,'#364b66')}
  // Bunting, balconies, sidewalk and crowd.
  for(let i=-2;i<20;i++){let x=i*58-mod(time*35,58),c=colors[mod(i,colors.length)];r(g,x,216,58,2,'#dde7ec');poly(g,[[x+6,218],[x+42,218],[x+24,238]],c)}
  for(let i=-1;i<5;i++){const x=i*250-mod(time*43,250);r(g,x,236,3,60,'#d6dce5');for(let j=0;j<6;j++){const y=237+j*4+Math.floor(Math.sin(time*3+i)*2);r(g,x+3,y,38,4,colors[j]);r(g,x+40,y+1,9,3,colors[j])}}
  r(g,0,291,960,42,'#9a889b');r(g,0,328,960,13,'#e8bdd6');r(g,0,341,960,152,'#30334b');r(g,0,341,960,4,'#171b31');r(g,0,484,960,7,'#8e8199');
  for(let i=-2;i<15;i++){let x=i*85-mod(time*74,85);r(g,x,409,42,4,'#e9d2a1');r(g,x,472,53,2,'#aaa6bc');r(g,x,322,3,11,'#735e80')}
  r(g,0,493,960,47,'#6d5d7e');r(g,0,495,960,4,'#aa91b0');
 }
 function person(g,x,y,i,time){
  const skin=['#a86e51','#eeb98f','#825242','#c48e6d','#f1ceac'][mod(i,5)],shirt=colors[mod(i*3,colors.length)],bob=Math.floor(time*4+i)%2;
  r(g,x-8,y-21,16,23,'#1e2035');r(g,x-6,y-20,12,20,shirt);r(g,x-6,y-34,12,12,'#191d30');r(g,x-5,y-33,10,10,skin);r(g,x-6,y-36,12,5,['#382544','#714532','#d5b377'][mod(i,3)]);r(g,x-3,y-29,2,2,'#282039');r(g,x+2,y-29,2,2,'#282039');
  r(g,x+7,y-24-bob*7,5,15,shirt);r(g,x+7,y-27-bob*7,5,5,skin);r(g,x-11,y-19,4,13,shirt);
 }
 function crowd(g,time){
  for(let i=-2;i<35;i++){let x=i*31-mod(time*53,31);person(g,x,287+(i%2)*7,i,time)}
  // metal parade barricade on rear curb
  for(let x=-32;x<960;x+=32){r(g,x,311,3,19,'#a3becb');r(g,x,312,32,3,'#d1d9e5');r(g,x,326,32,2,'#64758a')}
 }
 function foe(g,type,x,y,time,i){
  g.save();g.translate(x,y);let scale=['puckboss','puckbuddy','scubaboss','potatoprez','worldchamp'].includes(type)?.68:.72;g.scale(scale,scale);
  if(type==='screen'||type==='sammy'||type==='chelsea')PhotonArt.sprite(g,type,'walk',Math.floor(time*5)%4,0,0,1.45,false);
  else if(type==='statechamp')StateArt.enemy(g,{type,hp:100,max:100,face:1},0,0,Math.floor(time*60),'TX');
  else WorldsArt.enemy(g,{type,face:i%2?-1:1,hp:100,max:100,windup:0,attack:0,hit:0},0,0,Math.floor(time*60));
  g.restore();
 }
 function stopScene(g,time,done=false){
  const idx=Math.min(stops.length-1,Math.floor(time/9)),stop=stops[idx],phase=done?4.5:time%9;
  const slide=phase<1?160*(1-phase):phase>8?-180*(phase-8):0;
  for(let i=0;i<stop.types.length;i++)foe(g,stop.types[i],475+i*170+slide,328,time,i);
  if(!done&&phase>.8&&phase<8.4){
   const x=350,y=118,w=587,h=74; r(g,x+4,y+4,w,h,'#130f2c');r(g,x,y,w,h,'#f6f0d9');r(g,x+3,y+3,w-6,h-6,'#282341');
   poly(g,[[680,y+h-1],[713,y+h-1],[689,y+h+27]],'#f6f0d9');poly(g,[[683,y+h-3],[707,y+h-3],[689,y+h+20]],'#282341');
   poly(g,[[x+11,y+10],[x+23,y+10],[x+17,y+19]],colors[idx%7]);text(g,stop.name,x+32,y+20,13,'#ffe789');
   text(g,stop.lines[0],x+w/2,y+42,15,'#fff','center');text(g,stop.lines[1],x+w/2,y+61,15,'#fff','center');
  }
 }
 function wheel(g,x,y,time){
  r(g,x-20,y-15,40,27,'#101423');r(g,x-15,y-20,30,37,'#101423');r(g,x-14,y-13,28,26,'#333b52');r(g,x-9,y-9,18,18,'#8d9db5');r(g,x-5,y-5,10,10,'#cbe3e7');r(g,x-2,y-9,4,18,'#525e79');r(g,x-9,y-2,18,4,'#525e79');if(Math.floor(time*9)%2)r(g,x-7,y-7,14,14,'#a2bfd0');
 }
 function car(g,state,atlas){
  const time=state.animation,cx=650+Math.sin(time*.7)*18,cy=427+Math.floor(time*6)%2*2;
  g.save();g.translate(Math.round(cx),Math.round(cy));
  // Convertible, rear seat stretch to accommodate four distinct riders. Roof is fully down.
  r(g,-192,16,384,17,'#11182a88');poly(g,[[-202,-22],[-172,-50],[-104,-66],[116,-66],[175,-45],[202,-18],[194,12],[-195,12]],'#120e26');
  poly(g,[[-194,-21],[-169,-44],[-104,-60],[117,-60],[171,-40],[195,-17],[184,6],[-185,6]],'#256ca3');
  poly(g,[[-152,-42],[-107,-54],[110,-54],[150,-40],[130,-18],[-143,-18]],'#17243a');
  r(g,-146,-46,292,7,'#42647f');r(g,-133,-41,264,19,'#4d344d');
  const n=state.team.length,spacing=n===1?0:n===2?91:65;
  state.team.forEach((p,i)=>{
   const px=(i-(n-1)/2)*spacing,py=9+(i%2)*4;
   if(atlas?.complete&&atlas.naturalWidth){Coop.sprite(g,atlas,p.id,Math.floor(time*3)%4,0,px,py,77,90)}
   else{r(g,px-13,py-48,26,34,p.outfit||'#53bce0');r(g,px-13,py-71,26,25,p.skin||'#d99c70');r(g,px-15,py-76,30,10,p.hair||'#452943');r(g,px+4,py-63,5,4,'#20172b')}
   // Individually timed raised waving arm, separate from the original mallet pose.
   const up=Math.floor(time*5+i)%2,handY=py-78-(up?8:0),handX=px+22+(up?8:0);
   poly(g,[[px+8,py-47],[px+20,py-49],[handX+3,handY+7],[handX-5,handY+6]],'#211a32');
   poly(g,[[px+11,py-49],[px+18,py-49],[handX+1,handY+7],[handX-3,handY+6]],p.skin||'#d99c70');
   r(g,handX-4,handY-2,9,10,'#261f34');r(g,handX-3,handY-1,7,8,p.skin||'#d99c70');r(g,handX-2,handY-3,2,3,p.skin||'#d99c70');
   text(g,'P'+p.id,px,py-98,13,p.color||'#bdeaff','center');
  });
  // Windscreen glass, door panels and chrome. Draw AFTER the riders to conceal their legs.
  poly(g,[[116,-60],[133,-65],[157,-28],[143,-24]],'#b7f5f4b0');r(g,130,-60,3,35,'#a4d9ed');
  poly(g,[[-193,-24],[-160,-20],[147,-20],[194,-17],[197,6],[183,25],[-179,25],[-198,6]],'#15203b');
  poly(g,[[-190,-20],[-159,-15],[150,-15],[189,-13],[192,4],[179,19],[-175,19],[-192,4]],'#3ba4d0');
  r(g,-171,-12,338,5,'#9deefa');r(g,-158,9,313,5,'#2379ab');r(g,-95,-4,183,15,'#15324b');text(g,'10K  •  CHAMPIONS',-4,8,13,'#fff4b7','center');
  for(let i=0;i<6;i++)r(g,-92+i*31,14,31,3,colors[i]);
  r(g,174,-13,17,8,'#fff1b4');r(g,-188,-12,13,8,'#ff6c88');r(g,181,8,12,5,'#d7e4db');
  wheel(g,-126,21,time);wheel(g,126,21,time);
  // Trophy fixed to the hood, bouncing on its plinth.
  r(g,163,-31,26,5,'#362441');r(g,170,-38,12,8,'#e6a33d');r(g,164,-56,24,17,'#e6a33d');r(g,167,-59,18,19,'#ffe884');r(g,160,-55,6,8,'#ffe884');r(g,185,-55,6,8,'#ffe884');r(g,171,-58,5,9,'#fff5c5');
  g.restore();
 }
 function confetti(g,time){
  const count=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches?42:158;
  for(let i=0;i<count;i++){const x=mod(i*137-time*(17+i%11)+Math.sin(i+time*.8)*20,970),y=mod(i*83+time*(27+i%13),530),c=colors[i%colors.length];
   if(i%8===0){for(let j=0;j<4;j++)r(g,x+j*3,y+j*5+Math.sin(time*3+j)*3,3,6,c)}else r(g,x,y,3+i%4,3+i%3,c)}
 }
 function credits(g,state){
  r(g,12,81,320,428,'#11152ceF');r(g,12,81,320,3,'#85e9ed');r(g,12,506,320,3,'#e6afef');
  text(g,'THE CHAMPIONSHIP ROLL',172,103,16,'#a5f8f2','center');
  const total=state.rows.reduce((a,b)=>a+b.gap,0),area=374,maxScroll=Math.max(0,total-area+15),scroll=Math.min(maxScroll,Math.max(0,state.elapsed-2)*maxScroll/(state.length-8));
  g.save();g.beginPath();g.rect(18,115,308,377);g.clip();let y=137-scroll;
  for(const row of state.rows){if(y>101&&y<510)text(g,row.s,172,y,row.size,row.color,'center');y+=row.gap}
  g.restore();
 }
 function draw(g,state,atlas){
  const time=state.elapsed;g.save();g.imageSmoothingEnabled=false;skyline(g,time);crowd(g,time);stopScene(g,time,state.done);car(g,state,atlas);confetti(g,state.animation);credits(g,state);
  r(g,0,0,960,73,'#11162d');r(g,0,70,960,3,'#6ae8e6');
  text(g,'10K HOURS',29,32,26,'#ffe48b');text(g,state.qa?'TEST MODE • VICTORY PARADE':'WORLD CHAMPIONSHIP • VICTORY PARADE',29,55,13,'#8fe3ff');
  text(g,'EVERYONE BELONGS AT THE TABLE',932,32,16,'#fff4e3','right');for(let i=0;i<7;i++)r(g,932-196+i*28,45,28,4,colors[i]);
  if(state.battleUnlocked&&!state.done){r(g,350,79,587,25,'#120f29ed');text(g,'SECRET ARENA UNLOCKED • FINISH OR SKIP PARADE',643,96,15,'#ffe88a','center')}
  if(state.done){r(g,350,108,587,88,'#120f29f5');text(g,state.battleUnlocked?'SECRET LEVEL UNLOCKED!':'THE NEXT LEVEL IS YOURS.',643,143,25,'#ffe88a','center');text(g,state.battleUnlocked?'ARIZONA BATTLE ROYAL':'PICK UP A MALLET. KEEP PLAYING.',643,171,16,'#a6f9ed','center')}
  r(g,350,508,587,6,'#26324b');r(g,350,508,587*time/state.length,6,'#82e8e6');text(g,state.done?'PARADE COMPLETE':'CHAMPIONSHIP PARADE',643,529,12,'#ffe5af','center');
  g.restore();
 }
 return {create,advance,draw,stops,duration};
})();
