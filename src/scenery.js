import * as T from '../vendor/three.module.min.js';
import {model,person} from './street.js';
import {bend,bearing} from './course.js';
import {level,distance,floorAt} from './routes.js';
const navy=0x142741,cream=0xffebbf,teal=0x126c83,gold=0xffb71d,oak=0xb96835,green=0x176452;
const {sin,cos,PI}=Math;
function install(scene,b,d){
 const o=b.bake();o.position.set(bend(d),floorAt(d),-d);o.rotation.y=-bearing(d);scene.add(o);return o;
}
function tileHall(scene){
 const exam=level===4;
 function desk(b,x,z){
   b.box(oak,x,.75,z,1.72,.1,.68);
   b.box(0x884225,x,.561,z-.24,1.65,.32,.08);
   for(const s of [-1,1]){
     b.box(navy,x+.722*s,.355,z,.065,.7,.54);
     b.box(navy,x+.235*s,.22,z+.68,.042,.44,.41);
   }
   b.box(teal,x,.427,z+.68,.57,.08,.526);
   b.box(teal,x,.683,z+.928,.57,.51,.062);
   b.box(0xfffdfa,x,.808,z,.38,.01,.455,0,.21);
   b.box(navy,x+.257,.817,z,.022,.026,.239,0,-.14);
 }
 for(let d=-12;d<distance+12;d+=4){
   const b=model(),roof=!exam&&d>=100&&d<=236,open=!exam&&d>=328;
   const step=!exam&&((d>=100&&d<=112)||(d>=224&&d<=236));
   const h=floorAt(d);
   if(step){
     for(let j=0;j<10;j++){
       const local=j*.4-1.8,rise=floorAt(d+local)-h;
       b.box(0xeec28a,0,rise-.17,-local,9.48,.34,.401);
       b.box(teal,0,rise+.005,-local+.17,9.42,.01,.043);
     }
   }else{
     b.box(roof?0xcb8271:exam?0xd0bd9b:0xe5cfaf,0,-.123,0,9.48,.241,4.006);
     for(let j=0;j<4;j++)b.box(0xa8937f,0,0,j-1.99,9.45,.003,.019);
     for(let j=-4;j<5;j++)b.box(0xa8937f,j,0,0,.019,.003,4);
     for(const s of [-1,1]){
       b.box(exam?green:teal,s*3.95,.002,0,.21,.007,4);
       b.box(cream,s*3.76,.002,0,.059,.007,4);
       if(!roof&&!open&&d%8===0)for(let j=0;j<6;j++)b.box(0xffe5aa,s*(2.24+j*.29),.007,-.33+j*.163,.238,.002,1.27,0,.49);
     }
   }
   if(!open&&!roof){
     b.box(exam?0xffe3b5:cream,0,5.72,0,9.81,.26,4);
     b.box(0xc6a78b,0,5.448,1.92,9.7,.35,.169);
     for(const s of [-1,1]){
       b.box(navy,s*2,5.43,0,.45,.159,2.22);
       b.box(0xfffbd5,s*2,5.336,0,.374,.06,2.16);
     }
   }
   for(const s of [-1,1]){
     if(open)continue;
     const c=exam?green:teal;
     b.box(roof?0xa13f2e:c,s*4.72,.5,0,.234,1.26,4.002);
     b.box(cream,s*4.72,1.192,0,.369,.108,4.002);
     if(roof){
       if(d%8===0){
         b.tube(navy,s*4.69,1.66,0,.036,3.32,.036);
         for(let k=0;k<2;k++)b.box(chalk(k,d),s*4.675,2.26,k*1.46-1.2,.078,1.35,1.16);
       }
       continue;
     }
     b.box(cream,s*4.71,2.8,1.84,.38,5.66,.27);
     if(!exam&&s<0){
       b.box(cream,s*4.76,3.33,0,.222,4.6,4.01);
       b.box(navy,s*4.53,1.57,0,.171,3.14,1.94);
       b.box(d%8?0xde6634:0xdcb269,s*4.412,1.49,0,.084,2.94,1.73);
       b.box(cream,s*4.34,1.26,.583,.076,.09,.275);
       b.sign('B '+String(100+Math.abs(d/4)),'#12253b','#fff5d3',s*4.338,2.256,0,.872,.422,PI/2);
     }else{
       b.box(teal,s*4.76,4.79,0,.217,1.6,4.01);
       for(let i=-1;i<=1;i++)b.box(navy,s*4.67,2.57,i*1.05,.076,2.78,.048);
       b.box(navy,s*4.66,3.285,0,.088,.059,3.96);
     }
     if(exam&&d>5&&d<distance-4)desk(b,s*3.74,0);
     if(!exam&&d%12===0&&s===1){
       b.box(0x882d28,s*4.49,.62,0,.286,1.21,1.89);
       for(let i=-2;i<=2;i++)b.box(chalk(i,d),s*4.26,.73,i*.305,.207,.97,.287);
     }
   }
   if(d>0&&d<distance-16&&d%40===0&&!roof&&!open){
     b.sign(exam?'EXAM HALL   ↑':'HOSTEL B    ↑',exam?'#133835':'#113958','#ffde71',0,4.48,0,4.84,.967);
     for(const s of [-1,1])b.box(navy,s*1.48,5.22,0,.049,.8,.061);
   }
   install(scene,b,d);
 }
 if(exam){
   const b=model();
   b.box(0xedb883,0,2.8,-3.52,10,5.6,.216);
   b.sign('IIT MAHURA','#0c503d','#fff6d7',0,3.035,-3.373,8.45,2.6,0,0,'SEMESTER EXAM   •   NO PROXY');
   desk(b,0,-.68);b.sign('42','#122540','#fff4bd',0,.589,-.33,.612,.25);
   for(const s of [-1,1])desk(b,s*3.4,-.68);
   b.sign('YOUR SEAT  •  42','#182444','#ffdf45',0,1.85,-1.6,3.55,.61);
   install(scene,b,distance);
 }
}
function chalk(k,d){return [0x2d96b6,0xffb82a,0xf95630,0x2d4766,0xf5dfaf][Math.abs(k+d)%5]}
function campusGreen(scene){
 for(const [i,d] of [38,102,186,275,352,431,513].entries()){
   const b=model(),s=i%2?-1:1;
   for(const j of [-1,1]){
     b.box(0x91bd47,j*8.44,.168,0,7.24,.06,22);
     for(let n=-5;n<=5;n++){
       b.box(cream,j*5.63,.599,n*2,.121,.98,.122);
       for(const y of [.437,.887])b.box(cream,j*5.62,y,n*2,.09,.11,2.1);
     }
   }
   b.box(navy,s*7.63,1.8,0,4.6,2.62,.311);
   b.sign(['IIT MAHURA','ROBOTICS','LIBRARY','SPORTS DAY','TECH FEST','LAB 404','BLOCK A'][i],'#123757','#ffdc56',s*7.63,1.8,.164,4.46,2.51,0,0,'ENGINEERING   •   CLASS OF 2026');
   for(const j of [-1,1])b.box(navy,s*7.63+j*1.44,.41,0,.136,.84,.136);
   for(let n=-3;n<4;n++){
     const p=person(false,chalk(n,i));p.position.set(-s*(6.34+sin(n*4)),.202,n*1.67);p.rotation.y=s*1.22;b.root.add(p);
   }
   install(scene,b,d);
 }
}
export function decorate(scene){
 if(level===0||level===4)tileHall(scene);
 if(level===3)campusGreen(scene);
 if(level===2){
   for(const d of [40,88,144,186,232,274])for(const s of [-1,1]){
     const b=model();b.box(0x903b27,6*s,1.54,0,.61,3.05,1.81);
     b.box(cream,6*s,3.156,0,.899,.222,2.09);
     b.oval(gold,6*s,3.52,0,.29,.37,.29);
     install(scene,b,d);
   }
 }
}
// A mirrored camera renders the scene into a smaller texture. Road fragments
// sample it with a ripple offset, then add a thin longitudinal sheen so the
// street lights and sky colours slide across the asphalt.
// Market Mayhem (level 1) is the rainy, puddled version; Endless (level 5)
// gets a dry, moonlit clear-coat over the same reflective ribbon.
export function weather(scene,renderer){
 if(level!==1&&level!==5)return {draw(){},dispose(){}};
 const rainy=level===1,night=!rainy;
 const road=scene.getObjectByName('asphalt'),mirror=new T.PerspectiveCamera();
 const rt=new T.WebGLRenderTarget(384,256),flip=new T.Matrix4().makeScale(1,-1,1);
 const clock={value:0},size={value:new T.Vector2(1,1)},reflection={value:rt.texture},afterDark={value:night?1:0};
 road.material.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{wet:reflection,viewport:size,rainTime:clock,afterDark});
   s.fragmentShader='uniform sampler2D wet; uniform vec2 viewport; uniform float rainTime; uniform float afterDark;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 uv=gl_FragCoord.xy/viewport;
     vec2 p=vMapUv;
     float wave=sin(596.*p.y+sin(45.*p.x)+rainTime*mix(3.,1.25,afterDark));
     vec3 reflected=texture2D(wet,vec2(uv.x,1.-uv.y+wave*mix(.006,.0042,afterDark))).rgb;
     // Long, soft highlight ribbons that follow the direction of travel.
     float lane=sin(p.x*33.+sin(p.y*9.+rainTime*.55)*.9);
     float streak=pow(max(0.,lane*.5+.5),16.);
     float shimmer=.55+.45*sin(p.y*91.+rainTime*mix(4.2,1.6,afterDark)+p.x*21.);
     float glint=streak*shimmer;
     float base=mix(.272,.205,afterDark);
     outgoingLight=mix(outgoingLight,reflected,base+.074*sin(31.*p.y+8.*p.x)+.042*glint);
     outgoingLight+=mix(vec3(.82,.93,1.),vec3(.36,.76,1.),afterDark)*glint*mix(.07,.085,afterDark);
     #include <opaque_fragment>`);
 };
 const geo=new T.BufferGeometry(),arr=new Float32Array(900*6);
 for(let i=0;i<900;i++){
   const x=18*sin(i*2.6),y=(i*1.203)%14,z=-(i*7.43)%35;
   arr.set([x,y,z,x+.054,y+.356,z+.09],6*i);
 }
 geo.setAttribute('position',new T.BufferAttribute(arr,3));
 const rain=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xc4f4ff,transparent:true,opacity:.56,depthWrite:false}));
 if(rainy)scene.add(rain);
 let count=0;
 function draw(camera,t,q,force=false){
   clock.value=t;renderer.getDrawingBufferSize(size.value);
   if(rainy)rain.position.set(camera.position.x,2-(t*12)%5,camera.position.z);
   if(!force&&count++%(q===2?2:3))return;
   rt.setSize(Math.max(128,Math.floor(size.value.x*.39)),Math.max(128,Math.floor(size.value.y*.39)));
   mirror.matrixAutoUpdate=false;
   mirror.matrix.copy(flip).multiply(camera.matrixWorld).multiply(flip);
   mirror.matrixWorldNeedsUpdate=true;mirror.projectionMatrix.copy(camera.projectionMatrix);
   mirror.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
   road.visible=false;if(rainy)rain.visible=false;
   renderer.setRenderTarget(rt);renderer.render(scene,mirror);renderer.setRenderTarget(null);
   road.visible=true;if(rainy)rain.visible=true;
 }
 return {draw,dispose(){rt.dispose();if(rainy)scene.remove(rain);geo.dispose();rain.material.dispose()}};
}
