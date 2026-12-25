import * as T from '../vendor/three.module.min.js';
import {bend,stageMoods} from './course.js';
import {floorAt,level} from './routes.js';
const {sin,cos,PI}=Math;
export function atmosphere(scene,renderer){
 const post=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const target=new T.WebGLRenderTarget(1,1,{depthBuffer:true,stencilBuffer:true,samples:4});
 const u={frame:{value:target.texture},speed:{value:0},time:{value:0},sun:{value:0},hit:{value:0},rush:{value:0},ratio:{value:1},
  gradeTint:{value:new T.Vector3(1,1,1)},dustTint:{value:new T.Vector3(1,.738,.31)},bloomBoost:{value:1}};
 const fx=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,
 vertexShader:`varying vec2 vUv;
 void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 uniform sampler2D frame;
 uniform float speed,time,sun,hit,rush,ratio;
 uniform vec3 gradeTint,dustTint;
 uniform float bloomBoost;
 varying vec2 vUv;
 void main(){
  vec2 st=vUv, v=st-vec2(.5,.52);
  float r=length(v);
  vec2 blur=v*smoothstep(.24,.67,r)*(.019*speed+.005*rush);
  vec3 c=texture2D(frame,st).rgb;
  vec3 bloom=vec3(0.);
  for(int i=0;i<6;i++){
   float a=float(i)*1.0472;
   vec2 dp=vec2(cos(a)/ratio,sin(a))*.0051;
   vec3 nearby=texture2D(frame,st+dp).rgb;
   bloom+=max(vec3(0.),nearby-.67);
   c+=texture2D(frame,st-blur*float(i+1)/6.).rgb;
  }
  c=c/7.+bloom*.081*bloomBoost;
  float angle=atan(1.24-st.y,(.803-st.x)*ratio);
  float ray=sin(angle*39.+time*.23)+.54*sin(angle*77.-time*.17)+.36*cos(angle*26.);
  float glow=exp(-3.7*length(vec2((st.x-.823)*ratio,1.056-st.y)));
  float dust=sun*(pow(max(0.,.35+ray*.33),3.)*.108*smoothstep(.28,1.,st.y)+.47*glow);
  c+=dustTint*dust;
  c=mix(vec3(dot(c,vec3(.21,.72,.07))),c,1.107);
  c*=vec3(1.047,1.017,.986);
  c*=gradeTint;
  c+=vec3(.001,.002,.008)*(1.-c);
  c*=1.-.28*r*r;
  c+=smoothstep(.3,.72,r)*(hit*vec3(.7,.055,.01)+rush*vec3(.01,.18,.25));
  gl_FragColor=vec4(max(c,0.),1.);
  #include <colorspace_fragment>
 }`});
 post.add(new T.Mesh(new T.PlaneGeometry(2,2),fx));
 const size=new T.Vector2();
 let q=2;
 function resize(quality){
   q=quality;
   renderer.getDrawingBufferSize(size);u.ratio.value=size.x/size.y;
   const samples=q===2?4:0;
   // A tier change can keep the same pixel dimensions. Retire the old
   // multisample attachments even when setSize would be a no-op.
   if(target.samples!==samples){target.dispose();target.samples=samples}
   target.setSize(q?size.x:1,q?size.y:1);
 }
 function draw(camera,speed,t,impact,near){
   if(!q){renderer.render(scene,camera);return}
   u.time.value=t;u.speed.value=speed;u.hit.value=impact;u.rush.value=near;
   u.sun.value=[.55,.03,.96,.84,.24,.73][level]+.1*sin(t*1.6)+.07*cos(t*2);
   const mood=stageMoods[level]||stageMoods[0];
   u.gradeTint.value.fromArray(mood.grade);u.dustTint.value.fromArray(mood.dust);u.bloomBoost.value=mood.bloom;
   renderer.setRenderTarget(target);renderer.render(scene,camera);
   renderer.setRenderTarget(null);renderer.render(post,ortho);
 }
 // Pooled petals, street dust, fountain spray and paper scraps.
 const n=170, chips=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({side:T.DoubleSide}),n);
 const dummy=new T.Object3D(),color=new T.Color();chips.frustumCulled=false;
 scene.add(chips);
 const pool=Array.from({length:n},()=>({life:0}));
 let cursor=0;
 function burst(x,y,z,kind,count){
   y+=floorAt(-z);
   for(let j=0;j<count;j++){
     const p=pool[cursor++%n],a=Math.random()*PI*2,k=Math.random();
     const splash=kind==='water',dust=kind==='dust',note=kind==='paper';
     Object.assign(p,{x,y,z,dx:cos(a)*(dust?.8:2.8)*k,dy:(splash?4.7:dust?1.1:3.1)*k,dz:sin(a)*k*1.7+.86,
       w:note?.19:dust?.046:.029+.025*k,h:splash?.124:note?.25:.066,life:note?.94:dust?.31:.59,
       c:splash?j%2?0x67dffc:0xf5ffff:note?0xfff9dd:dust?0xffd8aa:[0xffb50b,0xffe143,0xff6832,0xffffb7][j%4]});
   }
 }
 function step(dt,t,d){
   let i=0;
   function emit(x,y,z,w,h,angle,c){
     dummy.position.set(x,y,z);dummy.scale.set(w,h,1);
     dummy.rotation.set(.65*sin(angle),cos(angle*2),angle);dummy.updateMatrix();
     chips.setMatrixAt(i,dummy.matrix);chips.setColorAt(i++,color.set(c));
   }
   for(const p of pool)if(p.life>0){
     p.life-=dt;p.dy-=8.51*dt;p.x+=dt*p.dx;p.z+=dt*p.dz;p.y+=dt*p.dy;
     if(p.y<0||p.life<=0){p.life=0;continue}
     emit(p.x,p.y,p.z,p.w,p.h,p.life*9,p.c);
   }
   const amount=level===1?12:level===4?22:q?66:23;
   for(let j=0;j<amount&&i<n;j++){
     const z=d+((j*18.32-d+720)%52)-3;
     const a=j*12.13+t*.94, y=1.3+3.9*(.5+.5*sin(a*.313+j));
     const x=bend(z)+5.96*cos(j*5.41)+sin(a);
     const w=j%7===0?.133:j%3?.037:.019;
     emit(x,y+floorAt(z),-z,w,w*(j%7===0?1.29:.57),a,j%7===0?0xfffce4:j%3?(level===3?0xf76a90:0xffcb38):0xffffba);
   }
   chips.count=i;chips.instanceMatrix.needsUpdate=true;if(chips.instanceColor)chips.instanceColor.needsUpdate=true;
 }
 function reset(){for(const p of pool)p.life=0}
 return {resize,draw,step,burst,reset};
}
