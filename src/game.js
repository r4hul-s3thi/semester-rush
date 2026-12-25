import * as T from '../vendor/three.module.min.js';
import {student} from './runner.js';
import {campus,paint,distance,bend,bearing} from './course.js';
import {street} from './street.js';
import {race} from './race.js';
import {atmosphere} from './effects.js';
import {audio} from './audio.js';
import {lifts} from './lifts.js';
import {maps,route,level,selectMap,floorAt} from './routes.js';
import {decorate,weather} from './scenery.js';
import {security} from './security.js';

const $=id=>document.getElementById(id);
const {sin,cos,PI,min,max,abs}=Math;
const clamp=(v,lo=0,hi=1)=>max(lo,min(hi,v));
const smooth=x=>{const s=clamp(x);return s*s*(3-2*s)};
const {damp,lerp}=T.MathUtils;
const nameField=$('name'),canvas=$('scene'),touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
for(const slot of document.querySelectorAll('.face')){
 const img=new Image();img.alt='';img.src='./assets/faces.png';slot.append(img);
}
const storageKey='semester-rush.profile.1';
let profile={girl:false,name:'Shrikant',streetBest:null},saved=true;
try {
 const old=JSON.parse(localStorage.getItem(storageKey));
 if(old&&typeof old.name==='string')profile={girl:!!old.girl,name:old.name,best:Number(old.best)||null,streetBest:Number(old.streetBest)||null};
}catch{saved=false}
function save(){
 profile.name=nameField.value.trim()||'Shrikant';
 try{localStorage.setItem(storageKey,JSON.stringify(profile))}catch{saved=false}
}
let state='load',scene,camera,renderer,backdrop,runners,hero,others,paper,shadowTex;
function select(girl){
 profile.girl=girl;
 $('female').setAttribute('aria-pressed',girl);$('male').setAttribute('aria-pressed',!girl);
 document.querySelector('#nameplate .face').classList.toggle('girl',girl);
 if(state==='title'&&runners){
  for(const r of runners)r.root.visible=r.contact.visible=false;
  hero=runners[girl?1:0];
  titleJump=0;
  audio.speak(girl?'चलो जल्दी, नौ बजने वाले हैं!':'चलो भागते हैं!',{rate:1.12,pitch:girl?1.2:0.96,force:true});
  showTitleBubble(girl?'Chalo jaldi, 9 bajne wale hain!':'Chalo bhaagte hain!');
 }
}
nameField.value=profile.name;select(profile.girl);
$('male').onclick=()=>{select(false);save()};
$('female').onclick=()=>{select(true);save()};
nameField.oninput=save;
// Keep the name editable above a phone's on-screen keyboard.
function fitKeyboard(){
 const vp=window.visualViewport;
 const box=$('select');
 box.style.marginBottom='';
 if(!vp||document.activeElement!==nameField)return;
 const overflow=nameField.getBoundingClientRect().bottom+12-vp.height-vp.offsetTop;
 if(overflow>0)box.style.marginBottom=overflow+'px';
}
window.visualViewport?.addEventListener('resize',fitKeyboard);
nameField.onblur=()=>{nameField.value=profile.name;$('select').style.marginBottom=''};
nameField.onfocus=()=>{nameField.select();fitKeyboard()};
for(let i=0;i<18;i++){
 const el=document.createElement('i');
 el.style.cssText='left:'+Math.random()*126+'%;animation-delay:-'+Math.random()*12+'s;animation-duration:'+(7+Math.random()*7)+'s';
 $('motes').append(el);
}
$('fullscreen').hidden=!document.fullscreenEnabled;
$('fullscreen').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{$('fullscreen').hidden=true}
};

