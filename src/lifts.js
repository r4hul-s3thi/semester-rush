import * as T from '../vendor/three.module.min.js';
import {vehicle} from './vehicles.js';
import {auto} from './street.js';
import {audio} from './audio.js';
import {bend,bearing} from './course.js';
import {urban} from './routes.js';
const {sin,min,max,PI}=Math;
const {lerp,damp}=T.MathUtils;
const sat=x=>max(0,min(1,x));
function ease(x){x=sat(x);return x*x*(3-2*x)}
const $=id=>document.getElementById(id);
const firstOffers=[
 {kind:'bike',name:"Friend’s bike",hint:'Fast · dodge traffic',start:3,last:19,drop:55},
 {kind:'car',name:"Senior’s car",hint:'Safe · may get stuck',start:73,last:88,drop:133.5},
 {kind:'cycle',name:"Junior’s cycle",hint:'Tap to pedal',start:175,last:197,drop:237}
];
const pickups=[...firstOffers,
 {...firstOffers[2],start:317,last:337,drop:382},
 {...firstOffers[0],start:479,last:498,drop:519}
];
export function lifts(scene,fx,touch){
 const fleet=firstOffers.map(p=>vehicle(scene,p.kind));
 const queue=auto();scene.add(queue);
 const ui=$('lift'),button=$('rideButton'),anchor=new T.Vector3();
 let i,mode,age,side,selected,rig,gap,weight,hop,crank,energy,held,jam,wait,tail,exitX,hit,finishTilt,enterX;
 let startLane,approach,helperTime;
 const r={};
 const setMode=m=>{mode=m;age=0;held=-1};
 function reset(){
   for(const v of fleet)v.base.visible=false;
   ui.hidden=true;queue.visible=false;
   setMode('none');i=weight=hop=crank=energy=wait=finishTilt=0;
   selected=rig=null;jam=hit=false;
   Object.assign(r,{kind:'',active:false,locked:false,canQueue:false,car:false,power:0,cam:0,yaw:0,roll:0,count:0,vx:0,vd:0,near:false,offering:false,wide:false,autoLane:null});
 }
 function open(x){
   selected=pickups[i];rig=fleet[firstOffers.findIndex(p=>p.kind===selected.kind)];side=x>1.12?-1:1;
   const car=selected.kind==='car';
   gap=car?2.04:1.16;
   weight=energy=wait=hop=helperTime=finishTilt=0;jam=hit=false;
   enterX=max(-3.4,min(3.4,x+side*gap));
   setMode('offer');audio.sound(selected.kind+'Call',side*.6);
 }
 function dismount(crashed=false){
   if(mode==='off'||!r.active)return;
   setMode('off');hit=crashed;
   audio.sound(crashed?'skid':'off');
 }
 function pedal(){
   energy=sat(energy+.29);audio.sound('pedal');
 }
 function press(d){
   if(mode==='offer'&&d<=selected.last){
     startLane=r.vx;approach=r.vd-d;
     setMode('on');r.count++;r.kind=selected.kind;
     r.active=true;r.locked=true;r.car=r.kind==='car';
     energy=.43;audio.sound('board');audio.sound(r.kind+'Start');
     return;
   }
   if(mode!=='ride')return;
   if(r.kind==='cycle'){pedal();held=0}
   else dismount();
 }
 function release(){held=-1}
 function leave(x,d){
   setMode('leave');exitX=x;tail=d+.56;
   if(r.active){
     audio.sound('land');fx.burst(bend(d)+x,.15,-d,'dust',12);
   }
   r.kind='';r.active=r.locked=r.car=jam=false;weight=hop=0;
 }
 function step(dt,d,x,ready,grounded){
   if(!urban())return;
   age+=dt;
   if(mode==='none'&&i<pickups.length&&d>=pickups[i].start-3&&ready)open(x);
   if(!selected)return;
   if(mode==='offer'&&d>selected.last)leave(enterX-side*gap,d);
   const car=selected.kind==='car',bike=selected.kind==='bike';
   const duration=car?.66:.53;
   if(mode==='on'&&age>=duration){setMode('ride');audio.sound(car?'door':'lock')}
   if(mode==='ride'){
     if(held>=0)held+=dt;
     if(((d>=selected.drop||held>.46)&&grounded)||d>selected.drop+2)dismount();
   }
   if(mode==='off'&&age>=duration)leave(x,d);
   if(mode==='leave'&&(age>1.46||d>=pickups[i+1]?.start)){
     rig.base.visible=queue.visible=false;ui.hidden=true;
     selected=rig=null;setMode('none');i++;r.near=false;r.cam=r.yaw=r.roll=0;return;
   }
   const u=ease(age/duration);
   r.canQueue=(mode==='off'||(mode==='on'&&!car))&&age>duration-.32;
   weight=mode==='on'?u:mode==='off'?1-u:mode==='ride'?1:0;
   hop=mode==='on'||mode==='off'?sin(PI*u):0;
   r.locked=mode==='on'||mode==='off'||r.car;
   r.cam=weight;r.yaw=side*((car?.35:bike?.39:.32)*weight+.182*hop);
   r.autoLane=null;
   if(!r.active)return;
   energy=max(0,energy-dt*.62);
   if(car){
     if(d>=98&&wait<1.54&&mode==='ride'){
       if(!jam)audio.sound('jam');
       jam=true;wait+=dt;
     }else jam=false;
     // The driver queues behind a rickshaw and takes the gap beside the works.
     r.autoLane=lerp(.43,-1.63,ease((d-101)/14));
   }
   const cruise=car?(jam?0:15.8):bike?19.4:7.7+energy*9.1;
   r.power=lerp(9.3,cruise,weight);
   if(mode==='off')r.power=hit?3.2:8.2;
 }
 function frame(dt,t,x,d,pace,lean,height,duck,hero,stats){
   if(!selected)return;
   if(mode==='ride'&&stats.impact>.95&&!r.car)dismount(true);
   const car=selected.kind==='car',bike=selected.kind==='bike',cycle=selected.kind==='cycle';
   const out=mode==='leave',offer=mode==='offer';
   const pull=offer?1-ease(age/.41):0;
   if(offer)enterX=damp(enterX,max(-3.49,min(3.49,x+side*gap)),5,dt);
   const lane=offer?enterX:out?lerp(exitX+side*gap,side*(car?3.27:3.89),ease(age/.74)):
     lerp(mode==='on'?startLane:x+side*gap,x,weight*weight);
   if(out)tail+=dt*pace*(1-ease(age/.61));
   const m=out?tail:offer?d-pull*7.1+.56:d+(mode==='on'?approach:.56)*(1-weight);
   const v=rig.base;
   v.visible=m>d-3.8;
   r.vx=lane;r.vd=m;r.near=v.visible;r.offering=offer;r.wide=car;
   v.position.set(lane+bend(m),0,-m);
   const angular=out?-side*.29*sin(PI*sat(age/.8)):offer?side*.09*pull:-lean*.14*weight;
   v.rotation.y=-bearing(m)+angular;
   const actual=out?pace*(1-ease(age/.61)):pace;
   crank-=dt*actual*.74;
   const tilt=(car?.037:.26)*lean*weight;
   r.roll=-tilt*.29;
   const rise=height*weight;
   const pitch=ridePitch(rise,dt);
   if(!offer)helperTime+=dt;
   rig.animate(t,actual,dt,tilt,crank,hop,rise,pitch,side,helperTime);
   if(car){
     queue.visible=r.car&&d<106&&mode!=='off';
     if(queue.visible){
       const move=ease((wait-1.06)/.48);
       queue.position.set(bend(104)+.41+move*3.03,0,-104-move*1.8);
       queue.rotation.y=PI-bearing(104)-.83*sin(PI*move);
     }
   }
   if(!r.active)return;
   const seatX=car?-.421*side:0,seatZ=car?0:bike?.517:.165;
   anchor.set(seatX,0,seatZ).applyEuler(rig.body.rotation).add(rig.body.position).applyEuler(v.rotation).add(v.position);
   // Travel with the vehicle but describe a separate arc from the running foot.
   const baseY=hero.root.position.y;
   hero.root.position.lerp(anchor,weight);
   hero.root.position.y+=hop*(car?.336:.454)+baseY*weight*(1-weight);
   hero.root.rotation.y=lerp(hero.root.rotation.y,v.rotation.y,weight);
   hero.root.rotation.z=rig.body.rotation.z*weight;
   hero.root.rotation.x=pitch*weight;
   hero.contact.visible=weight<.56;
   hero.sit(selected.kind,weight,crank,tilt,duck,side*hop);
   if(jam&&sin(t*49)>.56)fx.burst(lane+bend(m)-.67,.27,-m+1.951,'dust',1);
 }
 function ridePitch(h,dt){
   const target=h>.01?max(-.23,min(.23,(h-finishTilt)/max(.001,dt)*.039)):0;
   finishTilt=h;return target;
 }
 function display(pace,d,ready){
   const offer=mode==='offer',mounted=mode==='ride',cycle=r.kind==='cycle';
   ui.hidden=!selected||mode==='leave'||(offer&&(!ready||d<selected.start||age<.18));
   if(ui.hidden)return;
   const pct=offer?1-(d-selected.start)/(selected.last-selected.start):cycle?energy:(selected.drop-d)/(selected.drop-selected.start);
   ui.dataset.kind=selected.kind;
   ui.classList.toggle('offer',offer);
   ui.style.setProperty('--level',sat(pct));
   $('rideName').textContent=jam?'Traffic jam!':selected.name;
   $('rideInfo').textContent=offer?selected.hint:mode==='on'?'Hop on!':mode==='off'?(hit?'Wipeout!':'Hop off!'):jam?'Patience, junior…':Math.round(pace*3.6)+' km/h  ·  '+max(0,Math.ceil(selected.drop-d))+' m left';
   $('rideKey').textContent=touch?'':'E';
   $('rideLabel').textContent=offer?'Take lift':cycle?'Pedal':'Hop off';
   button.hidden=!offer&&(!mounted||(!cycle&&!ready));
   $('holdExit').hidden=!cycle||!mounted;
   button.classList.toggle('pumping',held>=0);
 }
 Object.assign(r,{reset,press,release,step,frame,display,dismount});
 reset();return r;
}
