// Original arcade flag interpretations, state symbols and recycled game sprites.
window.StateArt=(()=>{
const states=[
 {id:'TX',name:'TEXAS',motto:'FRIENDSHIP',bird:'NORTHERN MOCKINGBIRD',nickname:'LONE STAR STATE',colors:['#153d85','#f4f0e1','#c93435'],birdColor:'#aeb8c3',mark:'STAR',scene:'DESERT'},
 {id:'IL',name:'ILLINOIS',motto:'STATE SOVEREIGNTY, NATIONAL UNION',bird:'NORTHERN CARDINAL',nickname:'PRAIRIE STATE',colors:['#e8e8db','#263d6e','#ca343d'],birdColor:'#ed4849',mark:'EAGLE',scene:'SKYLINE'},
 {id:'NC',name:'NORTH CAROLINA',motto:'ESSE QUAM VIDERI',bird:'NORTHERN CARDINAL',nickname:'TAR HEEL STATE',colors:['#152a64','#e5e8e6','#d8403f'],birdColor:'#e84141',mark:'STAR',scene:'BLUE RIDGE'},
 {id:'ID',name:'IDAHO',motto:'ESTO PERPETUA',bird:'MOUNTAIN BLUEBIRD',nickname:'GEM STATE',colors:['#203e77','#e2bb64','#4f9d64'],birdColor:'#5bb6e7',mark:'GEM',scene:'MOUNTAINS'},
 {id:'CA',name:'CALIFORNIA',motto:'EUREKA',bird:'CALIFORNIA QUAIL',nickname:'GOLDEN STATE',colors:['#f1e9d9','#ad392c','#88613d'],birdColor:'#84899e',mark:'BEAR',scene:'PACIFIC'},
 {id:'CO',name:'COLORADO',motto:'NIL SINE NUMINE',bird:'LARK BUNTING',nickname:'CENTENNIAL STATE',colors:['#2450a1','#f6ce42','#c93841'],birdColor:'#424950',mark:'C',scene:'MOUNTAINS'},
 {id:'NY',name:'NEW YORK',motto:'EXCELSIOR',bird:'EASTERN BLUEBIRD',nickname:'EMPIRE STATE',colors:['#193b77','#efd04d','#73a4d5'],birdColor:'#559cd8',mark:'EAGLE',scene:'SKYLINE'},
 {id:'OR',name:'OREGON',motto:'ALIS VOLAT PROPRIIS',bird:'WESTERN MEADOWLARK',nickname:'BEAVER STATE',colors:['#213870','#e8c64b','#5c8d5d'],birdColor:'#efce49',mark:'BEAVER',scene:'FOREST'}
];
const get=id=>states.find(s=>s.id===id)||states[0],pick=()=>states[Math.floor(Math.random()*states.length)].id;
const r=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))};
function poly(g,p,c){g.fillStyle=c;g.beginPath();g.moveTo(...p[0]);p.slice(1).forEach(a=>g.lineTo(...a));g.closePath();g.fill()}
function star(g,x,y,rad,c){let p=[];for(let i=0;i<10;i++){let a=i*Math.PI/5-Math.PI/2,rr=i%2?rad*.4:rad;p.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr])}poly(g,p,c)}
function label(g,s,x,y,size,c='#fff',align='center'){g.fillStyle='#0c1229';g.font='bold '+size+'px monospace';g.textAlign=align;g.fillText(s,x+1,y+1);g.fillStyle=c;g.fillText(s,x,y)}
function seal(g,s,x,y,k){g.save();g.translate(x,y);g.scale(k,k);r(g,-12,-12,24,24,'#e9c15a');r(g,-10,-10,20,20,'#244369');r(g,-7,1,14,7,'#49845e');r(g,-6,-7,12,8,'#86c9e3');r(g,-2,-5,4,11,'#ffdc71');poly(g,[[-9,-5],[-2,-1],[0,-7],[2,-1],[9,-5],[4,3],[-4,3]],'#e9c879');r(g,-3,6,6,2,'#fff6cc');g.restore()}
function flag(g,id,x,y,w,h,phase=0){const s=get(id),[a,b,c]=s.colors;g.save();g.translate(x,y);g.scale(w/90,h/54);r(g,0,0,90,54,'#10162b');r(g,1,1,88,52,a);
 if(id==='TX'||id==='NC'){r(g,30,1,59,26,id==='TX'?'#f6f2e8':'#c93538');r(g,30,27,59,26,id==='TX'?'#ca343a':'#f6f2e8');star(g,15,27,12,'#fff9e8');if(id==='NC'){r(g,4,6,22,3,'#e8c566');r(g,4,45,22,3,'#e8c566')}}
 if(id==='CO'){r(g,1,19,88,17,'#fff4da');g.fillStyle='#cf3542';g.beginPath();g.arc(46,27,19,.4,Math.PI*2-.4);g.lineTo(46,27);g.fill();g.fillStyle='#f3cc45';g.beginPath();g.arc(46,27,10,0,Math.PI*2);g.fill()}
 if(id==='CA'){r(g,1,1,88,52,'#f7f1df');r(g,1,45,88,8,'#c63a36');star(g,12,10,6,'#c63a36');r(g,25,31,44,3,'#5f904e');r(g,33,20,29,11,'#855739');r(g,60,18,12,10,'#855739');r(g,35,30,5,7,'#855739');r(g,55,30,5,7,'#855739');r(g,65,15,5,5,'#855739');label(g,'CALIFORNIA',45,43,7,'#342c22')}
 if(['IL','ID','NY','OR'].includes(id)){if(id==='IL')r(g,1,1,88,52,'#eee9d9');seal(g,s,45,25,1.4);if(id==='IL')label(g,'ILLINOIS',45,48,8,'#23335c');if(id==='ID')label(g,'STATE OF IDAHO',45,49,6,'#f5c95a');if(id==='NY')label(g,'EXCELSIOR',45,47,7,'#e9c15a');if(id==='OR'){label(g,'STATE OF OREGON',45,8,7,'#e9c15a');label(g,'1859',45,49,7,'#e9c15a')}}
 g.restore()}