const keys=new Set(), fingers=new Map();
let world,contest,fx,rides,late=false,pendingMove=null,liftCount=0;
let stage,guard,climate,skyTex,treeTex,lastMap=-1,choice=0,advance=false,lap=0,clockBase=0,rank=0,marks=[],failed=false;
const campaignKey='semester-rush.campaign.1';
let progress={unlocked:0,selected:0,bests:[],scores:[],kit:0,endless:0,clocks:[0]};
try{const p=JSON.parse(localStorage.getItem(campaignKey));if(p&&Array.isArray(p.scores))Object.assign(progress,p)}catch{}
choice=progress.selected;
function remember(){
 progress.selected=choice;
 const m=maps[choice];
 $('startLabel').textContent=m.name;
 if($('stageCode'))$('stageCode').textContent=choice===5?'∞':'0'+(choice+1);
 if($('stageMeta')){
  const stars=choice===5?'':progress.scores[choice]?' · '+'★'.repeat(progress.scores[choice])+'☆'.repeat(3-progress.scores[choice]):'';
  $('stageMeta').textContent=choice===5?'Open road · Best '+progress.endless+' m':m.subtitle+' · '+m.length+' m'+stars;
 }
 if($('homeStars')){
  const total=[0,1,2,3,4].reduce((n,i)=>n+(progress.scores[i]||0),0);
  $('homeStars').textContent='★ '+total+'/15';
 }
 try{localStorage.setItem(campaignKey,JSON.stringify(progress))}catch{}
}
remember();
const quickHints=touch?[['Swipe','Steer'],['Hold','Sprint'],['↑','Jump'],['↓','Slide']]:[['A/D','Steer'],['W','Sprint'],['Space','Jump'],['S','Slide'],['Enter','Play']];
if($('quickKeys')){
 for(const [k,act] of quickHints){
  const pill=document.createElement('span'),key=document.createElement('kbd');
  key.textContent=k;pill.append(key,' '+act);$('quickKeys').append(pill);
 }
}
let elapsed,phase,travel,pace,fast,x,dx,target,lift,slideAge,shake,camX,tilt,beat,previous,slow=0,leadIn;
let quality=2,spoken=0,dialogUntil=0,who=0,savedBest=0,samples=0;
const playTime=()=>state==='intro'||state==='running';
function clearInput(){keys.clear();fingers.clear();rides?.release();pendingMove=null}
function modal(kind,title,detail,action,other=''){
 $('rating').hidden=kind!=='result'||level===5;
 $('mapList').hidden=kind!=='maps';$('modal').classList.toggle('mapMode',kind==='maps');
 $('replay').hidden=kind!=='result'||!advance;
 $('modal').classList.toggle('result',kind==='result');
 $('modal').classList.toggle('paused',kind==='paused');
 $('mix').hidden=kind!=='paused'&&kind!=='audio';
 $('record').hidden=$('summary').hidden=kind!=='result';
 $('headline').textContent=title;
 $('detail').textContent=detail;
 $('primary').replaceChildren();
 const label=document.createElement('span');label.textContent=action;$('primary').append(label);
 $('secondary').hidden=!other;$('secondary').textContent=other;
 $('close').hidden=kind==='result'||kind==='error';
 $('keys').replaceChildren();
 if(kind==='help'||kind==='paused'){
   const rows=touch?[['Swipe left / right','Steer'],['Hold','Sprint'],['Swipe up','Jump'],['Swipe down','Slide'],['Tap Ⅱ','Pause']]:
   [['A D   /   ← →','Steer'],['Hold W','Sprint'],['Space','Jump'],['S','Slide'],['Esc','Pause']];
   for(const [key,act] of rows){
     const row=document.createElement('div'),keycap=document.createElement('kbd');
     keycap.textContent=key;row.append(keycap,act);$('keys').append(row);
   }
 }
 $('kicker').textContent=kind==='result'?'IIT MAHURA   /   '+route.name:kind==='error'?'Semester Rush':'IIT MAHURA   /   Exam day';
 $('modal').hidden=false;
 $('primary').focus({preventScroll:true});
}
let titleTime=0,titleTravel=0,titleBeat=0,titleJump=-1,titleX=0,titleTarget=0,titleDx=0,titleSpeechAt=2.4,titleLine=0,titleBubbleUntil=0,titleUserHeard=false;
const titleLines=[
 ['8:45 AM! Jaldi bhaago!','आठ पैंतालीस हो गए! जल्दी भागो!'],
 ['Hall ticket le liya kya?','हॉल टिकट ले लिया क्या?'],
 ['Roll number yaad hai?','रोल नंबर याद है?'],
 ['Exam hall Block A mein hai!','एग्ज़ाम हॉल ब्लॉक ए में है!']
];
function showTitleBubble(txt){
 const el=$('homeBubble');if(!el)return;
 el.textContent=txt;el.hidden=false;titleBubbleUntil=titleTime+2.6;
}
function triggerTitleJump(withLine=true){
 if(state!=='title'||!hero)return;
 if(titleJump<0)titleJump=0;
 if(withLine){
  titleUserHeard=true;
  const [bub,hi]=titleLines[titleLine++%titleLines.length];
  showTitleBubble(bub);
  audio.speak(hi,{rate:1.12,pitch:profile.girl?1.2:0.98,force:true});
 }
}
function setupTitle(){
 if(!renderer||!runners)return;
 buildStage();
 for(const r of runners)r.root.visible=r.contact.visible=false;
 hero=runners[profile.girl?1:0];
 others=runners.slice(2);
 for(const [i,r] of others.entries()){
  r.lane=[-2.1,2.05,-3.35,3.25][i];
  r.x=r.lane;r.travel=[4.4,5.6,9.2,11.1][i];r.beat=1.4*i;r.move=0;
 }
 titleTime=0;titleTravel=0;titleBeat=0;titleJump=-1;titleX=0;titleTarget=0;titleDx=0;
 titleSpeechAt=2.4;titleBubbleUntil=0;
 leadIn=0;travel=0;lastTime=performance.now();
 $('home').classList.add('live3d');
 if($('liveTag'))$('liveTag').hidden=false;
 if($('homeBubble'))$('homeBubble').hidden=true;
}
function home(){
 state='title';clearInput();audio.stop();remember();
 $('home').hidden=false;$('loading').hidden=$('play').hidden=$('modal').hidden=true;
 setupTitle();
}
function showMaps(){
 state='maps';$('mapList').replaceChildren();
 maps.forEach((map,i)=>{
   const b=document.createElement('button'),locked=i!==5&&i>progress.unlocked;
   b.disabled=locked;b.classList.toggle('chosen',i===choice);
   const title=document.createElement('b'),label=document.createElement('small'),badge=document.createElement('strong');
   title.textContent=(i===5?'∞':'0'+(i+1))+'   '+map.name;
   label.textContent=i===5?'Best '+progress.endless+' m':map.length+' m   ·   '+map.subtitle;
   badge.textContent=locked?'Locked':i===5?'GO':progress.scores[i]?'★'.repeat(progress.scores[i])+'☆'.repeat(3-progress.scores[i]):'Play';
   b.append(title,label,badge);b.onclick=()=>{choice=i;home()};$('mapList').append(b);
 });
 modal('maps','Choose a route','Finish each stage before the bell to unlock the next.','Back');
}
$('routes').onclick=showMaps;
if($('stageChip'))$('stageChip').onclick=showMaps;
$('replay').onclick=()=>{choice=level;start()};
$('controls').onclick=()=>{
 state='help';
 modal(state,'Controls','Sprint and jump to vault or wall-run. Take a lift or hop off with '+(touch?'the yellow button':'E')+'. On a cycle, tap it to pedal or hold to hop off. Jump and dodge on two wheels!','Got it');
};
$('sound').onclick=()=>{
 state='audio';
 modal(state,'Sound','Adjust the street sounds and music.','Done');
};
function speaker(){$('sound').classList.toggle('muted',!audio.levels.music&&!audio.levels.effects)}
for(const key of ['music','effects']){
 const input=$(key);input.value=audio.levels[key];
 const show=()=>{input.nextElementSibling.value=input.value+'%';speaker()};
 input.oninput=()=>{audio.set(key,input.value);show()};show();
}
function pause(){
 if(!playTime())return;
 audio.pause();
 clearInput();previous=state;state='paused';
 modal(state,'Paused','The exam clock is on hold.','Resume','Change runner');
}
function resume(){
 if(state==='paused'){audio.resume();state=previous;$('modal').hidden=true}
 else if(state==='help'||state==='audio'||state==='maps')home();
}
$('pause').onclick=pause;
$('primary').onclick=()=>{
 if(state==='result'){if(!advance)choice=level;start(advance?clockBase+elapsed:null)}
 else if(state==='error')location.reload();
 else resume();
};
$('secondary').onclick=home;$('close').onclick=resume;
$('select').onsubmit=e=>{e.preventDefault();if(state==='title'){save();nameField.blur();start()}};
window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
document.addEventListener('contextmenu',e=>{if(playTime())e.preventDefault()});
function jump(){
 if(rides.locked){if(rides.canQueue)pendingMove=jump;return}
 if(lift<0&&slideAge>.34&&contest.stats.stun<.3&&abs(contest.stats.wall)<.09){
   slideAge=2;
   if(rides.active||!contest.takeoff(x,travel,fast>.38||keys.has('KeyW'))){lift=0;audio.sound('jump')}
 }
}
function slide(){
 if(rides.locked){if(rides.canQueue)pendingMove=slide;return}
 if(rides.kind==='bike')return;
 if(slideAge>.79&&lift<0&&contest.stats.stun<.3&&!contest.stats.wall){slideAge=0;audio.sound('slide')}
}
function skip(){if(state==='intro'){phase=2.6;state='running'}}
function liftReady(){
 return state==='running'&&lift<0&&slideAge>.56&&contest.stats.stun<.21&&abs(contest.stats.wall)<.09;
}
function useLift(){
 if(state==='running'&&guard?.active){
   guard.act(x,travel);
   if(guard.hidden||guard.blend){keys.delete('KeyW');fingers.clear()}
   return
 }
 if(state!=='running'||$('lift').hidden||$('rideButton').hidden)return;
 if(!rides.active&&!liftReady())return;
 if(rides.active&&rides.kind!=='cycle'&&lift>=0)return;
 rides.press(travel);
}
$('stealth').onclick=useLift;
$('rideButton').onpointerdown=e=>{
 e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);useLift();
};
for(const evt of ['pointerup','pointercancel','lostpointercapture'])$('rideButton').addEventListener(evt,()=>rides.release());
$('rideButton').onclick=e=>{if(!e.detail&&!e.pointerType){useLift();rides.release()}};
const bind=['KeyA','KeyD','KeyW','KeyS','ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Space'];
addEventListener('keydown',e=>{
 if(e.code==='KeyE'&&playTime()){e.preventDefault();if(!e.repeat)useLift();return}
 if(e.code==='Escape'&&!e.repeat){
   if(playTime())pause();else if(['help','paused','audio','maps'].includes(state))resume();
   return;
 }
 if(state==='title'){
  if(e.code==='Enter'&&document.activeElement===document.body){start();return}
  if((e.code==='Space'||e.code==='ArrowUp')&&document.activeElement!==nameField){e.preventDefault();if(!e.repeat)triggerTitleJump(true);return}
  if((e.code==='KeyA'||e.code==='ArrowLeft'||e.code==='KeyD'||e.code==='ArrowRight')&&document.activeElement!==nameField){keys.add(e.code);return}
 }
 if(!playTime()||!bind.includes(e.code))return;
 e.preventDefault();if(e.repeat)return;
 skip();keys.add(e.code);
 if(e.code==='Space'||e.code==='ArrowUp')jump();
 if(e.code==='KeyS'||e.code==='ArrowDown')slide();
});
addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='KeyE')rides?.release()});
canvas.addEventListener('pointerdown',e=>{
 if(!playTime())return;
 skip();canvas.setPointerCapture(e.pointerId);
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,t:performance.now()});
});
function swipe(e){
 const f=fingers.get(e.pointerId);if(!f)return;
 // A long flick should move a single lane. A pause in contact allows another flick.
 const now=performance.now();
 if(f.swiped&&now-f.last<115){f.x=e.clientX;f.y=e.clientY;f.last=now;return}
 f.swiped=false;
 const u=e.clientX-f.x,v=e.clientY-f.y;
 if(max(abs(u),abs(v))<min(52,max(25,innerWidth*.065)))return;
 if(abs(u)>abs(v)){if(!rides.locked)target=clamp(target+Math.sign(u)*1.78,-3.79,3.79)}
 else if(v<0)jump();else slide();
 f.x=e.clientX;f.y=e.clientY;f.swiped=true;f.last=now;
}
canvas.addEventListener('pointermove',swipe);
canvas.addEventListener('pointerup',e=>{swipe(e);fingers.delete(e.pointerId)});
for(const evt of ['pointercancel','lostpointercapture'])canvas.addEventListener(evt,e=>fingers.delete(e.pointerId));

