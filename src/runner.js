// Original procedural character models and rigs. CC0 1.0. See CREDITS.md.
import * as T from '../vendor/three.module.min.js';

const ink = 0x182035, sole = 0xfff8de, trim = 0xffe29b, hair = 0x241e30;
const v = (...a)=>new T.Vector3(...a);
const {sin,cos,PI,abs,max,min} = Math;
const clamp = x=>min(1,max(0,x));
const mix = T.MathUtils.lerp;
const styles = [
 // shirt, pack, trousers, skin, hair, shoes
 [0x2262cf,0xff750e,0x263750,0xf49c5b,hair,0xe94722],
 [0xffac12,0x126e80,0x292442,0xef9356,hair,0x119a93],
 [0xfff7dd,0xed412b,0x334967,0xd47840,0x221c27,0x2c5c98],
 [0xda3768,0x292849,0x392c4a,0xaf542a,0x301d26,0xff8053],
 [0x26b9a3,0xffbf19,0x24304a,0xf6a05a,0x39202a,0xeeeede],
 [0xe85227,0x185678,0x353450,0xbe6336,0x181429,0x24243c],
 [0xb39361,0x70533e,0x7f6543,0xc57740,0x171931,0x272333]
];

// A single indexed skinned surface and an inverted hull per runner.
function makeMaterial(outline){
 const m=new T.MeshBasicMaterial({vertexColors:!outline,side:outline?T.BackSide:T.FrontSide,color:outline?0x16142b:0xffffff});
 m.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 vSunNormal;\n'+s.vertexShader
     .replace('#include <begin_vertex>', `
      vSunNormal = inverseTransformDirection(transformedNormal, viewMatrix);
      #include <begin_vertex>`)
     .replace('#include <skinning_vertex>',`#include <skinning_vertex>
       ${outline?'transformed += normalize(objectNormal) * 0.0055;':''}`);
   if(!outline) s.fragmentShader='varying vec3 vSunNormal;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 N=normalize(vSunNormal);
     float d=dot(N,normalize(vec3(.71,.73,-.32)));
     vec3 cool=vec3(.53,.58,.79), warm=vec3(1.18,1.04,.95);
     vec3 tone=mix(cool,vec3(.85,.85,1.),smoothstep(-.43,-.34,d));
     tone=mix(tone,warm,smoothstep(.07,.16,d));
     outgoingLight *= tone;
     outgoingLight += vec3(.15,.08,.016)*smoothstep(.89,.95,d);
     #include <opaque_fragment>`);
 };
 m.customProgramCacheKey=()=>outline?'ink':'cel';
 return m;
}
const paint=makeMaterial(false),line=makeMaterial(true);

