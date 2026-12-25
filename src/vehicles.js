// Original CC0 ride models. Rigid bodywork is baked once per vehicle.
import * as T from '../vendor/three.module.min.js';
import {model,shadow} from './street.js';
import {student} from './runner.js';
const {PI,cos,sin}=Math;
const ink=0x161832,rubber=0x23243a,chrome=0xbcd4e3,silver=0x637691,ivory=0xfff4cb,
 red=0xe52439,orange=0xff631a,gold=0xffbe0b,aqua=0x03b9a8,blue=0x153456;
function rod(b,c,a,z,r){
 const start=new T.Vector3(...a),end=new T.Vector3(...z),axis=end.clone().sub(start);
 const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.clone().normalize());
 const e=new T.Euler().setFromQuaternion(q);
 b.tube(c,...start.lerp(end,.5).toArray(),r,axis.length()+r,r,e.x,e.y,e.z);
}
function wheel(parent,x,z,kind){
 const thin=kind==='cycle',four=kind==='car';
 const r=thin?.36:.341,depth=four?.266:thin?.047:.156;
 const group=new T.Group(),b=model();
 const torus=(color,rad,size)=>{
  const tire=new T.Mesh(new T.TorusGeometry(rad,size,9,32),new T.MeshLambertMaterial({color}));
  tire.rotation.y=PI/2;group.add(tire);
 };
 torus(rubber,r-(thin?.027:.071),thin?.027:.071);
 if(four)b.tube(rubber,0,0,0,r,depth,r,0,0,PI/2);
 torus(thin?ivory:gold,r-(thin?.058:.105),thin?.009:.016);
 b.tube(ink,0,0,0,.064,depth+.077,.064,0,0,PI/2);
 for(const s of [-1,1]){
  const h=s*depth*.51;
  if(four)b.tube(ink,h,0,0,.24,.018,.24,0,0,PI/2);
  b.tube(chrome,h*1.14,0,0,.054,.048,.054,0,0,PI/2);
  for(let j=0;j<(thin?8:5);j++){
   const a=j*PI/(thin?8:5)+(s<0&&thin?.19:0);
   b.box(four?ivory:chrome,h,0,0,.014,thin?.006:.034,thin?.614:.468,a);
  }
 }
 group.add(b.bake());group.position.set(x,r,z);parent.add(group);return group;
}
function car(){
 const b=model(),{box,oval,tube,sign,root}=b;
 const wheels=[];
 for(const s of [-1,1]){
   for(const z of [-1.23,1.21]){
     wheels.push(wheel(root,s*.858,z,'car'));
     oval(orange,s*.764,.618,z,.228,.232,.536);
   }
   box(orange,s*.89,.488,0,.094,.38,1.63);
   box(ink,s*.915,.29,0,.109,.1,1.73);
   box(ivory,s*.94,.421,0,.021,.09,1.68);
   box(ink,s*.903,.84,.807,.093,.109,.717);
   box(ink,s*.91,.877,-.82,.132,.098,.18);
   oval(orange,s*1.026,.976,-.808,.162,.081,.104);
   oval(silver,s*1.026,.976,-.768,.132,.073,.092);
   // Bucket seats with piping, headrests and a roll bar.
   box(ink,s*.422,.455,.024,.633,.18,.616);
   box(ink,s*.422,.747,.367,.57,.604,.157,.109);
   box(blue,s*.422,.834,.459,.502,.282,.04,.109);
   box(ink,s*.422,1.132,.417,.37,.242,.174);
   box(orange,s*.422,1.139,.514,.26,.045,.029);
   for(const a of [-1,1])tube(chrome,s*.422+.256*a,.989,.651,.034,.48,.034);
   tube(chrome,s*.422,1.231,.651,.036,.571,.036,0,0,PI/2);
   // Raked windshield pillars.
   rod(b,ink,[s*.851,.8,-.839],[s*.756,1.279,-.531],.046);
   box(ivory,s*.651,.639,-1.866,.391,.145,.057);
   box(ink,s*.637,.648,1.847,.494,.235,.049);
   for(const offset of [-.111,.111]){
     tube(red,s*.632+offset,.65,1.883,.092,.066,.092,PI/2);
     tube(0xffb176,s*.632+offset,.65,1.92,.051,.031,.051,PI/2);
   }
   tube(chrome,s*.668,.259,1.836,.083,.21,.083,PI/2);
   tube(ink,s*.668,.259,1.945,.067,.018,.067,PI/2);
   box(ivory,s*.13,.873,1.297,.194,.014,1.09);
   box(ivory,s*.13,.693,1.852,.195,.35,.019);
   box(ink,s*.645,.947,1.625,.064,.178,.12);
 }
 box(ink,0,.381,0,1.614,.314,3.56);
 box(orange,0,.646,1.28,1.816,.44,1.129);
 box(orange,0,.61,-1.297,1.829,.43,1.128);
 box(ink,0,.367,1.814,1.811,.153,.11);
 box(chrome,0,.424,1.883,1.79,.043,.039);
 box(ink,0,1.279,-.53,1.61,.068,.065);
 box(ink,0,1.042,1.648,1.915,.068,.232);
 box(orange,0,1.078,1.648,1.919,.024,.224);
 sign('CGPA  4.0','#ffdb44','#111836',0,.638,1.881,.691,.219);
 const glass=new T.Mesh(new T.BoxGeometry(1.55,.543,.026),new T.MeshBasicMaterial({color:0x71ddee,opacity:.38,transparent:true}));
 glass.rotation.x=.568;glass.position.set(0,1.031,-.707);root.add(glass);
 const doors=[];
 for(const s of [-1,1]){
   const d=model();
   d.box(orange,0,.685,.585,.119,.377,1.17);d.box(ink,0,.877,.585,.123,.063,1.17);
   d.box(chrome,s*.068,.755,.915,.039,.052,.189);
   const door=d.bake();door.position.set(s*.899,0,-.743);root.add(door);doors.push(door);
 }
 return {root:b.bake(),wheels,doors};
}
function motorcycle(){
 const b=model(),{root,tube,box,oval,sign}=b;
 const wheels=[-.824,.827].map(z=>wheel(root,0,z,'bike'));
 box(ink,0,.524,.02,.368,.501,.771);
 oval(red,0,.777,-.388,.266,.223,.406);
 oval(ink,0,.8,-.394,.251,.227,.316);
 oval(red,0,.771,-.872,.284,.213,.196);
 box(blue,0,.974,-.906,.421,.265,.065,.37);
 box(ink,0,.777,.246,.39,.134,.934,-.147);
 box(red,0,.811,.683,.398,.161,.583,-.095);
 box(ink,0,.911,.515,.375,.102,.463,-.062);
 box(ink,0,.65,.941,.289,.285,.039,.25);
 box(ink,0,.839,.972,.368,.116,.057);
 box(0xff2c21,0,.842,1.004,.286,.077,.035);
 sign('B TECH','#fff7d5','#141534',0,.662,.989,.28,.111,0,.25);
 tube(ink,0,1.073,-.578,.027,.821,.027,0,0,PI/2);
 for(const s of [-1,1]){
   const a=s*.126;
   rod(b,chrome,[a,.34,-.824],[a,1.057,-.555],.041);
   rod(b,ink,[a,.355,.827],[a,.452,-.19],.05);
   rod(b,red,[a,.344,.808],[a,.823,.479],.034);
   rod(b,ink,[s*.287,1.07,-.564],[s*.459,1.256,-.675],.014);
   oval(ink,s*.472,1.26,-.674,.104,.055,.042);
   oval(chrome,s*.472,1.26,-.651,.088,.046,.034);
   tube(chrome,s*.182,.464,-.095,.163,.065,.163,0,0,PI/2);
   for(let j=0;j<5;j++)box(ink,s*.186,.489+j*.045,.097,.063,.019,.244);
   box(gold,s*.238,.779,.868,.076,.055,.089);
   tube(ink,s*.248,.412,.618,.086,.616,.088,-.27);
   tube(silver,s*.248,.422,.656,.09,.45,.09,-.27);
   tube(ink,s*.248,.483,.893,.051,.039,.051,PI/2-.27);
   box(chrome,s*.195,.383,.314,.22,.038,.072);
 }
 return {root:b.bake(),wheels};
}
function bicycle(){
 const b=model(),{root,box,tube}=b;
 const wheels=[-.606,.637].map(z=>wheel(root,0,z,'cycle'));
 const seat=[0,.893,.162],hub=[0,.336,.008],stem=[0,.841,-.455];
 rod(b,aqua,seat,hub,.041);rod(b,aqua,stem,seat,.038);rod(b,aqua,stem,hub,.042);
 rod(b,ink,stem,[0,1.051,-.475],.029);
 box(ink,0,.923,.165,.237,.071,.286);
 box(ink,0,1.066,-.486,.683,.039,.05);
 tube(gold,.179,1.108,-.489,.044,.046,.044);
 for(const s of [-1,1]){
   const rear=[s*.064,.36,.637];
   rod(b,aqua,rear,seat,.019);rod(b,aqua,rear,hub,.022);
   rod(b,chrome,[s*.053,.36,-.606],stem,.024);
   rod(b,gold,[s*.063,.37,.636],[s*.091,.762,.836],.012);
   box(gold,s*.274,1.065,-.487,.167,.045,.055);
 }
 box(gold,0,.781,.698,.245,.037,.411);
 box(red,0,.752,.9,.154,.074,.044);
 tube(blue,0,.335,.008,.103,.124,.103,0,0,PI/2);
 const crank=model();
 for(const s of [-1,1]){
   crank.box(chrome,s*.086,s*.083,0,.028,.172,.024);
   crank.box(ink,s*.15,s*.165,0,.142,.04,.076);
 }
 const pedals=crank.bake();pedals.position.set(0,.336,.008);root.add(pedals);
 return {root:b.bake(),wheels,pedals};
}
export function vehicle(scene,kind){
 const carRide=kind==='car',cycle=kind==='cycle';
 const {root,wheels,doors,pedals}=carRide?car():cycle?bicycle():motorcycle();
 const base=new T.Group();base.add(root);scene.add(base);base.visible=false;
 const contact=shadow(base,-.12,.08,carRide?3.58:1.48,carRide?5.94:3.33);
 const driver=student(carRide?5:cycle?4:2);
 root.add(driver.root);
 if(kind==='bike'){
   // Attach a striped shell, clear brow and chin guard to the driver's head.
   const helmet=model();
   helmet.oval(ink,0,.184,0,.241,.291,.264);
   helmet.oval(red,0,.212,0,.245,.28,.268);
   helmet.oval(ivory,0,.218,0,.089,.281,.273);
   helmet.oval(blue,0,.161,-.141,.239,.133,.171);
   helmet.box(ink,0,.045,-.186,.319,.097,.157);
   for(const s of [-1,1])helmet.tube(chrome,s*.24,.137,-.057,.049,.027,.049,0,0,PI/2);
   driver.mesh.skeleton.getBoneByName('head').add(helmet.bake());
 }
 if(!cycle)driver.root.position.set(carRide?.421:0,0,carRide?0:-.094);
 function animate(t,pace,dt,lean,crank,door,h,air,side,helperTime){
   for(const w of wheels)w.rotation.x-=dt*pace/w.position.y;
   root.rotation.z=-lean;root.rotation.x=air;
   root.position.y=h+.007*sin(t*26)*Math.min(1,pace*.22);
   contact.scale.x=(carRide?3.58:1.48)/(1+h*.34);
   if(carRide)driver.root.position.x=side*.421;
   if(carRide)doors.forEach((e,i)=>e.rotation.y=(i?1:-1)*door*(i===(side>0?0:1)?1.14:0));
   if(cycle){
     pedals.rotation.x=crank;
     driver.root.visible=helperTime<1.08;
     driver.root.position.set((.58+helperTime*2.03)*side,0,.09+helperTime*helperTime*5.3);
     driver.pose(t*14,1,.45,0,0,0);
   }else{
     driver.pose(t*7,0,0,0,0,0);
     driver.sit(kind,1,0,lean,0,0,true);
   }
 }
 return {base,body:root,animate,driver};
}
