import * as T from '../vendor/three.module.min.js';
import {audio} from './audio.js';
import {bend} from './course.js';
import {level,floorAt} from './routes.js';
const {max,min,abs}=Math;
const names=['ID card','Hall ticket','Pen'];
const labels={barrier:'Barricade',rail:'Low rail',water:'Puddle',prof:'Attendance kitni hai?',senior:'Intro de, junior!',dog:'Stray dog',cow:'Cow crossing',auto:'Auto!',chai:'Chai cart',cable:'LAN cable'};
const $=id=>document.getElementById(id);
Object.assign(labels,{proxy:'Proxy laga de!',paint:'Wet paint',clothes:'Laundry',desk:'Exam desk'});
export function race(street,fx,touch,stage){
 const stats={};
 const gold=new T.MeshBasicMaterial({color:0xffcc24}),tea=new T.MeshBasicMaterial({color:0x8a4518});
 const cupG=new T.CylinderGeometry(.27,.2,.46,14),teaG=new T.CylinderGeometry(.23,.23,.04,14),earG=new T.TorusGeometry(.14,.045,6,14);
 const cups=street.hazards.filter((h,i)=>h.move!=='dodge'&&i%4===1).map(h=>{
   const o=new T.Group(),top=new T.Mesh(teaG,tea),ear=new T.Mesh(earG,gold),d=h.m+2.4;
   top.position.y=.25;ear.position.x=.3;o.add(new T.Mesh(cupG,gold),top,ear);
   o.position.set(h.x+bend(d),.85+floorAt(d),-d);stage.add(o);return {o,d,x:h.x};
 });
 function nearMiss(t){
   stats.hitstop=.035;audio.chime(stats.nears++);if(touch)navigator.vibrate?.(15);
   const tag=document.createElement('div');tag.className='nearTag';tag.textContent='+NEAR MISS';
   tag.onanimationend=()=>tag.remove();$('play').append(tag);
 }
 let message='',color='',until=0,wall=0,wallAge=0,vaultAt=0,nextDust=0;
 function reset(kit=0){
   Object.assign(stats,{items:0,hits:0,chain:0,longest:0,slow:0,impact:0,stun:0,near:0,wall:0,vault:0,car:0,boost:0,rush:0,smash:0,hitstop:0,nears:0});
   for(const c of cups){c.taken=false;c.o.visible=true}
   $('play').classList.remove('rush');
   wall=wallAge=vaultAt=until=nextDust=0;
   street.reset();fx.reset();
   stats.kit=kit;
   for(const [i,el] of [...$('items').children].entries()){
     const has=!!(kit&(1<<i));el.classList.toggle('got',has);if(has)stats.items++;
   }
   for(const it of street.items)it.taken=!!(kit&(1<<it.id));
   $('alert').hidden=$('action').hidden=$('combo').hidden=true;
 }
 function alert(text,kind,now,duration=.96){
   message=text;color=kind;until=now+duration;
 }
 function series(text,t,near){
   stats.chain+=stats.rush>0?2:1;stats.longest=max(stats.longest,stats.chain);
   if(near){stats.slow=.245;stats.near=1;audio.sound('near');nearMiss(t)}
   else audio.sound('clear');
   stats.boost=.68;
   alert(text,'good',t,.75);
 }
 function takeoff(x,d,sprinting){
   if(stats.stun>.3)return false;
   if(sprinting)for(const strip of street.walls){
     if(abs(strip.d-d)<10&&x*strip.s>2.67){
       wall=strip.s;wallAge=0;audio.sound('wall');return true;
     }
   }
   const h=street.hazards.find(h=>h.move==='vault'&&abs(h.x-x)<h.r+.28&&h.m-d>0&&h.m-d<6.2);
   if(h&&sprinting)vaultAt=h.m;
   return false;
 }
 function update(dt,t,x,d,speed,height,slide,fast,vehicle){
   stats.near=max(0,stats.near-dt*3);stats.impact=max(0,stats.impact-dt*3.55);
   stats.stun=max(0,stats.stun-dt);stats.boost=max(0,stats.boost-dt);
   stats.vault=vaultAt&&height>0?max(0,1-abs(d-vaultAt)/3.46):0;
   if(vaultAt<d-1.5)vaultAt=0;
   if(wall){
     wallAge+=dt;
     if(wallAge>1.56||x*wall<2.16||!street.walls.some(w=>w.s===wall&&abs(w.d-d)<10.1))wall=0;
   }
   const amount=wall?wall*min(1,wallAge*6,(1.56-wallAge)*5):0;
   stats.wall=amount||stats.wall*Math.exp(-dt*14);
   if(abs(stats.wall)<.015)stats.wall=0;
   const onWall=abs(stats.wall)>.24;
   const wx=x+bend(d);
   stats.car=0;
   let threat=null,closest=Infinity;
   stats.rush=max(0,stats.rush-dt);$('play').classList.toggle('rush',stats.rush>0);
   for(const c of cups){
     c.o.rotation.y=t*3;
     if(c.taken||vehicle==='car'||abs(c.d-d)>.9||abs(c.x-x)>1)continue;
     c.taken=true;c.o.visible=false;stats.rush=4;stats.smash=1;
     audio.sound('item');fx.burst(wx,1.2,-d,'star',24);alert('Chai Rush!','good',t,1.2);
   }
   for(const item of street.items){
     if(item.taken||abs(item.d-d)>.9||abs(item.x-x)>1.1)continue;
     item.taken=true;item.o.visible=false;stats.items++;stats.kit|=1<<item.id;
     $('items').children[item.id].classList.add('got');
     audio.sound('item');fx.burst(wx,1.38,-d,'star',22);
     alert(names[item.id]+'  +1','good',t,1.28);
   }
   for(const h of street.hazards){
     const ahead=h.m-d,edge=abs(h.x-x)-h.r-(vehicle==='bike'?.346:.214);
     if(vehicle==='car'){if(ahead<=h.front)h.done=true;continue}
     if(h.type==='auto')stats.car=max(stats.car,1-abs(ahead)/21);
     if(h.done)continue;
     if(ahead>29)continue;
     const eta=(ahead-h.front)/(max(speed,5)*(h.type==='auto'?1.45:1));
     if(eta<1.66&&!h.warned){
       audio.sound(h.type,(h.x-x)/4);h.warned=true;
     }
     if(ahead>h.front && eta<1.46 && eta<closest && edge<.03){
       closest=eta;threat=h;
     }
     // Score at the leading edge. Once past, an obstacle cannot hit a second time.
     if(ahead>h.front)continue;
     h.done=true;
     const under=h.move==='slide'&&slide>.41;
     const over=(h.move==='vault'||h.move==='jump')&&(height>(h.move==='vault'?.635:.37)||onWall);
     if(edge>0){
       if(edge<.488&&speed>6.7&&!under&&!over)series('Close call!',t,true);
       continue;
     }
     if(over||under){
       series(onWall?'Wall run!':under?'Clean slide!':stats.vault?'Speed vault!':'Cleared!',t,false);
       fx.burst(wx,.41,-d,'star',9);continue;
     }
     if(stats.stun>.15)continue;
     if(stats.rush>0&&stats.smash&&h.type!=='cow'&&h.type!=='auto'){
       h.hit=true;stats.smash=0;fx.burst(wx,1,-d,'paper',24);audio.sound('clear');alert('Smashed it!','good',t,.9);continue;
     }
     h.hit=true;
     stats.chain=0;stats.hits++;stats.impact=1;stats.stun=h.type==='water'?.57:1.04;
     const wet=h.type==='water'||h.type==='paint';
     fx.burst(wx,wet?.19:1.31,-d,wet?'water':'paper',wet?42:10);
     audio.sound(wet?'water':'hit');
     alert(h.quip,'oops',t,1.12);
     if(level===4&&h.type==='prof'){stats.stun=1.9;audio.sound('whistle')}
   }
   if(t>=nextDust&&speed>5){
     nextDust=t+(slide>.1||onWall?.041:.123);
     if(height<.08)fx.burst(wx,.081+abs(stats.wall),-d+.19,onWall?'star':'dust',slide>.1?6:2);
   }
   const strip=!vehicle&&street.walls.find(w=>w.d-d>3.9&&w.d-d<13&&x*w.s>2.65);
   const prompt=$('action');
   prompt.hidden=!threat&&!strip||onWall||stats.stun>.54;
   if(!prompt.hidden){
     let cmd,description;
     if(strip&&fast>.38){
       cmd=touch?'↑ Swipe':'Space';description='Wall run';
     }else if(threat){
       const dodge=threat.move==='dodge',duck=threat.move==='slide';
       cmd=dodge?(threat.x>0?'← Left':'Right →'):duck?(touch?'↓ Swipe':'S · Slide'):(touch?'↑ Swipe':'Space');
       description=labels[threat.type];
       if(vehicle==='cycle'&&duck&&!touch)cmd='S · Duck';
     }else {cmd=touch?'Hold + ↑':'W + Space';description='Wall run'}
     $('move').textContent=cmd;$('obstacle').textContent=description;
     const eta=strip?(strip.d-d-3.9)/max(speed,5):closest;
     prompt.style.setProperty('--fill',min(1,max(0,1-eta/1.46)));
     prompt.classList.toggle('now',strip?strip.d-d<10:closest<(threat.move==='dodge'?.96:.63));
   }
   $('alert').hidden=t>until||!prompt.hidden;
   if(!$('alert').hidden){$('alert').textContent=message;$('alert').className=color}
   $('combo').hidden=stats.chain<2;$('combo').textContent='×'+stats.chain+' COMBO';
 }
 // Project an AI runner onto the safe side of traffic, or pose it for a jump or slide.
 function guide(lane,d){
   let target=lane,jump=0,slide=0;
   for(const h of street.hazards){
     const z=h.m-d;
     if(z>8||z< -3.65||abs(h.x-target)>h.r+.57)continue;
     if(h.move==='dodge'){
       const a=h.x-h.r-.67,b=h.x+h.r+.67;
       target=a< -3.84?b:b>3.84?a:abs(target-a)<abs(target-b)?a:b;
     }else if(h.move==='slide')slide=max(slide,min(1,(3.5-abs(z))*.68));
     else jump=max(jump,1-(z/3.43)**2);
   }
   return {target,jump,slide};
 }
 return {reset,stats,update,takeoff,guide};
}