function bird(g,s,x,y,scale=1){g.save();g.translate(x,y);g.scale(scale,scale);let c=s.birdColor;r(g,-18,4,15,5,'#101b31');r(g,-10,-5,24,14,c);r(g,-5,3,15,6,s.id==='NY'?'#d98148':s.id==='OR'?'#eed24a':'#dfe3dc');r(g,9,-13,14,16,c);r(g,20,-6,7,3,'#e5a34a');r(g,17,-10,3,3,'#0c1222');r(g,0,-1,10,9,'#343b52');if(['NC','IL'].includes(s.id))poly(g,[[8,-13],[15,-23],[18,-13]],c);if(s.id==='CA'){r(g,15,-18,3,8,'#233044');r(g,16,-19,7,4,'#233044')}if(s.id==='OR')r(g,8,-2,8,4,'#37362c');r(g,0,9,2,7,'#c78c50');r(g,9,9,2,7,'#c78c50');g.restore()}
function arena(g,camera,t,id,gate){const s=get(id),[a,b,c]=s.colors;g.save();g.scale(2,2);const m=(x,n)=>((x%n)+n)%n;
 r(g,0,0,480,270,'#131b38');r(g,0,38,480,145,'#252b46');
 // Flag banners, regional mural panels and air hockey tables.
 for(let i=-1;i<5;i++){let x=i*170-m(camera*.22,170);r(g,x+7,42,156,128,'#0d172c');r(g,x+10,45,150,122,a);r(g,x+14,48,142,74,'#283e62');r(g,x+14,81,142,41,'#526a82');
  if(s.scene==='SKYLINE'){for(let n=0;n<9;n++){let xx=x+16+n*15,hh=12+((n*17+id.charCodeAt(0))%43);r(g,xx,121-hh,13,hh,'#263451');for(let yy=124-hh;yy<118;yy+=8)r(g,xx+3,yy,3,3,'#edce81')}}
  else if(s.scene==='PACIFIC'){r(g,x+14,82,142,40,'#3e91a3');r(g,x+14,110,142,12,'#d4ad78');for(let n=0;n<4;n++){r(g,x+25+n*32,78,3,32,'#75543d');r(g,x+18+n*32,76,17,5,'#508167')}}
  else if(s.scene==='DESERT'){r(g,x+14,94,142,28,'#b57958');for(let n=0;n<5;n++){r(g,x+18+n*30,88,4,24,'#54836b');r(g,x+14+n*30,95,12,4,'#54836b')}}
  else {for(let n=0;n<4;n++){let xx=x+12+n*42;poly(g,[[xx,122],[xx+22,60+(n%2)*15],[xx+47,122]],'#627c91');poly(g,[[xx+14,82],[xx+22,60+(n%2)*15],[xx+30,83]],'#dce7e7')}if(s.scene==='FOREST'||s.scene==='BLUE RIDGE'){for(let n=0;n<10;n++)poly(g,[[x+14+n*14,122],[x+21+n*14,93],[x+28+n*14,122]],'#345b52')}}
  flag(g,id,x+21,52,63,38);bird(g,s,x+121,75,.8);label(g,s.bird,x+85,116,6,'#fff0b7');
  r(g,x+10,124,150,24,'#101a31');label(g,s.nickname,x+85,134,8,'#ffe58b');label(g,s.motto,x+85,144,s.motto.length>25?5:7,'#e5eff6');
  for(let n=0;n<2;n++){let xx=x+20+n*76;r(g,xx,153,58,5,b);r(g,xx+3,158,52,14,'#33475c');r(g,xx+7,171,5,11,'#62748d');r(g,xx+46,171,5,11,'#62748d');r(g,xx+12,154,34,2,c)}
 }
 r(g,0,183,480,4,b);r(g,0,187,480,83,'#242e43');for(let y=197;y<270;y+=15){r(g,0,y,480,1,'#40506c');for(let x=-50;x<540;x+=45)r(g,x-m(camera*.5,45)+(y%2)*22,y,1,15,'#3c4b64')}
 for(let x=-60;x<550;x+=80){let xx=x-m(camera*.5,80);r(g,xx,264,35,3,a);r(g,xx+35,264,35,3,c)}
 if(gate!=null){const x=(gate-camera)/2;if(x>0&&x<480){for(let y=190;y<263;y+=11)r(g,x-2,y,4,8,'#ffd96b');label(g,'CLEAR WAVE',x,194,7,'#ffe58b')}}g.restore()}
