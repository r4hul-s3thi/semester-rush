// Original score and effects. All signals are created locally after a user gesture.
import {level as mapIndex} from './routes.js';
let rain;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const pitch=n=>440*2**((n-69)/12);
const key='semester-rush.audio.2';
let levels={music:38,effects:72};
try{const old=JSON.parse(localStorage.getItem(key));for(const k in levels)if(Number.isFinite(old?.[k]))levels[k]=clamp(old[k],0,100)}catch{}
let ctx,bus,fx,music,noise,wind,engine,motor,next,step=0,lastFoot=0,breath=0,chirp=0,playing=false;
function level(){
 if(!ctx)return;
 fx.gain.setTargetAtTime(levels.effects*.01,ctx.currentTime,.02);
 music.gain.setTargetAtTime(levels.music*.01,ctx.currentTime,.02);
}
function voice(freq,end,life,amp,type='sine',delay=0,group=fx,attack=.008,pan=0){
 if(!ctx||!playing)return;
 const t=ctx.currentTime+delay;
 const vol=ctx.createGain();let src;
 if(type==='noise'){
   src=ctx.createBufferSource();src.buffer=noise;
   const eq=ctx.createBiquadFilter();eq.type='bandpass';eq.Q.value=1.1;eq.frequency.value=freq;
   eq.frequency.exponentialRampToValueAtTime(end,t+life);src.connect(eq).connect(vol);
 }else{
   src=ctx.createOscillator();src.type=type;src.frequency.setValueAtTime(freq,t);
   src.frequency.exponentialRampToValueAtTime(end,t+life);src.connect(vol);
 }
 vol.gain.setValueAtTime(.0001,t);
 vol.gain.linearRampToValueAtTime(amp,t+attack);
 vol.gain.exponentialRampToValueAtTime(.0001,t+life);
 if(pan&&ctx.createStereoPanner){
   const p=ctx.createStereoPanner();p.pan.value=clamp(pan,-1,1);
   vol.connect(p).connect(group);
 }else vol.connect(group);
 src.start(t);src.stop(t+life+.01);
}
function start(){
 try{
   if(!ctx){
     const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
     ctx=new AC();
     const compressor=ctx.createDynamicsCompressor();
     compressor.threshold.value=-14;compressor.ratio.value=5;compressor.attack.value=.004;compressor.release.value=.21;
     bus=ctx.createGain();fx=ctx.createGain();music=ctx.createGain();
     fx.connect(bus);music.connect(bus);bus.connect(compressor).connect(ctx.destination);
     noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
     const data=noise.getChannelData(0);
     for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
     const src=ctx.createBufferSource();src.buffer=noise;src.loop=true;
     const filter=ctx.createBiquadFilter();filter.frequency.value=1110;
     wind=ctx.createGain();wind.gain.value=0;src.connect(filter).connect(wind).connect(fx);src.start();
     rain=ctx.createGain();rain.gain.value=0;
     const high=ctx.createBiquadFilter();high.type='highpass';high.frequency.value=1570;
     src.connect(high).connect(rain).connect(fx);
     motor=ctx.createOscillator();motor.type='triangle';motor.frequency.value=91;
     engine=ctx.createGain();engine.gain.value=0;motor.connect(engine).connect(fx);motor.start();
     level();
   }
   ctx.resume().catch(()=>{});
   rain.gain.setTargetAtTime(mapIndex===1?.104:0,ctx.currentTime,.16);
   playing=true;bus.gain.setTargetAtTime(.94,ctx.currentTime,.014);
   next=ctx.currentTime+.05;step=0;lastFoot=0;chirp=1;breath=2;
 }catch{playing=false}
}
const synth=typeof window!=='undefined'&&'speechSynthesis' in window?window.speechSynthesis:null;
let hindiVoice=null;
function pickHindi(){
 if(!synth)return null;
 const voices=synth.getVoices();
 return voices.find(v=>/^hi(-|_|$)/i.test(v.lang))||voices.find(v=>/hindi/i.test(v.name))||null;
}
if(synth){
 hindiVoice=pickHindi();
 synth.addEventListener?.('voiceschanged',()=>{hindiVoice=pickHindi()});
}
function quiet(){try{synth?.cancel()}catch{}}
function speak(text,{rate=1.08,pitch=1,lang='hi-IN',force=false}={}){
 if(!synth||!text||levels.effects<=0||(!playing&&!force))return;
 try{
  synth.cancel();
  const u=new SpeechSynthesisUtterance(text);
  u.lang=lang;
  if(!hindiVoice)hindiVoice=pickHindi();
  if(hindiVoice)u.voice=hindiVoice;
  u.volume=clamp(levels.effects*.01,0,1);
  u.rate=clamp(rate,.75,1.45);
  u.pitch=clamp(pitch,.7,1.45);
  synth.speak(u);
 }catch{}
}
function stop(){
 playing=false;quiet();if(!ctx)return;
 bus.gain.setTargetAtTime(0,ctx.currentTime,.013);
 wind.gain.setTargetAtTime(0,ctx.currentTime,.02);engine.gain.setTargetAtTime(0,ctx.currentTime,.02);
}
function pause(){quiet();if(ctx)ctx.suspend().catch(()=>{})}
function resume(){if(ctx)ctx.resume().catch(()=>{})}
function sound(kind,pan=0){
 if(!playing)return;
 const tone=(a,b,c,d,type,delay=0)=>voice(a,b,c,d,type,delay,fx,.006,pan);
 switch(kind){
   case 'panic':
     for(let i=0;i<3;i++){
       const hz=(pan<0?214:274)*[1,1.45,1.2][i];
       tone(hz,hz*.74,.16,.057,'triangle',i*.102);
       tone(hz*2,hz*1.5,.13,.021,'sine',i*.102);
     }break;
   case 'whistle':for(const d of [0,.238]){tone(1750,2414,.278,.094,'sine',d);tone(1809,2484,.272,.048,'sine',d)}break;
   case 'bell':for(const d of [0,.42,.84])for(const f of [726,1098,1462,2180])tone(f,f*.997,.97,.112,'sine',d);break;
   case 'bikeCall':case 'bikeStart':
     tone(73,kind==='bikeCall'?182:264,.48,.109,'sawtooth');tone(117,326,.3,.092,'triangle',.14);break;
   case 'carCall':case 'jam':case 'carStart':
     if(kind==='carStart'){tone(52,125,.51,.18,'triangle');break}
     for(const d of [0,.205])for(const f of [344,431])tone(f,f*.977,kind==='jam'?.35:.16,.058,'square',d);break;
   case 'cycleCall':case 'cycleStart':
     for(const d of [0,.133])for(const f of [1374,2110,2821])tone(f,f*.998,.72,.055,'sine',d);break;
   case 'pedal':tone(1380,412,.082,.133,'noise');tone(493,394,.085,.042,'triangle',.06);break;
   case 'board':tone(240,3430,.32,.212,'noise');tone(294,540,.22,.058,'sine');break;
   case 'off':tone(2210,248,.47,.23,'noise');tone(523,392,.23,.042,'triangle');break;
   case 'skid':tone(2640,413,.64,.34,'noise');tone(681,345,.37,.052,'sawtooth');break;
   case 'door':case 'lock':tone(126,47,.264,.34,'sine');tone(1330,414,.16,.224,'noise');tone(890,240,.11,.14,'noise',.077);break;
   case 'start':for(const d of [0,.14,.28])tone(1180,1150,.23,.08,'sine',d);break;
   case 'jump':case 'wall':tone(290,1820,.43,.21,'noise');tone(180,450,.18,.04,'triangle');break;
   case 'slide':tone(2820,280,.64,.26,'noise');tone(112,58,.26,.1,'triangle');break;
   case 'land':tone(178,47,.18,.26);tone(1200,640,.15,.24,'noise');break;
   case 'hit':tone(188,43,.36,.41,'triangle');tone(2060,340,.21,.33,'noise');tone(400,73,.43,.09,'sawtooth',.05);break;
   case 'water':for(let j=0;j<7;j++){tone(2700-j*280,870,.39,.14,'noise',j*.018);tone(410+j*88,1280,.105,.035,'sine',.03*j)}break;
   case 'paper':for(let k=0;k<4;k++)tone(5210,1840,.16,.11,'noise',k*.078);break;
   case 'auto':for(const d of [0,.19])for(const f of [390,493])tone(f,f*.97,.24,.06,'square',d);break;
   case 'cow':tone(115,82,.84,.16,'triangle');tone(232,163,.78,.077,'sawtooth',.08);break;
   case 'dog':for(const d of [0,.18]){tone(347,132,.18,.072,'sawtooth',d);tone(670,288,.172,.14,'noise',d)}break;
   case 'prof':case 'senior':for(let i=0;i<4;i++)tone(177+(i%2)*80,142,.15,.074,'triangle',i*.11);break;
   case 'item':for(const [j,f] of [880,1320,1760].entries())tone(f,f,.48,.096,'sine',j*.075);break;
   case 'near':tone(3300,520,.21,.21,'noise');tone(601,1210,.23,.061,'sine');break;
   case 'clear':tone(464,778,.18,.085,'triangle');tone(904,950,.19,.051,'sine',.065);break;
   case 'win':case 'lose':(kind==='win'?[62,66,69,74,78]:[64,61,58,50]).forEach((n,i)=>tone(pitch(n),pitch(n),.69,.139,'triangle',i*.127));break;
 }
}
// Eight bars of plucked lead, octave bass and hand-drum accents in 4/4.
const roots=[50,50,47,43,50,45,43,45];
const hook=[
  [74,0,78,81,0,78,76,0],[73,74,0,69,0,76,0,73],
  [71,0,74,0,78,0,83,81],[79,0,0,74,76,74,71,0],
  [74,0,78,81,0,86,85,81],[76,0,73,76,0,81,0,76],
  [79,0,83,81,79,0,74,71],[73,0,76,0,69,73,76,78]
];
// Independent bass changes, phrase contours and accents for each location.
const scores=[
 [[48,53,45,43,48,50,53,43],[12,16,0,19,16,0,14,12, 19,0,16,12,14,0,19,16],'triangle',119],
 [roots,null,'triangle',130],
 [[45,45,41,40,45,43,41,40],[12,0,0,19,0,0,13,0, 0,12,15,0,19,0,0,7],'sine',105],
 [[53,48,50,46,53,55,50,48],[19,16,12,0,21,19,16,14, 12,0,14,16,19,0,24,21],'triangle',138],
 [[47,42,43,45,47,45,43,42],[12,19,15,19,24,19,15,19, 12,0,19,22,24,0,22,19],'sine',146],
 [[50,46,48,45,50,53,48,45],[12,0,15,0,19,22,19,0, 24,19,0,17,15,12,0,7],'triangle',135]
];
function song(tempo){
 const now=ctx.currentTime;
 const [bass,motif,wave]=scores[mapIndex];
 next=Math.max(next,now);
 while(next<now+.105){
   const i=step%8,bar=Math.floor(step/8)%8,d=next-now,interval=motif?.[step%16];
   const p=motif?(interval?bass[bar]+interval:0):hook[bar][i];
   if(i%2===0){
     const b=pitch(bass[bar]-12+(i===6?7:0));
     voice(b,b,.29,.33,'triangle',d,music);
   }
   if(['10011000','10011001','10000100','10111001','10101010','11001011'][mapIndex][i]==='1')voice(i%4?182:143,53,.194,.43,'sine',d,music);
   if(i===2||i===6){
     voice(225,164,.119,.19,'triangle',d,music);
     voice(2140,920,.127,.27,'noise',d,music);
   }
   voice(7630,4410,.091,i%2?.104:.046,'noise',d,music);
   if(p){
     voice(pitch(p),pitch(p),.313,.177,wave,d,music,.004);
     voice(pitch(p+12),pitch(p+12),.137,.057,'sine',d,music);
     voice(pitch(p),pitch(p),.27,.042,'sine',d+.313,music,.008,.45);
   }
   step++;next+=30/tempo;
 }
}
function tick(t,pace,beat,ground,nearCar,elapsed,market,vehicle,chase){
 if(!ctx||!playing||ctx.state!=='running')return;
 song(scores[mapIndex][3]+Math.min(32,elapsed*.107)+pace*.58+(chase?36:0));
 wind.gain.setTargetAtTime(.031+.008*pace,ctx.currentTime,.11);
 const bike=vehicle==='bike',car=vehicle==='car';
 const rpm=bike?84+pace*6.25:car?47+pace*3.83:75+nearCar*46;
 motor.frequency.setTargetAtTime(rpm+sinus(t*29)*5+sinus(t*6)*4,ctx.currentTime,.04);
 engine.gain.setTargetAtTime((bike?.142:car?.125:.104*nearCar)*(1+.12*sinus(t*52)),ctx.currentTime,.08);
 const foot=Math.floor(beat/Math.PI);
 if(foot!==lastFoot&&ground&&pace>1){
   voice(market?142:114,54,.107,.164,'sine');
   voice([2170,2950,1240,987,1810,1430][mapIndex],343,.098,.196,'noise',0,fx,.003,foot%2?.15:-.15);
   if(mapIndex===1)voice(2920,4880,.129,.086,'noise',.034);
   if(mapIndex===4||mapIndex===0)voice(223,101,.089,.074,'triangle',.072);
 }
 lastFoot=foot;
 if(t>breath&&!vehicle){
   breath=t+1.97-pace*.091;
   voice(1341,643,.46,.017+.005*pace,'noise',0,fx,.103);
 }
 if(t>chirp){
   chirp=t+2.8+Math.random()*2;
   if(market)for(let i=0;i<14;i++){
     const f=130+Math.random()*240;
     voice(f,f*.85,.26,.019,'triangle',i*.069,fx,.044,sinus(i*16));
   }
   else for(let i=0;i<3;i++)voice(2180+180*i,3080,.133,.024,'sine',i*.143,fx,.035,-.61);
 }
}
const sinus=Math.sin;
function set(k,v){
 levels[k]=clamp(Number(v),0,100);level();
 try{localStorage.setItem(key,JSON.stringify(levels))}catch{}
}
export const audio={start,stop,pause,resume,sound,tick,levels,set,speak,quiet};
