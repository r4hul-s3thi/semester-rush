import * as T from '../vendor/three.module.min.js';
const {PI,sin,cos}=Math;
import {level,distance,route,urban} from './routes.js';
export {distance};
// v6: every stage is graded like its own time of day. The sky texture is
// repainted once per mood, fog and lights follow it, and the post pass in
// effects.js reads grade/dust/bloom from the same table.
export const stageMoods=[
 {id:'golden-morning',label:'Golden Morning',
  fog:0xffdfae,fogDensity:.0118,
  hemi:[0xffe7b8,0xc0928a,1.82],
  sun:{color:0xffcf88,intensity:2.6,pos:[26,18,-8]},
  rim:{color:0xffb36b,intensity:.5,pos:[-18,12,14]},
  road:0xfff0d4,grade:[1.07,1.005,.915],dust:[1,.76,.4],bloom:1.06},
 {id:'moody-monsoon',label:'Reflective Moody Monsoon',
  fog:0x7894ad,fogDensity:.0205,
  hemi:[0xb2d0ee,0x456478,1.42],
  sun:{color:0xb8d4f2,intensity:1.45,pos:[-16,28,-16]},
  rim:{color:0x7f92dc,intensity:.4,pos:[18,11,12]},
  road:0x708ca6,foliage:0xb3c8da,grade:[.82,.925,1.045],dust:[.56,.79,1],bloom:1.16},
 {id:'deep-sunset',label:'Deep Sunset',
  fog:0xf2937d,fogDensity:.0158,
  hemi:[0xffb27e,0x5b3e7a,1.5],
  sun:{color:0xff8052,intensity:2.55,pos:[-24,15,-10]},
  rim:{color:0xff528c,intensity:.6,pos:[18,11,12]},
  road:0xffcdb8,grade:[1.095,.83,.87],dust:[1,.45,.24],bloom:1.22},
 {id:'festival-twilight',label:'Vibrant Festival Twilight',
  fog:0xa384dd,fogDensity:.0142,
  hemi:[0xffa9dc,0x5059c2,1.58],
  sun:{color:0xffa077,intensity:2.05,pos:[22,16,-10]},
  rim:{color:0x5ddcff,intensity:.6,pos:[-18,12,10]},
  road:0xd9ccff,grade:[.985,.835,1.12],dust:[1,.58,.87],bloom:1.28},
 {id:'exam-daylight',label:'Bright Exam Hall Finale',
  fog:0xf1efde,fogDensity:.0072,
  hemi:[0xffffff,0xd3e5ff,2.08],
  sun:{color:0xfff8e4,intensity:2.9,pos:[18,30,-8]},
  rim:{color:0xdcefff,intensity:.45,pos:[-16,12,12]},
  road:0xffffff,grade:[1.075,1.06,1.015],dust:[.86,.95,1],bloom:1.1},
 {id:'aurora-night',label:'Starry Aurora Night',
  fog:0x131b46,fogDensity:.0165,
  hemi:[0x8298ff,0x1d1748,.86],
  sun:{color:0x9fd4ff,intensity:1.02,pos:[-18,24,-10]},
  rim:{color:0xb665ff,intensity:.42,pos:[20,12,8]},
  road:0x5c73b4,foliage:0x5878b8,grade:[.68,.77,1.01],dust:[.5,.88,1],bloom:1.55}
];
// All distances are measured along the street in metres. Keep the long sightlines
// at either end straight, and ease the avenue around the old market.
export function bend(m){
 if(!urban())return 0;
 if(m>320)return (level===3?1:-1)*8*(1-cos(2*PI*Math.min(1,(m-320)/(distance-320))));
 const a=Math.max(0,Math.min(1,(m-36)/244));
 return (level===3?-.8:1)*(7.3*(1-cos(2*PI*a))+2.2*sin(4*PI*a)*sin(PI*a));
}
export const bearing=m=>Math.atan((bend(m+1)-bend(m-1))*.5);
export const markets=[];
const storefront=(s,m)=>markets.some(([d,side])=>s===side && Math.abs(d-m)<5.2);
export function paint(w,h,draw){
 const canvas=document.createElement('canvas'); canvas.width=w;canvas.height=h;
 draw(canvas.getContext('2d'),w,h);
 const t=new T.CanvasTexture(canvas); t.colorSpace=T.SRGBColorSpace;
 return t;
}
// Repaint the shared cumulus illustration into a stage-specific sky. Each
// mood is cached, so revisiting a stage costs nothing.
const moodSkies=new Map();
function moodSky(sky,m){
 if(moodSkies.has(m.id))return moodSkies.get(m.id);
 const img=sky.image,w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');
 const wash=(stops,alpha=1)=>{
   g.save();g.globalCompositeOperation='source-over';g.globalAlpha=alpha;
   const gr=g.createLinearGradient(0,0,0,h);
   for(const [at,col] of stops)gr.addColorStop(at,col);
   g.fillStyle=gr;g.fillRect(0,0,w,h);g.restore();
 };
 const halo=(x,y,r,stops)=>{
   g.save();g.globalCompositeOperation='screen';
   const gr=g.createRadialGradient(x,y,0,x,y,r);
   for(const [at,col] of stops)gr.addColorStop(at,col);
   g.fillStyle=gr;g.fillRect(0,0,w,h);g.restore();
 };
 const clampColor=x=>x<0?0:x>255?255:x;
 const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
 // Pick a colour from an ordered [[position,[r,g,b]],…] ramp.
 const ramp=(stops,t)=>{
   t=Math.max(0,Math.min(1,t));
   for(let i=1;i<stops.length;i++)if(t<=stops[i][0]){
     const a=stops[i-1],b=stops[i],k=(t-a[0])/(b[0]-a[0]);
     return [a[1][0]+(b[1][0]-a[1][0])*k,a[1][1]+(b[1][1]-a[1][1])*k,a[1][2]+(b[1][2]-a[1][2])*k];
   }
   return stops[stops.length-1][1];
 };
 g.drawImage(img,0,0,w,h);
 const paint=(skyRamp,cloudRamp,detail,blend=false)=>{
   const frame=g.getImageData(0,0,w,h),d=frame.data;
   for(let y=0;y<h;y++){
     const v=y/(h-1),sky=ramp(skyRamp,v),cloud=ramp(cloudRamp,v);
     for(let x=0;x<w;x++){
       const i=(y*w+x)*4,r=d[i],gg=d[i+1],b=d[i+2];
       const L=(.2126*r+.7152*gg+.0722*b)/255,t=smooth(40,176,r),k=detail[0]+detail[1]*L;
       d[i]=clampColor((sky[0]+(cloud[0]-sky[0])*t)*k);
       d[i+1]=clampColor((sky[1]+(cloud[1]-sky[1])*t)*k);
       d[i+2]=clampColor((sky[2]+(cloud[2]-sky[2])*t)*k);
     }
   }
   g.putImageData(frame,0,0);
 };
 if(m.id==='golden-morning'){
   // Honey-coloured sunrise clouds with a warm cream horizon.
   paint([[0,[255,164,78]],[.32,[255,192,102]],[.62,[255,214,134]],[.84,[255,232,172]],[1,[255,244,204]]],
     [[0,[255,224,168]],[.35,[255,234,186]],[.7,[255,243,206]],[1,[255,250,228]]],[.8,.2]);
   halo(w*.82,h*.06,h*.94,[[0,'rgba(255,244,196,.8)'],[.22,'rgba(255,208,118,.46)'],[.55,'rgba(255,170,88,.15)'],[1,'rgba(255,170,88,0)']]);
   halo(w*.12,h*.3,h*.6,[[0,'rgba(255,150,110,.22)'],[.55,'rgba(255,170,120,.07)'],[1,'rgba(255,170,120,0)']]);
 }else if(m.id==='moody-monsoon'){
   // Overcast slate-blue: desaturate the daylight painting toward luminance,
   // keep its cloud shapes, then cool it down.
   const frame=g.getImageData(0,0,w,h),d=frame.data;
   for(let i=0;i<d.length;i+=4){
     const r=d[i],gg=d[i+1],b=d[i+2],L=.2126*r+.7152*gg+.0722*b;
     d[i]=clampColor((r*.24+L*.76)*.72+4);
     d[i+1]=clampColor((gg*.24+L*.76)*.8+6);
     d[i+2]=clampColor((b*.24+L*.76)*.9+9);
   }
   g.putImageData(frame,0,0);
   wash([[0,'rgba(30,44,105,.2)'],[.5,'rgba(62,92,140,.08)'],[1,'rgba(196,218,235,.16)']]);
   halo(w*.25,h*.2,h*.8,[[0,'rgba(204,228,250,.36)'],[.42,'rgba(150,190,225,.14)'],[1,'rgba(150,190,225,0)']]);
   halo(w*.5,h*.95,h*.75,[[0,'rgba(190,214,232,.24)'],[.55,'rgba(130,160,200,.08)'],[1,'rgba(130,160,200,0)']]);
 }else if(m.id==='deep-sunset'){
   // Indigo zenith falling through magenta and coral into molten gold.
   paint([[0,[34,20,90]],[.24,[90,34,134]],[.45,[184,54,126]],[.63,[242,92,100]],[.8,[255,140,82]],[1,[255,202,124]]],
     [[0,[164,114,214]],[.22,[232,132,198]],[.45,[255,148,154]],[.65,[255,176,124]],[.82,[255,212,150]],[1,[255,240,192]]],[.72,.32]);
   wash([[0,'rgba(34,16,92,.26)'],[.38,'rgba(150,44,130,.06)'],[.7,'rgba(255,110,80,.04)'],[1,'rgba(255,190,112,.14)']]);
   halo(w*.5,h*.9,h*.72,[[0,'rgba(255,234,164,.84)'],[.2,'rgba(255,166,92,.56)'],[.52,'rgba(255,96,86,.22)'],[1,'rgba(255,80,90,0)']]);
   halo(w*.08,h*.18,h*.62,[[0,'rgba(255,110,160,.24)'],[.5,'rgba(190,70,180,.08)'],[1,'rgba(120,50,180,0)']]);
 }else if(m.id==='festival-twilight'){
   // Electric violet and rose clouds with a cyan festival-light edge.
   paint([[0,[30,20,110]],[.22,[72,34,160]],[.44,[142,50,194]],[.62,[224,70,172]],[.8,[255,116,144]],[1,[255,176,126]]],
     [[0,[150,154,255]],[.25,[198,152,255]],[.46,[255,142,232]],[.64,[255,160,196]],[.82,[255,200,172]],[1,[255,230,180]]],[.78,.26]);
   wash([[0,'rgba(36,20,130,.24)'],[.48,'rgba(120,48,190,.07)'],[.78,'rgba(255,120,172,.08)'],[1,'rgba(255,176,124,.16)']]);
   halo(w*.76,h*.88,h*.74,[[0,'rgba(255,192,128,.84)'],[.25,'rgba(255,126,158,.48)'],[.58,'rgba(196,88,236,.18)'],[1,'rgba(140,90,240,0)']]);
   halo(w*.08,h*.16,h*.66,[[0,'rgba(62,230,255,.36)'],[.45,'rgba(60,180,255,.11)'],[1,'rgba(60,120,255,0)']]);
   halo(w*.48,h*.03,h*.48,[[0,'rgba(128,92,255,.34)'],[1,'rgba(100,60,220,0)']]);
 }else if(m.id==='exam-daylight'){
   // High-key, airy daylight: lift and gently cool the highlights.
   const frame=g.getImageData(0,0,w,h),d=frame.data;
   for(let i=0;i<d.length;i+=4){
     const r=d[i],gg=d[i+1],b=d[i+2],L=.2126*r+.7152*gg+.0722*b;
     d[i]=clampColor((r*.9+L*.1)*1.05+9);
     d[i+1]=clampColor((gg*.9+L*.1)*1.04+9);
     d[i+2]=clampColor((b*.9+L*.1)*1.02+7);
   }
   g.putImageData(frame,0,0);
   wash([[0,'rgba(196,232,255,.24)'],[.55,'rgba(228,244,255,.16)'],[1,'rgba(255,252,232,.4)']]);
   halo(w*.7,h*.08,h*.9,[[0,'rgba(255,255,244,.72)'],[.35,'rgba(220,240,255,.24)'],[1,'rgba(220,240,255,0)']]);
 }else{
   // Night: the daylight cumulus becomes moonlit indigo cloud, then stars
   // and soft aurora curtains are layered over it.
   paint([[0,[4,8,32]],[.28,[8,15,52]],[.52,[15,27,76]],[.72,[29,41,100]],[.88,[56,50,116]],[1,[88,66,128]]],
     [[0,[24,38,88]],[.3,[32,48,108]],[.55,[52,64,130]],[.78,[88,84,152]],[1,[146,114,160]]],[.62,.38]);
   halo(w*.5,h*.86,h*.72,[[0,'rgba(255,124,178,.24)'],[.46,'rgba(116,90,224,.12)'],[1,'rgba(60,60,180,0)']]);
   const ribbons=[
     {y:.19,amp:.052,f:1.05,p:.5,w:.15,cs:['rgba(70,255,210,0)','rgba(76,255,190,.62)','rgba(84,148,255,.34)']},
     {y:.285,amp:.042,f:1.35,p:2.15,w:.105,cs:['rgba(130,110,255,0)','rgba(98,235,220,.46)','rgba(196,104,255,.3)']},
     {y:.115,amp:.036,f:.82,p:4.1,w:.09,cs:['rgba(160,96,255,0)','rgba(190,104,255,.44)','rgba(255,118,206,.22)']}
   ];
   for(const r of ribbons){
     g.save();g.globalCompositeOperation='screen';g.filter='blur(16px)';g.lineCap='round';g.lineJoin='round';
     const cy=h*r.y,grad=g.createLinearGradient(0,cy-h*.125,0,cy+h*.13);
     grad.addColorStop(0,r.cs[0]);grad.addColorStop(.46,r.cs[1]);grad.addColorStop(1,r.cs[2]);
     g.strokeStyle=grad;g.lineWidth=h*r.w;
     for(const [span,alpha] of [[1,1],[.45,.7]]){
       g.globalAlpha=alpha;g.lineWidth=h*r.w*span;
       g.beginPath();
       for(let x=-w*.06;x<=w*1.06;x+=w/48){
         const u=x/w,y=cy+sin(u*PI*2*r.f+r.p)*h*r.amp+sin(u*PI*2*r.f*2.35+r.p*1.7)*h*r.amp*.32;
         x<-w*.055?g.moveTo(x,y):g.lineTo(x,y);
       }
       g.stroke();
     }
     g.restore();
   }
   g.save();g.globalCompositeOperation='screen';
   let seed=918273;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
   for(let i=0;i<340;i++){
     const sx=rnd()*w,sy=rnd()*h*.72,r=rnd();
     const rad=r<.86?.55+rnd()*.9:1.45+rnd()*1.55;
     g.globalAlpha=.3+rnd()*.68;g.fillStyle=['#ffffff','#d8ecff','#ffe9c4','#c3efff'][i%4];
     g.beginPath();g.arc(sx,sy,rad,0,PI*2);g.fill();
     if(rad>1.85){g.globalAlpha=.32;g.fillRect(sx-rad*3.6,sy-.45,rad*7.2,.9);g.fillRect(sx-.45,sy-rad*3.6,.9,rad*7.2)}
   }
   g.restore();
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;moodSkies.set(m.id,t);return t;
}
export function campus(scene,sky,tree){
 let seed=42+level*178;
 markets.length=0;
 if(level===1||level===5)for(let j=0;j<2;j++)for(const [d,s] of [[9,-1],[17,1],[45,-1],[74,1],[91,-1],[106,1],[120,-1],[147,1],[165,-1],[177,1],[211,-1],[240,1],[268,-1],[286,1]])markets.push([d+j*320,j?-s:s]);
 if(level===3)markets.push([49,-1],[108,1],[286,-1],[390,1],[491,-1]);
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const mood=stageMoods[level]??stageMoods[0];
 const skyView=moodSky(sky,mood);
 scene.background=skyView;
 scene.fog=new T.FogExp2(mood.fog,mood.fogDensity);
 const [hemiSky,hemiGround,hemiPower]=mood.hemi;
 scene.add(new T.HemisphereLight(hemiSky,hemiGround,hemiPower));
 const sun=new T.DirectionalLight(mood.sun.color,mood.sun.intensity);
 sun.position.set(...mood.sun.pos);scene.add(sun);
 if(mood.rim){const rim=new T.DirectionalLight(mood.rim.color,mood.rim.intensity);rim.position.set(...mood.rim.pos);scene.add(rim)}
 // Batch architectural details and greens by 40 m section.
 const groups=new Map(),cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1);
 const wall=new T.MeshLambertMaterial();
 function batch(key,geo,mat,x,y,z,w,h,d,c,ry=0,rz=0){
   const id=key+Math.floor(z/40);
   if(!groups.has(id))groups.set(id,{geo,mat,objects:[]});
   const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(0,ry-bearing(-z),rz));
   m.scale(new T.Vector3(w,h,d));m.setPosition(x+bend(-z),y,z);
   groups.get(id).objects.push([m,new T.Color(c)]);
 }
 function box(x,y,z,w,h,d,c,ry=0,rz=0){batch('block',cube,wall,x,y,z,w,h,d,c,ry,rz)}
 function leaf(x,y,z,w,h,d,c){batch('bush',ball,wall,x,y,z,w,h,d,c,rand()*3)}
 function panel(tex,x,y,z,w,h,ry=0){
   const obj=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,alphaTest:.38}));
   if(tex===bannerTexture)obj.material.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
       'diffuseColor *= texture2D(map, gl_FrontFacing ? vMapUv : vec2(1. - vMapUv.x, vMapUv.y));');
   };
   obj.position.set(x+bend(-z),y,z);obj.rotation.y=ry;scene.add(obj);return obj;
 }
 let bannerTexture;
 const road=paint(1024,2048,(g,w,h)=>{
   const grad=g.createLinearGradient(0,0,w,0);
   for(const [i,c] of [[0,'#766a70'],[.08,'#afa099'],[.22,'#8f8790'],[.42,'#a29ba0'],[.56,'#afaaad'],[.8,'#948e95'],[.94,'#b2a297'],[1,'#877872']])grad.addColorStop(i,c);
   g.fillStyle=grad;g.fillRect(0,0,w,h);
   for(let i=0;i<35000;i++){
     g.fillStyle=rand()>.5?'#fff7d213':'#5e435515';
     g.fillRect(w*rand(),h*rand(),rand()*12,rand()*5);
   }
   for(let i=0;i<1800;i++){
     g.fillStyle=rand()>.5?'#2f35450a':'#ffe5c90b';
     g.fillRect(rand()*w,rand()*h,2+rand()*9,rand()*233);
   }
   g.fillStyle='#ffedb9ca';
   for(let y=0;y<h;y+=512)g.fillRect(502,y+84,19,236);
   for(let i=0;i<1800;i++){
     g.fillStyle='#655d6977';g.fillRect(rand()*w,rand()*h,rand()*9,rand()*8);
   }
   for(const x of [72,w-88]){
     g.fillStyle='#fff9ddcc';g.fillRect(x,0,12,h);
     g.fillStyle='#eab461';g.fillRect(x+15,0,4,h);
   }
   // Two layers of dappled canopy shade with sun spots.
   for(const side of [-1,1]){
     g.save();if(side===1){g.translate(w,0);g.scale(-1,1)}
     for(let a=0;a<2;a++){
       const cy=side===1?420+a*992:120+a*1110;
       g.beginPath();
       for(let i=0;i<125;i++){
         const x=rand()**1.9*(a===0?502:284),y=cy+rand()*633-250-.52*x;
         for(let j=0;j<12;j++){
           const u=x+rand()*144-62,v=y+rand()*103-52,r=8+rand()*32;
           for(const k of [-h,0,h]){g.moveTo(u+r,v+k);g.ellipse(u,v+k,r,.54*r,-.57,0,2*PI)}
         }
       }
       g.fillStyle='#27326564';g.fill();
     }
     for(let i=0;i<460;i++){
       const u=rand()**3*417,v=rand()*h;
       g.fillStyle=['#f1a533','#b4a744','#985737','#fff096','#c8c942'][i%5];
       g.beginPath();g.ellipse(u,v,2+rand()*6,1+rand()*2,3*rand(),0,2*PI);g.fill();
     }
     g.restore();
   }
   const pix=g.getImageData(0,0,w,h);
   for(let i=0;i<pix.data.length;i+=4){
     const n=(rand()-.5)*32;
     for(let j=0;j<3;j++)pix.data[i+j]+=n;
   }
   g.putImageData(pix,0,0);
 });
 road.wrapT=T.RepeatWrapping;road.repeat.y=(distance+124)/18;road.anisotropy=8;
 const ribbon=new T.PlaneGeometry(9.22,distance+124,1,distance+124).rotateX(-PI/2).translate(0,0,-distance/2-33);
 const coords=ribbon.attributes.position;
 for(let i=0;i<coords.count;i++)coords.setX(i,coords.getX(i)+bend(-coords.getZ(i)));
 const asphalt=new T.Mesh(ribbon,new T.MeshBasicMaterial({map:road,color:mood.road}));
 asphalt.name='asphalt';asphalt.visible=level!==0&&level!==4;scene.add(asphalt);
 if(level!==1)box(0,-.21,-distance/2,200,.34,distance+150,0x81b13d,0);
 const bark=new T.MeshBasicMaterial({map:tree,alphaTest:.51,side:T.DoubleSide});
 const plane=new T.PlaneGeometry(1,1);
 // Build reusable sprays of foliage. Overlap angled planes for depth along the path.
 const shrub=(flowers)=>new T.MeshBasicMaterial({alphaTest:.46,side:T.DoubleSide,map:paint(512,320,(ctx,w,h)=>{
   function mark(x,y,r,c,a){
     ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,r,r*.45,a,0,PI*2);ctx.fill();
   }
   for(let i=0;i<117;i++){
     const x=39+rand()*(w-78),y=102+rand()*169+42*cos(x*.013);
     const k=rand()*16;
     for(let j=0;j<76;j++){
       const a=rand()*PI*2, r=rand()*47;
       const u=x+cos(a)*r,v=y+sin(a)*r;
       const l=Math.floor(22+k+(y-v)*.32+(152-v)*.088);
       mark(u,v,6+rand()*12,'hsl('+(119-l*.92)+' 55% '+l+'%)',a);
       if(rand()<.08)mark(u,v-2,6,'#e6e95a',a);
     }
     if(flowers&&i>55){
       const c=['#fff5c8','#ff8431','#ec4138','#ffcd1c'][i%4];
       for(let m=0;m<4;m++){
         const u=x+rand()*50-25,v=y+rand()*31-40;
         for(let n=0;n<5;n++)mark(u+6*cos(n*1.26),v+6*sin(n*1.26),7,c,n*1.26);
         mark(u,v,4,'#ffe44f',0);
       }
     }
   }
 })});
 const bushes=shrub(false),blooms=shrub(true);
 // Keep distant painted layers facing the camera even in the reverse shot.
 for(const mat of [bark,bushes,blooms]){
   mat.onBeforeCompile=s=>{
     s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`
       vec3 anchor=instanceMatrix[3].xyz;
       vec2 viewXZ=normalize(cameraPosition.xz-anchor.xz);
       vec3 tangent=vec3(viewXZ.y,0.,-viewXZ.x);
       vec3 billboard=anchor+tangent*position.x*length(instanceMatrix[0].xyz);
       billboard.y+=position.y*length(instanceMatrix[1].xyz);
       vec4 mvPosition=modelViewMatrix*vec4(billboard,1.);
       gl_Position=projectionMatrix*mvPosition;
     `);
   };
 }
 const colors=[0xe6996b,0xdb7047,0xffe7be,0xf4b263];
 const cream=0xffe4ae,brick=0xb74628,blue=0x284561;
 function block(s,x,z,n,height,tint){
   const len=n*3, f=x-s*3.57;
   box(x,height*1.57,z,7,height*3.14,len,tint);
   box(x,height*3.14,z,7.7,.28,len+.6,cream);
   box(x,height*3.14+.42,z,7.05,.58,len,brick);
   for(let j=0;j<height;j++){
     const y=j*3.14;
     box(f,y+.16,z,.41,.32,len+.1,cream);
     for(let i=0;i<n;i++){
       const p=z+3*(i-(n-1)/2);
       box(f,y+1.52,p,.11,1.96,1.72,blue);
       box(f-s*.079,y+1.8,p,.055,.85,1.63,0x6395ab);
       box(f-s*.125,y+1.54,p,.09,1.98,.085,cream);
       box(f-s*.14,y+2.56,p,.74,.14,2,cream);
       box(f-s*.11,y+.54,p,.25,.13,1.85,cream);
       box(f,y+1.57,p-1.41,.41,3.12,.32,brick);
       if(rand()<.28)box(f-s*.33,y+.92,p+.93,.38,.58,.79,0xe9ded3);
     }
   }
 }
 const banner=bannerTexture=paint(256,512,(g,w,h)=>{
   g.fillStyle='#16356c';g.fillRect(0,0,w,h);
   g.fillStyle='#ef4e23';g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w,210);g.fill();
   g.fillStyle='#ffcb24';g.fillRect(0,418,w,76);
   g.textAlign='center';g.translate(w/2,h/2);g.rotate(-.11);
   g.font='90px Anton';g.fillStyle='white';g.fillText('TECH',0,-9);g.fillStyle='#ffcf17';g.fillText('FEST',0,89);
   g.rotate(.11);g.font='41px Condensed';g.fillStyle='#16284a';g.fillText('IIT MAHURA',0,215);
 });
 const cables=[];
 function cable(from,to,drop){
   let prev=from;
   for(let i=1;i<=16;i++){
     const p=from.map((k,j)=>k+(to[j]-k)*i/16-(j===1?sin(i/16*PI)*drop:0));
     cables.push(prev[0]+bend(-prev[2]),prev[1],prev[2],p[0]+bend(-p[2]),p[1],p[2]);prev=p;
   }
 }
 for(const s of [-1,1]){
   for(let j=0;j<distance/32+2;j++){
     const z=12-j*32+(s===1?0:-11),x=s*(14+rand()*4);
     if(j%4!==2)block(s,x,z,6+(j%3),2+j%3,colors[(j+(s===1?1:0))%4]);
     if(j%3===0){
       box(x,11,z,1.7,2.6,2,0x604554);
       box(x,12.4,z,2,.12,2.2,0x302c3a);
     }
     const pole=(storefront(s,-z)?9.55:5.6)*s;
     box(pole,3.24,z,.108,6.48,.108,0x293549);
     box(pole-s*.55,6.45,z,1.2,.09,.11,0x293549);
     box(pole-s,6.35,z,.62,.11,.39,0xffefd0);
     if(j<distance/32+1&&s===1)for(let k=0;k<3;k++)cable([pole+.09*k,6.16-k*.21,z],[(storefront(s,32-z)?9.55:5.6)+.09*k,6.16-k*.21,z-32],.86);
     panel(banner,pole-.63*s,4.05,z,1.19,2.38,-s*.25);
     box(pole-.58*s,5.27,z,1.39,.055,.09,blue);
   }
   for(let j=0;j<distance/9+7;j++){
     const z=22-j*9+rand()*2,x=(6.7+rand()*3.5)*s,h=6.8+rand()*4;
     const treeX=level===0||level===4?s*Math.max(Math.abs(x),5.2+h*.62):x;
     if(!storefront(s,-z)&&j%6!==2)batch('trees',plane,bark,treeX,h*.5,z,h*1.41,h,1,j%4===0?0xffc070:j%3?0xffffff:0xffdfb5);
     batch('trees',plane,bark,x*2,h*.57,z-3,h*2,h*1.18,1,0xadcac9,-s*.65);
     for(let i=0;i<7;i++){
       const a=z+i*1.4;
       if(!storefront(s,-a))batch('shrubs',plane,bushes,x,.55,a,3.9,1.58+rand()*.94,1,[0xffffff,0xe7ed9d,0x92b6bd][i%3],-s*(.3+rand()*.9));
     }
   }
   for(let i=0;i<distance+66;i++){
     const z=24-i;
     box(4.62*s,.076,z,.26,.245,1.025,i%2?0xffd353:0x29283b);
     box(7.1*s,.019,z,4.8,.24,1.035,i%2?0xd6ad91:0xd5af93);
     if(storefront(s,-z)||level===0||level===4||(level===3&&i%111<69))continue;
     batch('border',plane,bushes,s*5.88,.36,z,2.24,1.24+rand()*.39,1,0xc4dc8d,-s*(.5+rand()*.6));
     batch('flowers',plane,blooms,s*5.46,.31,z+.1,1.63,.78+rand()*.38,1,0xffffff,-s*(.85+rand()*.76));
     box(s*5.28,.095,z,1.21,.09,1,0x385225);
   }
 }
 if(level!==5){
 // Reverse view in the introduction.
 box(0,5.08,21,43,10.25,5,0xe88250);
 for(let j=0;j<3;j++){
   const y=j*3.25;
   box(0,y+3.19,18.62,44,.34,2.3,cream);
   for(let i=-7;i<=7;i++){
     box(i*2.87,y+1.46,18.43,1.57,2.1,.26,blue);
     box(i*2.87,y+1.46,18.25,.11,2.1,.16,cream);
     box(i*2.87+1.38,y+1.56,17.84,.33,3.25,.64,brick);
   }
 }
 const hostelSign=paint(768,144,(g,w,h)=>{
   g.fillStyle='#263961';g.fillRect(0,0,w,h);g.fillStyle='#fff2c4';g.textAlign='center';g.font='68px Condensed';g.fillText('IIT MAHURA  •  HOSTEL B',384,98);
 });
 panel(hostelSign,0,3.62,17.12,7.34,1.38,PI);
 const lineGeo=new T.BufferGeometry();lineGeo.setAttribute('position',new T.Float32BufferAttribute(cables,3));
 scene.add(new T.LineSegments(lineGeo,new T.LineBasicMaterial({color:0x352940,transparent:true,opacity:.76})));
 // The landmark anchors the turn from the hostel forecourt onto the campus walk.
 const Z=-distance-18;
 for(const s of [-1,1]){
   box(s*13,5,Z,20,10,6,brick);
   for(let k=0;k<3;k++){
     box(s*13,3.4*k+3.3,Z,20,.37,6.5,cream);
     for(let i=0;i<6;i++){
       const x=s*(5.5+3*i);
       box(x,1.7+k*3.4,Z+3,.1+1.63,2.3,.21,blue);
       for(const a of [-1,1])box(x+a,1.7+k*3.4,Z+3,.22,2.77,.5,cream);
     }
   }
   box(3.65*s,10,Z+.04,.58,20,7.63,cream);
 }
 box(0,10,Z,7.6,20,7.4,brick);
 for(const y of [8.5,10.44,13.6,19.1,20.3])box(0,y,Z,8.58,.39,8.34,cream);
 for(let i=-1;i<=1;i++)box(i*1.93,11.97,Z+3.76,1.02,2.09,.1,blue);
 box(0,3.9,Z+3.8,5.7,7.8,.1,cream);
 box(0,3.62,Z+3.92,4.7,7.24,.1,blue);
 leaf(0,20.2,Z,3.99,4.45,3.99,0x485673);
 box(0,24.82,Z,.18,2.7,.18,cream);
 const dial=paint(512,512,(g)=>{
   g.translate(256,256);g.fillStyle='#fff5cc';g.strokeStyle='#472f31';g.lineWidth=18;
   g.beginPath();g.arc(0,0,244,0,2*PI);g.fill();g.stroke();
   for(let i=0;i<12;i++){g.rotate(PI/6);g.fillStyle='#472f31';g.fillRect(-8,180,16,40)}
   g.beginPath();g.moveTo(-169,0);g.lineTo(0,0);g.lineTo(-112,18);g.stroke();
 });
 panel(dial,0,16.37,Z+3.75,4.88,4.88);
 const sign=paint(1024,160,(g,w,h)=>{
   g.fillStyle='#1c3153';g.fillRect(0,0,w,h);g.strokeStyle='#ffd44a';g.lineWidth=9;g.strokeRect(10,10,w-20,h-20);
   g.font='92px Condensed';g.fillStyle='#fffbeb';g.textAlign='center';g.fillText('IIT MAHURA    •    '+route.goal.toUpperCase(),512,110,960);
 });
 panel(sign,0,4.9,-distance,9.8,1.53);
 for(const s of [-1,1]){
   box(s*4.95,2.82,-distance,.9,5.64,1.2,brick);
   for(const y of [.34,4.2,5.66])box(s*4.95,y,-distance,1.11,.31,1.41,cream);
 }
 box(0,5.77,-distance,11.45,.22,1.39,cream);box(0,4.12,-distance,10.88,.15,1.26,cream);
 for(let j=0;j<36;j++)for(let k=0;k<2;k++)box((j-17.5)*.25,.006,-distance+.25*k,.25,.01,.25,(j+k)%2?0xfdf5db:0x232744);
 }
 for(const {geo,mat,objects} of groups.values()){
   const m=new T.InstancedMesh(geo,mat,objects.length);
   objects.forEach(([transform,color],i)=>{m.setMatrixAt(i,transform);m.setColorAt(i,color)});
   scene.add(m);
 }
 const frame=camera=>{
    // Screen-space sky follows the camera pitch, with extra cloud detail on portrait phones.
    skyView.repeat.set(Math.min(1,.69*camera.aspect),1.76);
    skyView.offset.set(.5-skyView.repeat.x*.5,-.85);
  };
 frame.sky=skyView;
 frame.mood=mood;
 return frame;
}