const atlases=[null,...[1,2,3].map(n=>{const i=new Image();i.src='state-atlas-'+n+'.png';return i})];
const types={coach:[1,0],rules:[1,1],champ:[1,2],robbin1:[2,0],robbin2:[2,1],robbin3:[2,2],billy1:[3,0],billy2:[3,1],statechamp:[1,3],statecaptain:[3,1]};
function enemy(g,a,x,y,t,id){const s=get(id),boss=a.type.startsWith('state'),spec=types[a.type];r(g,x-26,y-3,52,6,'#12182888');const anim=a.hit>0?'hurt':a.throwWindup>0?'throw':a.attack>0?'attack':'walk';
 if(spec&&atlases[spec[0]].complete&&atlases[spec[0]].naturalWidth){let [n,col]=spec,frame=a.hit?3:a.attack||a.throwWindup?2:1,scale=boss?1:.86;g.save();g.translate(x,y);g.scale((a.face<0?-1:1)*scale,scale);if(n===1)g.drawImage(atlases[n],Math.floor(t/8)%4*240,(col*4+frame)*200,240,200,-116,-184,240,200);else g.drawImage(atlases[n],col*320,(a.hit?2:a.attack||a.throwWindup?1:0)*240,320,240,-150,-210,320,240);g.restore()}
 else if(['tot','spud'].includes(a.type))PotatoArt.sprite(g,a.type,anim,Math.floor(t/8)%4,x,y,2.5,a.face<0);
 else if(['crew1','crew2'].includes(a.type))PhotonArt.sprite(g,a.type,anim,Math.floor(t/8)%4,x,y,1.35,a.face<0);
 else PhotonArt.sprite(g,'crew1',anim,Math.floor(t/8)%4,x,y,1.5,a.face<0);
 // Visible state-colored headband and a little flag badge on every enemy.
 const height=boss?114:a.type==='tot'?74:a.type==='spud'?94:108; r(g,x-15,y-height+12,30,6,s.colors[0]);r(g,x-15,y-height+12,30,2,s.colors[2]);flag(g,id,x+11,y-height+20,22,14);
 if(a.guard>0){g.strokeStyle='#77e5ff';g.lineWidth=3;g.strokeRect(x-31,y-height+8,62,height-8);label(g,'BLOCK',x,y-height-4,10,'#a8f5ff')}
 if(a.throwWindup>0){label(g,'!',x,y-height-10,18,'#ffe787');r(g,x+25,y-53,9,9,'#ffb14a')}
 if(a.hp<a.max){r(g,x-25,y-height-18,50,5,'#321d36');r(g,x-24,y-height-17,48*Math.max(0,a.hp)/a.max,3,'#f7ce74')}
}
return {states,get,pick,flag,bird,arena,enemy};
})();
