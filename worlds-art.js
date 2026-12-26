/* Original pixel championship arena, inspired by Houston GRB Hall B3 blue retractable seating. */
window.WorldsArt=(()=>{
 const r=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))};
 const text=(g,s,x,y,z=12,c='#e8f5ff',align='center')=>{g.font='bold '+z+'px monospace';g.textAlign=align;g.fillStyle='#081425';g.fillText(s,Math.round(x)+1,Math.round(y)+1);g.fillStyle=c;g.fillText(s,Math.round(x),Math.round(y))};
 function poly(g,points,c){g.beginPath();g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);g.closePath();g.fillStyle=c;g.fill()}
 const step=x=>Math.min(54,Math.floor(Math.max(0,x)/330)*9);
 const lane=x=>x<2040?[364+step(x),450+step(x)]:[365,505];
 const tableBounds={left:2530,right:2730,top:410,bottom:442};
 function obstruct(a,ox,oy){const b=tableBounds;if(a.x>b.left-13&&a.x<b.right+13&&a.y>b.top-9&&a.y<b.bottom+8){if(oy<=b.top-9){a.y=b.top-9}else if(oy>=b.bottom+8){a.y=b.bottom+8}else if(ox<=b.left-13){a.x=b.left-13}else if(ox>=b.right+13){a.x=b.right+13}else{a.y=(a.y<b.top+16?b.top-9:b.bottom+8)}}}
 function move(a,dx,dy){const ox=a.x,oy=a.y;a.x=Math.max(30,Math.min(2970,a.x+dx));const [lo,hi]=lane(a.x);a.y=Math.max(lo,Math.min(hi,a.y+dy+(a.x<2040?step(a.x)-step(ox):0)));obstruct(a,ox,oy)}
 function face(g,x,y,k=1,seed=0,cheer=false,t=0){
  const skin=['#cda079','#e0b28e','#9b6c55','#e2bc98'][seed%4],shirt=['#a83e50','#b8cce0','#1f7a93','#e7b84a','#644f9a','#6c9e96'][seed%6];
  g.save();g.translate(x,y);g.scale(k,k);r(g,-6,-8,12,12,'#111c30');r(g,-5,-7,10,10,skin);r(g,-6,-9,12,4,seed%3?'#2b283b':'#594733');r(g,-3,-3,2,2,'#0a1827');r(g,2,-3,2,2,'#0a1827');r(g,-2,1,4,1,'#5e3037');r(g,-9,4,18,12,'#0d2033');r(g,-7,5,14,10,shirt);r(g,-5,5,2,7,'#e6ebee');if(cheer&&Math.sin(t*.12+seed)>.5){r(g,-12,0,4,11,skin);r(g,8,0,4,11,skin)}else{r(g,-10,9,4,7,shirt);r(g,6,9,4,7,shirt)}g.restore()
 }
 function table(g,camera){let x=2630-camera,y=415;g.save();g.translate(x,y);r(g,-110,20,220,11,'#0a101e88');r(g,-92,13,16,32,'#182638');r(g,76,13,16,32,'#182638');r(g,-90,16,7,24,'#8da8c5');r(g,78,16,7,24,'#8da8c5');poly(g,[[-105,-20],[105,-20],[113,14],[-113,14]],'#102343');poly(g,[[-101,-18],[101,-18],[108,8],[-108,8]],'#d9e8ef');poly(g,[[-94,-13],[94,-13],[99,4],[-99,4]],'#8cd8f0');r(g,-96,-5,192,2,'#f5fcff');r(g,-2,-13,4,17,'#f6fcff');g.strokeStyle='#f6fcff';g.lineWidth=2;g.beginPath();g.ellipse(0,-5,19,7,0,0,Math.PI*2);g.stroke();r(g,-107,4,7,13,'#e84555');r(g,100,4,7,13,'#e84555');r(g,-110,14,220,9,'#244d83');r(g,-100,16,200,3,'#79e5f7');text(g,'WORLD FINALS',0,22,8,'#e5f3ff');g.restore()}
 function spot(g,x,y,t){g.save();g.globalAlpha=.10+Math.sin(t*.025+x)*.02;poly(g,[[x-9,80],[x+9,80],[x+145,y],[x-145,y]],'#d8f6fe');g.restore()}
 function arena(g,camera,t,ranking,gate,bossSpawn,stage,win){
  const final=camera>1750||bossSpawn;g.save();g.scale(2,2);r(g,0,0,480,270,'#152238');
  // Steel overhead girders and TV spotlights.
  r(g,0,38,480,13,'#233f5e');for(let x=-26;x<530;x+=52){r(g,x,40,4,14,'#7d96ad');poly(g,[[x,51],[x+26,38],[x+28,40],[x+3,53]],'#49617b')}
  for(let i=0;i<7;i++){let x=25+i*72;r(g,x-10,50,20,5,'#a9b8c8');r(g,x-6,54,12,4,'#f5f4d8')}
  // Retractable blue seating, individual animated spectators and aisle rails.
  let pan=final?0:Math.floor(camera*.18)%48;
  for(let row=0;row<4;row++){
   let y=78+row*24;r(g,0,y-5,480,23,row%2?'#294467':'#263d60');r(g,0,y+15,480,2,'#68839c');r(g,0,y+18,480,5,'#101f36');
   for(let i=-1;i<25;i++){let x=i*21-pan+(row%2)*10;if((i+row)%9===0)continue;r(g,x-8,y+1,16,16,'#153665');r(g,x-7,y+2,14,13,'#326aa5');face(g,x,y+1,.72,i+row*27+29, final,t)}
  }
  for(let x of [8,155,324,467]){r(g,x,68,6,111,'#182935');r(g,x+1,69,2,108,'#b6c7d2')}
  if(final){
    r(g,87,62,306,42,'#0b182c');r(g,89,64,302,38,'#2a4475');r(g,92,67,296,32,'#0b192a');text(g,'WORLD CHAMPIONSHIP  ·  LIVE',240,78,12,'#e9f4ff');text(g,'#1  '+ranking.names[0].toUpperCase(),240,93,12,'#fce293');
    // VIP front row: every ranked spectator is labelled in their own seat.
    r(g,4,120,472,63,'#142641');r(g,4,120,472,2,'#f1c76b');
    ranking.names.slice(1).forEach((n,i)=>{let x=28+i*53;r(g,x-23,125,46,54,'#1e497f');r(g,x-20,126,40,30,'#37689e');face(g,x,139,1.1,i+47,true,t);let parts=n.split(' '),first=parts.shift()||'',last=parts.join(' ');text(g,'#'+(i+2),x,131,6,'#ffe69b');r(g,x-23,157,46,22,'#101d32');text(g,first,x,166,Math.min(7,74/Math.max(1,first.length)),'#f8f1df');text(g,last,x,175,Math.min(7,74/Math.max(1,last.length)),'#f8f1df')});
  }else{
   r(g,100,61,280,34,'#0c1f35');r(g,103,64,274,28,'#274972');text(g,'10K HOURS  •  WORLD FINALS',240,78,12,'#eff5ff');text(g,'HOUSTON  /  CHAMPIONSHIP DESCENT',240,89,7,'#a4e7f7')
  }
  // A descending run of actual stepped walk lanes leading to the lit arena.
  r(g,0,182,480,88,'#131e34');
  for(let sx=0;sx<480;sx+=2){let wx=camera+sx*2,offset=wx<2040?step(wx)/2:0,top=wx<2040?165+offset:182;r(g,sx,top,2,270-top,wx<2040?'#354759':'#263b50');r(g,sx,top,2,2,'#b8c8ce');}
  for(let wx=0;wx<2040;wx+=330){let x=(wx-camera)/2,y=165+step(wx)/2;if(x>-15&&x<480){r(g,x,y,3,Math.min(270-y,89),'#142030');r(g,x+3,y,3,Math.min(270-y,89),'#617a8c');r(g,x+6,y+4,3,37,'#f0bd56');text(g,'↓',x+14,y+13,10,'#ffe0a0')}}
  for(let y=207;y<270;y+=14)r(g,0,y,480,1,'#526b80');
  if(final){let x=(2640-camera)/2;g.save();g.globalAlpha=.17;g.fillStyle='#e9f5dd';g.beginPath();g.ellipse(x,224,170,41,0,0,Math.PI*2);g.fill();g.restore();r(g,10,183,460,4,'#dae2df');r(g,10,188,460,2,'#c54657');text(g,'CHAMPIONSHIP ARENA',240,201,10,'#e9f7ff');for(let i=0;i<2;i++){let x=i?453:15;face(g,x,197,.8,i+33,false,t);r(g,x-8,196,14,8,'#101c2c');r(g,x-13,197,5,5,'#94c8db');r(g,x-4,204,2,14,'#1a2537');r(g,x-10,216,14,2,'#1a2537');r(g,x+5,195,3,2,'#f24d66')}}
  else{for(let x=5;x<480;x+=80){let wx=x*2+camera,y=165+step(wx)/2;r(g,x,y-9,35,3,'#a1bacb');r(g,x,y-9,2,11,'#8aa3b5');r(g,x+33,y-9,2,11,'#8aa3b5')}text(g,'STAIR '+Math.min(6,Math.floor(camera/330)+1)+' / 6',39,252,8,'#a4d5ee')}
  // Light cones are composited after the seating and floor so the broadcast rig reads clearly.
  if(final){g.save();g.globalAlpha=.075;for(let x of [42,240,438])poly(g,[[x-4,57],[x+4,57],[x+130,267],[x-130,267]],'#d8f6ff');g.restore();r(g,372,67,13,8,'#b62d44');text(g,'LIVE',378,73,5,'#fff');}
  if(gate!=null){const x=(gate-camera)/2;if(x>12&&x<468){for(let y=198;y<264;y+=12)r(g,x-1,y,3,8,'#ffd56b');text(g,'CLEAR REMATCH',x,195,7,'#ffe3a2')}}
  g.restore();
 }
 const atl=[null,...[1,2,3].map(n=>{const i=new Image();i.src='state-atlas-'+n+'.png';return i})];
 const types={coach:[1,0],rules:[1,1],champ:[1,2],robbin1:[2,0],robbin2:[2,1],robbin3:[2,2],billy1:[3,0],billy2:[3,1],puckboss:[3,2],puckbuddy:[3,3],scubaboss:[2,3],worldchamp:[1,3]};
 function enemy(g,a,x,y,t){
  const boss=['puckboss','puckbuddy','scubaboss','potatoprez','worldchamp'].includes(a.type),spec=types[a.type],active=a.windup||a.attack||a.throwWindup,anim=a.hit?'hurt':active?'attack':'walk';
  r(g,x-(boss?42:24),y-3,boss?84:48,6,'#11192ba0');
  if(spec&&atl[spec[0]].complete&&atl[spec[0]].naturalWidth){let [n,col]=spec,scale=a.type==='worldchamp'?1.12:boss?.93:.86;g.save();g.translate(x,y);g.scale((a.face<0?-1:1)*scale,scale);
    if(n===1){const state=a.hit?3:active?2:1,fr=state===2?Math.min(3,Math.floor((Math.max(0,24-(a.windup||a.attack)))/6)):Math.floor(t/8)%4;const sy=(col*4+state)*200,sx=fr*240;
     if(a.type==='worldchamp'){
       // Remove the original forward-facing cap from each source frame, then draw a fitted reverse cap.
       const [cx,cy]=({1:[[105,66],[116,69],[104,66],[117,66]],2:[[99,95],[109,92],[110,90],[104,95]],3:[[80,92],[89,90],[89,104],[89,90]]}[state])[fr];
       const w=state===3?46:51,h=23;
       const piece=(xx,yy,ww,hh)=>{if(ww>0&&hh>0)g.drawImage(atl[n],sx+xx,sy+yy,ww,hh,xx-116,yy-184,ww,hh)};
       piece(0,0,240,cy);piece(0,cy+h,240,200-cy-h);piece(0,cy,cx,h);piece(cx+w,cy,240-cx-w,h);
       const hx=cx-116,hy=cy-184;
       r(g,hx+4,hy+1,28,4,'#18243c');r(g,hx,hy+5,36,13,'#18243c');r(g,hx-13,hy+16,24,6,'#17263d');
       r(g,hx+5,hy+3,26,5,'#417eb6');r(g,hx+2,hy+8,32,9,'#28588c');r(g,hx-11,hy+17,20,3,'#4b8ac0');r(g,hx+4,hy+17,30,3,'#e1c5a2');r(g,hx+24,hy+15,9,3,'#eff0df');r(g,hx+31,hy+19,6,3,'#af7858');
     }else g.drawImage(atl[n],sx,sy,240,200,-116,-184,240,200);
    }else g.drawImage(atl[n],col*320,(a.hit?2:active?1:0)*240,320,240,-150,-210,320,240);g.restore()
  }else if(a.type==='potatoprez'){
    PotatoArt.sprite(g,'boss',active&&a.move==='grenade'?'throw':anim,Math.floor(t/8)%4,x,y,2.75,a.face<0);
    r(g,x-15,y-153,30,4,'#a3382d');text(g,'II',x,y-124,14,'#fff0b1');
  }else if(['tot','spud'].includes(a.type))PotatoArt.sprite(g,a.type,anim,Math.floor(t/8)%4,x,y,2.55,a.face<0);
  else PhotonArt.sprite(g,'crew1',anim,Math.floor(t/8)%4,x,y,1.35,a.face<0);
  if(a.guard||a.parry){g.save();g.strokeStyle=a.parry?'#ffe27c':'#6bedfa';g.lineWidth=3;g.globalAlpha=.85;g.strokeRect(x-(boss?40:26),y-(boss?132:92),boss?80:52,boss?131:91);g.restore();text(g,a.parry?'PARRY':'BLOCK',x,y-(boss?143:102),11,a.parry?'#ffe27c':'#94effa')}
  if(a.windup||a.throwWindup){const label={strike:'STRIKE',slam:'SLAM',puck:'PUCK',zig:'ZIG ZAG',grenade:'GRENADE',lightning:'LIGHTNING',dash:'DASH'}[a.move]||'GRENADE';text(g,label+' !',x,y-(boss?150:105),12,'#ffdf80')}
  if(a.hp<a.max&&!boss){r(g,x-24,y-112,48,5,'#39223d');r(g,x-23,y-111,46*a.hp/a.max,3,'#f4cf78')}
 }
 function celebration(g,t){for(let i=0;i<80;i++){let x=(i*97+t*2)%960,y=(i*47+t*(2+i%3))%540;r(g,x,y,4+i%4,5,['#ffda67','#5bdfed','#ef7c9d','#f5fcff'][i%4])}}
 return{arena,enemy,move,lane,table,tableBounds,step,celebration};
})();
