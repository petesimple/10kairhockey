/* Opening cinematic: a new challenger, an unsolicited coach, and a very long practice plan. */
(()=>{
 const $=id=>document.getElementById(id),g=$('scene').getContext('2d');g.imageSmoothingEnabled=false;
 const heroAtlas=new Image(),coachAtlas=new Image(),logo=new Image();heroAtlas.src='party.png';coachAtlas.src='intro-coach.png';logo.src='10Klogo.png';
 const DURATION=42, GOLD='#ffe59a', CYAN='#83f3ed', PINK='#ff9dc8', CREAM='#fff5dc';
 const beats=[
  [0,'','DAY ONE. ONE TABLE. ONE DREAM.'],
  [3,'COACH','Actually, stop aiming. The puck can sense ambition.'],
  [8,'BARB','It can also sense the goal. Watch.'],
  [12,'COACH','Hold the mallet like a raw egg. Cluck on impact.'],
  [17,'BARB','Is that coaching or a breakfast order?'],
  [21,'COACH','I almost beat the world champion once. At guessing his age.'],
  [27,'BARB','Ten thousand hours of practice. Zero hours of this.'],
  [32,'COACH','WAIT! I haven’t explained your elbows!'],
  [37,'BARB','See you at Worlds.']
 ];
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))};
 const poly=(pts,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(...pts[0]);for(const p of pts.slice(1))g.lineTo(...p);g.closePath();g.fill()};
 const text=(s,x,y,size=18,c=CREAM,align='center')=>{g.textAlign=align;g.textBaseline='alphabetic';g.font='bold '+size+'px monospace';g.fillStyle='#100e22';g.fillText(s,x+2,y+2);g.fillStyle=c;g.fillText(s,x,y)};
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),lerp=(a,b,v)=>a+(b-a)*clamp(v,0,1);
 const ready=i=>i.complete&&i.naturalWidth;
 function panel(x,y,w,h,fill,edge){rect(x+5,y+5,w,h,'#0d0d20');rect(x,y,w,h,edge);rect(x+4,y+4,w-8,h-8,fill)}
 function gym(t){
  // Painted masonry, steel beams, high windows, hardwood training court.
  rect(0,0,960,540,'#252e43');rect(0,0,960,25,'#151b2d');
  for(let y=30;y<304;y+=25){rect(0,y,960,2,'#354157');for(let x=(y%50?0:48);x<960;x+=96)rect(x,y,2,25,'#303b50')}
  for(const x of [0,310,650,932]){rect(x,24,19,286,'#151c30');rect(x+3,24,5,286,'#47566b');rect(x+13,26,4,284,'#0c1325')}
  rect(0,24,960,6,'#81869a');rect(0,30,960,8,'#1b2337');
  for(const x of [65,390,715]){rect(x,12,180,10,'#101627');rect(x+8,14,164,4,'#d0fff5');rect(x+14,18,152,3,'#62d9df')}
  for(let x=40;x<290;x+=102){panel(x,54,94,104,'#234357','#647c92');for(let i=0;i<3;i++)rect(x+8+i*25,59,3,93,'#3c6070');rect(x+4,98,86,4,'#667d92');poly([[x+4,58],[x+40,58],[x+4,90]],'#426777')}
  panel(350,50,240,104,'#171d34','#8b7692');
  text('PRACTICE COURT',470,75,17,GOLD);text('BARB',408,98,15,CYAN);text('COACH',530,98,15,PINK);text(t>=10?'01':'00',408,137,31,'#ffda75');text('00',530,137,31,'#ffda75');
  panel(676,50,111,151,'#411f49','#a67c86');text('WORLDS',731,71,14,GOLD);poly([[706,85],[756,85],[748,113],[738,122],[738,134],[750,134],[750,141],[713,141],[713,134],[725,134],[725,122],[713,113]],'#ffc95e');rect(710,88,7,18,'#fff3b2');text('10K HOURS',731,162,12,CREAM);text('EARN IT.',731,182,13,CYAN);
  // Locker room entry, clearly visible in final walk.
  rect(807,104,135,212,'#10182c');rect(813,110,123,205,'#96a4b7');rect(820,117,109,195,t>=33?'#080e24':'#30425c');
  if(t<33){rect(826,123,97,181,'#27374e');rect(831,126,5,178,'#52677f');rect(906,222,10,4,'#d6c9a1');rect(843,138,63,47,'#1e5365');rect(847,142,55,4,'#78aebd')}
  else{rect(824,124,16,182,'#4d5e76');rect(844,124,4,180,'#1a2b46');rect(856,135,53,132,'#233b50');for(let i=0;i<3;i++)rect(864,147+i*8,28,2,'#5e7387')}
  panel(805,77,137,24,'#174850','#73a68e');text('LOCKER ROOM ▶',873,94,12,CYAN);
  rect(0,300,960,9,'#141b2d');rect(0,309,960,5,'#918b86');
  rect(0,314,960,226,'#876c71');for(let y=318;y<540;y+=17){rect(0,y,960,1,'#5b4b61');for(let x=(y%34?0:74);x<960;x+=148)rect(x,y,2,17,'#6c5364');rect(0,y+3,960,1,'#9a7c79')}
  poly([[90,319],[108,319],[0,500],[0,474]],'#deb998');poly([[684,319],[699,319],[960,479],[960,492]],'#deb998');rect(0,492,960,4,'#b49884');rect(0,496,960,2,'#5b4c64');
  // Dumbbells and water fountain are background details.
  rect(28,238,142,40,'#152034');rect(34,241,130,5,'#627286');for(let i=0;i<5;i++){let x=42+i*24;rect(x,230,18,5,'#828a9e');rect(x,225,5,16,'#151e31');rect(x+13,225,5,16,'#151e31')}rect(43,277,8,27,'#1d263a');rect(151,277,8,27,'#1d263a');
  rect(233,241,60,57,'#677c91');rect(229,237,68,10,'#9eaabb');rect(250,246,26,6,'#33485c');rect(261,231,4,6,'#d8eef2');
 }
 function table(t){
  // Air hockey table, profile with trapezoid rink and a bouncing puck.
  rect(112,444,483,13,'#332b3f');for(const x of [148,501]){rect(x,396,35,52,'#222b42');rect(x+4,398,9,46,'#65859a');rect(x-8,445,51,7,'#1d2336')}
  rect(119,366,447,42,'#171d33');rect(130,374,426,24,'#2f4263');rect(136,377,414,4,'#6386ad');rect(304,379,78,15,'#193449');text('10K',343,390,11,CYAN);
  poly([[160,315],[522,315],[573,371],[110,371]],'#122435');poly([[166,322],[516,322],[558,361],[125,361]],'#75c2d4');poly([[175,326],[507,326],[543,357],[140,357]],'#b9e7dc');
  rect(339,327,4,30,'#608eac');g.strokeStyle='#709bb1';g.lineWidth=2;g.beginPath();g.ellipse(342,342,29,11,0,0,Math.PI*2);g.stroke();
  rect(113,365,457,7,'#9cf5f3');rect(125,374,432,4,'#5a7897');rect(143,330,9,18,'#32465f');rect(531,330,9,18,'#32465f');
  const puckx=t<8?lerp(180,260,(t%2.4)/2.4):t<10?lerp(200,539,(t-8)/1.6):t<11?539:520;
  rect(puckx-7,344,14,5,'#76316a');rect(puckx-6,342,12,3,'#ff70ab');
  if(t>=9.7&&t<11){text('GOAL!',520,305,22,GOLD);for(let j=0;j<5;j++)rect(539+Math.cos(j*1.3)*(t-9.7)*35,344+Math.sin(j*1.3)*(t-9.7)*30,5,5,GOLD)}
 }
 function spriteHero(t){
  let x=t<30.7?105:lerp(105,875,(t-30.7)/4.5),y=t<30?437:t<30.7?lerp(437,505,(t-30)/.7):t<35.2?505:lerp(505,317,(t-35.2)/1.6);
  if(t>=36.8)return;
  rect(x-26,y-2,52,6,'#352c43');let state=t>=30?1:t>=8&&t<10?3:0,fr=Math.floor(t*(state===1?10:4))%4;
  if(ready(heroAtlas))Coop.sprite(g,heroAtlas,1,fr,state,x,y,165,192,false);
  else{rect(x-12,y-80,24,45,'#32b7eb');rect(x-13,y-111,26,30,'#c98753')}
  if(t>=8.5&&t<9.1){const a=(t-8.5)/.6;rect(x+45+a*35,y-92-a*8,25,8,'#9feef9');rect(x+56+a*35,y-103-a*8,9,13,'#4ac7ed')}
 }
 function spriteCoach(t){
  const x=t<3?lerp(760,660,t/3):t<30?660:lerp(660,600,(t-30)/2),y=t<30?426:lerp(426,310,(t-30)/2),walking=t<3||(t>=30&&t<32),fr=Math.floor(t*(walking?8:3))%4;
  rect(x-30,y-3,60,7,'#372d43');
  if(ready(coachAtlas)){g.save();g.translate(x,y);g.scale(-1,1);g.drawImage(coachAtlas,fr*240,(walking?1:0)*200,240,200,-178,-282,368,307);g.restore()}
  else{rect(x-20,y-92,40,52,'#e46d51');rect(x-15,y-125,30,32,'#d6a382')}
  if(t>=3&&t<32){const dot=Math.floor(t*2)%2;rect(x-48,y-141-dot*3,3,9,GOLD)}
 }
 function wrap(s,max,size){g.font='bold '+size+'px monospace';const lines=[];let line='';for(const w of s.split(' ')){const test=line?line+' '+w:w;if(line&&g.measureText(test).width>max){lines.push(line);line=w}else line=test}if(line)lines.push(line);return lines}
 function bubble(s,speaker,t){
  const isCoach=speaker==='COACH',x=isCoach?451:22,w=isCoach?483:470,y=42,size=24,lines=wrap(s,w-38,size),h=47+lines.length*29;
  const tip=isCoach?(t>=32?600:660):105;
  poly([[clamp(tip-30,x+20,x+w-35),y+h-1],[clamp(tip+17,x+35,x+w-20),y+h-1],[tip,y+h+40]],isCoach?PINK:CYAN);
  panel(x,y,w,h,'#111529',isCoach?PINK:CYAN);text(speaker,x+17,y+24,15,isCoach?PINK:CYAN,'left');
  lines.forEach((line,i)=>text(line,x+18,y+54+i*29,size,CREAM,'left'));
 }
 function title(t){
  const a=clamp((t-37)/.7,0,1);g.globalAlpha=a;rect(0,0,960,540,'#100e23');
  for(let i=0;i<28;i++){const y=i*20;rect(0,y,960,1,'#29213d')}
  for(let i=0;i<8;i++){const x=48+i*120;rect(x,22,48,4,i%2?'#cf53aa':'#63e8e0');rect(x,516,48,4,i%2?'#63e8e0':'#cf53aa')}
  if(ready(logo)){const w=490,h=w*(logo.naturalHeight/logo.naturalWidth);g.drawImage(logo,235,55,w,h)}else{text('10K HOURS',480,205,68,GOLD);text('THE AIR HOCKEY QUEST',480,256,24,CYAN)}
  text('THE ROAD TO WORLD CHAMPION STARTS NOW',480,418,20,GOLD);text('10,000 HOURS. ONE PUCK AT A TIME.',480,454,19,CYAN);g.globalAlpha=1;
 }
 function beat(t){return [...beats].reverse().find(b=>t>=b[0])||beats[0]}
 let elapsed=0,prev=null,last=-1,finished=false,pause;
 function render(){
  gym(elapsed);table(elapsed);spriteCoach(elapsed);spriteHero(elapsed);
  const [id,speaker,line]=beat(elapsed);
  if(elapsed<3){panel(228,193,505,59,'#15192c','#ba9b70');text(line,480,231,20,GOLD)}
  else if(elapsed<37){bubble(line,speaker,elapsed);}
  else title(elapsed);
  if(id!==last){last=id;$('subtitle').textContent=(speaker?speaker+': ':'')+line;if(speaker)GameAudio.fx(speaker==='BARB'?580:230,.07,'triangle',.020)}
  $('bar').style.width=(elapsed/DURATION*100)+'%';$('progress').setAttribute('aria-valuenow',String(Math.floor(elapsed)));$('time').textContent='0:'+String(Math.ceil(DURATION-elapsed)).padStart(2,'0');
 }
 function finish(){if(finished||pause?.isOpen())return;finished=true;try{localStorage.setItem(GameTest.key('10k.intro.seen'),'1')}catch{}try{sessionStorage.setItem(GameTest.key('10k.intro.seen'),'1')}catch{}location.replace(GameTest.link('index.html?intro=done&v=1.6.16'))}
 function replay(){if(finished||pause?.isOpen())return;elapsed=0;prev=null;last=-1;render()}
 function tick(now){if(finished)return;const dt=prev===null?0:Math.min(.15,Math.max(0,(now-prev)/1000));prev=now;if(!pause.isOpen()&&!document.hidden){elapsed=Math.min(DURATION,elapsed+dt);render();if(elapsed>=DURATION){finish();return}}requestAnimationFrame(tick)}
 pause=GamePause.mount({qaEquipment:false,getPlayers:()=>[{id:1,name:'Barb'}],canOpen:()=>!finished,onResume:()=>{prev=null}});
 $('skip').onclick=finish;$('replay').onclick=replay;
 Arcade.edge(k=>{if(pause.blocked())return;if(k==='start')finish()});
 addEventListener('keydown',e=>{if(e.repeat||pause.blocked())return;if(e.code==='Enter'&&e.target?.tagName!=='BUTTON'){e.preventDefault();finish()}});
 GameAudio.start(9);render();requestAnimationFrame(tick);
})();
