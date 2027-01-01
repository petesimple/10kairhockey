/* Fixed screen-space movement reminder, independent of individual player input. */
window.DirectionHint=(()=>{
 const sayings=['HEY, THIS WAY PLEASE!','PLAYPUCK!','WHIPERWHEEL!!','IN PLAY','ANDIAMO!','PUCK IN','LET’S GO ALREADY!','SPIELE!','LISTO','THE PUCKS ARE THAT WAY!','WE HAVE A WORLD TO WIN!','NO TIME FOR A TEAM MEETING!'];
 const IDLE=60000,DURATION=4500;
 function create(dir,level=1){
  const direction=dir<0?-1:1;
  let last=null,anchor=0,idle=0,remaining=DURATION,elapsed=0,index=(level-1)%sayings.length,previousActive=false;
  function reset(camera){last=null;anchor=camera;idle=0;remaining=DURATION;elapsed=0;index=(level-1)%sayings.length;previousActive=false}
  function tick(ts,camera,active,travel=true){
   const dt=active&&previousActive&&last!==null?Math.max(0,Math.min(250,ts-last)):0;
   last=ts;previousActive=active;
   if(!travel){remaining=0;idle=0;anchor=camera;return false}
   if(!active)return false;
   elapsed+=dt;
   remaining=Math.max(0,remaining-dt);
   if(Math.abs(camera-anchor)>=2){anchor=camera;idle=0;if(elapsed>DURATION)remaining=0}
   else{idle+=dt;if(idle>=IDLE){idle=0;remaining=DURATION;index=(index+1)%sayings.length}}
   return remaining>0;
  }
  function draw(g){
   if(!previousActive||remaining<=0)return;
   // Slow one-Hz luminance pulse, not a high-frequency strobe.
   const bright=Math.floor((DURATION-remaining)/500)%2===0;
   const x=480,y=172,half=214;
   g.save();g.translate(x,y);
   function arrow(fill,stroke){g.beginPath();g.moveTo(-half,-23);g.lineTo(half-65,-23);g.lineTo(half-65,-39);g.lineTo(half,0);g.lineTo(half-65,39);g.lineTo(half-65,23);g.lineTo(-half,23);g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle=stroke;g.lineWidth=5;g.stroke()}
   g.save();g.scale(direction,1);g.translate(2,4);arrow('#171028','#171028');g.translate(-2,-4);arrow(bright?'#ffe570':'#e99f43','#fffae1');g.restore();
   g.textAlign='center';g.textBaseline='middle';g.font='bold 19px monospace';g.fillStyle='#26152c';g.fillText(sayings[index],-direction*23,-1,350);g.restore();
  }
  return {reset,tick,draw,get remaining(){return remaining},get idle(){return idle},get phrase(){return sayings[index]},direction};
 }
 return {create,IDLE,DURATION,sayings};
})();
