/* Fixed 60 Hz simulation clock: never discard fractional frame time. */
window.ArcadeMotion=(()=>{
 const step=1000/60,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function clock(){let last=null,carry=0;return {tick(ts,active,fn){if(last===null){last=ts;carry=step}else{carry+=clamp(ts-last,0,step*4);last=ts}
 if(!active){carry=0;return 0}let n=0;while(carry+0.001>=step&&n<4){carry=Math.max(0,carry-step);fn();n++}return n}}}
 function camera(current,live,width=3000){if(!live.length)return current;const xs=live.map(p=>p.x),lo=Math.min(...xs),hi=Math.max(...xs),target=clamp((lo+hi)/2-480,0,width-960);
 // Ease motion while respecting the entire living party. Never pull a teammate forward.
 const min=clamp(hi-920,0,width-960),max=clamp(lo-40,0,width-960);
 return min<=max?clamp(current+(target-current)*.22,min,max):target
 }
 return {clock,camera};
})();
