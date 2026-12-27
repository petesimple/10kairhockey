// Shared puck flight and defensive combat, all five floors.
window.Combat=(()=>{
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function launch(p){
  const airborne=p.z>0, floorY=p.y-5;
  return {x:p.x+p.face*24,y:airborne?floorY-(p.z+39):floorY,floorY,z:airborne?p.z+39:0,vz:airborne?3.8+(p.vz||0)*.15:0,vx:p.face*(p.upgrade?11:8),owner:p,life:100,enemy:false,age:0};
 }
 function step(q,flash){
  q.x+=q.vx;q.life--;if(q.enemy)return;
  // Legacy saves stored the old waist-height y value; reconstruct the lane.
  if(!Number.isFinite(q.floorY)){q.floorY=q.y+39;q.z=0;q.vz=0}
  q.age=(q.age||0)+1;
  if(q.z>0){q.z+=q.vz;q.vz-=.76;if(q.z<=0){q.z=0;q.vz=0;flash(q.x,q.floorY,'#b9faff',5)}}
  q.y=q.floorY-q.z;
 }
 function guard(p,controls){
  p.parryCD=Math.max(0,(p.parryCD||0)-1);
  p.parryWindow=Math.max(0,(p.parryWindow||0)-1);
  p.guardFX=Math.max(0,(p.guardFX||0)-1);
  const held=controls.held(p,10);
  p.guarding=!!(held&&p.hp>0&&!p.freeze&&p.z<=0&&!p.dodge&&!controls.held(p,6)&&!controls.held(p,7));
  if(p.guarding&&!p.guardHeld&&!p.parryCD){p.parryWindow=10;p.parryCD=30}
  if(!p.guarding)p.parryWindow=0;
  p.guardHeld=held;
  if(p.guarding)p.atk=0;
 }
 // Guard mitigates hits from any direction; a well-timed tap fully negates one impact.
 function hit(p,amount,inv,flash,source=null){
  const immune=GameTest.protectedPlayer(p);
  if(p.guarding&&p.z<=0&&!p.freeze){
   if(p.parryWindow>0){
    p.parryWindow=0;p.guardFX=22;p.guardResult='PARRY';p.inv=Math.max(p.inv,12);
    if(source){source.cd=Math.max(source.cd||0,45);source.hit=Math.max(source.hit||0,12);source.attack=0}
    flash(p.x,p.y-42,'#fff19a',13);return 'parry';
   }
   if(!immune)p.hp=Math.max(0,p.hp-Math.max(1,Math.ceil(amount*.2)));p.inv=inv;p.guardFX=18;p.guardResult='BLOCK';
   flash(p.x,p.y-40,'#9ceaff',7);return 'block';
  }
  if(immune){p.inv=inv;flash(p.x,p.y-38,'#ffe887');return 'immune'}
  p.hp=Math.max(0,p.hp-amount);p.inv=inv;flash(p.x,p.y-38,'#ff777e');return 'hit';
 }
 function reflect(q,p){
  const direction=-Math.sign(q.vx)||p.face||1;
  Object.assign(q,{enemy:false,owner:p,kind:undefined,rainbow:undefined,x:p.x+direction*30,y:p.y-5,floorY:p.y-5,z:0,vz:0,vx:direction*Math.max(10,Math.abs(q.vx)),life:100,age:0});
 }
 function drawPuck(g,q,camera){
  const x=q.x-camera,y=q.y,z=q.z||0;
  if(q.kind==='mini'){g.fillStyle='#11162e';g.fillRect(x-5,y-3,10,6);g.fillStyle='#e1aaff';g.fillRect(x-4,y-4,8,4);return}
  if(z>0){
   g.fillStyle='#07122988';g.fillRect(Math.round(x-10),Math.round(q.floorY-2),20,4);
   g.save();g.translate(Math.round(x),Math.round(y));g.rotate(Math.sin((q.age||0)*.7)*.45);
   g.fillStyle='#244d75';g.fillRect(-12,-4,24,8);g.fillStyle='#e8faff';g.fillRect(-10,-5,20,5);g.fillStyle='#7ddfff';g.fillRect(-8,0,16,3);g.restore();
  } else{
   g.fillStyle='#102843';g.fillRect(Math.round(x-11),Math.round(y-3),22,7);
   g.fillStyle='#e9faff';g.fillRect(Math.round(x-10),Math.round(y-5),20,5);
   g.fillStyle='#87def9';g.fillRect(Math.round(x-7),Math.round(y),14,3);
   g.fillStyle='#78cfff';g.fillRect(Math.round(x-20*Math.sign(q.vx)),Math.round(y-2),8,3);
  }
 }
 function drawGuard(g,p,camera){
  if(!p.guarding&&!p.guardFX)return;
  const x=Math.round(p.x-camera),y=Math.round(p.y-42-(p.z||0)),gold=p.guardResult==='PARRY'&&p.guardFX>0||p.parryWindow>0;
  g.save();g.globalAlpha=p.guarding?.85:Math.min(.9,p.guardFX/18);g.strokeStyle=gold?'#ffe887':'#77e5ff';g.fillStyle=gold?'#ffe88720':'#6cddff20';g.lineWidth=3;
  g.beginPath();g.moveTo(x-30,y-24);g.lineTo(x-15,y-39);g.lineTo(x+15,y-39);g.lineTo(x+30,y-24);g.lineTo(x+30,y+20);g.lineTo(x+15,y+37);g.lineTo(x-15,y+37);g.lineTo(x-30,y+20);g.closePath();g.fill();g.stroke();
  const d=p.face||1;g.fillStyle=gold?'#fff0a8':'#9df4ff';g.fillRect(x+d*19-5,y-15,10,31);g.fillStyle='#214b75';g.fillRect(x+d*19-2,y-11,4,23);
  if(p.guardFX>0){g.textAlign='center';g.font='bold 13px monospace';g.fillStyle='#130f2a';g.fillText(p.guardResult||'BLOCK',x+1,y-44);g.fillStyle=gold?'#ffe887':'#a8f5ff';g.fillText(p.guardResult||'BLOCK',x,y-45)}
  g.restore();
 }
 return {launch,step,guard,hit,reflect,drawPuck,drawGuard};
})();
