// One orbiting homunculus per hero. It occasionally refuses to work.
window.Familiars=(()=>{
 const kinds=['puckling','birdie','mite'],colors={puckling:'#b99aff',birdie:'#7be9d7',mite:'#ffcd69'};
 const r=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
 function position(p,t){let a=t*.045+p.id*1.7;return {x:p.x+Math.cos(a)*43,y:p.y-(p.z||0)-105+Math.sin(a)*15}}
 function icon(g,kind,x,y,k=1,t=0){g.save();g.translate(x,y);g.scale(k,k);let c=colors[kind]||colors.puckling;r(g,-9,-5,18,10,'#19233c');r(g,-7,-7,14,14,c);r(g,-5,-9,10,3,'#f9f4cf');r(g,-4,-3,3,4,'#111b32');r(g,2,-3,3,4,'#111b32');r(g,-2,3,5,2,'#fff0aa');let flap=Math.sin(t*.22)>0?-4:3;r(g,-15,flap,7,3,'#a5e8fc');r(g,8,-flap,7,3,'#a5e8fc');if(kind==='birdie')r(g,7,0,5,3,'#ffb64f');if(kind==='mite'){r(g,-3,-14,6,7,'#e0ab58');r(g,-7,-16,14,3,'#fff2be')}g.restore()}
 function update(players,enemies,pucks,t){for(const p of players){if(!kinds.includes(p.familiar)||p.hp<=0)continue;p.famIdle=Math.max(0,(p.famIdle||0)-1);p.famCD=Math.max(0,(p.famCD||0)-1);if(p.famCD)continue;
  const target=enemies.filter(e=>e.hp>0&&Math.abs(e.x-p.x)<310&&Math.abs(e.y-p.y)<90).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];if(!target)continue;
  p.famCD=100+Math.floor(Math.random()*55);if(Math.random()<.25){p.famIdle=65;continue}p.famIdle=0;const from=position(p,t),floorY=target.y-5,dir=Math.sign(target.x-from.x)||p.face;
  pucks.push({kind:'mini',x:from.x,y:from.y,floorY,z:Math.max(4,floorY-from.y),vz:-5,vx:dir*Math.min(7,Math.max(2,Math.abs(target.x-from.x)/17)),life:65,age:0,owner:p,enemy:false});
 }}
 function draw(g,p,camera,t){if(!kinds.includes(p.familiar)||p.hp<=0)return;const q=position(p,t);icon(g,p.familiar,q.x-camera,q.y,1.15,t);if(p.famIdle>0){g.font='bold 10px monospace';g.fillStyle='#ffe6bd';g.fillText('...nah',q.x-camera+10,q.y-11)}}
 return{kinds,icon,update,draw};
})();
