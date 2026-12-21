// Coin drops use the existing collision and save systems.
window.Loot={
 seed(drops,dir){
  for(let i=0;i<16;i++){
   const sack=i%5===3,offset=235+i*156+Math.floor(Math.random()*75);
   drops.push({kind:sack?'sack':'coin',value:sack?12+Math.floor(Math.random()*19):1+Math.floor(Math.random()*5),x:dir>0?offset:3000-offset,y:380+Math.floor(Math.random()*106),life:10000000,bob:Math.random()*6})
  }
 },
 draw(g,d,x,y){
  const sack=d.kind==='sack';g.save();g.translate(Math.round(x),Math.round(y));
  const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const gold='#ffc32c',light='#fff9ad',dark='#4b2032';
  if(sack){
   r(-7,-15,14,7,dark);r(-5,-14,10,4,'#df8841');r(-6,-9,12,4,'#ffe284');
   r(-10,-5,20,17,dark);r(-14,0,28,10,dark);r(-8,-3,16,13,'#cb6735');r(-12,2,23,6,'#f69e48');r(-7,-5,14,3,'#ffca6b')
  }
  const a=sack?6:10;g.translate(0,sack?3:0);
  r(-a+2,-a,a*2-4,a*2,dark);r(-a,-a+2,a*2,a*2-4,dark);
  r(-a+3,-a+2,a*2-6,a*2-4,gold);r(-a+2,-a+4,a*2-4,a*2-8,gold);
  r(-2,-a+3,4,2*a-6,'#d4891f');r(-2,-a+3,2,2*a-7,light);
  if(!sack)r(-6,-5,2,6,light);
  g.restore()
 }
};
