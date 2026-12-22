/* Original pixel art for the Idaho Potato State Games. All coordinates are in native art pixels. */
(function(root){
const ink='#332034',dark='#61364a',gold='#e9a138',light='#ffcf67',brown='#a96331',crust='#bc6a24',cream='#fff0cf';
function sprite(g,kind,state,frame,x,y,scale=3,flip=false){
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(flip?-scale:scale,scale);
 const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
 const poly=(pts,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(...pts[0]);for(let p of pts.slice(1))g.lineTo(...p);g.closePath();g.fill()};
 const step=state==='walk'?[0,3,0,-3][frame%4]:0, bob=state==='walk'?[0,-1,-2,-1][frame%4]:state==='idle'?[0,0,-1,0][frame%4]:0;
 const big=kind==='boss',tot=kind==='tot',hit=state==='hurt',toss=state==='throw',attack=state==='attack';
 function shoe(x,y,c){r(x-5,y-4,12,5,ink);r(x-4,y-4,11,3,c);r(x-4,y-1,12,2,'#dfd3c7');r(x+4,y-4,3,2,cream)}
 if(big){
  // Dress shoes, suit trousers, giant potato body and exaggerated detachable facial features.
  r(-15,-12+step,10,10,ink);r(5,-12-step,10,10,ink);r(-13,-12+step,6,8,'#25384c');r(7,-12-step,6,8,'#25384c');shoe(-11,-1+step,'#22374c');shoe(10,-1-step,'#22374c');
  g.translate(hit?-2:0,bob+(hit?1:0));
  poly([[-22,-42],[-18,-46],[-21,-55],[-13,-64],[12,-65],[23,-57],[25,-43],[24,-32],[20,-18],[13,-11],[-13,-11],[-23,-18],[-26,-29]],ink);
  poly([[-20,-43],[-15,-49],[-18,-55],[-11,-62],[12,-62],[21,-54],[22,-41],[22,-31],[18,-19],[11,-13],[-12,-13],[-21,-20],[-23,-31]],'#f88725');
  poly([[-19,-40],[-12,-46],[-13,-55],[-7,-59],[9,-60],[17,-53],[18,-40],[12,-27],[-12,-26],[-18,-32]],'#ffb044');
  // A suit jacket, white shirt, very long red necktie.
  poly([[-23,-30],[-12,-25],[0,-30],[12,-25],[22,-30],[18,-17],[11,-12],[-12,-12],[-21,-20]],'#23364b');
  poly([[-13,-26],[-4,-26],[0,-17],[5,-26],[13,-27],[8,-14],[-8,-14]],cream);
  poly([[-16,-27],[-5,-18],[-7,-13],[-18,-18]],'#47627b');poly([[15,-27],[5,-18],[8,-13],[17,-19]],'#47627b');
  poly([[-2,-25],[3,-25],[4,-21],[2,-18],[5,-12],[0,-9],[-4,-12],[-2,-18],[-4,-21]],'#d13d40');
  // Oversized ears, bulbous nose, brows, pursed lips and combed golden hair.
  r(-28,-45,8,13,ink);r(-26,-43,6,9,'#ee8d39');r(-25,-41,3,5,'#ba5428');
  r(20,-45,8,13,ink);r(21,-43,5,9,'#f68c2d');r(22,-41,2,5,'#c65a2f');
  r(-15,-49,12,9,dark);r(3,-49,13,9,dark);r(-13,-47,9,6,cream);r(5,-47,9,6,cream);
  r(-8,-46,3,4,'#33475d');r(10,-46,3,4,'#33475d');
  r(-16,-52,14,3,'#f4cf79');r(3,-52,14,3,'#f4cf79');
  r(-3,-44,9,8,'#a84e29');r(-3,-45,7,6,'#ffd487');r(5,-41,3,3,'#d87430');
  if(hit||toss){r(-6,-35,15,6,ink);r(-4,-34,11,2,cream);r(-1,-31,7,2,'#bc604b')}else{r(-8,-35,18,3,'#9b4739');r(-3,-34,12,3,'#e9794b');r(6,-36,7,2,'#a14c2b')}
  poly([[-20,-58],[-19,-64],[-12,-69],[5,-69],[16,-66],[23,-62],[22,-58],[13,-58],[6,-61],[-4,-60],[-10,-55],[-17,-55]],ink);
  poly([[-18,-59],[-17,-64],[-11,-67],[5,-67],[16,-64],[21,-61],[17,-60],[6,-63],[-5,-62],[-11,-58]],'#f7cf58');
  poly([[-16,-62],[-10,-66],[5,-66],[13,-64],[5,-64],[-6,-63],[-11,-60]],'#fff0a3');r(11,-61,9,2,'#ca8e38');
  // Orange snack dust, deliberately patterned rather than noisy.
  for(let i=0;i<51;i++){const xx=-18+(i*17%37),yy=-57+(i*11%39);if((yy>-41&&yy<-27&&Math.abs(xx)>9)||(yy<-50&&Math.abs(xx)>13)||yy>-24){r(xx,yy,i%3===0?2:1,i%3===0?2:1,i%3?'#ff8020':'#ffbd45')}}
  // Left glove and animated right arm. Windup, raised, release, follow-through.
  r(-29,-29,10,14,ink);r(-27,-28,7,10,'#3a4e67');r(-28,-21,10,7,cream);r(-28,-18,8,3,'#d0b69d');
  let arm=toss?[ [24,-31],[25,-43],[19,-58],[29,-48],[34,-30],[26,-27] ][Math.min(5,frame)]:attack?[33,-32]:[26,-24];
  poly([[18,-31],[24,-32],[arm[0]+3,arm[1]],[arm[0]+3,arm[1]+7],[arm[0]-5,arm[1]+7],[19,-19]],ink);
  poly([[20,-30],[24,-29],[arm[0]+1,arm[1]+1],[arm[0]-2,arm[1]+5],[20,-21]],'#384e68');
  r(arm[0]-5,arm[1]-4,11,9,ink);r(arm[0]-4,arm[1]-3,9,7,cream);r(arm[0]+2,arm[1]+1,3,3,'#d5bba6');
  if(toss&&frame<3){r(arm[0]-5,arm[1]-13,11,10,ink);r(arm[0]-4,arm[1]-12,9,8,'#c2783b');r(arm[0]-2,arm[1]-12,5,2,'#ffca75');r(arm[0]+3,arm[1]-15,2,4,'#ff5b32');r(arm[0]+5,arm[1]-16,2,2,'#fff19b')}
 }else{
  const h=tot?27:35,w=tot?11:15;
  r(-9,-10+step,5,9,ink);r(5,-10-step,5,9,ink);r(-8,-10+step,3,7,brown);r(6,-10-step,3,7,brown);shoe(-7,-1+step,tot?'#af3c55':'#347b87');shoe(8,-1-step,tot?'#af3c55':'#347b87');
  g.translate(hit?-2:0,bob+(hit?1:0));
  // Tots have a squared crispy shell; spuds have an asymmetric organic silhouette.
  const pts=tot?[[-w,-h],[-w+3,-h-4],[w-3,-h-4],[w,-h],[w,-11],[w-4,-7],[-w+3,-7],[-w,-11]]:[[-12,-h],[-4,-h-5],[7,-h-4],[14,-h+1],[17,-h+10],[15,-16],[10,-8],[-7,-7],[-15,-12],[-17,-22]];
  poly(pts,ink);
  const inner=pts.map(([xx,yy])=>[xx*.85,(yy+22)*.88-22]);poly(inner,tot?'#d18a30':'#b77b48');
  poly([[-w+3,-h+1],[-w+5,-h-1],[w/2,-h-1],[w-3,-h+5],[w-5,-18],[-w+3,-16]],tot?'#f2b83d':'#d9a373');
  for(let i=0;i<(tot?25:9);i++){let xx=-w+3+(i*7%(2*w-6)),yy=-h+4+(i*11%(h-15));r(xx,yy,tot?2:3,tot?2:2,i%3===0?'#84412e':i%3===1?'#ffda75':'#d1883b')}
  r(-w-6,-24,8,12,ink);r(-w-5,-23,6,10,tot?crust:brown);r(-w-7,-17,8,7,cream);
  r(-8,-29,7,7,ink);r(2,-29,7,7,ink);r(-7,-28,5,5,cream);r(3,-28,5,5,cream);r(-4,-27,2,4,ink);r(6,-27,2,4,ink);
  r(-9,-31,8,2,dark);r(2,-31,9,2,dark);r(-4,-17,10,3,ink);if(attack||hit)r(-3,-18,7,2,cream);
  if(!tot){r(-12,-h,24,5,'#5d3651');r(-10,-h,20,2,'#f3e4c0');r(7,-h+3,6,7,'#a23d59')}
  let a=attack?19+frame*2:13;r(w-2,-23,a-w+5,6,ink);r(w-1,-22,a-w+4,4,brown);r(a,-24,8,8,ink);r(a+1,-23,6,6,cream);
  if(attack){r(a+7,-24,6,4,'#fff0a3');r(a+12,-22,2,2,'#ffbe61')}
 }
 g.restore()
}
function potato(g,x,y,size=3,t=0){g.save();g.translate(Math.round(x),Math.round(y));g.scale(size,size);const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};r(-5,-4,10,8,ink);r(-4,-5,8,10,ink);r(-4,-3,8,6,'#cf8542');r(-3,-4,6,3,'#f9bc6c');r(-2,1,2,2,'#88472e');r(3,-1,1,2,'#9b512e');r(1,-7,2,3,'#3d352b');r(3+(t%2),-9,2,2,'#fff39b');r(1,-9,2,2,'#ff672a');g.restore()}
root.PotatoArt={sprite,potato}
})(typeof window==='object'?window:globalThis);
