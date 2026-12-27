const fs=require('fs'),vm=require('vm'),assert=require('assert');
const root=require('path').resolve(__dirname,'..');
const context={};vm.createContext(context);vm.runInContext(fs.readFileSync(root+'/mobile-layout.js','utf8'),context);
const calc=context.MobileLayout.calculate;
let cases=0;
for(const [w,h] of [[320,568],[375,550],[390,620],[393,720],[430,800],[844,350],[667,300],[568,280],[1024,768],[390,444],[932,430]])for(const mode of ["split","dock"])for(const room of [true,false])for(const count of [1,2,3,4])for(const all of [true,false])for(const safe of [{},{top:15,bottom:20,left:w>h?20:0,right:w>h?20:0}]){
 const a=calc(w,h,count,all,room,safe,mode);
 assert(a.gameY>=0&&(a.side?a.gameY+a.gameH<=a.dockY+a.pad+a.panel:a.gameY+a.gameH<=a.dockY)&&a.dockY+a.dockH<=a.height,JSON.stringify({w,h,count,all,a}));
 assert(a.gameW<=a.width&&Math.abs(a.gameW/a.gameH-16/9)<0.001);
 assert(a.dockH===2*a.pad+a.options+a.rows*(a.gap+a.panel));
 if(mode==="split"&&!a.side)assert(Math.abs(a.gameY+a.gameH-a.dockY+6)<1);
 if(a.side){assert(a.gameX>=a.flank+a.pad+5);assert(a.panel>=3*a.key+2*a.innerGap);assert(mode==="split")}else assert(a.panel===a.title+3*a.key+3*a.innerGap);
 assert((a.width-2*a.pad-(a.cols-1)*a.gap)/a.cols>=3*a.key+2*a.innerGap+3,'Dpad fit');
 cases++;
}
for(const p of ['index',...Array.from({length:7},(_,i)=>'LVL'+(i+1))]){
 const x=fs.readFileSync(root+'/'+p+'.html','utf8');assert(x.includes('mobile-layout.css?v=1.6.4'));assert(x.indexOf('mobile-layout.js?v=1.6.4')<x.indexOf('coop.js?v=1.6.4'));assert(!x.includes('id="arcade-mobile-lock"'));assert(/name="viewport"/.test(x));
}
console.log('PASS '+cases+' geometry cases and all 8 page integrations');