export function student(index){
 const girl=index===1||index===3;
 const [shirt,pack,jeans,skin,locks,shoes]=styles[index];
 const root=new T.Group(), bones=[], pos=[], colors=[], joints=[], weights=[], indices=[];
 const sides=index<2?16:10;
 function bone(parent,x,y,z,name){
   const b=new T.Bone(); b.name=name;b.position.set(x,y,z); b.key=bones.length;
   bones.push(b);parent?.add(b); return b;
 }
 const pelvis=bone(null,0,.94,0,'hip'), spine=bone(pelvis,0,0,0,'torso');
 const head=bone(spine,0,.55,0,'head'), fringe=bone(head,0,.21,0,'hair');
 const pony=bone(fringe,0,.091,.135,'ponytail'), eyes=bone(head,0,.13,-.135,'eyes');
 const hem=bone(spine,0,.13,0,'hem'), badge=bone(spine,0,.31,-.14,'ID');
 const bag=bone(spine,0,.438,.135,'bag'), scarf=bone(spine,-.165,.47,.092,'scarf');
 const arms=[],legs=[];
 function vertex(b,p,c){
   pos.push(...p);colors.push(c.r,c.g,c.b);joints.push(b.key,0,0,0);weights.push(1,0,0,0);
 }
 // Rings are ordered from bottom to top. Last two coordinates offset the centre.
 function rings(b,c,rows,n=sides,squareness=1){
   const base=pos.length/3,col=new T.Color(c);
   const pow=x=>Math.sign(x)*Math.pow(abs(x),squareness);
   for(let j=0;j<rows.length;j++){
     const [y,rx,rz=rx,x=0,z=0]=rows[j];
     for(let i=0;i<n;i++){
       const a=i*2*PI/n;vertex(b,[x+pow(cos(a))*rx,y,z+pow(sin(a))*rz],col);
       if(j>0){
         const p=base+j*n+i,q=base+j*n+(i+1)%n;
         indices.push(p-n,p,q,q,q-n,p-n);
       }
     }
   }
 }
 function oval(b,c,x,y,z,w,h,d,n=sides){
   const rows=[];
   for(let i=0;i<=8;i++){const a=i*PI/8;rows.push([y-cos(a)*h,w*sin(a),d*sin(a),x,z])}
   rings(b,c,rows,n);
 }
 function pad(b,c,x,y,z,w,h,d){
   let r=min(h*.2,d*.48,w*.42);
   rings(b,c,[[y-h,0,0,x,z],[y-h,w-r,d-r,x,z],[y-h+r,w,d,x,z],[y+h-r,w,d,x,z],[y+h,w-r,d-r,x,z],[y+h,0,0,x,z]],12,.48);
 }
 function cord(b,c,points,r,seg=6){
   const path=new T.CatmullRomCurve3(points.map(p=>v(...p)));
   const geo=new T.TubeGeometry(path,seg,r,6,false),p=geo.attributes.position;
   const start=pos.length/3, color=new T.Color(c);
   for(let i=0;i<p.count;i++)vertex(b,[p.getX(i),p.getY(i),p.getZ(i)],color);
   for(const i of geo.index.array)indices.push(i+start);
   geo.dispose();
 }
 // Head, jaw, mouth, irises and highlights.
 oval(spine,skin,0,.514,0,.075,.12,.078);
 rings(head,skin,[[-.003,.025,.032,0,-.06],[.026,.084,.092,0,-.044],[.088,.14,.133,0,-.015],[.16,.15,.151],[.234,.14,.125],[.293,.086,.073],[.31,0,0]],20);
 oval(head,0x5a2230,0,.052,-.137,.036,.019,.007);
 oval(head,0xfffaf1,0,.06,-.142,.029,.006,.003);
 oval(head,0xea8040,0,.095,-.151,.011,.01,.01);
 for(const s of [-1,1]){
   oval(head,skin,s*.146,.106,0,.029,.043,.026,9);
   if(girl)oval(head,trim,s*.155,.058,-.01,.012,.018,.012);
   oval(eyes,ink,.061*s,.004,0,.044,.036,.011);
   if(girl)cord(eyes,locks,[[.034*s,.026,-.008],[.087*s,.029,-.01],[.109*s,.042,-.009]],.005);
   oval(eyes,0xffffff,.061*s,0,-.004,.042,.032,.011);
   oval(eyes,0x351e21,.056*s,.002,-.013,.022,.031,.009);
   oval(eyes,0xa9511c,.056*s,-.008,-.018,.015,.015,.007);
   oval(eyes,sole,.049*s,.014,-.023,.006,.007,.004,7);
   cord(head,hair,[[.022*s,.169,-.153],[.069*s,.187,-.14],[.103*s,.182,-.116]],.006);
 }
 oval(fringe,locks,0,.007,.023,.172,.152,.168);
 oval(fringe,locks,0,-.05,.079,.156,.14,.113);
 // Curved, tapered overlapping clumps with warm flashes on the sun side.
 const tufts=girl?11:17;
 for(let i=0;i<tufts;i++){
   const a=i*2*PI/tufts,x=cos(a),z=sin(a),k=sin(17*i+index),y=z<-.45?-.041:-.146;
   const spread=girl?.16:.197+.026*k;
   rings(fringe,i%4?locks:0x342941,[
    [y+.036*k,.001,.001,x*spread+.028*z,z*spread+.012],
    [y*.48,.045,.045,x*.143,z*.147+.022],[.029,.062,.055,x*.12-.026*z,z*.12+.027],
    [.098,.064,.05,x*.078,z*.084+.025],[.145,0,0,x*.025,z*.036+.015]],8);
   if(i%2===0&&!girl)rings(fringe,i%4?0x322a40:locks,[
    [.017,.018,.024,.095*x,.1*z],[.081,.061,.047,x*.114,z*.114+.018],[.122,.035,.034,x*.129,z*.124+.026],[.167+k*.045,0,0,x*.16+.05,z*.169+.069]],8);
 }
 if(girl){
   oval(pony,0xe85028,0,0,0,.08,.066,.068);
   rings(pony,locks,[[-.5,0,0,.09,.28],[-.41,.054,.046,.018,.24],[-.26,.081,.054,-.019,.19],[-.11,.09,.085,0,.132],[.04,.089,.084,0,.096],[.08,.057,.043,0,.06],[.09,0,0,0,.042]]);
 }
 // Overshirt with folded seams and a free hem, trousers, lanyard.
 const waist=girl?.13:.155;
 oval(pelvis,jeans,0,-.007,.003,.175,.132,.113);
 rings(spine,shirt,[[-.035,.174,.119],[.05,.167,.115],[.084,.17,.118],[.103,.158,.105],[.18,waist,.107],[.31,.178,.136],[.413,.208,.114],[.466,.163,.099],[.49,.075,.074],[.49,0]]);
 const end=girl?-.36:-.18;
 rings(hem,shirt,[[end,.219,.181,0,.023],[end+.016,.217,.18,0,.023],[-.083,.176,.125],[0,.157,.106]]);
 if(girl){
   rings(hem,sole,[[end+.02,.219,.181,0,.023],[end+.038,.218,.181,0,.022]]);
   rings(hem,trim,[[end+.05,.216,.179,0,.022],[end+.057,.216,.178,0,.021]]);
   oval(head,0x8b281c,0,.168,-.15,.007,.007,.005);
   oval(spine,0x0caaa1,0,.481,0,.164,.049,.123);
   rings(scarf,0x12b8ad,[[-.41,.08,.014,-.115,.59],[-.29,.069,.015,-.06,.38],[-.197,.065,.011,-.073,.31],[-.13,.047,.016,-.057,.18],[0,.029,.05]]);
   rings(scarf,trim,[[-.394,.081,.016,-.108,.564],[-.377,.08,.016,-.1,.532]]);
 }else{
   rings(spine,sole,[[-.028,.1,.028,0,-.098],[.169,.062,.019,0,-.103],[.31,.049,.016,0,-.128],[.435,.085,.022,0,-.094],[.463,.086,.013,0,-.076]],10);
 }
 for(const s of [-1,1]){
   cord(spine,0xe73328,[[.079*s,.476,-.07],[.063*s,.398,-.126],[0,.31,-.151]],.009);
   if(index===6)continue;
   cord(spine,ink,[[.145*s,.182,.1],[.16*s,.21,-.075],[.148*s,.398,-.101],[.133*s,.47,-.052],[.138*s,.476,.069],[.15*s,.373,.155]],.022,12);
   cord(spine,pack,[[.15*s,.342,-.105],[.147*s,.44,-.091],[.127*s,.49,.005],[.135*s,.474,.081],[.145*s,.388,.166]],.018,10);
 }
 pad(badge,sole,0,-.054,-.014,.043,.058,.006);
 pad(badge,0x294674,0,-.022,-.023,.041,.011,.003);
 // Pack: piping, two zipper compartments, hanging pull, tag and stitched bolt.
 if(index!==6){
 cord(bag,ink,[[-.063,0,.033],[0,.051,.033],[.063,0,.033]],.012);
 pad(bag,ink,0,-.196,.054,.181,.227,.094);
 pad(bag,pack,0,-.193,.078,.183,.218,.105);
 pad(bag,ink,0,-.202,.124,.17,.2,.082);
 pad(bag,pack,0,-.2,.136,.166,.194,.082);
 pad(bag,ink,0,-.287,.198,.146,.088,.051);
 pad(bag,pack,0,-.29,.208,.144,.079,.049);
 pad(bag,ink,0,-.25,.256,.129,.008,.005);
 pad(bag,trim,.093,-.271,.264,.008,.024,.005);
 pad(bag,ink,0,-.111,.213,.059,.047,.011);
 cord(bag,0xffdb3e,[[.019,-.077,.228],[-.015,-.111,.228],[.011,-.11,.228],[-.016,-.144,.228]],.009,7);
 }
 for(const s of [-1,1]){
   if(index!==6)pad(bag,ink,s*.18,-.301,.087,.021,.068,.057);
   const thigh=bone(pelvis,s*.093,-.02,0,'thigh'+s), shin=bone(thigh,0,-.42,0,'shin'+s);
   const foot=bone(shin,0,-.407,0,'ankle'+s);
   legs.push({thigh,shin,foot,s});
   rings(thigh,jeans,[[-.489,0],[-.451,.057,.059],[-.404,.068,.071],[-.37,.072,.068],[-.34,.065,.071],[-.22,.082,.092],[-.092,.091,.103],[.01,.089,.094],[.072,0]]);
   rings(shin,jeans,[[-.38,.052,.057],[-.352,.06,.065],[-.335,.056,.062],[-.308,.06,.058],[-.198,.064,.068,0,.014],[-.124,.071,.079,0,.012],[-.058,.061,.067],[.003,.064,.066],[.058,0]]);
   rings(shin,0x506386,[[-.38,.059,.067],[-.344,.062,.069]]);
   oval(foot,sole,0,-.024,-.045,.069,.063,.139);
   pad(foot,sole,0,-.069,-.049,.075,.026,.144);
   pad(foot,shoes,0,-.094,-.051,.073,.008,.142);
   pad(foot,shoes,0,-.003,.019,.069,.054,.071);
   pad(foot,sole,0,-.002,.09,.048,.012,.004);
   for(let i=0;i<3;i++)cord(foot,ink,[[-.037,.015-i*.008,-.05-i*.023],[0,.041-i*.009,-.05-i*.023],[.037,.015-i*.008,-.05-i*.023]],.005,3);
   const upper=bone(spine,s*.19,.406,0,'arm'+s),lower=bone(upper,0,-.29,0,'elbow'+s);
   arms.push({upper,lower,s});
   oval(upper,skin,0,-.16,0,.058,.179,.06);
   rings(upper,shirt,[[-.221,.066,.07],[-.207,.078,.079],[-.166,.072,.078],[-.14,.077,.076],[-.038,.082,.083],[.028,.067,.074],[.068,.047,.047],[.076,0]]);
   rings(upper,girl?trim:0xacc6f9,[[-.228,.07,.073],[-.215,.079,.082],[-.184,.08,.083]]);
   rings(lower,skin,[[-.272,.034,.038],[-.213,.038,.042],[-.093,.054,.055],[-.032,.055,.055],[0,.047,.046],[.04,0]]);
   oval(lower,skin,0,-.296,-.002,.047,.069,.052);
   oval(lower,skin,-s*.032,-.283,-.028,.026,.041,.024);
   if(s===-1){
     rings(lower,ink,[[-.244,.043,.047],[-.201,.044,.048]]);
     oval(lower,0xa8d6f9,s*.044,-.223,0,.009,.025,.025);
   }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));
 g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
 g.setIndex(indices);g.computeVertexNormals();
 const skeleton=new T.Skeleton(bones);
 const mesh=new T.SkinnedMesh(g,paint), edge=new T.SkinnedMesh(g,line);
 root.add(mesh,edge);mesh.add(pelvis);
 // All vertices are authored in joint-local space. Bind against identity.
 skeleton.boneInverses=bones.map(()=>new T.Matrix4());
 for(const m of [mesh,edge]){
   m.bind(skeleton,new T.Matrix4());m.frustumCulled=false;
 }
 if(index>1)root.scale.setScalar([1,1,1.04,.94,.98,1.01,1.08][index]);
 // Angles in radians. Catmull-Rom interpolation keeps heel recovery fluid.
 const hips=[.51,.05,-.47,-.69,-.49,.14,.97,1.01];
 const knees=[-.58,-.62,-.27,-.76,-1.69,-2.03,-1.65,-.94];
 const toes=[.14,0,-.24,-.92,-1.25,-1.05,-.75,-.21];
 function at(a,t){
   const j=Math.floor(t), f=t-j, p=a[(j+7)%8],q=a[j%8],r=a[(j+1)%8],s=a[(j+2)%8];
   return q+.5*f*((r-p)+f*((2*p-5*q+4*r-s)+f*(3*(q-r)+s-p)));
 }
 function pose(t,run,fast,air,slide,lean,trip=0,win=0,loss=0,vault=0,wall=0){
   hem.scale.y=1;bag.scale.z=1;
   const cycle=t*4/PI, stride=sin(t), bob=cos(t*2-1.38);
   const drive=run*(1-air)*(1-slide)*(1-trip)*(1-win);
   const sway=drive*stride;
   pelvis.position.y=.944+drive*(-.005-.043*bob)-.654*slide-.25*trip+.01*sin(t*2);
   pelvis.rotation.set(0,.106*sway+.25*slide,.035*sway-.11*lean);
   spine.rotation.set(-.25*run-.14*fast+.85*slide-.09*air-.82*trip+.18*win,-.33*sway-.43*slide,-.13*lean-.24*trip);
   head.rotation.set(.12*run-.5*slide+.41*trip+.037*bob,-.55*spine.rotation.y,.045*stride);
   spine.rotation.x-=loss*.36;
   pelvis.rotation.z+=.58*wall-.35*vault;
   spine.rotation.z+=.19*wall-.16*vault;
   spine.rotation.x-=.59*vault;
   spine.rotation.y+=.74*vault;
   head.rotation.z-=.48*wall-.33*vault;
   head.rotation.x-=loss*.22;
   eyes.scale.y=sin(t*.44)>.992||loss>.82?.06:1;
   fringe.rotation.x=.08*bob*run;
   pony.rotation.set(-.23+.25*sin(2*t-.7)-.25*air,.46*sin(t-.8),.45*stride);
   hem.rotation.x=girl?.25*run+.03*bob+.28*air:-.04-.06*run-.08*bob;
   hem.scale.z=girl?1.33+abs(cos(t))*.31+air*.62:1;
   scarf.rotation.x=-.16-.27*sin(t*2-.4);
   scarf.rotation.y=-.23+.29*cos(t);
   badge.rotation.x=.2+run*(.51+.42*stride);
   badge.rotation.z=-.27*sway;
   bag.position.y=.437+.022*drive*sin(2*t-1);
   bag.rotation.set(-.049-.047*drive*bob,0,-.06*sway);
   for(const {thigh,shin,foot,s} of legs){
     const a=cycle+(s===1?4:0);
     let h=at(hips,a)*drive*(1+.19*fast), k=at(knees,a)*drive;
     h+=air*(s===1?1.53:-.48)+slide*(s===1?1.48:2.04)+trip*(s*.6+.5);
     k-=air*(s===1?1.09:1.67)+slide*(s===1?.075:1.64)+trip*(1.32+s*.56);
     h+=vault*(s===1?.29:1.52);k-=.61*vault;
     thigh.rotation.set(h,slide*.32,s*(.032+.24*air+.22*slide));
     shin.rotation.x=k;
     foot.rotation.x=at(toes,a)*drive-h-k-air*.67+slide*1.07;
   }
   for(const {upper,lower,s} of arms){
     const pump=s*cos(t+.36), hand=drive*pump;
     upper.rotation.set(-.16*run-.95*hand-.42*slide-air*s*.78+.72*trip+win*.27,0,s*(.16+.08*run+.75*air+.42*slide+.82*trip+2.25*win));
     lower.rotation.set(.19+drive*(1.05-.29*pump)+.42*slide+.69*air+.22*trip+.33*win,-s*.26,-s*.12);
     upper.rotation.x+=loss*.52;
     const plant=Math.max(0,wall*s)+(s===1?vault:0);
     upper.rotation.z+=(s*.65-upper.rotation.z)*plant;
     upper.rotation.x+=(.69-upper.rotation.x)*plant;
     lower.rotation.x*=1-.81*plant;
   }
 }
 // Crossfade into a seated pose. Solve the cyclist's two leg links from the
 // moving pedal positions so each ankle stays on its own crank.
 function sit(kind,w,crank,lean,duck,swing,driver=false){
   const bike=kind==='bike',car=kind==='car',cycle=kind==='cycle';
   const y=car?.591:bike?(driver?.896:1.039):1.016;
   const forward=car?.06:bike?(driver?.41:.16):.41+duck*.96;
   const blend=(a,b)=>mix(a,b,w);
   const rotate=(bone,x,y,z)=>{
     const p=bone.rotation;p.set(blend(p.x,x),blend(p.y,y),blend(p.z,z));
   };
   pelvis.position.y=blend(pelvis.position.y,y+(cycle?.012*sin(2*crank):0));
   rotate(pelvis,0,-.44*swing,cycle?.036*sin(crank):0);
   rotate(spine,-forward-.29*abs(swing),.34*swing,lean*.26);
   rotate(head,forward*.72,-lean*.49,-lean*.22);
   hem.scale.y=blend(1,.57);bag.scale.z=blend(1,car||driver?.39:1);
   for(const {thigh,shin,foot,s} of legs){
     let h=car?1.56:1.18,k=car?-1.12:-1.64;
     if(cycle){
       const down=y-.02-(.425+s*.165*cos(crank));
       const front=.162-s*.165*sin(crank);
       k=-Math.acos(min(1,max(-1,(down*down+front*front-.42**2-.407**2)/(.84*.407))));
       h=Math.atan2(front,down)-Math.atan2(.407*sin(k),.42+.407*cos(k));
     }
     const across=max(0,s*swing);
     rotate(thigh,h+.51*across,0,s*((cycle?.091:car?.09:.37)+across*1.15));
     rotate(shin,k-.38*across,0,0);
     rotate(foot,-h-k-.13,0,0);
   }
   for(const {upper,lower,s} of arms){
     const rest=car&&!driver;
     rotate(upper,rest?.21:forward+.59+.26*duck,0,s*(rest?.17:.24+.39*abs(swing)));
     rotate(lower,rest?.53:.79+.34*duck,-s*.15,-s*.09);
   }
 }
 function flag(side,wave,t){
   const {upper,lower}=arms[side>0?1:0];
   upper.rotation.z=mix(upper.rotation.z,side*(2.41+.18*sin(t*13)),wave);
   upper.rotation.x=mix(upper.rotation.x,.03,wave);
   lower.rotation.x=mix(lower.rotation.x,.26,wave);
   lower.rotation.z=mix(lower.rotation.z,side*(.28+.37*sin(t*13)),wave);
 }
 function sneak(value){
   pelvis.position.y-=.193*value;
   spine.rotation.x-=.34*value;
   head.rotation.x+=.29*value;
   for(const {thigh,shin} of legs){thigh.rotation.x+=.38*value;shin.rotation.x-=.73*value}
 }
 const tint=g.attributes.color,base=tint.array.slice(),from=[shirt,pack].map(c=>new T.Color(c));
 function outfit(to){
   tint.array.set(base);
   if(to)for(let i=0;i<tint.count;i++)from.forEach((c,k)=>{
     if(Math.abs(base[i*3]-c.r)+Math.abs(base[i*3+1]-c.g)+Math.abs(base[i*3+2]-c.b)<.002){const n=new T.Color(to[k]);tint.setXYZ(i,n.r,n.g,n.b)}
   });
   tint.needsUpdate=true;
 }
 return {root,pose,sit,flag,sneak,edge,mesh,outfit};
}
