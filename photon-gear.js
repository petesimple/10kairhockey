// Shared unlockable arcade equipment; usable in every combat floor once acquired.
window.PhotonGear=(()=>{
 let shots=[],bursts=[];const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const ready=p=>p.hp>0&&!p.freeze&&!p.guarding;
 const rect=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
 function reset(){shots=[];bursts=[]}
 function remove(id){shots=shots.filter(q=>q.ownerId!==id)}
 function update(players,enemies,controls,damage,flash,audio,W){
  for(const p of players){p.zigCD=Math.max(0,(p.zigCD||0)-1);p.energyCD=Math.max(0,(p.energyCD||0)-1);if(!ready(p))continue;
   if(controls.trigger(p,8,p.zig&&p.zigCD===0)){p.zigCD=55;p.atk=12;shots.push({kind:'zig',ownerId:p.id,x:p.x+p.face*30,y:p.y,baseY:p.y,vx:p.face*12,vy:0,z:p.z>0?p.z+39:0,vz:p.z>0?3.8+(p.vz||0)*.15:0,life:105,age:0});audio(920,.15,'triangle')}
   if(controls.trigger(p,9,p.energy&&p.energyCD===0)){p.energyCD=210;p.atk=12;shots.push({kind:'energy',ownerId:p.id,x:p.x+p.face*25,y:p.y,baseY:p.y,vx:p.face*7.8,vy:0,z:42,vz:8.5,life:76,age:0});audio(425,.12,'triangle')}
  }
  for(const q of shots){const p=players.find(p=>p.id===q.ownerId);if(!p){q.life=0;continue}q.life--;q.age++;
   if(q.kind==='zig'){
    q.x+=q.vx;if(q.z>0){q.z+=q.vz;q.vz-=.76;if(q.z<=0){q.z=0;q.vz=0;flash(q.x,q.y-5,'#f1b7ff',5)}}const phase=(q.age+9)%36,tri=phase<18?phase/18:2-phase/18;q.y=clamp(q.baseY+(tri*2-1)*51,365,505);
    if(q.z<18)for(const e of enemies)if(e.hp>0&&Math.abs(e.x-q.x)<35&&Math.abs(e.y-q.y)<31){damage(e,41,Math.sign(q.vx),p);q.life=0;break}
   }else{q.x=clamp(q.x+q.vx,35,W-35);q.z+=q.vz;q.vz-=.62;if(q.z<=0){q.z=0;q.vz=Math.abs(q.vz)*.42;q.vx*=.65;if(q.vz<1)q.vz=0}
    if(q.life<=0){bursts.push({x:q.x,y:q.y,life:24});flash(q.x,q.y-25,'#a6ff42',28);audio(105,.24,'sawtooth',.045);for(const e of enemies)if(e.hp>0&&Math.hypot(e.x-q.x,(e.y-q.y)*1.5)<107)damage(e,58,Math.sign(e.x-q.x)||1,p)}
   }
   if(q.x<0||q.x>W)q.life=0
  }
  shots=shots.filter(q=>q.life>0);bursts=bursts.filter(b=>--b.life>0)
 }
 function can(g,x,y,color='#b1ff45'){rect(g,x-8,y-13,16,25,'#16253d');rect(g,x-6,y-12,12,23,color);rect(g,x-5,y-10,4,18,'#e8ffd9');rect(g,x-7,y-14,14,3,'#c5dce4');rect(g,x-7,y+10,14,3,'#7b8fa4');rect(g,x-3,y-3,7,3,'#152940');rect(g,x-1,y-7,4,10,'#152940')}
 function pickup(g,d,x,y){if(d.kind==='zig'){rect(g,x-17,y+2,34,6,'#203046');rect(g,x-15,y-3,30,9,'#e656ff');rect(g,x-6,y-16,12,18,'#ad61ff');rect(g,x-4,y-15,5,13,'#fce7ff');rect(g,x+7,y-1,8,3,'#fff2ff')}else can(g,x,y)}
 function marker(g,p,x,y){if(p.zig){rect(g,x+15,y-45,12,4,'#f36aff');rect(g,x+19,y-53,5,10,'#fff0ff');rect(g,x-24,y-20,5,13,'#ec6aff')}if(p.energy){can(g,x-22,y-31);rect(g,x+18,y-20,5,13,'#b1ff45')}}
 function draw(g,camera){for(const q of shots){let x=q.x-camera,y=q.y;if(q.kind==='zig'){if(q.z>0){rect(g,x-9,y-2,18,4,'#101a3388');g.save();g.translate(x,y-q.z);g.rotate(Math.sin(q.age*.7)*.45);rect(g,-10,-8,20,8,'#f5d5ff');rect(g,-7,-10,14,4,'#d65cff');g.restore();continue}for(let i=0;i<5;i++){let ph=(q.age+9-i*3+36)%36,tr=ph<18?ph/18:2-ph/18;rect(g,x-i*q.vx*1.1,clamp(q.baseY+(tr*2-1)*51,365,505)-7,12,4,['#fff','#e78dff','#b04dff','#6837d9','#37266a'][i])}rect(g,x-10,y-10,20,9,'#f5d5ff');rect(g,x-7,y-12,14,4,'#d65cff')}else{rect(g,x-8,y-2,16,4,'#151f39');can(g,x,y-q.z)}}
  for(const b of bursts){g.save();g.globalAlpha=b.life/24;g.strokeStyle='#b0ff4b';g.lineWidth=6;g.beginPath();g.ellipse(b.x-camera,b.y,20+(24-b.life)*3.8,14+(24-b.life)*2.8,0,0,Math.PI*2);g.stroke();g.restore()}}
 return{reset,remove,update,draw,pickup,marker,can,snapshot:()=>({shots,bursts}),restore(v){shots=(v?.shots||[]).map(q=>({...q}));bursts=(v?.bursts||[]).map(q=>({...q}))}}
})();