function addStudent(i){
 const runner=student(i);
 scene.add(runner.root);
 const contact=new T.Mesh(new T.PlaneGeometry(1.52,2.1),new T.MeshBasicMaterial({map:shadowTex,color:0x281e4c,transparent:true,depthWrite:false}));
 contact.rotation.x=-PI/2;scene.add(contact);
 const projected=new T.MeshBasicMaterial({color:0x272541,transparent:true,opacity:.38,side:T.DoubleSide,
   depthWrite:false,forceSinglePass:true,stencilWrite:true,stencilRef:0,stencilFunc:T.EqualStencilFunc,stencilZPass:T.IncrementStencilOp});
 projected.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`
    vec4 ground=modelMatrix*vec4(transformed,1.);
    ground.xz+=ground.y*vec2(-.74,.36);
    ground.y=.008;
    vec4 mvPosition=viewMatrix*ground;
    gl_Position=projectionMatrix*mvPosition;`)};
 const shape=new T.SkinnedMesh(runner.mesh.geometry,projected);
 shape.bind(runner.mesh.skeleton,new T.Matrix4());shape.frustumCulled=false;
 runner.root.add(shape);
 return Object.assign(runner,{contact,shape});
}
function resize(){
 if(!renderer)return;
 camera.aspect=innerWidth/innerHeight;
 if(state==='result')frameResult(1);
 camera.updateProjectionMatrix();
 const pixels=Math.sqrt([640000,1150000,2300000][quality]/(innerWidth*innerHeight));
 renderer.setPixelRatio(min(devicePixelRatio*(quality===0?.78:1),pixels,2));
 renderer.setSize(innerWidth,innerHeight,false);
 fx?.resize(quality);
 if(runners)for(const [i,r] of runners.entries()){
   r.edge.visible=i<2||quality>0;r.shape.visible=i<2||quality>0;
 }
 backdrop?.(camera);
 if(state==='paused'||state==='result'){climate.draw(camera,elapsed,quality,true);fx.draw(camera,fast,elapsed,contest.stats.impact,contest.stats.near)}
}
window.addEventListener('resize',resize);
function fail(title,msg){
 state='error';audio.stop();$('loading').hidden=true;
 modal(state,title,msg,'Reload');
}

