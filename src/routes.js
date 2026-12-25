export const maps=[
 {name:'Hostel Rush',length:400,par:47,subtitle:'Hostel B • Run to the roof',goal:'Hostel exit',tip:'Jump the cables and dodge the wet floors.'},
 {name:'Market Mayhem',length:640,par:72,subtitle:'Monsoon • Catch a lift',goal:'College road',tip:'Collect your exam kit before the gate.'},
 {name:'Main Gate',length:300,par:39,subtitle:'Security • Stay out of sight',goal:'Main gate',tip:'Use cover or distract the guard. Sprinting is loud!'},
 {name:'Campus Sprint',length:560,par:61,subtitle:'Festival green • Race the batch',goal:'Academic block',tip:'Catch lifts and beat the backbenchers.'},
 {name:'Exam Hall Finale',length:240,par:28,subtitle:'Block A • Find seat 42',goal:'Exam hall',tip:'Dodge the invigilators and take seat 42.'},
 {name:'Endless',length:640,par:0,subtitle:'Open road • Three strikes',goal:'Lap',tip:'Survive three strikes. Each lap gets faster.'}
];
export let level=0,distance=400,route=maps[0];
export function selectMap(index){
 level=index;route=maps[index];distance=route.length;
}
export function floorAt(d){
 if(level!==0)return 0;
 return Math.max(0,Math.min(3.6,(d-101)*.3,(237-d)*.3));
}
export const urban=()=>level===1||level===3||level===5;
export function lanes(original){
 const extra=[
 ['auto',333,2.4],['dog',346,-1],['rail',363,0,8.9],['cable',380,1.6],
 ['water',393,-2.45],['barrier',408,-1,5.7],['cow',424,1.7],['prof',437,-1.85],
 ['wall',455,1],['barrier',455,-.8,7.65],['auto',473,-2.1],['chai',475,3.14],
 ['senior',492,1.1],['dog',507,-.91],['rail',525,0,8.9],['cable',543,-1.4],
 ['water',558,2.1],['auto',573,-1.5],['prof',590,2.14],['barrier',606,0,5.1],['rail',623,0,8.9]
 ];
 if(level===0)return [
 ['water',23,0],['id',37,0],['cable',51,-1.24],['proxy',67,1.78],['rail',83,0,8.9],
 ['barrier',126,0,5.5],['hall',141,1.78],['water',152,-1.7],['clothes',170,0,8.9],['senior',186,.5],
 ['wall',208,-1],['barrier',208,.7,7.8],['cable',251,0],['proxy',267,-1.73],['paint',280,1.7],
 ['rail',296,0,8.9],['pen',310,-1.78],['senior',321,2],['barrier',336,0,5],
 ['water',353,-1.78],['dog',369,1.4],['cable',387,0]];
 if(level===2)return [['auto',44,2.2],['rail',80,0,8.9],['id',211,0],['hall',226,-1.78],['pen',258,1.78],
 ['barrier',113,-.8,5.6],['water',232,2],['rail',248,0,8.9],['cable',267,1.76],['barrier',284,-.8,5.4]];
 if(level===4)return [['id',16,0],['prof',27,-1.82],['desk',40,.8,5.4],['cable',55,-1.71],['proxy',68,1.74],
 ['rail',82,0,8.9],['hall',98,1.78],['prof',109,.2],['desk',123,-1.63,5.1],
 ['paint',137,1.78],['senior',151,-.1],['pen',165,-1.78],['desk',179,1.46,5.61],
 ['prof',196,-1.78],['prof',210,1.83],['desk',223,0,5.48]];
 if(level===3)return [...original.filter(a=>!['cow','dog','senior','auto','chai','water'].includes(a[0])),
 ['proxy',49,-2],['prof',155,2.6],['barrier',189,-1.74,4.1],['senior',207,-2.6],['dog',276,2.14],
 ...extra.filter(a=>a[1]<550&&a[0]!=='chai').map(([k,d,x,w])=>[k==='auto'?'proxy':k,d,-x,w])].sort((a,b)=>a[1]-b[1]);
 return [...original,...extra];
}
