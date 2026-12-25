import * as T from '../vendor/three.module.min.js';
import {model,auto,arch,shadow} from './street.js';
import {student} from './runner.js';
import {audio} from './audio.js';
const {PI,sin,cos,max,min,abs,hypot}=Math;
const $=id=>document.getElementById(id);
export function security(scene,touch){
 const checkpoint=195,officer=student(6),cap=model(),gate=arch();
 gate.position.z=-201;scene.add(gate);
 cap.tube(0x1e304a,0,.282,0,.25,.179,.25);
 cap.tube(0xba975f,0,.314,0,.268,.106,.269);
 cap.oval(0x172034,0,.216,-.158,.24,.035,.183);
 cap.oval(0xffb817,0,.281,-.253,.046,.049,.018);
 cap.oval(0x232337,0,.082,-.151,.084,.022,.019);
 officer.mesh.skeleton.getBoneByName('head').add(cap.bake());
 scene.add(officer.root);shadow(officer.root,0,0,1.55,1.6);
 const shack=model();
 for(const s of [-1,1]){
   shack.box(0x19314a,5.62*s,1.52,0,2.21,3.05,3.41);
   shack.box(0x65aaca,5.62*s,1.827,0,2.22,1.24,3.44);
   shack.box(0xf0b123,s*5.62,3.22,0,2.61,.29,3.91);
   shack.sign('SECURITY','#18294d','#ffdc47',s*5.62,2.79,1.721,2.18,.62);
   shack.box(0xfff1c3,4.38*s,.74,0,.2,1.45,.2);
   for(let j=0;j<7;j++)shack.box(j%2?0xd43727:0xffedcc,s*(4.28-j*.312),1.28,0,.314,.174,.16);
 }
 shack.root.position.z=-198;scene.add(shack.bake());
 const cover=[[-2.85,166],[2.84,181]];
 for(const [x,d] of cover){
   const a=auto();a.position.set(x,0,-d);a.rotation.y=PI;scene.add(a);
   const label=model();label.sign('COVER','#092e52','#ffe26a',0,.929,-1.07,1.22,.43,PI);a.add(label.bake());
 }
 const group=[2,3,4,5].map(index=>{const r=student(index);scene.add(r.root);shadow(r.root,0,0,1.41,1.56);return r});
 const mesh=new T.BufferGeometry(),pts=new Float32Array(3*3*42);mesh.setAttribute('position',new T.BufferAttribute(pts,3));
 const cone=new T.Mesh(mesh,new T.MeshBasicMaterial({transparent:true,opacity:.39,color:0xffb20c,side:T.DoubleSide,depthWrite:false}));
 cone.frustumCulled=false;scene.add(cone);
 const note=new T.Mesh(new T.IcosahedronGeometry(.125),new T.MeshBasicMaterial({color:0xfff2de}));scene.add(note);
 const ui=$('security'),button=$('stealth'),g={};
 let gaze,groupD,panic,delay,safe,distraction,paperX,paperD,focus,escaped,catchUp,clock;
 function reset(){
   Object.assign(g,{action:'',alert:0,hidden:false,caught:false,detained:false,blend:false,active:false,sneak:0,used:false,chase:false});
   gaze=panic=delay=safe=distraction=catchUp=clock=0;groupD=151;escaped=false;focus=1;
   cone.visible=note.visible=false;ui.hidden=true;
 }
 function act(x,d){
   if(!g.active||!g.action||g.caught)return;
   if(g.action==='hide'||g.hidden){g.hidden=!g.hidden;audio.sound('paper')}
   else if(g.action==='blend'){g.blend=!g.blend;audio.sound('clear')}
   else if(!g.used){
     g.used=true;paperX=x;paperD=d;focus=x>0?-1:1;distraction=4.78;
     audio.sound('paper');
   }
 }
 function step(dt,x,d,sprint,stats,others){
   clock+=dt;
   const missing=3-stats.items;
   const gx=sin(clock*.97)*1.054;
   const gd=checkpoint-d;
   const inCover=cover.some(([u,m])=>abs(u-x)<1.25&&m-d>.9&&m-d<8.4);
   const pack=abs(x+.45)<1.54&&abs(groupD-d)<3.83||others.some(r=>abs(r.travel-d)<1.84&&abs(r.x-x)<1.15);
   if(d<146)groupD=d+2.4;else groupD+=dt*5.12;
   if(!inCover||sprint)g.hidden=false;
   if(!pack||sprint)g.blend=false;
   if(d>199&&!g.caught)escaped=true;
   g.active=d>=136&&d<=200&&!g.caught&&!escaped;
   if(g.active){
     g.action=g.hidden?'leave':inCover?'hide':pack&&!sprint?'blend':!g.used?'throw':'';
     if(g.blend)g.action='blend';
   }else{g.hidden=g.blend=false;g.action=''}
   const distracted=distraction>0;distraction=max(0,distraction-dt);
   const toss=min(1,(4.78-distraction)/.69);
   note.visible=distracted&&toss<1;
   if(note.visible)note.position.set(paperX+(focus*4.47-paperX)*toss,1.54*(1-toss)+sin(PI*toss)*3.5,-paperD-(checkpoint+5-paperD)*toss);
   if(distracted&&distraction<=4.09&&distraction+dt>4.09)audio.sound('lock',focus);
   const aim=distracted?focus*1.83:.89*sin(clock*1.46)+.18*sin(clock*2.1);
   gaze=T.MathUtils.damp(gaze,aim,6,dt);
   const half=.41+missing*.054,reach=32+3*missing;
   cone.visible=!g.caught&&!escaped&&gd<104;
   if(cone.visible){
     const ray=a=>{
       const u=sin(a),v=cos(a);let reach2=reach;
       if(abs(u)>.001)reach2=min(reach2,(Math.sign(u)*4.47-gx)/u);
       for(const [cx,m] of cover){
         const z=checkpoint-m;if(v>.01&&abs(gx+u*z/v-cx)<.96)reach2=min(reach2,z/v);
       }
       return [gx+reach2*u,.036,-checkpoint+reach2*v];
     };
     for(let j=0;j<42;j++){
       const a=gaze-half+half*2*j/42;pts.set([gx,.036,-checkpoint,...ray(a),...ray(a+2*half/42)],j*9);
     }
     mesh.attributes.position.needsUpdate=true;
   }
   const blocked=cover.some(([u,m])=>m>d&&abs(gx+(x-gx)*(checkpoint-m)/gd-u)<.96);
   const sight=!blocked&&gd>=0&&gd<reach&&abs(Math.atan2(x-gx,gd)-gaze)<half;
   const heard=sprint&&hypot(gd,x-gx)<13+missing*2.5;
   const exposed=g.active&&!g.blend&&!g.hidden&&!distracted;
   const seen=exposed&&(sight||heard);
   if(g.active)g.alert=max(0,min(1,g.alert+dt*(seen?(sight?.89:.54)+missing*.15:-.61)));
   if(g.alert>=1&&!g.caught){
     g.caught=g.chase=true;g.active=false;delay=1.16;audio.sound('whistle');
     stats.chain=0;panic=0;
   }
   cone.material.color.set(distracted?0x3bfaff:seen?0xff2f18:0xffa20b);
   let px=gx,pd=checkpoint,turn=PI+gaze,run=0;
   if(g.caught&&!escaped){
     if(delay>0){delay=max(0,delay-dt);officer.flag(1,1,clock)}
     else{
       panic+=dt;
       if(sprint&&stats.stun<.24)catchUp+=dt;else catchUp=max(0,catchUp-.21*dt);
       if(catchUp>2.14){escaped=true;g.chase=false}
       if(!escaped&&panic>7.4)g.detained=true;
       const u=min(1,panic*1.47);
       pd=T.MathUtils.lerp(checkpoint,d-1.3-catchUp*.45,u);
       px=T.MathUtils.lerp(gx,x+(x>0?-1:1)*1.12,u);
       turn=PI*(1-u);run=u;
     }
   }
   officer.root.visible=!escaped||(!g.caught&&d<201);
   officer.root.position.set(px,0,-pd);officer.root.rotation.y=turn;
   officer.pose(clock*(run?15:3),run,run,0,0,0);if(seen||delay>0)officer.flag(1,1,clock);
   for(const [j,r] of group.entries()){
     const z=groupD-Math.floor(j/2)*2.2,gap=z-d;
     r.root.visible=d>75&&gap>-9.5&&gap<115&&z<245;
     r.root.position.set(-.45+(j%2?1:-1)*(.82+j*.07),0,-z);
     r.pose(clock*9+j,1,0,0,0,0);
   }
   g.sneak=T.MathUtils.damp(g.sneak,g.active&&!sprint&&!g.blend?1:0,9,dt);
   if(escaped)safe+=dt;
   ui.hidden=!(g.active||g.chase||escaped&&safe<2.2);
   if(!ui.hidden){
     const message=escaped?(g.caught?'Chase over!':'Past security!'):delay>0?'ID dikhao! Principal ke paas chalo!':g.chase?'Sprint to escape!':g.hidden?'Hidden behind auto':g.blend?'Blending in':distracted?'Guard distracted':seen?(heard?'He heard you!':'Spotted!'):missing?'Missing '+missing+' • Extra checks':'Stay outside the cone';
     $('sense').textContent=escaped?'IIT MAHURA  •  '+message:message;
     $('suspicion').style.width=100*(escaped?0:g.chase?1-catchUp/2.14:g.alert)+'%';
     button.hidden=!g.active||!g.action;
     if(!button.hidden)button.textContent=(touch?'':'E  ·  ')+({throw:'Throw paper',hide:'Hide',leave:'Leave cover',blend:g.blend?'Leave group':'Blend in'})[g.action];
   }
   if(delay>0||g.hidden)return 0;
   return g.blend?5.12:g.active&&!sprint?3.65:null;
 }
 // Guide passing students around the parked autos, keeping both hiding spots accessible.
 function pass(x,d){
   for(const [u,m] of cover)if(m-d<3.3&&m-d>-1.65&&x*Math.sign(u)>1.5)return Math.sign(u)*1.5;
   return x;
 }
 reset();return Object.assign(g,{step,act,reset,pass});
}
