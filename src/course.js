import * as T from '../vendor/three.module.min.js';
const {PI,sin,cos}=Math;
export const distance=220;
export function paint(w,h,draw){
 const canvas=document.createElement('canvas'); canvas.width=w;canvas.height=h;
 draw(canvas.getContext('2d'),w,h);
 const t=new T.CanvasTexture(canvas); t.colorSpace=T.SRGBColorSpace;
 return t;
}
export function campus(scene,sky,tree){
 let seed=42;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 scene.background=sky;
 scene.fog=new T.FogExp2(0xffefcf,.011);
 scene.add(new T.HemisphereLight(0xfff5eb,0xb4bdee,1.83));
 const sun=new T.DirectionalLight(0xffe1a1,2.17);
 sun.position.set(20,26,-14);scene.add(sun);
 // Batch architectural details and greens by 40 m section.
 const groups=new Map(),cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1);
 const wall=new T.MeshLambertMaterial();
 function batch(key,geo,mat,x,y,z,w,h,d,c,ry=0,rz=0){
   const id=key+Math.floor(z/40);
   if(!groups.has(id))groups.set(id,{geo,mat,objects:[]});
   const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(0,ry,rz));
   m.scale(new T.Vector3(w,h,d));m.setPosition(x,y,z);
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
   obj.position.set(x,y,z);obj.rotation.y=ry;scene.add(obj);return obj;
 }
 let bannerTexture;
 const road=paint(1024,2048,(g,w,h)=>{
   const grad=g.createLinearGradient(0,0,w,0);
   for(const [i,c] of [[0,'#8a7e80'],[.15,'#c4aa99'],[.5,'#e1c6ac'],[.83,'#d3b79c'],[1,'#8b8279']])grad.addColorStop(i,c);
   g.fillStyle=grad;g.fillRect(0,0,w,h);
   for(let i=0;i<35000;i++){
     g.fillStyle=rand()>.5?'#fff7d213':'#5e435515';
     g.fillRect(w*rand(),h*rand(),rand()*12,rand()*5);
   }
   for(let i=0;i<16;i++){
     let v=i*128;
     g.fillStyle='#72697747';g.fillRect(0,v,w,2);
     g.fillStyle='#fff6cd96';g.fillRect(0,v+2,w,2);
     for(let u=0;u<w;u+=256){
       let x=u+(i%2)*128;
       g.fillStyle='#806c7333';g.fillRect(x,v,2,128);
       g.fillStyle='#fffde522';g.fillRect(x+2,v+4,2,124);
     }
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
       g.fillStyle='#3d46794b';g.fill();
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
     const n=(rand()-.5)*21;
     for(let j=0;j<3;j++)pix.data[i+j]+=n;
   }
   g.putImageData(pix,0,0);
 });
 road.wrapT=T.RepeatWrapping;road.repeat.y=17;road.anisotropy=8;
 const path=panel(road,0,0,-120,9,306);path.rotation.x=-PI/2;
 box(0,-.21,-120,170,.34,308,0x81b13d);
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
   g.rotate(.11);g.font='41px Condensed';g.fillStyle='#16284a';g.fillText('CAMPUS  26',0,215);
 });
 const cables=[];
 function cable(from,to,drop){
   let prev=from;
   for(let i=1;i<=16;i++){
     const p=from.map((k,j)=>k+(to[j]-k)*i/16-(j===1?sin(i/16*PI)*drop:0));
     cables.push(...prev,...p);prev=p;
   }
 }
 for(const s of [-1,1]){
   for(let j=0;j<9;j++){
     const z=12-j*32+(s===1?0:-11),x=s*(14+rand()*4);
     if(j%4!==2)block(s,x,z,6+(j%3),2+j%3,colors[(j+(s===1?1:0))%4]);
     if(j%3===0){
       box(x,11,z,1.7,2.6,2,0x604554);
       box(x,12.4,z,2,.12,2.2,0x302c3a);
     }
     const pole=5.9*s;
     box(pole,3.24,z,.108,6.48,.108,0x293549);
     box(pole-s*.55,6.45,z,1.2,.09,.11,0x293549);
     box(pole-s,6.35,z,.62,.11,.39,0xffefd0);
     if(j<8&&s===1)for(let k=0;k<3;k++)cable([pole+.09*k,6.16-k*.21,z],[pole+.09*k,6.16-k*.21,z-32],.86);
     panel(banner,pole+.52*s,4.21,z,1,2,-s*.28);
     box(pole+.48*s,5.24,z,1.18,.055,.09,blue);
   }
   for(let j=0;j<31;j++){
     const z=22-j*9+rand()*2,x=(6.7+rand()*3.5)*s,h=6.8+rand()*4;
     batch('trees',plane,bark,x,h*.48,z,h*1.52,h,1,j%3?0xffffff:0xffd5a6,(z>0?s:-s)*(.4+rand()*.48));
     batch('trees',plane,bark,x*2,h*.57,z-3,h*2,h*1.18,1,0xadcac9,-s*.65);
     for(let i=0;i<7;i++){
       const a=z+i*1.4;
       batch('shrubs',plane,bushes,x,.55,a,3.9,1.58+rand()*.94,1,[0xffffff,0xe7ed9d,0x92b6bd][i%3],-s*(.3+rand()*.9));
     }
   }
   for(let i=0;i<270;i++){
     const z=24-i;
     box(4.62*s,.076,z,.26,.245,1,i%2?0xfff4dd:0x363542);
     batch('border',plane,bushes,s*5.88,.36,z,2.24,1.24+rand()*.39,1,0xc4dc8d,-s*(.5+rand()*.6));
     batch('flowers',plane,blooms,s*5.46,.31,z+.1,1.63,.78+rand()*.38,1,0xffffff,-s*(.85+rand()*.76));
     box(s*5.28,.095,z,1.21,.09,1,0x385225);
   }
 }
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
   g.fillStyle='#263961';g.fillRect(0,0,w,h);g.fillStyle='#fff2c4';g.textAlign='center';g.font='84px Condensed';g.fillText('TAGORE HOSTEL',384,102);
 });
 panel(hostelSign,0,3.62,17.12,7.34,1.38,PI);
 const lineGeo=new T.BufferGeometry();lineGeo.setAttribute('position',new T.Float32BufferAttribute(cables,3));
 scene.add(new T.LineSegments(lineGeo,new T.LineBasicMaterial({color:0x352940,transparent:true,opacity:.76})));
 // The landmark anchors the turn from the hostel forecourt onto the campus walk.
 const Z=-distance-29;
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
   g.font='90px Condensed';g.fillStyle='#fffbeb';g.textAlign='center';g.fillText('HOSTEL EXIT    •    CAMPUS ROAD',512,110);
 });
 panel(sign,0,4.9,-distance,9.8,1.53);
 for(const s of [-1,1])box(s*4.85,2.75,-distance,.19,5.5,.24,blue);
 for(let j=0;j<36;j++)for(let k=0;k<2;k++)box((j-17.5)*.25,.006,-distance+.25*k,.25,.01,.25,(j+k)%2?0xfdf5db:0x232744);
 for(const {geo,mat,objects} of groups.values()){
   const m=new T.InstancedMesh(geo,mat,objects.length);
   objects.forEach(([transform,color],i)=>{m.setMatrixAt(i,transform);m.setColorAt(i,color)});
   scene.add(m);
 }
 return function frame(camera){
   // Screen-space sky follows the camera pitch, with extra cloud detail on portrait phones.
   sky.repeat.set(Math.min(1,.69*camera.aspect),1.76);
   sky.offset.set(.5-sky.repeat.x*.5,-.85);
 };
}