async function boot(){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,stencil:true,powerPreference:'high-performance'});
 if(!gl){fail('WebGL 2 needed','Enable hardware acceleration or open this game in a browser with WebGL 2 support.');return}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('Graphics paused','The WebGL context was lost. Reload to restart the game.')});
 renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,stencil:true});
 scene=new T.Scene();camera=new T.PerspectiveCamera(53,1,.04,175);
 const loader=new T.TextureLoader();
 const [sky,tree]=await Promise.all([loader.loadAsync('./assets/sky.png'),loader.loadAsync('./assets/tree.png'),
    document.fonts.load('16px Anton'),document.fonts.load('16px Condensed'),document.fonts.load('16px Bangers'),
    ...['cover','faces'].map(id=>{const img=new Image();img.src='./assets/'+id+'.png';return img.decode()})]);
 sky.colorSpace=tree.colorSpace=T.SRGBColorSpace;
 skyTex=sky;treeTex=tree;fx=atmosphere(scene,renderer);
 rides=lifts(scene,fx,touch);
 shadowTex=paint(64,64,g=>{
   const f=g.createRadialGradient(32,32,1,32,32,31);
   f.addColorStop(0,'#ffffffff');f.addColorStop(.45,'#ffffff85');f.addColorStop(1,'#ffffff00');g.fillStyle=f;g.fillRect(0,0,64,64);
 });
 runners=Array.from({length:6},(_,i)=>addStudent(i));
 const sheet=paint(128,160,g=>{
   g.fillStyle='#fffde8';g.fillRect(0,0,128,160);g.fillStyle='#68718e';
   for(let i=0;i<9;i++)g.fillRect(10,12+i*15,i===0?61:105,3);
   g.fillStyle='#dd3528';g.font='28px Condensed';g.fillText('0/10',71,145);
 });
 const geo=new T.PlaneGeometry(.23,.295), mat=new T.MeshBasicMaterial({map:sheet,side:T.DoubleSide});
 paper=Array.from({length:16},()=>{const p=new T.Mesh(geo,mat);p.visible=false;scene.add(p);return p});
 resize();home();
 requestAnimationFrame(loop);
}
boot().catch(e=>{console.error(e);fail('Loading failed','Check that all game files are present and served together over HTTP.')});

function buildStage(){
 if(choice===lastMap)return;
 if(stage){
   climate.dispose();scene.remove(stage);
   const resources=new Set();
   stage.traverse(o=>{
     if(o.isInstancedMesh)resources.add(o);
     if(o.skeleton)resources.add(o.skeleton);
     if(o.geometry)resources.add(o.geometry);
     if(o.material){resources.add(o.material);const tex=o.material.map;if(tex&&tex!==treeTex)resources.add(tex)}
   });
   for(const res of resources)res.dispose();
 }
 selectMap(choice);lastMap=choice;stage=new T.Group();scene.add(stage);
 backdrop=campus(stage,skyTex,treeTex);
 scene.background=skyTex;scene.fog=stage.fog;
 world=street(stage);decorate(stage);
 guard=level===2?security(stage,touch):null;
 climate=weather(scene,renderer);
 contest=race(world,fx,touch);
 document.body.dataset.stage=level;
 backdrop(camera);
}

