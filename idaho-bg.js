// Layered, native-pixel Idaho fairground. No stretching; scenery scrolls independently of the arena.
window.IdahoBG=function(g,camera,t){
 g.save();g.scale(2,2);
 const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))};
 const path=(pts,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(...pts[0]);for(const p of pts.slice(1))g.lineTo(...p);g.closePath();g.fill()};
 const txt=(s,x,y,n,c)=>{g.font='bold '+n+'px monospace';g.textAlign='center';g.fillStyle='#312138';g.fillText(s,x+1,y+1);g.fillStyle=c;g.fillText(s,x,y)};
 const mod=(x,n)=>((x%n)+n)%n;
 r(0,0,480,270,'#211e40');
 for(let j=0;j<12;j++)r(0,38+j*9,480,9,['#485a83','#536a91','#637ba1','#7b8aa7','#9298b2','#bea7b0','#dbb29f','#eec093','#f1c68f','#f2c78f','#e2b17f','#d0a279'][j]);
 // distant sawtooth mountains, stepped snow caps and foreground foothills
 for(let i=-1;i<5;i++){let x=i*155-mod(camera*.035,155);path([[x,134],[x+55,64],[x+80,93],[x+104,49],[x+155,134]],'#687c91');path([[x+30,97],[x+55,64],[x+80,93],[x+68,87],[x+61,88],[x+54,77],[x+45,92]],'#d4e4dc');path([[x+80,88],[x+104,49],[x+131,94],[x+113,82],[x+104,62],[x+97,82]],'#e8e9db')}
 for(let i=-1;i<6;i++){let x=i*93-mod(camera*.065,93);path([[x,154],[x+29,104],[x+49,114],[x+67,98],[x+105,154]],'#526d69');path([[x,152],[x+46,123],[x+96,150]],'#476454')}
 for(let i=-1;i<25;i++){let x=i*24-mod(camera*.10,24),y=137+(i%3)*5;r(x-1,y-14,3,25,'#57493c');for(let k=0;k<3;k++)path([[x,y-31+k*9],[x-9-k*2,y-11+k*9],[x+10+k*2,y-11+k*9]],k===0?'#315d52':'#284c48')}
 r(0,151,480,39,'#766357');r(0,166,480,21,'#9c855d');
 // fair stalls at different positions in world, viewed as a looping panorama.
 for(let i=-1;i<5;i++){
   let x=i*184-mod(camera*.24,184),y=91;
   r(x+3,y+23,174,58,'#3d3443');r(x+8,y+28,164,48,'#82563f');for(let j=0;j<8;j++)r(x+12+j*20,y+30,2,43,'#63453e');
   r(x+18,y+39,90,29,'#2f3548');r(x+21,y+42,84,23,'#483d3f');r(x+22,y+62,82,3,'#e1ad6a');
   for(let k=0;k<5;k++){let xx=x+25+k*15;r(xx,y+50,8,10,['#dfa453','#c97b36','#ede0a2'][k%3]);r(xx+1,y+48,6,2,'#f5c77c')}
   r(x+117,y+37,50,38,'#3e3d50');for(let k=0;k<3;k++)r(x+120,y+41+k*9,45,2,'#b98653');
   path([[x-4,y+24],[x+12,y+5],[x+164,y+5],[x+183,y+24]],'#472b39');
   for(let k=0;k<12;k++){let xx=x+3+k*14;path([[xx+7,y+7],[xx+18,y+7],[xx+16,y+22],[xx-1,y+22]],k%2?'#ead7a4':'#ab473d');r(xx-1,y+22,17,4,k%2?'#aa875c':'#773e42')}
   r(x+41,y-8,102,17,'#382633');r(x+44,y-6,96,13,'#ead09a');txt(['SPUD SHACK','POTATO GAMES','TATER TOTS'][mod(i,3)],x+92,y+3,8,'#43304a');
   r(x+3,y+26,4,58,'#c9a06b');r(x+172,y+26,4,58,'#c9a06b');
 }
 // flags, spectator bleachers, and tables in midground
 for(let i=-1;i<7;i++){let x=i*91-mod(camera*.32,91);r(x+13,104,2,76,'#c1a480');r(x+14,105,22,12,i%2?'#d35c58':'#f1d182');r(x+17,107,10,2,'#fff0cb');
   for(let j=0;j<5;j++){let xx=x+j*15;let yy=158-(j%3)*4;r(xx,yy,10,11,['#694d69','#374a5c','#a5564a','#7e7558','#4d526b'][j]);r(xx+2,yy-5,6,6,'#c89a73');r(xx+1,yy-6,8,2,'#50413b')}
   r(x-3,168,82,3,'#b19068');r(x-3,172,82,3,'#664d44')
 }
 for(let i=-1;i<6;i++){let x=i*124-mod(camera*.4,124);r(x+24,177,5,11,'#373445');r(x+82,177,5,11,'#373445');r(x+15,166,81,12,'#394b59');r(x+16,164,79,7,'#d2ece4');r(x+20,166,71,3,'#74c2cc');r(x+52,165,2,5,'#b6585c');r(x+42,167,6,2,'#c84c58');r(x+68,165,5,2,'#518ab5')}
 r(0,189,480,81,'#9b7760');r(0,189,480,3,'#e6ad76');r(0,192,480,3,'#6e5149');r(0,195,480,75,'#9d7760');
 for(let y=204;y<270;y+=14){r(0,y,480,1,'#ac876a');for(let i=-1;i<18;i++){let x=i*38-mod(camera/2,38)+(y%3)*11;r(x,y+3,2,1,'#795e52');r(x+13,y+7,3,1,'#c29b79')}}
 r(0,267,480,3,'#694f4b');g.restore()
};
