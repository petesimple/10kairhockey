/* Explicit URL-only sandbox. Never use the normal run or character save keys. */
(function(root){
 const TOKEN='invincibleairhockeytest101',q=new URLSearchParams(location.search);
 const active=q.get('test')===TOKEN||q.get('')===TOKEN;
 const key=k=>active?k+'_qa':k;
 function link(path){
  if(!active)return path;
  const [base,hash]=String(path).split('#',2),i=base.indexOf('?'),route=i<0?base:base.slice(0,i),params=new URLSearchParams(i<0?'':base.slice(i+1));
  params.set('test',TOKEN);
  return route+'?'+params.toString()+(hash===undefined?'':'#'+hash);
 }
 const mallets=['standard','upgraded','golden','creamy'],familiars=['','puckling','birdie','mite'];
 function read(k,values,def){try{const v=sessionStorage.getItem('10k-qa-'+k);return values.includes(v)?v:def}catch{return def}}
 let mallet=read('mallet',mallets,'creamy'),familiar=read('familiar',familiars,'puckling');
 function cycle(k){if(!active)return;const values=k==='mallet'?mallets:familiars,old=k==='mallet'?mallet:familiar,v=values[(values.indexOf(old)+1)%values.length];if(k==='mallet')mallet=v;else familiar=v;try{sessionStorage.setItem('10k-qa-'+k,v)}catch{}}
 const protectedPlayer=p=>active&&p?.id===1;
 function equip(p){
  if(!protectedPlayer(p))return p;
  Object.assign(p,{hp:100,lives:3,continues:3,freeze:0,upgrade:mallet==='standard'?0:3,zig:true,energy:true,golden:mallet==='golden',creamy:mallet==='creamy',familiar});
  return p;
 }
 function player(){return equip({id:1,name:'Barb',profileId:'qa-barb',coins:0,score:0,hp:100,upgrade:3,pad:null,padId:''})}
 function clears(list=[]){return active?[...new Set([1,2,3,4,5,6,...list])].sort():list}
 const labels={standard:'STANDARD',upgraded:'UPGRADED',golden:'GOLDEN',creamy:'CREAMY HIGHTOP','':'NONE',puckling:'PUCKLING',birdie:'BIRDIE',mite:'MITE'};
 root.GameTest={active,key,link,equip,player,clears,protectedPlayer,cycle,mallet:()=>labels[mallet],familiar:()=>labels[familiar]};
 if(active&&typeof document!=='undefined'){document.title='[QA] '+(document.title||'10K HOURS');}
})(window);
