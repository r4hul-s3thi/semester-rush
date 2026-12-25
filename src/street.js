import * as T from '../vendor/three.module.min.js';
import {paint, markets, bend, bearing} from './course.js';
import {level,distance,floorAt,lanes,urban} from './routes.js';
const {PI,sin,cos,abs,min,max}=Math;
const ink=0x18223b, gold=0xffbc15, red=0xe53c27, mint=0x04837d, white=0xfff6db,
  steel=0x9ab3bc, black=0x17182a, tan=0xf4c497, brick=0xb84b2b, glass=0x466880;
const cube=new T.BoxGeometry(), ball=new T.SphereGeometry(1,12,8), drum=new T.CylinderGeometry(1,1,1,12);
const decor=new T.MeshLambertMaterial({vertexColors:true});
const plate=new T.PlaneGeometry();
const textures=new Map();
const dims=(v,a,b)=>max(a,min(b,v));
let shade;
export function shadow(root,x,z,w,d){
 shade??=new T.MeshBasicMaterial({map:paint(96,96,g=>{
 const s=g.createRadialGradient(48,48,3,48,48,47);
 s.addColorStop(0,'#171431ac');s.addColorStop(.65,'#261b45a1');s.addColorStop(1,'#25214a00');
 g.fillStyle=s;g.fillRect(0,0,96,96);
 }),transparent:true,depthWrite:false});
 const m=new T.Mesh(plate,shade);
 m.position.set(x,.014,z);m.rotation.x=-PI/2;m.scale.set(w,d,1);root.add(m);return m;
}
// Merge the rigid parts of a prop into a single indexed, vertex-coloured mesh.
export function model(){
 const root=new T.Group(), pos=[],norm=[],color=[],idx=[];
 function part(geo,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz));
   m.scale(new T.Vector3(w,h,d));m.setPosition(x,y,z);
   const n=new T.Matrix3().getNormalMatrix(m),v=new T.Vector3(),c3=new T.Color(c);
   const begin=pos.length/3, {position,normal}=geo.attributes;
   for(let i=0;i<position.count;i++){
     v.fromBufferAttribute(position,i).applyMatrix4(m);pos.push(v.x,v.y,v.z);
     v.fromBufferAttribute(normal,i).applyNormalMatrix(n);norm.push(v.x,v.y,v.z);
     color.push(c3.r,c3.g,c3.b);
   }
   for(const k of geo.index.array)idx.push(begin+k);
 }
 function sign(text,bg,fg,x,y,z,w,h,ry=0,rx=0,sub=''){
   const ratio=w/h,key=[text,bg,fg,ratio,sub].join('|');
   if(!textures.has(key)){
     const height=text.startsWith('B ')?96:256,width=Math.round(height*min(6,ratio));
     const tex=paint(width,height,(g,W,H)=>{
       if(H!==256){g.scale(H/256,H/256);W*=256/H;H=256}
       g.fillStyle=bg;g.fillRect(0,0,W,H);
       g.lineWidth=6;g.strokeStyle=fg;g.strokeRect(11,11,W-22,H-22);
       g.textAlign='center';g.textBaseline='middle';g.font=(sub?'138':'159')+'px Anton';
       g.fillStyle='rgba(0,0,0,.21)';g.fillText(text,W*.5+3,sub?104:144,W-61);
       g.fillStyle=fg;g.fillText(text,W*.5,sub?99:139,W-61);
       if(sub){g.font='52px Condensed';g.fillText(sub,W/2,204,W-54)}
     });
     tex.anisotropy=4;
     textures.set(key,new T.MeshBasicMaterial({map:tex}));
   }
   const m=new T.Mesh(plate,textures.get(key));m.scale.set(w,h,1);
   m.position.set(x,y,z);m.rotation.set(rx,ry,0,'YXZ');root.add(m);return m;
 }
 function bake(){
   const g=new T.BufferGeometry();
   for(const [name,data] of [['position',pos],['normal',norm],['color',color]])g.setAttribute(name,new T.Float32BufferAttribute(data,3));
   g.setIndex(idx);root.add(new T.Mesh(g,decor));return root;
 }
 return {root,sign,bake,box:(...a)=>part(cube,...a),oval:(...a)=>part(ball,...a),tube:(...a)=>part(drum,...a)};
}
export function arch(){
 const {box,tube,sign,root,bake}=model();
 for(const s of [-1,1]){
   box(brick,s*5.18,2.47,0,1.2,4.94,1.24);
   box(tan,s*5.18,3.03,.63,.87,3.4,.13);
   box(ink,s*5.18,3.05,.705,.62,3.19,.06);
   for(const y of [.45,1.29,4.77,5.97])box(white,s*5.18,y,0,1.48,.27,1.49);
   for(let i=0;i<9;i++)box(gold,s*5.18,1.81+i*.31,.75,.43,.055,.06);
   box(brick,s*5.18,5.44,0,1.32,1.03,1.45);
   tube(ink,s*5.18,6.19,0,.33,.19,.33);
   tube(gold,s*5.18,6.45,0,.22,.41,.22);
   tube(ink,s*5.18,6.7,0,.32,.1,.32);
   box(white,s*4.32,3.95,0,1.68,.33,.69,0,0,-s*.73);
   shadow(root,s*4.9,.4,2.7,2.3);
 }
 box(ink,0,5.2,0,9.6,1.52,.63);
 box(white,0,6.01,0,10.24,.21,1.37);box(brick,0,6.17,0,10.33,.14,1.4);
 box(white,0,4.41,0,10,.17,1);
 sign('CGU MAHURA','#132d54','#ffe196',0,5.2,.33,9.15,1.5,0,0,'BIDYANAGAR  •  BACK GATE  •  JANLA   ↑');
 for(const s of [-1,1])for(let i=0;i<3;i++){
   box(gold,s*(3.67-i*.24),5.22,.38,.13,.55,.08,0,0,-.28);
 }
 return bake();
}
export function auto(){
 const {box,oval,tube,sign,root,bake}=model();
 box(ink,0,.36,0,1.54,.2,2.04);box(0x008354,0,.64,0,1.54,.54,2.09);
 box(gold,0,.91,0,1.55,.18,2.1);box(ink,0,1.2,-.94,1.53,.65,.13);
 box(black,0,1.04,-.33,1.4,.19,.51);
 for(const s of [-1,1]){
   box(gold,s*.726,1.36,.9,.09,.93,.11,-.19);
   box(black,s*.736,1.38,-.92,.11,.87,.18);
   box(black,s*.736,1.38,-.1,.058,.87,.07);
   box(ink,s*.809,1.31,.84,.23,.044,.064);
   oval(ink,s*.94,1.36,.88,.092,.132,.06);oval(steel,s*.94,1.36,.928,.073,.106,.021);
   tube(black,s*.73,.29,-.63,.302,.165,.302,0,0,PI/2);
   tube(steel,s*.82,.29,-.63,.158,.03,.158,0,0,PI/2);
   oval(ink,s*.53,.73,1.025,.17,.17,.093);oval(white,s*.53,.73,1.085,.122,.12,.06);
   box(0xff5900,s*.65,.9,1.052,.132,.077,.055);
 }
 box(0x224058,0,1.327,.891,1.38,.704,.055,-.19);
 box(0x5f99a8,0,1.471,.891,1.32,.33,.04,-.19);
 box(0xa9e7eb,-.4,1.466,.921,.092,.28,.027,-.19,0,-.57);
 box(ink,.27,1.16,.985,.604,.028,.047,-.19,0,.37);
 box(gold,0,1.752,-.05,1.69,.218,2.064);
 box(ink,0,1.653,-.04,1.69,.069,2.09);
 box(0xffdc34,0,1.892,0,1.45,.104,1.87);
 tube(ink,0,.31,1.066,.309,.2,.309,0,0,PI/2);
 oval(0x04734d,0,.55,1.13,.194,.134,.338);
 sign('MH 02  404','#ffbf19','#1b1e29',0,.792,1.067,.55,.166);
 sign('AUTO','#162035','#ffcd25',0,1.927,.96,.57,.213);
 shadow(root,-.25,0,2.86,3.65);
 return bake();
}
const gait={value:0};
const wildlife=decor.clone();
wildlife.onBeforeCompile=shader=>{
 shader.uniforms.gait=gait;
 shader.vertexShader='uniform float gait;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   float paw=1.-smoothstep(.08,.85,position.y);
   float stride=gait*5.2+sign(position.x*position.z)*1.57;
   transformed.x+=.21*paw*sin(stride);
   transformed.y+=.082*paw*max(0.,cos(stride));
   transformed.z+=.17*sin(2.6*gait)*smoothstep(.83,1.19,-position.x);
 `);
};
function animal(cow){
 const {box,oval,tube,root,bake}=model();
 const hide=cow?0xffefcf:0xc3732c, dark=0x55372a;
 oval(hide,0,1.03,0,.93,.515,.395);
 if(cow){
   oval(hide,.47,1.39,0,.3,.29,.33);
   for(const s of [-1,1]){
     oval(dark,-.32,1.11,s*.312,.35,.335,.086);
     oval(dark,.22,.93,s*.364,.145,.213,.034);
     tube(0x41353b,1.035,1.88,s*.17,.047,.34,.047,0,0,.31);
   }
 }
 oval(hide,.8,1.33,0,.3,.43,.315,0,0,-.46);
 oval(hide,1.12,1.56,0,.35,.334,.31);
 oval(cow?0xe78f77:tan,1.39,1.44,0,.248,.184,.251);
 oval(black,1.576,1.49,0,.089,.084,.153);
 for(const s of [-1,1]){
   oval(ink,1.255,1.632,s*.262,.055,.071,.037);
   oval(white,1.271,1.663,s*.292,.018,.019,.012);
   oval(dark,1.01,cow?1.63:1.79,s*.33,.124,cow?.087:.255,.213,s*.56);
   for(const q of [-1,1]){
     tube(hide,.624*q,.49,.21*s,.093,.861,.094,0,0,s*q*.16);
     oval(dark,.62*q+s*q*.06,.092,.21*s,.13,.101,.1);
   }
 }
 tube(red,.87,1.396,0,.34,.108,.34,0,0,-.72);oval(gold,.98,1.11,0,.092,.103,.083);
 tube(dark,-.966,cow?.911:1.515,0,.047,.825,.046,0,0,cow?-.19:.68);
 oval(dark,-1.042,cow?.52:1.84,0,.076,.13,.078);
 shadow(root,.1,0,3.78,1.61);
 if(!cow)root.scale.set(.53,.49,.49);
 bake();root.children.at(-1).material=wildlife;return root;
}
function barrier(width,high){
 const {root,box,tube,sign,bake}=model();
 const y=high?1.615:.692, col=high?mint:red;
 for(const s of [-1,1]){
   const x=s*(width/2-.108);
   box(black,x,.067,0,.245,.135,.69);
   box(col,x,y*.52,0,.114,y+.41,.13);
   tube(gold,x,y+.37,0,.076,.16,.076);
   shadow(root,x,0,.57,1);
 }
 box(col,0,y,0,width,.511,.124);
 for(const s of [-1,1])for(let i=0;i<Math.floor(width*.45);i++)
   box(white,s*(width*.5-.275-i*.37),y,.069,.17,.48,.02,0,0,-.43);
 const w=min(width*.57,2.84);
 sign(high?'↓   DUCK   ↓':'↑   VAULT   ↑',high?'#047875':'#d93a20','#fff5d8',0,y,.089,w,.497);
 if(!high)box(red,0,.26,0,width,.123,.094);
 return bake();
}
function spool(){
 const {box,root,bake}=model();
 for(const s of [-1,1]){
   box(ink,s*1.6,.32,0,.11,.64,.1);box(gold,s*1.6,.49,0,.135,.163,.14);
 }
 for(let j=0;j<4;j++)for(let k=0;k<10;k++){
   const x=k*.32-1.44;
   box([0x1a438c,ink,red,black][j],x,.22+.13*x*x+.052*sin(k+j),j*.07,.348,.059,.058,0,0,.26*x);
 }
 shadow(root,0,0,4,.51);return bake();
}

// Characters in the street face the camera. The lecturing professor carries a grade book.
export function person(prof=false,shirt=0xc83d39){
 const {box,oval,tube,root,bake}=model(),skin=0xc97d4c, cloth=prof?0xfceaba:shirt;
 for(const s of [-1,1]){
   tube(ink,s*.111,.455,0,.095,.793,.104,0,0,.075*s);
   oval(black,s*.148,.08,.068,.111,.085,.157);
   tube(cloth,s*.235,1.231,.004,.083,.321,.094,0,0,.22*s);
   const raised=prof&&s===1;
   tube(skin,s*(raised?.379:.28),raised?1.24:.973,.1,.062,.34,.066,raised?.43:-.37,0,raised?-.65:0);
   oval(skin,s*(raised?.478:.28),raised?1.385:.81,.181,.073,.093,.067);
   if(raised)tube(skin,.484,1.5,.182,.024,.134,.024);
 }
 tube(cloth,0,1.133,0,.232,.557,.169);
 oval(cloth,0,1.344,0,.264,.112,.167);
 tube(black,0,.872,0,.233,.054,.177);
 box(steel,0,.872,.179,.069,.041,.014);
 if(!prof){
   for(const s of [-1,1])box(ink,.053*s,1.306,.175,.019,.319,.012,0,0,-s*.31);
   box(white,0,1.116,.185,.105,.133,.02);
   box(mint,0,1.14,.199,.082,.051,.008);
 }
 oval(skin,0,1.592,0,.202,.248,.197);
 oval(prof?0x3f3941:ink,0,1.746,-.029,.222,.131,.216);
 oval(skin,0,1.545,.196,.029,.037,.033);
 if(!prof){
   for(let j=0;j<5;j++)oval(ink,(j-2)*.068,1.774,.083,.083,.13,.094,0,0,-.78+j*.18);
   oval(black,0,1.491,.184,.041,.014,.012);
 }
 for(const s of [-1,1]){
   oval(skin,s*.201,1.568,0,.046,.074,.055);
   box(ink,s*.08,1.658,.185,.079,.013,.018,0,0,s*.19);
   if(prof){box(ink,s*.091,1.599,.187,.164,.114,.031);box(0xb6dfde,s*.091,1.599,.205,.124,.08,.012)}
   oval(ink,s*.085,1.602,prof?.217:.18,.022,.029,.013);
   oval(white,s*.085,1.616,prof?.228:.192,.009,.009,.008);
 }
 if(prof){
   box(black,0,1.512,.189,.154,.039,.021);
   box(0x942535,-.213,1.047,.209,.3,.376,.065,0,0,.29);
   box(red,0,1.233,.155,.064,.346,.034);
 }
 shadow(root,0,.015,1.15,.63);return bake();
}
const shopDefs=[
 {title:'RESTRO77',bg:'#9f2222',fg:'#fff4c9',c:0xc9352b,sub:'BACK GATE  •  ROLLS & SHAKES',badge:'QUICK BITES',kind:'food'},
 {title:'DAHIBARA EXPRESS',bg:'#0b6d67',fg:'#ffec9b',c:0x0f8a81,sub:'CGU FOOD COURT  •  ALOODAM',badge:'ALOODAM  •  ₹15',kind:'food'},
 {title:'MAHAVEER GENERAL',bg:'#b35412',fg:'#fff5d8',c:0xe2721e,sub:'MAIN ROAD JANLA  •  DAILY NEEDS',badge:'SNACKS & WATER',kind:'food'},
 {title:'ONE STOP CORNER',bg:'#133d82',fg:'#ffdf6b',c:0x1b56b8,sub:'PATASAHANIPUR  •  ADMIT CARD',badge:'PRINT  •  ₹10',kind:'copy'},
 {title:'VERMA BOOK STORE',bg:'#15633e',fg:'#fff7d6',c:0x1c8754,sub:'MAHURA  •  PEN & NOTES',badge:'PEN  •  ₹10',kind:'copy'},
 {title:'CHAI TAPRI',bg:'#a13518',fg:'#ffe89d',c:0xd95620,sub:'CUTTING CHAI  •  ₹10',badge:'CHAI  •  ₹10',kind:'food'},
 {title:'CGU GATE XEROX',bg:'#0c5b6e',fg:'#fff5d8',c:0x147d94,sub:'ID CARD COPY  •  LAMINATION',badge:'COPY  •  ₹5',kind:'copy'}
];
export function shop(def){
 const cfg=typeof def==='number'?shopDefs[def%shopDefs.length]:def;
 const {box,tube,root,sign,bake}=model();
 const copy=cfg.kind==='copy',c=cfg.c;
 box(ink,0,.22,0,3.65,.3,2.15);box(0x533b3d,0,1.48,-.97,3.65,2.74,.16);
 box(c,0,.674,.697,3.56,1.093,.66);
 box(0xffca4b,0,1.21,.716,3.69,.106,.83);
 box(ink,0,2.94,0,3.82,.24,2.17);
 box(c,0,3.39,.879,3.68,.86,.22);
 sign(cfg.title,cfg.bg,cfg.fg,0,3.39,1.006,3.65,.85,0,0,cfg.sub);
 sign(cfg.badge,'#192b42','#ffd25b',0,.69,1.04,2.68,.53);
 for(const s of [-1,1]){
   box(ink,s*1.695,1.838,.831,.084,2.1,.103);
   box(0xffbf23,s*1.695,1.79,.831,.093,.125,.119);
   sign(cfg.title,cfg.bg,'#ffec90',1.826*s,2.384,0,1.972,.6,s*PI/2);
   box(c,1.794*s,2.39,0,.055,.661,1.99);
 }
 for(let i=0;i<13;i++){
   box(i%2?white:c,(i-6)*.3,2.816,1,.298,.088,1.19,.28);
   box(i%2?white:c,(i-6)*.3,2.543,1.558,.298,.228,.084);
 }
 for(let i=0;i<3;i++){
   box(tan,0,1.2+i*.399,-.773,3.45,.046,.34);
   for(let j=0;j<14;j++)box([gold,mint,red,white][(i*3+j)%4],-1.52+j*.229,1.34+i*.399,-.76,.17,.249,.161);
 }
 if(copy){
   box(steel,-.84,1.52,.68,1.04,.58,.69);box(ink,-.84,1.816,.68,1.11,.064,.756);
   for(let i=0;i<4;i++)box(ink,-.83,1.314+i*.112,1.028,.792,.023,.03);
   for(let j=0;j<3;j++)for(let i=0;i<=j+2;i++){
     box(white,.05+j*.51,1.285+i*.067,.721,.42,.061,.54,0,i*.055);
   }
 }else{
   tube(steel,-.99,1.57,.76,.285,.62,.285);
   tube(ink,-.99,1.89,.76,.311,.063,.31);
   tube(black,-.99,1.974,.76,.089,.11,.089);
   for(let j=0;j<4;j++){
     tube(white,-.376+j*.222,1.36,.917,.073,.18,.073);
     tube(0x77411c,-.376+j*.222,1.451,.917,.062,.01,.062);
   }
   for(let j=0;j<3;j++)tube([red,gold,mint][j],.74+j*.283,1.477,.75,.118,.402,.118);
 }
 const vendor=person(false,copy?0xffea94:white);vendor.position.set(.42,.19,.073);root.add(vendor);
 shadow(root,-.49,0,5.8,4.21);
 return bake();
}
export function pitBay(label,accent='#ffd028'){
 const root=new T.Group();
 const tex=paint(256,384,(g,w,h)=>{
   g.fillStyle=accent+'33';g.fillRect(0,0,w,h);
   g.strokeStyle=accent;g.lineWidth=14;g.strokeRect(10,10,w-20,h-20);
   g.fillStyle=accent;g.font='bold 44px Anton';g.textAlign='center';g.textBaseline='middle';
   g.fillText(label,w/2,h*.36,w-32);
   g.fillText('▲',w/2,h*.68);
 });
 const m=new T.Mesh(plate,new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
 m.rotation.x=-PI/2;m.position.y=.028;m.scale.set(2.55,5.1,1);root.add(m);
 return root;
}
function laundry(){
 const b=model();
 for(const s of [-1,1]){
   b.box(ink,4.36*s,1.17,0,.093,2.34,.093);
   b.box(gold,4.36*s,.143,0,.35,.278,.38);
 }
 b.box(black,0,2.14,0,8.77,.032,.032);
 for(let j=-5;j<=5;j++){
   const x=j*.78,c=[mint,0xffea81,white,0x4875c8,red][(j+5)%5];
   b.box(c,x,1.75,0,.49,.766,.06);
   b.box(ink,x,2.071,.04,.217,.081,.023);
   for(const s of [-1,1]){
     b.box(c,x+s*.302,1.966,0,.142,.28,.065,0,0,.23*s);
     b.box(0xd49439,x+s*.182,2.15,.026,.039,.164,.115);
   }
 }
 b.sign('↓  DUCK  ↓','#17213d','#ffdf55',0,1.782,.075,1.78,.396);
 return b.bake();
}
function water(spill=false){
 const root=new T.Group();
 const tex=paint(512,384,(g,w,h)=>{
   const grad=g.createLinearGradient(0,0,0,h);
   grad.addColorStop(0,'#e9fff8');grad.addColorStop(.42,'#87d3eb');grad.addColorStop(1,'#326ba5');
   g.beginPath();
   for(let i=0;i<100;i++){
     const a=i*.02*PI,r=.82+.11*sin(a*5)+.053*sin(a*13);
     g.lineTo(w*(.5+.49*r*cos(a)),h*(.5+.49*r*sin(a)));
   }
   g.closePath();g.fillStyle=grad;g.fill();g.lineWidth=7;g.strokeStyle='#f3ffff';g.stroke();
   for(let j=0;j<14;j++){
     g.fillStyle='#ffffffa8';g.fillRect(121+(j*91)%221,77+j*15,12+42*(j%3),3);
   }
 });
 const patch=new T.Mesh(plate,new T.MeshBasicMaterial({map:tex,transparent:true,opacity:.87,depthWrite:false}));
 patch.rotation.x=-PI/2;patch.position.y=.018;patch.scale.set(4.24,2.75,1);root.add(patch);
   if(spill){
     const tin=model();
     patch.material.color.setHex(0xff5275);
     tin.tube(steel,1.21,.225,.02,.241,.452,.241);
     tin.tube(0xe12c53,1.21,.23,.02,.246,.368,.246);
     tin.tube(0xfd6390,1.21,.451,.02,.216,.006,.216);
     tin.sign('PAINT','#fff7db','#bb153c',1.21,.23,.27,.347,.157);
     root.add(tin.bake());
   }
 return root;
}
function cart(){
 const {box,tube,root,bake,sign}=model();
 box(red,0,.68,0,1.92,.42,.934);
 box(white,0,.944,0,2,.116,1.044);
 for(const s of [-1,1]){
   tube(ink,s*.71,.345,0,.337,.1,.337,PI/2);
   tube(steel,s*.71,.345,.065,.246,.08,.246,PI/2);
   tube(ink,s*.87,1.33,0,.03,1.86,.03);
 }
 box(gold,0,2.27,0,2.24,.119,1.391);
 for(let j=0;j<6;j++)tube(j%2?gold:steel,-.65+j*.258,1.164,.102,.113,.312,.113);
 sign('CHAI BREAK','#90261c','#fff4cf',0,.688,.488,1.79,.38);
 shadow(root,0,0,2.91,1.65);return bake();
}
function wallRunStrip(side){
 const {box,root,bake,sign}=model();
 box(ink,0,1.27,0,.248,2.54,19);
 for(let j=0;j<10;j++){
   box(0x196a8c,-side*.14,1.28,(j-4.5)*1.87,.066,2.42,1.813);
   for(let k=0;k<2;k++)box(gold,-side*.179,.89+k*.619,(j-4.5)*1.87,.056,.841,.264,k?.78:-.78);
 }
 for(const y of [.11,2.48])box(white,0,y,0,.36,.14,19.21);
 sign('WALL RUN','#0e3053','#ffcb31',0,2.32,9.65,1.53,.588);
 return bake();
}
const markerNames=['ID','HALL','PEN'];
function item(i){
 const {box,tube,root,bake,sign}=model();
 const c=[mint,red,ink][i];
 if(i===2){
   tube(ink,0,-.01,0,.075,.967,.075);tube(gold,0,.33,0,.084,.32,.084);
   tube(steel,0,-.48,0,.052,.142,.052);
   box(gold,.082,.23,0,.022,.23,.018);
 }else{
   box(white,0,0,0,.69,.89,.072);box(c,0,.348,0,.69,.21,.082);
   box(c,-.146,.033,0,.197,.221,.081);
   for(let k=0;k<3;k++)box(ink,.122,.105-.073*k,.038,.212,.025,.013);
   sign(markerNames[i],i?'#b63322':'#06695d','#fffef4',0,-.22,.055,.583,.229);
 }
 const ring=new T.Mesh(new T.TorusGeometry(.686,.038,6,38),new T.MeshBasicMaterial({color:0xffca20}));
 root.add(ring);return bake();
}


// The playable corridor spans x = -3.79 … 3.79. Moving objects are triggered
// by approach distance so hazards are fair when the player changes pace.
const layout=[
  // type, metres from start, lane, width if variable
  ['barrier',29,0,4.55],['id',40,0],['cow',51,1.45],['water',53,-2.59],
  ['rail',69,0,8.91],['auto',93,-1.73],['chai',92,3.37],
  ['dog',107,.1],['senior',119,-2.95],['barrier',122,1.42,4.27],
  ['hall',134,-1.75],['cable',146,-1.7],['prof',148,2.46],
  ['wall',169,-1],['barrier',169,-1.09,6.96],['cow',183,2.08],
  ['water',185,-1.74],['auto',205,1.75],['dog',201,-2.6],
  ['pen',216,1.75],['rail',229,1.12,6.82],['chai',230,-3.46],
  ['prof',246,-1.65],['cable',249,1.77],['wall',263,1],['water',263,2.75],
  ['barrier',264,-1.42,5.65],['senior',279,.42],['auto',297,-2.51],
  ['barrier',299,1.43,5.49],['rail',311,0,8.92]
];
const types={
  proxy:[.49,'dodge','Proxy laga de!'],paint:[1.64,'jump','Wet paint!'],desk:[.6,'vault','Wrong bench!'],clothes:[1,'slide','Laundry day!'],
  barrier:[.4,'vault','Roadworks!'],rail:[.36,'slide','Bonk!'],cow:[1.19,'dodge','Moo-ve over!'],
  dog:[.64,'jump','Campus security!'],water:[1.8,'jump','Chappal mode!'],auto:[.83,'dodge','Meter down!'],
  senior:[.43,'dodge','Treat toh de!'],prof:[.46,'dodge','Attendance kitni hai?'],
  cable:[1.64,'jump','LAN party!'],chai:[1.04,'dodge','Chai pe charcha!']
};
const place=(obj,x,d,y=0,ry=0)=>{
 obj.position.set(x+bend(d),y+floorAt(d),-d);obj.rotation.y=ry-bearing(d);
};
function flags(scene,d){
 const points=[],colors=[],line=[];
 const get=(i)=>[i*.64-5.12,5.73-1.28*sin(i*PI/16),0];
 for(let i=0;i<=16;i++){
   const a=get(i);line.push(...a);
   if(i===16)break;
   const b=get(i+1),k=new T.Color([red,gold,mint,0x1767d3,white][i%5]);
   points.push(...a,...b,a[0]+.36,a[1]-.68,.12);for(let j=0;j<3;j++)colors.push(k.r,k.g,k.b);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const m=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
 const wire=new T.BufferGeometry();wire.setAttribute('position',new T.Float32BufferAttribute(line,3));
 m.add(new T.Line(wire,new T.LineBasicMaterial({color:ink})));
 const b=model();for(const s of [-1,1])b.tube(ink,5.12*s,2.9,0,.038,5.8,.038);
 const pole=b.bake();place(pole,0,d);scene.add(pole);
 place(m,0,d);scene.add(m);return m;
}
export function street(scene){
 const props=[],special=[],hazards=[],items=[],walls=[],crowd=[];
 function add(o,x,d,angle=0,y=0){
   place(o,x,d,y,angle);scene.add(o);props.push({o,d});return o;
 }
 if(urban())add(arch(),0,25);
 for(const m of urban()?[35,80,87,94,101,143,194,235,242,249,284,341,388,395,402,463,501,532,582,608]:[])if(m<distance-16)special.push({o:flags(scene,m),d:m});
 const shops=[0,1,2,3,4,5].map(shop);
 const itemShops=[
   {idx:6,label:'₹5 · COPY',shopName:'CGU Gate Xerox',itemName:'ID copy',price:5,accent:'#38e8ff'},
   {idx:3,label:'₹10 · PRINT',shopName:'One Stop Corner',itemName:'Admit card',price:10,accent:'#ffd028'},
   {idx:4,label:'₹10 · PEN',shopName:'Verma Book Store',itemName:'Exam pen',price:10,accent:'#52f59a'}
 ];
 const rickshaw=auto();
 const people=[person(false,red),person(false,0x157195),person(false,mint),person(false,gold)];
 for(const [j,[m,s]] of markets.entries()){
   add(shops[j%shops.length].clone(),s*6.69,m,-s*.94,.14);
   const shopper=add(people[(j+1)%4].clone(),s*5.07,m+1.69,-s*1.16,.14);
   crowd.push({o:shopper,m,s,j});
   if(j%2===1)add(rickshaw.clone(),s*6,m-3.51,-s*.45,.142);
   if(j%3===0)add(people[j%4].clone(),s*5.48,m-2.21,-s*.9,.14);
 }
 for(const d of urban()?[22,82,139,215,276,316,359,448,482,536,604]:[]){
   if(d>distance)continue;
   const b=model();
   for(let i=-5;i<=5;i++)b.box(white,.742*i,.003,0,.392,.004,2.46);
   add(b.bake(),0,d);
 }
 for(const [type,d,lane,w] of lanes(layout)){
   const id=['id','hall','pen'].indexOf(type);
   if(id!==-1){
     const cfg=itemShops[id],side=lane<0?-1:1;
     const stall=add(shop(cfg.idx),side*5.65,d,-side*1.1,.12);
     const bay=add(pitBay(cfg.label,cfg.accent),side*2.55,d,0,0);
     items.push({id,d,x:side*2.55,side,shop:stall,bay,o:bay,shopName:cfg.shopName,itemName:cfg.itemName,price:cfg.price});continue;
   }
   if(type==='wall'){
     const o=add(wallRunStrip(lane),lane*4.34,d);
     walls.push({d,s:lane,o});continue;
   }
   const [r,move,quip]=types[type];
   const o=({barrier:()=>barrier(w,false),rail:()=>barrier(w,true),cow:()=>animal(true),
     dog:()=>animal(false),auto:()=>rickshaw.clone(),prof:()=>person(true),senior:()=>people[0].clone(),
     water,chai:cart,cable:spool,proxy:()=>people[2].clone(),paint:()=>water(true),
     clothes:laundry,desk:()=>{const b=model();b.box(0xbb6a33,0,.81,0,w,.119,.74);b.box(0x864322,0,.53,0,w,.46,.12);
       for(const s of [-1,1])b.box(ink,s*(w*.5-.13),.4,0,.1,.8,.65);b.sign('JUMP','#813626','#fff7b3',0,.56,.082,1.44,.37);return b.bake()}})[type]();
   add(o,lane,d);
   hazards.push({type,d,lane,x:lane,m:d,r:w?w/2:r,move,quip,o,
     front:type==='auto'?1.21:type==='water'?.86:type==='chai'?.52:.26});
 }
 function reset(){
   for(const h of hazards){h.done=false;h.warned=false;h.hit=false;h.m=h.d;h.x=h.lane}
   for(const it of items){it.taken=false;it.warned=false;it.bay.visible=true;it.shop.visible=true}
 }
 function frame(travel,t,carPassenger=false){
   gait.value=t;
   for(const {o,d} of props)o.visible=d>travel-16&&d<travel+111;
   for(const {o,d} of special){o.visible=d>travel-14&&d<travel+115;o.rotation.x=.038*sin(t*3+d)}
   for(const {o,m,s,j} of crowd)if(o.visible){
     place(o,s*5.18,m+2.49+sin(t*.74+j)*.77,.145+.018*abs(sin(t*5+j)),-s*1.02+.3*cos(j+t));
   }
   for(const it of items){
     it.shop.visible=it.d>travel-16&&it.d<travel+115;
     it.bay.visible=!it.taken&&it.d>travel-4&&it.d<travel+92;
     if(it.bay.visible){
       const s=1+.05*sin(t*5.2);
       it.bay.scale.set(s,1,s);
     }
   }
   for(const h of hazards){
     const delta=h.d-travel;
     if(delta>108||delta< -18){h.o.visible=false;continue}
     const a=dims(delta/13,-1,1);
     const vehicle=h.type==='auto', dog=h.type==='dog';
     h.m=h.d+(vehicle?dims(delta,-8,24)*.45:0);
     h.x=h.lane+(dog?sin(a*1.45)*2.1:h.type==='cow'?-.4*a:vehicle?.24*a:h.type==='prof'?a*1.23:0);
     if(carPassenger&&dog)h.x+=2.8*dims((19-delta)/12,0,1);
     if(carPassenger&&h.type==='senior')h.x-=.62*dims((26-delta)/13,0,1);
     h.o.visible=h.type==='water'?delta> -9.5:h.m-travel>-9.5;
     if(!h.o.visible)continue;
     if(h.hit&&h.m-travel<.5)h.x+=Math.sign(h.x||1)*.08;
     const heading=h.type==='cow'?-2.9:dog?PI:vehicle?.03:h.type==='prof'?.4*sin(t*4):0;
     place(h.o,h.x,h.m,dog?.088*abs(sin(t*12)):0,heading);
     if(vehicle)h.o.rotation.z=sin(t*9.3)*.014;
     if(h.type==='cow')h.o.rotation.z=.025*sin(t*3);
   }
 }
 reset();return {hazards,items,walls,reset,frame};
}
