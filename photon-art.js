// Original stylized Pixel Photon crew, scoreboard mech and two doubles captains.
window.PhotonArt=(()=>{
 const ink='#12172b',metal='#526489',bright='#c8f9fa',cyan='#32f5e1',pink='#f75ed4';
 function sprite(g,kind,state,frame,x,y,scale=2.6,flip=false){
  g.save();g.translate(Math.round(x),Math.round(y));g.scale(flip&&kind!=='screen'?-scale:scale,scale);
  const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
  const poly=(a,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(...a[0]);a.slice(1).forEach(p=>g.lineTo(...p));g.closePath();g.fill()};
  const walk=state==='walk'?[0,3,0,-3][frame%4]:0,bob=state==='walk'?[0,-1,-2,-1][frame%4]:0,attack=state==='attack'||state==='throw',hurt=state==='hurt';
  if(kind==='screen'){
   for(const side of [-1,1]){let k=side*walk;r(side*17-5,-19,11,15+k,ink);r(side*17-3,-19,7,12+k,metal);r(side*17-6,-9+k,13,7,'#293b59');r(side*17-4,-8+k,8,4,cyan);r(side*17-8,-3+k,17,4,ink);r(side*17-7,-3+k,15,2,'#8c98ba')}
   g.translate(0,bob);r(-29,-65,58,49,ink);r(-27,-67,54,48,'#394c78');r(-24,-64,48,41,'#8798b9');r(-22,-62,44,37,'#152a42');r(-20,-60,40,33,'#071d30');r(-20,-60,40,3,attack?'#fc7aff':'#30cbce');
   r(-17,-55,13,13,'#3b5c8e');r(4,-55,13,13,'#3b5c8e');g.font='bold 13px monospace';g.textAlign='center';g.fillStyle='#d5fff6';g.fillText('6',-10,-44);g.fillStyle='#ff85d9';g.fillText('7',10,-44);
   g.font='bold 6px monospace';g.fillStyle=cyan;g.fillText('PHOTON',0,-35);g.fillStyle=pink;g.fillText('BLITZ',0,-28);
   for(let i=0;i<5;i++)r(-17+i*8,-20,5,2,i%2?pink:cyan);
   r(-4,-74,8,7,'#374362');r(-2,-81,4,8,metal);r(-6,-85,12,5,attack?'#ff90e7':'#d2f8ff');r(-2,-86,4,6,'#fff');
   for(const side of [-1,1]){r(side*29-4,-48,8,22,ink);r(side*29-2,-46,4,18,metal);r(side*33-4,-30,8,10,attack?'#fabeff':'#93f9ee')}
   if(attack){poly([[-5,-85],[2,-96],[0,-89],[8,-91],[1,-82],[3,-89]],'#fdfaff')}
  }else{
   const boss=kind==='sammy'||kind==='chelsea',female=kind==='chelsea'||kind==='crew2',color=kind==='sammy'?'#d55eff':kind==='chelsea'?'#35ecdc':kind==='crew2'?'#bd6be8':'#3794ca',skin=kind==='crew2'?'#a97158':'#d9a479',hair=kind==='chelsea'?'#e5ad55':kind==='sammy'?'#302739':'#483345';
   r(-12,-23+walk,10,19,ink);r(3,-23-walk,10,19,ink);r(-10,-22+walk,6,17,'#34425c');r(5,-22-walk,6,17,'#28364e');r(-14,-5+walk,15,5,'#171d30');r(2,-5-walk,15,5,'#171d30');r(-13,-4+walk,12,2,bright);r(4,-4-walk,12,2,bright);
   g.translate(hurt?-2:0,bob);
   poly([[-16,-47],[-10,-51],[10,-51],[16,-47],[17,-28],[11,-23],[-12,-23],[-18,-28]],ink);
   poly([[-14,-46],[-9,-49],[9,-49],[14,-45],[14,-29],[10,-26],[-10,-26],[-15,-29]],color);
   r(-12,-47,5,18,'#26334d');r(9,-47,4,18,'#26334d');r(-12,-27,24,4,'#293044');
   r(-6,-45,12,9,'#101e31');r(-4,-43,8,2,cyan);r(-4,-40,8,2,pink);r(-2,-37,4,2,'#fff');r(-8,-31,16,2,'#e0f1fd');
   // Distinct face, cap or ponytail, headset and shoulder animation.
   if(female){r(-15,-70,12,22,ink);r(-14,-69,9,21,hair);r(-17,-55,10,11,hair)}
   r(-12,-73,25,24,ink);r(-10,-71,21,20,skin);r(-9,-71,19,6,hair);r(-10,-67,4,9,hair);r(7,-63,5,8,skin);r(-5,-64,4,5,'#202133');r(5,-64,3,5,'#202133');r(-5,-65,4,2,'#fff3d8');r(5,-65,3,2,'#fff3d8');
   if(kind==='sammy'){r(-11,-59,23,8,hair);r(-6,-56,13,2,'#b78972');r(-14,-77,27,9,ink);r(-12,-75,23,6,'#503173');r(3,-71,16,4,'#b45ce9');r(-8,-74,8,2,cyan)}
   else{r(-6,-55,14,2,'#884b58');if(kind==='chelsea'){r(-12,-74,24,5,hair);r(-7,-77,14,5,hair)}}
   if(!boss){r(-14,-70,5,15,'#2c3e57');r(-14,-59,7,5,'#73c8dd');r(-9,-55,12,2,ink);r(1,-56,5,3,cyan)}
   const a=attack?[20,24,30,34,30,22][Math.min(frame,5)]:17;
   r(-20,-45,8,18,ink);r(-18,-44,5,14,skin);r(-18,-31,8,5,'#d8e7f5');
   poly([[12,-45],[17,-46],[a+3,-39],[a+3,-32],[a-5,-31],[13,-36]],ink);r(a-5,-38,9,7,skin);r(a-3,-37,6,4,'#f4c9a3');
   if(boss&&attack){r(a+2,-47,8,16,kind==='sammy'?'#e66aff':'#46f5da');r(a+3,-48,6,3,'#f2faff');r(a+3,-38,6,3,'#253455')}
   else{r(a-3,-33,16,6,'#193a58');r(a-2,-35,14,6,kind==='chelsea'?'#f87ee6':'#7bdaff');r(a+3,-41,5,7,'#c8f7ff')}
   if(attack)for(let i=0;i<3;i++)r(a+13+i*3,-43+i*3,3,6,[cyan,pink,'#fff3af'][i])
  }
  g.restore()
 }
 function background(g,camera,t,gateClosed=true){
  g.save();g.scale(2,2);const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))},mod=(x,n)=>((x%n)+n)%n;
  r(0,0,480,270,'#120c24');for(let j=0;j<12;j++)r(0,38+j*10,480,10,['#16112c','#201838','#252044','#23213f','#1a243d','#192a43'][Math.min(5,Math.floor(j/2))]);
  // Ceiling truss, alternating neon tubes, animated star projections.
  for(let i=-1;i<9;i++){let x=i*70-mod(camera*.12,70);r(x,38,6,150,'#26314e');r(x+1,40,2,145,'#4c476a');r(x+8,44,52,3,'#6639a5');r(x+10,45,48,1,i%2?'#f95be1':'#36e9ee');for(let k=0;k<5;k++)r(x+12+k*10,58+(k*17%57),2,2,k%2?'#82cce8':'#d391ef')}
  for(let i=-1;i<5;i++){let x=i*160-mod(camera*.21,160);r(x+19,65,122,65,'#0b132d');r(x+21,67,118,61,'#3b305f');r(x+24,70,112,55,'#111b37');r(x+27,73,106,48,'#172449');
   const planetX=x+80;r(planetX-10,83,20,20,'#5841a7');r(planetX-15,91,30,4,'#e57bc9');r(planetX-7,83,11,3,'#b192ef');for(let j=0;j<9;j++)r(x+30+(j*19%94),75+(j*13%40),1+(j%2),1,'#d4e5ff');
   r(x+38,132,84,15,'#372650');g.font='bold 9px monospace';g.textAlign='center';g.fillStyle='#7cf9f2';g.fillText(i%2?'DOUBLES':'PHOTON BLITZ',x+80,143);
   for(let k=0;k<3;k++){let xx=x+12+k*48;r(xx,152,43,16,'#242a45');r(xx,150,43,5,'#49c8e0');r(xx+3,152,37,2,'#b0f7ff');r(xx+4,166,4,16,'#343a59');r(xx+34,166,4,16,'#343a59');r(xx+21,150,2,4,'#ed68d3');r(xx+12,150,4,2,'#f747a6')}
   // spectators, scoreboard and arcade cabinets
   for(let j=0;j<5;j++){let xx=x+14+j*28;r(xx,175,8,10,['#473d78','#2e849b','#a04f8b'][j%3]);r(xx+1,169,6,6,'#c6917d');r(xx+1,168,6,2,'#29324f')}
  }
  r(0,186,480,84,'#1a203b');r(0,186,480,2,'#e967d0');r(0,189,480,2,'#3d78ab');
  for(let y=202;y<270;y+=16){r(0,y,480,1,'#343b63');for(let x=-40;x<520;x+=40){let xx=x-mod(camera*.5,40)+(y%32?20:0);r(xx,y,1,16,'#343658');r(xx+9,y+4,18,1,'#4d3b78')}}
  for(let x=-40;x<520;x+=80){let xx=x-mod(camera*.5,80);r(xx,264,24,2,'#3bcde7');r(xx+24,264,24,2,'#d865ef')}
  const gate=1680-camera;if(gateClosed&&gate>0&&gate<960){r(gate/2-2,192,4,76,'#9853bd');for(let y=198;y<266;y+=13)r(gate/2-6,y,12,2,'#e895f5')}
  g.restore()
 }
 return{sprite,background}
})();
