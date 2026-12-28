/* Independent arcade credits. A continue grants a fresh set of 3 lives. */
(function(root){
 const MAX=3;
 const count=v=>v===null||v===undefined||v===''||!Number.isFinite(Number(v))?MAX:Math.max(0,Math.min(MAX,Math.trunc(Number(v))));
 function normalize(p){p.lives=count(p.lives);p.continues=count(p.continues);if(p.lives===0)p.hp=0;return p}
 const eligible=p=>p.hp<=0&&p.lives===0&&p.continues>0;
 function revive(p){Object.assign(p,{hp:100,inv:120,freeze:0,z:0,vz:0,land:0,cd:0,shot:0,atk:0,dodge:0,guarding:false,guardHeld:false,parryWindow:0,parryCD:0,guardFX:0,jumpHeld:false,continueArmed:false})}
 function resolve(players,notify){
  for(const p of players){normalize(p);if(p.hp>0||p.lives===0)continue;
   p.lives--;p.continueArmed=false;
   if(p.lives>0){revive(p);notify(p,'life')}else{p.guarding=false;notify(p,'down')}
  }
 }
 function spend(p,notify){if(!p||!eligible(p))return false;p.continues--;p.lives=MAX;revive(p);notify(p,'continue');return true}
 function poll(players,controls,notify){
  for(const p of players){if(!eligible(p))continue;
   if(!controls.held(p,6))p.continueArmed=true;
   else if(p.continueArmed)spend(p,notify)
  }
 }
 function first(players){return players.find(eligible)}
 root.LifeSystem={MAX,count,normalize,resolve,spend,poll,first,eligible};
})(window);