const speech=[
 [1.1,0,n=>n+', syllabus kya hai?',n=>n+', सिलेबस क्या है?'],
 [5.3,1,()=>'Mere notes! Bas do page the!',()=>'मेरे नोट्स! बस दो पेज थे!'],
 [9.8,2,()=>'Bhai, galat block hai!',()=>'भाई, गलत ब्लॉक है!'],
 [13.9,3,n=>n+', proxy laga de!',n=>n+', प्रॉक्सी लगा दे!'],
 [18,0,()=>'Roll number yaad hai?',()=>'रोल नंबर याद है?'],
 [22.5,2,()=>'Ek raat kaafi NAHI thi!',()=>'एक रात काफी नहीं थी!'],
 [26.4,1,n=>'Ruk ja, '+n+'!',n=>'रुक जा, '+n+'!'],
 [31,3,()=>'Galat subject padh liya!',()=>'गलत सब्जेक्ट पढ़ लिया!']
];
const voiceCast=[
 {rate:1.08,pitch:0.95},
 {rate:1.15,pitch:1.18},
 {rate:1.05,pitch:0.86},
 {rate:1.12,pitch:1.06}
];
const bubblePos=new T.Vector3();
let lost=0,lastTime=0;
function start(carriedTime=null){
 buildStage();remember();
 clockBase=carriedTime??(level===5?0:Math.min(progress.clocks[level]??300,[0,51,135,183,257][level]));
 guard?.reset();$('security').hidden=$('arrival').hidden=true;
 contest.reset(level===2?progress.kit:0);rides.reset();audio.start();audio.sound('start');late=failed=advance=false;lap=0;
 clearInput();$('modal').hidden=$('home').hidden=true;$('play').hidden=false;
 $('cue').hidden=$('tip').hidden=$('bubble').hidden=true;
 $('runnerName').textContent=profile.name;
 for(const runner of runners)runner.root.visible=runner.contact.visible=false;
 hero=runners[profile.girl?1:0];
 others=runners.slice(2);
 for(const [i,r] of others.entries()){
   r.x=r.lane=[-1.84,1.77,-3.22,3.19][i];
   r.travel=[3.6,4.3,8,10][i];r.beat=1.49*i;r.tripAt=[16,5.3,11,23.8][i];r.tripped=false;
   r.finished=0;r.move=0;r.wave=0;
 }
 for(const p of paper)p.visible=false;
 lastTime=performance.now();savedBest=progress.bests[level];
 elapsed=phase=travel=pace=fast=x=dx=target=shake=camX=tilt=beat=spoken=dialogUntil=lost=slow=samples=0;
 lift=-1;slideAge=2;state='intro';
 simulate(0);
}
function arrange(r,u,y,dist,yaw){
 r.root.visible=r.contact.visible=dist-travel>-2.7||state==='intro'||state==='outro';
 const m=dist-leadIn;
 const floor=floorAt(m);r.root.position.set(u+bend(m),y+floor,-m);r.root.rotation.y=yaw-bearing(m);
 r.root.rotation.x=r.root.rotation.z=0;
 r.contact.position.set(u+bend(m)-.1,.015+floor,-m+.08);
 r.shape.visible=floor<.01&&(r===hero||quality>0);
 r.contact.material.opacity=.59-.3*clamp(y);
}
function drop(r){
 audio.sound('paper',r.x/4);
 for(const [i,p] of paper.entries())if(i<8){
   p.visible=true;p.life=0;p.position.set(r.x+bend(r.travel),1.3+floorAt(r.travel),-r.travel);
   p.vx=(i%2?1:-1)*(.43+i*.155);p.vy=.61+sin(i*8)*1.28;
 }
}
function friends(dt,intro,finish){
 for(const [i,r] of others.entries()){
   const age=elapsed-r.tripAt;
   const trip=smooth(age/.21)*smooth((1.08-age)/.52);
   if(age>0&&!r.tripped){r.tripped=true;if(i===1)drop(r)}
   const delta=r.travel-travel;
   // Some rivals match the player's surge, then tire on the home straight.
   const kick=fast*[2.19,.88,2.36,1.45][i];
   const packSpeed=clamp(7.6+kick+sin(i*4+elapsed*1.13)*1.17+.45*cos(i+elapsed*.57)-.33*(delta-4),4.4,11.8);
   const speed=lerp(7.25+.31*i,packSpeed,smooth((distance-r.travel-20)/24))*(1-.87*trip)*(guard?.active?.54:1);
   const adjustment=state==='intro'?0:dt*speed;
   r.travel+=adjustment;
   if(!r.finished&&r.travel>=distance)r.finished=elapsed;
   const desired=r.lane+.49*sin(i+elapsed*1.6)+.33*sin(3*i+elapsed*.81);
   const guide=contest.guide(desired,r.travel);
   let avoid=guide.target;
   if(rides.near&&abs(r.travel-rides.vd)<3.4){
     const gap=rides.wide?1.62:.97;
     if(abs(avoid-rides.vx)<gap){
       const dir=r.x<rides.vx?-1:1;
       avoid=rides.vx+dir*gap;
       if(abs(avoid)>3.92)avoid=rides.vx-dir*gap;
     }
   }
   if(abs(delta)<2&&abs(x-avoid)<1){
     const dir=(r.x>x?1:-1);
     avoid=x+dir*.97;
     if(abs(avoid)>3.95)avoid=x-dir;
   }
   for(const other of others){
     if(other!==r&&abs(other.travel-r.travel)<1.3&&abs(avoid-other.x)<.76)avoid+=Math.sign(r.lane-other.lane)*.72;
   }
   if(guard)avoid=guard.pass(avoid,r.travel);
   const prev=r.x;r.x=damp(r.x,clamp(avoid,-3.84,3.84),6,dt);
   r.move=damp(r.move,(r.x-prev)/max(dt,.001),12,dt);
   const moving=state==='intro'?smooth(phase/1.58):1;
   r.beat+=dt*(10.3+.44*speed+i*.15)*moving;
   const h=guide.jump;
   arrange(r,r.x,h*1.24,r.travel,-r.move*.1);
   r.pose(r.beat,.94*moving,.46*moving,h,guide.slide,clamp(r.move*.14,-1,1),trip);
   const flag=rides.near&&rides.offering&&abs(delta)<8&&abs(r.x-rides.vx)<3&&h+guide.slide+trip<.1;
   r.wave=damp(r.wave,flag?1:0,10,dt);
   if(r.wave>.01)r.flag(rides.vx>r.x?1:-1,r.wave,elapsed);
 }
 for(const p of paper)if(p.visible){
   p.life+=dt;p.position.y=max(.028,p.position.y+(p.vy-p.life*3.21)*dt);
   p.position.x+=p.vx*dt;p.position.z+=dt*.68;p.rotation.set(p.life*7,p.life*p.vx,p.life*3.5);
   if(p.life>1.8)p.visible=false;
 }
}
function chatter(){
 if(state!=='running'||guard?.active||guard?.chase){$('bubble').hidden=true;return}
 if(spoken<speech.length&&elapsed>=speech[spoken][0]){
   const [,id,phrase,hindi]=speech[spoken++];
   who=others[id];dialogUntil=elapsed+2.5;
   const chars=Array.from(profile.name),shortName=chars.length>18?chars.slice(0,17).join('')+'…':profile.name;
   $('bubble').textContent=phrase(shortName);
   if(who.root.visible&&abs(who.travel-travel)<14){
     audio.sound('panic',who.x/4);
     const cast=voiceCast[id]||voiceCast[0];
     audio.speak(hindi(shortName),cast);
   }
 }
 const el=$('bubble');
 el.hidden=elapsed>dialogUntil||!who||lift>=0||rides.active||!$('action').hidden||!$('alert').hidden;
 if(el.hidden)return;
 bubblePos.copy(who.root.position);bubblePos.y+=2.4;bubblePos.project(camera);
 if(abs(bubblePos.x)>1.1||bubblePos.z>1||!who.root.visible){el.hidden=true;return}
 const pad=el.offsetWidth/2+10;
 el.style.left=clamp((bubblePos.x*.5+.5)*innerWidth,pad,innerWidth-pad)+'px';
 el.style.top=max(min(innerHeight*(.5-.5*bubblePos.y),innerHeight*.34),el.offsetHeight+$('items').getBoundingClientRect().bottom+12)+'px';
}
function end(){
 state='outro';phase=0;clearInput();
 liftCount=rides.count;
 rides.reset();
 rank=1+others.filter(o=>o.finished>0&&o.finished<=elapsed).length;
 lost=late||failed;
 const stats=contest.stats;
 marks=[elapsed<=route.par,stats.items===3,level===2?!guard.caught:stats.hits===0];
 if(level===5)progress.endless=max(progress.endless,Math.floor(lap*distance+travel));
 else if(!lost){
   progress.scores[level]=max(progress.scores[level]||0,marks.filter(Boolean).length);
   if(!savedBest||elapsed<savedBest)progress.bests[level]=elapsed;
   if(level<2)progress.kit|=stats.kit;
   if(level<4){
     advance=true;choice=level+1;
     progress.unlocked=max(progress.unlocked,choice);
     progress.clocks[choice]=min(progress.clocks[choice]??300,clockBase+elapsed);
   }
 }
 remember();
 for(const id of ['action','combo','alert','security'])$(id).hidden=true;
 if(level===4&&!lost)audio.sound('bell');
 audio.sound(lost?'lose':'win');
}
function results(){
 state='result';audio.stop();
 $('play').hidden=true;
 if(level===5){
   $('yourTime').textContent=Math.floor(lap*distance+travel)+' m';$('best').textContent='Best '+progress.endless+' m';
   $('summary').textContent='×'+contest.stats.longest+' best combo';
   modal('result','Three strikes!',profile.name+', you outran the syllabus.','Run again','Main menu');return;
 }
 const {items,hits,longest}=contest.stats;
 const text=profile.name+(late?', that was the 9 AM bell! Sprint to save time.':failed?', the guard caught you! Throw a paper or blend in next time.':level===4?', you made it to seat 42. Now, which subject is this?':level===2?(guard.caught?', you escaped the guard. Try sneaking through next time!':', you slipped past security!'):', you finished '+['first','second','third','fourth','fifth'][rank-1]+'. '+maps[choice].name+' is open!');
 $('rating').replaceChildren();
 [route.par+'s par','Exam kit',level===2?'Stealth':'No hits'].forEach((label,i)=>{
   const cell=document.createElement('span');cell.textContent=(marks[i]&&!lost?'★ ':'☆ ')+label;
   cell.className=marks[i]&&!lost?'earned':'';$('rating').append(cell);
 });
 $('summary').textContent=items+'/3 items   ·   '+hits+(hits===1?' hit':' hits')+'   ·   ×'+longest+' best combo'+(liftCount?'   ·   '+liftCount+(liftCount===1?' lift':' lifts'):'');
 $('yourTime').textContent=elapsed.toFixed(2)+'s';
 $('best').textContent=late?'9:00 AM':failed?'Detention':!savedBest||elapsed<savedBest?'Personal best!':'Best  '+savedBest.toFixed(2)+'s';
 modal('result',late?'Too late!':failed?'Busted!':level>=2?'IIT MAHURA':route.goal+'!',text,advance?'Next stage':lost?'Retry':'Run again','Main menu');
}
function frameResult(amount){
 const small=innerWidth<=innerHeight;
 if(amount>0)camera.setViewOffset(innerWidth,innerHeight,small?0:-innerWidth*.21*amount,small?innerHeight*.194*amount:0,innerWidth,innerHeight);
 else if(camera.view?.enabled)camera.clearViewOffset();
}
function hud(intro,finish){
 const minutes=45+Math.floor((clockBase+elapsed)/20);
 $('time').textContent=level===5?'×'+max(0,3-contest.stats.hits):minutes>=60?'9:00':'8:'+minutes;
 $('distance').textContent=(level===5?Math.floor(lap*distance+travel):Math.ceil(max(0,distance-travel)))+' m';
 $('stageTag').textContent=route.name+(level===5?'  •  Lap '+(lap+1):'');
 $('filled').style.width=100*clamp(travel/distance)+'%';
 $('streak').style.opacity=fast*.39;
 const cue=$('cue');
 cue.hidden=state!=='intro';cue.textContent=level===0?'8:45 AM • Exam at 9!':level===2?(touch?'Tap':'E')+' • Hide, blend or distract':level===5?'Three strikes!':route.tip;
 $('arrival').hidden=state!=='outro'||lost||level<2;
 const tip=$('tip');tip.hidden=state!=='running'||elapsed>3.2||!$('action').hidden||rides.active;
 if(!tip.hidden&&!tip.childNodes.length){
   if(touch)tip.textContent='Swipe to steer, jump or slide  •  Hold to sprint';
   else tip.innerHTML='<kbd>A D</kbd> Steer <kbd>W</kbd> Sprint <kbd>Space</kbd> Jump <kbd>S</kbd> Slide';
 }
 $('pause').hidden=state==='outro';
 $('items').hidden=state==='outro';
}
function simulate(dt){
 const stats=contest.stats;
 phase+=dt;
 if(state==='intro'&&phase>2.45)skip();
 const intro=state==='intro'?1-smooth((phase-.46)/1.98):0;
 const finish=state==='outro'?smooth(phase/1.32):0;
 leadIn=state==='intro'?7.4*(1-(phase/2.45)**2):0;
 if(state==='running'){
   elapsed+=dt;
   rides.step(dt,travel,x,liftReady(),lift<0&&slideAge>.51);
   if(pendingMove&&!rides.locked){const move=pendingMove;pendingMove=null;move()}
   const steer=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
   if(rides.car)target=rides.autoLane;
   else if(steer&&!rides.locked)target=clamp(target+dt*steer*(rides.active?8.4:6.6),-3.79,3.79);
   let sprint=keys.has('KeyW');
   for(const f of fingers.values())if(performance.now()-f.t>148)sprint=true;
   fast=damp(fast,rides.active?clamp((rides.power-6)/6):sprint?1:0,5,dt);
   const stunned=stats.stun>.19;
   const securityPace=guard?.step(dt,x,travel,sprint,stats,others);
   const desired=securityPace??(rides.active?rides.power:(6.1+fast*4.4+(stats.boost>.01?.85:0)+min(6,lap*1.15)));
   pace=damp(pace,desired*(stunned?.32:1),stunned?18:rides.active?6:9,dt);
   if(guard?.hidden)pace=0;
   travel+=dt*pace;
   if(guard&&!guard.hidden)target=guard.pass(target,travel);
   if(lift>=0){lift+=dt;if(lift>.804){lift=-1;shake=.083;audio.sound('land')}}
   slideAge+=dt;
   if(level===5){
     if(stats.hits>=3){failed=true;end()}
     else if(travel>=distance){
       travel-=distance;lap++;
       for(const o of others){o.travel-=distance;o.finished=0}
       const {hits,longest,chain}=stats;contest.reset();Object.assign(stats,{hits,longest,chain});
       rides.reset();audio.sound('item');
     }
   }else if(clockBase+elapsed>=300||travel>=distance||guard?.detained){
     failed=!!guard?.detained;late=clockBase+elapsed>=300;
     if(!failed&&!late)travel=distance;end()
   }
 }
 if(state==='outro'){
   pace=damp(pace,0,6,dt);fast=damp(fast,0,6,dt);
   if(level===4&&!lost){target=0;travel=distance}
   else if(level===5)pace=0;
   else travel+=dt*pace;
   slideAge+=dt;lift=-1;
 }
 const prev=x;
 x=damp(x,target,14,dt);
 dx=damp(dx,(x-prev)/max(.001,dt),16,dt);
 const lean=clamp(dx*.15,-1,1);
 const jumpT=clamp(lift/.804),height=4*jumpT*(1-jumpT)*1.38;
 const air=smooth(jumpT*4)*smooth((1-jumpT)*4);
 const slide=smooth(slideAge/.135)*smooth((.79-slideAge)/.21);
 const run=(1-finish)*(state==='intro'?smooth(phase/1.58):guard?.hidden?0:1);
 world.frame(travel,elapsed,rides.car);
 if(state==='running')contest.update(dt,elapsed,x,travel,pace,height,slide,fast,rides.kind);
 const wall=stats.wall*(1-finish),ride=abs(wall);
 const stumble=min(1,stats.stun*1.64)*(1-finish);
 beat+=dt*(12.01+fast*2.69)*(1-air*.83-slide*.64)*(.13+.87*run);
 if(state==='running')audio.tick(elapsed,pace,beat,!rides.active&&!wall&&lift<0&&slide<.1,stats.car,clockBase+elapsed,level===1||level===5,rides.kind,guard?.chase);
 arrange(hero,lerp(x,Math.sign(wall)*3.58,ride),height+ride*1.16,travel,-lean*.39);
 hero.pose(beat,run,fast,air,slide,lean,stumble,lost?0:finish,lost?finish:0,stats.vault,wall);
 if(guard&&state==='running')hero.sneak(guard.sneak);
 if(level===4&&!lost&&finish>0)hero.sit('car',finish,0,0,0,0);
 rides.frame(dt,elapsed,x,travel,pace,lean,height,slide,hero,stats);
 friends(dt,intro,finish);
 // Position lags a turn, aim leads it. Counter-roll and FOV increase with speed.
 const mobile=innerWidth<innerHeight;
 const positionX=clamp(x,-3.15,3.15);
 camX=damp(camX,positionX,7.9,dt);
 shake=damp(shake,0,17,dt);
 const angle=(intro*2.84+finish*2.78)*(x>0?-1:1)-rides.yaw*(mobile?.68:1);
 const radius=(mobile?4.94:4.25)-intro*1.92+fast*.2-finish*.88+rides.cam*(rides.car?1.41:.56);
 const headBob=sin(beat*2)*.019*run;
 const jolt=stats.impact*(1-finish)*sin(elapsed*67);
 const camY=2.53+.37*height+.55*ride-.58*slide+headBob-shake-1.26*intro-1.39*finish+.137*jolt+rides.cam*(rides.car?1.18:.29);
 const camD=travel-leadIn-cos(angle)*radius;
 const baseY=floorAt(travel);
 const exam=level===4&&!lost?finish:0;
 camera.position.set(camX+bend(camD)+sin(angle)*radius+.14*jolt,camY+baseY+exam*.6,-camD+exam*.65);
 camera.fov=(mobile?59:50)+6*fast-5*intro-3*slide+2*rides.cam;camera.updateProjectionMatrix();
 frameResult(finish);
 const aimY=1.16+.47*height+.59*ride-.34*slide-.09*finish+.1*intro;
 const aimD=travel-leadIn+(1-intro-finish)*1.38;
 camera.lookAt(bend(aimD)+lerp(x*.84,camX,intro+finish),aimY+baseY-.16*exam,-aimD);
 tilt=damp(tilt,.046*lean-.068*intro+.14*wall+.07*jolt+rides.roll,8,dt);
 camera.rotateZ(tilt);camera.updateMatrixWorld();
 if(state==='outro'){
   for(const r of others){
     if(r.travel>travel-.84||r.travel<travel-18)r.root.visible=r.contact.visible=false;
   }
 }
 hud(intro,finish);chatter();
 rides.display(pace,travel,liftReady());
 fx.step(dt,elapsed,travel);
 climate.draw(camera,elapsed,quality);
 fx.draw(camera,fast,elapsed,stats.impact*(1-finish),stats.near);
 if(state==='outro'&&phase>1.98)results();
}
function simulateTitle(dt){
 if(!hero||!others||!world)return;
 titleTime+=dt;
 titleTravel=(titleTravel+dt*5.4)%max(80,distance-40);
 const steer=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
 if(steer)titleTarget=clamp(titleTarget+dt*steer*4.8,-2.6,2.6);
 titleX=damp(titleX,titleTarget,8,dt);
 titleDx=damp(titleDx,(titleTarget-titleX)*2.4,10,dt);
 if(titleJump>=0){titleJump+=dt;if(titleJump>.78)titleJump=-1}
 const jt=titleJump>=0?clamp(titleJump/.78):0,hy=titleJump>=0?4*jt*(1-jt)*1.28:0;
 const air=titleJump>=0?smooth(jt*4)*smooth((1-jt)*4):0;
 titleBeat+=dt*11.6*(1-air*.7);
 world.frame(titleTravel,titleTime,false);
 const m=titleTravel;
 const floor=floorAt(m);
 hero.root.visible=hero.contact.visible=true;
 hero.root.position.set(titleX+bend(m),hy+floor,-m);
 hero.root.rotation.set(0,-clamp(titleDx*.16,-.4,.4)-bearing(m),0);
 hero.contact.position.set(titleX+bend(m)-.1,.015+floor,-m+.08);
 hero.contact.material.opacity=.55-.28*clamp(hy);
 hero.pose(titleBeat,1,.65,air,0,clamp(titleDx*.18,-1,1),0);
 for(const [i,r] of others.entries()){
  const dm=titleTravel+r.travel*.65+sin(titleTime*.7+i*1.9)*.9;
  const rx=r.lane+sin(titleTime*1.1+i*2.1)*.45;
  const rf=floorAt(dm);
  r.beat+=dt*(10.8+i*.35);
  r.root.visible=r.contact.visible=true;
  r.root.position.set(rx+bend(dm),rf,-dm);
  r.root.rotation.set(0,-bearing(dm),0);
  r.contact.position.set(rx+bend(dm)-.1,.015+rf,-dm+.08);
  r.pose(r.beat,.95,.45,0,0,0,0);
 }
 const mobile=innerWidth<innerHeight;
 const sway=sin(titleTime*.55)*.38;
 const camD=titleTravel-(mobile?4.9:4.5);
 const side=mobile?0.35:1.65;
 camera.position.set(bend(camD)+titleX*.38+side+sway,floor+(mobile?2.15:1.85),-camD);
 camera.fov=mobile?58:52;camera.updateProjectionMatrix();
 const aimD=titleTravel+(mobile?2.2:1.6);
 camera.lookAt(bend(aimD)+titleX*.65-(mobile?0:.85),floor+(mobile?1.15:1.18),-aimD);
 camera.updateMatrixWorld();
 if(titleTime>=titleSpeechAt){
  titleSpeechAt=titleTime+6.4;
  const [bub,hi]=titleLines[titleLine++%titleLines.length];
  showTitleBubble(bub);
  if(titleUserHeard)audio.speak(hi,{rate:1.1,pitch:profile.girl?1.18:0.96,force:true});
 }
 const el=$('homeBubble');
 if(el&&!el.hidden){
  if(titleTime>titleBubbleUntil)el.hidden=true;
  else{
   bubblePos.copy(hero.root.position);bubblePos.y+=2.35;bubblePos.project(camera);
   if(abs(bubblePos.x)>1.2||bubblePos.z>1)el.hidden=true;
   else{
    const pad=el.offsetWidth/2+12;
    el.style.left=clamp((bubblePos.x*.5+.5)*innerWidth,pad,innerWidth-pad)+'px';
    el.style.top=clamp(innerHeight*(.5-.5*bubblePos.y),78,innerHeight-150)+'px';
   }
  }
 }
 fx.step(dt,titleTime,titleTravel);
 climate.draw(camera,titleTime,quality);
 fx.draw(camera,.28,titleTime,0,0);
}
$('home').addEventListener('pointerdown',e=>{
 if(state!=='title')return;
 if(e.target.closest('button,a,input,label,#select,.utilities'))return;
 triggerTitleJump(true);
});
function loop(now){
 requestAnimationFrame(loop);
 const real=max(0,(now-lastTime)/1000);lastTime=now;
 if(state==='title'){simulateTitle(min(real,.08));return}
 if(!playTime()&&state!=='outro')return;
 // Measure a window of frames. A mix of 16 and 33 ms frames can be
 // consistently slow even though it never produces a long slow streak.
 if(playTime()&&quality>0&&phase>.34&&real>0&&real<.12){
   slow+=min(real,.05);samples++;
   if(samples>=24){
     if(slow/samples>(quality===2?.0205:.0305)){quality--;resize()}
     slow=samples=0;
   }
 }
 const sloMo=contest.stats.slow>0;
 contest.stats.slow=max(0,contest.stats.slow-real);
 simulate(min(real,.1)*(sloMo?.56:1));
}
