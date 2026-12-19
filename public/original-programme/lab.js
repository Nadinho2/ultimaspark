(()=>{
const el=document.querySelector('.art'), T=window.THREE;
let renderer;
try {renderer=new T.WebGLRenderer({alpha:true,antialias:true})} catch {el.classList.add('static');return}
const view=renderer.domElement,scene=new T.Scene(),cam=new T.OrthographicCamera(-4,4,3.5,-3.5,.1,60);
cam.position.set(0,3.6,15);cam.lookAt(0,0,0);
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
el.append(view);view.tabIndex=0;view.setAttribute('aria-label','Drag or use arrow keys to turn the robot and laptop');view.title='Drag to rotate';
function group(p,x=0,y=0,z=0){const a=new T.Group();a.position.set(x,y,z);p.add(a);return a}
const root=group(scene),navy=0x052d3c,white=0xf5fffb,blue=0x008759,teal=0x00bd7e,ice=0x97c8ff;
function material(c){return typeof c==='object'?c:new T.MeshStandardMaterial({color:c,metalness:.13,roughness:.28})}
const shine=c=>new T.MeshBasicMaterial({color:c}),led=shine(0x59ffdc),glass=new T.MeshPhysicalMaterial({color:0x03142c,roughness:.2,clearcoat:1});
function mesh(p,geo,c,x,y,z){const m=new T.Mesh(geo,material(c));m.position.set(x,y,z);p.add(m);return m}
const sphere=new T.SphereGeometry(1,36,24);
function ball(p,c,x,y,z,w,h=w,d=w){let a=mesh(p,sphere,c,x,y,z);a.scale.set(w,h,d);return a}
function box(p,c,x,y,z,w,h,d,r=.06){
 const g=new T.BoxGeometry(w,h,d,10,10,8),a=g.attributes.position;
 const bound=new T.Vector3(w/2-r,h/2-r,d/2-r),low=bound.clone().negate(),v=new T.Vector3();
 for(let i=0;i<a.count;i++){
 v.fromBufferAttribute(a,i);const q=v.clone().clamp(low,bound);
 v.sub(q).normalize().multiplyScalar(r).add(q);a.setXYZ(i,v.x,v.y,v.z)}
 g.computeVertexNormals();return mesh(p,g,c,x,y,z)
}
function disc(p,c,x,y,z,r,h){return mesh(p,new T.CylinderGeometry(r,r,h,80),c,x,y,z)}
function wire(p,c,pts,r){const path=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)));mesh(p,new T.TubeGeometry(path,48,r,10),c,0,0,0);return path}
scene.add(new T.HemisphereLight(0xffffff,0x83a9ed,1.9))
for(const [x,y,z,c,l] of [[-4,7,5,0xffffff,2.3],[3,4,-4,0x9feaff,3],[4,1,3,0xabcaff,1]]){let a=new T.DirectionalLight(c,l);a.position.set(x,y,z);scene.add(a)}
function shadow(p,x,y,z,w,d){
 let cv=document.createElement('canvas');cv.width=cv.height=128;let ctx=cv.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#001a60bb');g.addColorStop(1,'#001a6000');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
 const shade=mesh(p,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false}),x,y,z);shade.rotation.x=-Math.PI/2;return shade}
shadow(root,0,-2.64,0,8,6)
const base=group(root);disc(base,navy,0,-2.34,0,2.77,.28);disc(base,blue,0,-2.17,0,2.8,.1);disc(base,white,0,-2.08,0,2.78,.12);
const baseShadow=shadow(root,.6,-2.01,0,3,3);
const bot=group(root,.56,-.13,-.26),head=group(bot,0,1,0);
ball(bot,white,0,-.65,0,.96,1.14,.79);
disc(bot,navy,0,.19,0,.52,.44);
box(bot,blue,0,-.54,.73,.84,.53,.14,.068);
for(let i=-1;i<=1;i++)ball(bot,led,i*.19,-.54,.82,.045);
box(head,white,0,0,0,2.64,1.9,1.72,.69);
box(head,navy,0,0,.43,2.43,1.64,1.12,.55);
box(head,glass,0,0,.56,2.34,1.54,1,.49);
const eyes=[];
for(let s of [-1,1]){
 ball(head,blue,s*1.27,0,-.02,.26,.5,.47);
 ball(head,teal,s*1.46,.02,0,.08,.29,.27);
 eyes.push(ball(head,led,s*.46,.08,1.064,.092,.211,.036));
 ball(head,shine(0x3b83ff),s*.66,-.19,1.039,.102,.031,.025);
 ball(bot,navy,s*.47,-1.59,0,.39,.44,.39);
 ball(bot,white,s*.47,-1.67,.23,.45,.34,.58)
}
wire(head,led,[[-.2,-.18,1.07],[0,-.27,1.08],[.2,-.18,1.07]],.032);
disc(head,navy,.52,1.09,-.23,.045,.44);ball(head,teal,.52,1.34,-.23,.14);
const arm=group(bot,1.42,-.55,.14);
ball(bot,blue,.98,-.44,0,.34);
ball(bot,white,1.2,-.51,0,.44,.27,.3);
ball(arm,navy,0,0,0,.25);
ball(arm,white,0,.46,0,.275,.49,.27);
disc(arm,blue,0,.86,0,.215,.2);
ball(arm,white,0,1.19,.03,.33,.38,.2);
for(let i=-1;i<=1;i++)ball(arm,white,i*.2,1.55-.05*Math.abs(i),.02,.096,.26,.11).rotation.z=-i*.14;
ball(arm,white,-.31,1.18,.07,.12,.25,.12).rotation.z=.55;
ball(bot,blue,-.93,-.45,0,.31);
const leftHand=ball(bot,white,-1.02,-.78,.34,.31,.49,.37);
// Hinge the upper body at the waist and leave both feet planted.
const waist=group(bot,0,-1.28,0),upper=group(waist,0,1.28,0);
for(const part of [...bot.children])if(part!==waist&&part.position.y>-1.5)upper.add(part);
const laptop=group(root,-1.17,-1.91,1.32);laptop.rotation.y=.16;laptop.scale.setScalar(.93);
shadow(laptop,0,-.09,0,4,2.7);
box(laptop,0x7599ca,0,0,0,2.79,.145,1.43,.068);
box(laptop,navy,0,.08,-.18,2.3,.025,.61,.01);
const lid=group(laptop,0,.07,-.64);lid.rotation.x=-.08;
box(lid,navy,0,.84,0,2.8,1.72,.16,.078);
box(lid,shine(0x0a285b),0,.84,.089,2.6,1.51,.024,.01)
for(let i=0;i<3;i++)ball(lid,shine([0xff8670,0xffcf5a,0x32eabb][i]),-1.1+i*.13,1.43,.11,.038)
const code=[];
for(let i=0;i<9;i++){
 const w=[.85,.54,.72,.38,1.02,.67,.72,.5,.85][i];
 code.push(box(lid,shine([0x41f2ce,0x76abff,0xffffff][i%3]),-1.13+w/2+(i%3)*.1,1.26-i*.12,.11,w,.044,.012,.005))}
box(lid,blue,.69,.84,.12,.9,.97,.034,.016);
for(const s of [-1,1])wire(lid,shine(white),[[.69+s*.14,1,.155],[.69+s*.31,.84,.155],[.69+s*.14,.68,.155]],.028)
wire(lid,led,[[.75,1.1,.16],[.63,.59,.16]],.027)
const icons=[];
function icon(x,y,z,draw){
 const g=group(root,x,y,z);icons.push(g);
 box(g,white,0,0,0,1.05,1.05,.32,.155);
 draw(g);return g
}
icon(-2.71,.14,-.4,g=>{
 box(g,blue,0,0,.18,.74,.51,.1,.045);
 wire(g,shine(white),[[-.32,.19,.24],[0,-.04,.24],[.32,.19,.24]],.03)
});
icon(-1.98,1.94,-.71,g=>{
 for(let i=0;i<3;i++)disc(g,blue,0,-.23+i*.23,.19,.29,.18)
});
icon(2.57,2.01,-.64,g=>{
 ball(g,teal,0,0,.16,.36,.36,.09);
 wire(g,shine(white),[[-.2,0,.27],[-.05,-.14,.27],[.2,.15,.27]],.043)
});
const route=wire(root,0x00a275,[[-2.71,.12,-.7],[-2.85,1.65,-1],[-1.94,1.9,-1],[.3,2.36,-1.2],[2.55,2,-1]],.032);
const routeMesh=root.children[root.children.length-1];
const pulses=[0,1,2].map(()=>ball(root,teal,0,0,0,.084));
// The second agent has separate hip, knee, elbow and neck pivots.
const cobalt=0x1754ed, sky=shine(0x74eaff),lime=0xcaff54;
const visitor=group(root),hips=group(visitor),chest=group(hips,0,.57,0);
const helmet=group(chest,0,1.25,0),legs=[],arms=[],otherEyes=[];
box(chest,cobalt,0,0,0,1.48,1.4,1.28,.47);
box(chest,white,0,0,.55,.96,.66,.24,.12);
for(let i=0;i<3;i++)box(chest,teal,(i-1)*.19,0,.68,.105,.17+.16*i,.04,.019);
box(helmet,white,0,0,0,2.57,1.82,1.73,.73);
box(helmet,glass,0,-.03,.51,2.36,1.55,1.02,.49);
wire(helmet,cobalt,[[-1.36,0,0],[-1.21,.77,0],[0,1.04,0],[1.21,.77,0],[1.36,0,0]],.092);
const grins=[];
function extraFace(p,color,z){
 const face=group(p,0,0,z);grins.push(face);
 for(const s of [-1,1]){
  const x=s*.45;
  wire(face,color,[[x-.16,.04,0],[x,.18,0],[x+.16,.04,0]],.047);
 }
 ball(face,shine(0xff827b),0,-.25,0,.18,.135,.018);
 wire(face,color,[[-.22,-.14,.02],[0,-.18,.02],[.22,-.14,.02]],.036)
}
extraFace(head,led,1.1);extraFace(helmet,sky,1.06);
wire(helmet,sky,[[-.16,-.18,1.04],[0,-.26,1.04],[.16,-.18,1.04]],.035);
for(const s of [-1,1]){
 ball(helmet,cobalt,1.26*s,0,0,.29,.53,.48);
 ball(helmet,lime,1.48*s,0,0,.11,.29,.29);
 otherEyes.push(ball(helmet,sky,.46*s,.09,1.036,.105,.2,.035));
 ball(helmet,shine(0xff8aa9),.66*s,-.17,1.008,.105,.04,.03);
 const hip=group(hips,s*.4,0,0),knee=group(hip,0,-.48,0),foot=group(knee,0,-.46,0);
 ball(hip,navy,0,-.22,0,.22,.33,.22);ball(knee,white,0,-.18,0,.25,.32,.25);
 box(foot,cobalt,0,-.08,.1,.65,.39,.87,.19);box(foot,white,0,-.22,.1,.67,.15,.89,.073);
 legs.push({hip,knee,foot,s});
 const shoulder=group(chest,.81*s,.26,0),elbow=group(shoulder,0,-.6,0);
 ball(shoulder,white,0,-.24,0,.24,.44,.24);ball(elbow,navy,0,0,0,.2);
 ball(elbow,white,0,-.3,0,.23,.37,.23);ball(elbow,cobalt,0,-.63,0,.27,.27,.29);
 arms.push({shoulder,elbow,s})
}
const contact=shadow(root,1,-2.01,0,2,2);
const bursts=[];
for(let i=0;i<7;i++){
 const s=group(root);
 const star=new T.Shape();star.moveTo(0,.3);
 star.quadraticCurveTo(.02,.03,.21,0);star.quadraticCurveTo(.02,-.03,0,-.3);star.quadraticCurveTo(-.02,-.03,-.21,0);star.quadraticCurveTo(-.02,.03,0,.3);
 mesh(s,new T.ExtrudeGeometry(star,{depth:.045,bevelEnabled:false}),[0xffaf16,0x1f50ed,0x00bd79][i%3],0,0,0);
 bursts.push(s)
}
const story=document.querySelector('.robotStory');
let storyTime=0,storyTarget=0,mobileGrowth=0;
const sat=x=>Math.max(0,Math.min(1,x));
function smooth(a,b,x){const q=sat((x-a)/(b-a));return q*q*(3-2*q)}
function storyPose(p){
 const meet=smooth(.035,.31,p),walk=smooth(.14,.46,p),cheer=Math.max(smooth(.43,.5,p)*(1-smooth(.56,.61,p)),smooth(.72,.8,p)*(1-smooth(.91,1,p)));
 const laugh=(.5+.5*Math.sin((p-.64)*94+t*5))*cheer;
 const landing=smooth(.115,.24,p);
 const enter=smooth(.03,.21,p);
 const stride=walk*Math.PI*4,walking=Math.sin(Math.PI*walk);
 const greet=smooth(.45,.62,p)*(1-smooth(.91,.99,p));
 const jump=.19*laugh;
 root.scale.setScalar(1-.115*meet);
 bot.scale.setScalar(1-.185*meet);
 bot.position.set(.56-1.53*meet,-.13-.34*meet+jump,-.26);
 bot.rotation.y=.36*meet;
 head.rotation.y+=.34*meet;
 head.rotation.x-=.24*laugh;
 head.rotation.z+=.12*cheer;
 arm.rotation.z+=-.9*meet+.85*greet+.2*laugh;
 arm.rotation.x+=.7*meet;
 laptop.position.set(-1.17-.32*meet,-1.91,1.32);
 laptop.scale.setScalar(.93-.28*meet);
 laptop.rotation.y=.16-.31*meet;
 base.scale.x=1+.22*meet;
 baseShadow.position.x=.6-1.53*meet;
 visitor.visible=enter>.01;
 const size=.79*enter;
 visitor.scale.setScalar(size);
 visitor.position.set(3.49-.94*walk-.94*landing,-2.01+size*1.24+1.1*enter*(1-landing)+.09*walking*Math.abs(Math.sin(stride))+jump,.01);
 visitor.rotation.y=-.51-.56*walking+.34*smooth(.82,1,p);
 contact.position.x=visitor.position.x;contact.scale.setScalar(landing);
 // Enlarge the characters around their feet, without scaling the platform.
 mobileGrowth=innerWidth<=850?.13+.37*meet*landing:0;
 if(mobileGrowth){
  bot.position.y+=bot.scale.y*1.92*mobileGrowth;
  visitor.position.y+=size*1.24*mobileGrowth;
  bot.scale.multiplyScalar(1+mobileGrowth);
  visitor.scale.multiplyScalar(1+mobileGrowth);
  bot.position.x-=.48*meet;
  visitor.position.x+=.55*meet;
  baseShadow.position.x=bot.position.x;
  contact.position.x=visitor.position.x;
 }
 chest.rotation.z=.08*walking*Math.sin(stride)-.08*laugh;
 helmet.rotation.y=.15*Math.sin(t*1.3)-.17*cheer;
 helmet.rotation.z=-.09+.08*Math.sin(t*1.7)-.14*laugh;
 helmet.rotation.x=.05*Math.sin(t*1.5)-.25*laugh;
 for(const {hip,knee,foot,s} of legs){
  hip.rotation.x=s*Math.sin(stride)*.55*walking-.18*laugh;
  knee.rotation.x=Math.max(0,s*Math.cos(stride))*.8*walking+.36*laugh;
  foot.rotation.x=-hip.rotation.x-knee.rotation.x
 }
 for(const {shoulder,elbow,s} of arms){
  shoulder.rotation.x=-s*.57*Math.sin(stride)*walking+.14;
  shoulder.rotation.z=s*(.25+(s<0?1.06*greet:1.8*cheer)+.27*laugh);
  elbow.rotation.x=.4+.27*cheer;
 }
 grins.forEach(g=>g.visible=cheer>.27);
 eyes.forEach(e=>e.visible=cheer<=.27);
 otherEyes.forEach(e=>{e.visible=cheer<=.27;e.scale.y=.2*(1-.91*Math.exp(-Math.pow((t%4.3-2)*15,2)))});
 bursts.forEach((b,i)=>{
  b.visible=cheer>.01;b.scale.setScalar(cheer*(.73+.27*Math.cos(i+t*5)));
  b.position.set(-2.95+i*.99,1.73+.59*Math.sin(i*.53)+.22*Math.cos(t*3+i),.25);
  b.rotation.z=.3*Math.sin(i+t*2)
 });
 icons.forEach(g=>g.scale.setScalar(1-.72*meet));
 routeMesh.visible=meet<.72;pulses.forEach(m=>m.visible=meet<.72);
}
let yaw=0,target=0,drag=null,t=0,last=0,visible=true,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
const toggle=document.createElement('button');toggle.className='motion';el.append(toggle);
function label(){toggle.textContent=paused?'▶ Play':'Ⅱ Pause'}
label();toggle.onclick=()=>{paused=!paused;label();schedule()};
const panel=document.createElement('div');
panel.className='robotControls';
panel.innerHTML='<button data-mode="turn" aria-pressed="true">Rotate</button><button data-mode="move" aria-pressed="false">Move</button><button data-color>Colour</button><button data-reset>Reset</button>';
const hint=document.createElement('span');hint.className='robotHint';hint.textContent='Drag me ↔';
document.body.append(panel,hint);panel.append(toggle);
const settings=document.createElement('button');
settings.textContent='Controls';settings.setAttribute('aria-expanded','false');
panel.prepend(settings);
settings.onclick=()=>settings.setAttribute('aria-expanded',panel.classList.toggle('expanded'));
let mode='turn',chosen=0,wake=false;
const actors=[bot,visitor].map((model,id)=>{
 const mats=new Set();
 model.traverse(m=>{if(m.material?.color.getHex()===(id?cobalt:blue))mats.add(m.material)});
 const hit=document.createElement('div');hit.className='robotHandle';hit.setAttribute('aria-hidden','true');document.body.append(hit);
 return {model,mats,id,hit,pose:{turn:0,tilt:0,dx:0,dy:0,vy:0,fall:0,shade:0}}
});
const limits=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const turntable=document.createElement('div');
turntable.className='robotHandle turntable';
turntable.hidden=true;
turntable.title='Drag the base to turn the whole scene';
document.body.append(turntable);
function grab(element,start,move,end){
 let pointer=null;
 element.onpointerdown=e=>{
  if(pointer!==null||!e.isPrimary||e.button!==0)return;
  pointer=e.pointerId;element.setPointerCapture(pointer);
  e.preventDefault();hideHint();start(e);schedule()
 };
 element.onpointermove=e=>{if(pointer===e.pointerId){move(e);schedule()}};
 element.onlostpointercapture=e=>{
  if(pointer===e.pointerId){pointer=null;end(e);schedule()}
 }
}
let gripX,gripYaw,turnWidth;
grab(turntable,e=>{
 gripX=e.clientX;gripYaw=yaw;turnWidth=Math.max(90,turntable.offsetWidth)
},e=>{
 target=gripYaw+(e.clientX-gripX)*Math.PI/turnWidth;
 yaw=target
},()=>{});
function resetPose(){
 for(const a of actors)a.tapAt=null;
 drag=null;target=0;yaw=0;
 phase=0;spin=.32;orbitDrag=null;
 for(const a of actors){
 Object.assign(a.pose,{turn:0,tilt:0,dx:0,dy:0,vy:0,fall:0,shade:0});
 a.mats.forEach(m=>m.color.setHex(a.id?cobalt:blue))
 }
 schedule()
}
function hideHint(){hint.hidden=true}
panel.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{
 mode=b.dataset.mode;
 panel.querySelectorAll('[data-mode]').forEach(m=>m.setAttribute('aria-pressed',m===b));
 hint.textContent=mode==='turn'?'Drag to rotate':'Lift & drop me';hint.hidden=false;schedule()
});
panel.querySelector('[data-reset]').onclick=resetPose;
panel.querySelector('[data-color]').onclick=()=>{
 const a=actors[visitor.visible?chosen:0];a.pose.shade=(a.pose.shade+1)%5;
 a.mats.forEach(m=>m.color.setHex([a.id?cobalt:blue,0x8d45ee,0xff6b33,0xff347a,0x167c99][a.pose.shade]));schedule()
};
for(const a of actors){
 const handle=a.hit;
 handle.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  chosen=a.id;hideHint();handle.setPointerCapture(e.pointerId);
  drag={a,x:e.clientX,y:e.clientY,time:e.timeStamp,start:{...a.pose},unit:6.5/view.getBoundingClientRect().height};
  a.pose.fall=0;a.pose.vy=0;schedule()
 };
 handle.onpointermove=e=>{
  if(drag?.a!==a)return;
  if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
  drag.moved=true;
  const dx=(e.clientX-drag.x)*drag.unit,dy=(e.clientY-drag.y)*drag.unit;
  const p=a.pose,d=drag.start;
  if(mode==='turn'){
   p.turn=d.turn+dx*1.42;p.tilt=limits(d.tilt+dy*.53,-.78,.78)
  }else{
   const baseX=a.model.position.x-p.dx;
   p.dx=limits(d.dx+dx,-2.25-baseX,2.25-baseX);p.dy=limits(d.dy-dy,0,a.id?1.55:1.1)
  }
  schedule()
 };
 handle.onpointerup=handle.onpointercancel=e=>{
  if(drag?.a!==a)return;
  if(e.type==='pointerup'&&!drag.moved&&e.timeStamp-drag.time<450&&
     Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)a.tapAt=performance.now();
  drag=null;schedule()
 }
}
function tapPose(now){
 const bend=actors.map(a=>{
  if(a.tapAt==null)return 0;
  const ms=now-a.tapAt;
  if(ms>=940){a.tapAt=null;return 0}
  return smooth(0,170,ms)*(1-smooth(370,940,ms))
 });
 const [one,two]=bend;
 waist.rotation.x=.58*one;
 head.rotation.x+=.29*one;
 arm.rotation.x+=(2.08-arm.rotation.x)*one;
 arm.rotation.z+=(.95-arm.rotation.z)*one;
 leftHand.position.set(-1.02+.55*one,-.78-.21*one,.34+.48*one);
 leftHand.rotation.z=-1.1*one;
 chest.rotation.x=.65*two;
 chest.position.set(0,.57*Math.cos(.65*two),.57*Math.sin(.65*two));
 helmet.rotation.x+=.28*two;
 for(const {shoulder,elbow,s} of arms){
  shoulder.rotation.x+=(-.88-shoulder.rotation.x)*two;
  shoulder.rotation.z*=1-two;
  elbow.rotation.z=-s*.99*two;
  elbow.rotation.x+=(-.58-elbow.rotation.x)*two
 }
}
function poseInput(dt){
 const rect=view.getBoundingClientRect(),canTouch=view.dataset.live==='yes';
 turntable.hidden=!canTouch;
 if(canTouch){
  const point=base.localToWorld(new T.Vector3(0,-2.23,0)).project(cam);
  const width=5.6*root.scale.x*Math.hypot(base.scale.x*Math.cos(root.rotation.y),Math.sin(root.rotation.y))*rect.width/(cam.right-cam.left);
  turntable.style.cssText='z-index:6;left:'+(rect.left+(point.x+1)*rect.width/2)+'px;top:'+(rect.top+(1-point.y)*rect.height/2)+'px;width:'+width+'px;height:'+Math.max(20,width*.25)+'px'
 }
 wake=false;
 for(const a of actors){
  const m=a.model,p=a.pose;
  if(drag?.a!==a){
   p.fall=Math.max(0,p.fall-dt);
   if(p.dy>0||p.vy!==0){
    p.vy-=14*dt;p.dy+=p.vy*dt;
    if(p.dy<=0){p.dy=0;if(p.vy< -3.1)p.fall=1.16;p.vy=Math.abs(p.vy)>.85?-p.vy*.16:0}
   }
  }
  if(p.fall>0||p.dy>0||p.vy)wake=true;
  const flop=1.48*smooth(1.16,.85,p.fall)*smooth(.06,.62,p.fall);
  const side=m.position.x+p.dx>0?1:-1;
  const height=a.id?.92:1.52;
  m.position.x+=p.dx+side*.38*Math.sin(flop);
  m.position.y+=p.dy-height*.53*(1-Math.cos(flop));
  m.rotation.z=-side*flop;
  m.rotation.y+=p.turn;
  const face=a.id?helmet:head;
  face.rotation.x+=p.tilt;
  a.hit.hidden=!canTouch||!m.visible;
  if(a.hit.hidden)continue;
  const point=m.localToWorld(new T.Vector3(0,a.id?1.48:.33,0)).project(cam);
  const x=rect.left+(point.x+1)*rect.width/2,y=rect.top+(1-point.y)*rect.height/2;
  const size=rect.height*(visitor.visible?.28:.37)*(1+mobileGrowth);
  a.hit.style.cssText='left:'+x+'px;top:'+y+'px;width:'+size+'px;height:'+size*1.38+'px';
  if(a.id===(visitor.visible?chosen:0)){
   hint.style.left=limits(x-size*.6,65,innerWidth-73)+'px';
   hint.style.top=Math.max(70,y-size*.79)+'px'
  }
 }
}
view.onkeydown=e=>{const p=actors[chosen].pose;if(e.key==='Home')resetPose();else if(e.key.startsWith('Arrow')){
 e.preventDefault();p.turn+=e.key==='ArrowLeft'?-.34:e.key==='ArrowRight'?.34:0;
 p.tilt=limits(p.tilt+(e.key==='ArrowUp'?-.17:e.key==='ArrowDown'?.17:0),-.78,.78);schedule()
}};
// Project the curriculum icons onto an ellipse around the existing robot viewport.
const orbit=document.createElement('div');
orbit.setAttribute('aria-hidden','true');
orbit.style.cssText='position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:8';
orbit.hidden=true;
const badges=Array.from(document.querySelectorAll('.sun .tools > div'),item=>{
 const badge=document.createElement('span'),icon=item.firstElementChild.cloneNode(true);
 badge.style.cssText='position:absolute;left:0;top:0;display:grid;place-items:center;background:#fff;border:1px solid #cae6df;border-radius:50%;box-shadow:0 3px 10px #07365b18;will-change:transform';
 icon.style.cssText='width:62%;height:62%;object-fit:contain';
 badge.className='orbitGrip';
 badge.title='Drag around the orbit to change speed or direction';
 badge.style.pointerEvents='auto';badge.style.touchAction='none';badge.style.cursor='grab';
 icon.style.pointerEvents='none';badge.style.userSelect='none';
 badge.append(icon);orbit.append(badge);return badge
});
document.body.append(orbit);
let ring,phase=0,spin=.32,orbitDrag=null;
function angleAt(e){
 return Math.atan2((e.clientY-ring.y)/ring.ry,(e.clientX-ring.x)/ring.rx)
}
for(const badge of badges)grab(badge,e=>{
 orbitDrag={angle:angleAt(e),time:e.timeStamp};badge.style.cursor='grabbing'
},e=>{
 if(!orbitDrag)return;
 const angle=angleAt(e),delta=angle-orbitDrag.angle;
 const arc=Math.atan2(Math.sin(delta),Math.cos(delta));
 if(Math.abs(arc)<.006)return;
 phase+=arc;
 spin=Math.sign(arc)*limits(Math.abs(arc)*1000/Math.max(12,e.timeStamp-orbitDrag.time),.32,4);
 orbitDrag={angle,time:e.timeStamp}
},()=>{
 orbitDrag=null;badge.style.cursor='grab'
});
function orbitFrame(dt){
 if(orbit.hidden)return;
 if(!paused&&!orbitDrag){
  phase+=dt*spin;
  spin+=(Math.sign(spin)*.32-spin)*(1-Math.exp(-dt*.65))
 }
 const {x,y,rx,ry,size}=ring;
 badges.forEach((badge,i)=>{
  const angle=phase+storyTime*2.4+i*Math.PI*2/badges.length;
  const side=Math.cos(angle),depth=Math.sin(angle);
  const px=x+rx*side-size/2,py=y+ry*depth-size/2;
  badge.style.transform='translate3d('+px+'px,'+py+'px,0) scale('+(.91+.09*depth)+')';
  const front=mobileGrowth&&depth<0?smooth(.36,.58,Math.abs(side)):1;
  badge.style.opacity=String(front*Math.min(1,.78+.22*depth+Math.abs(side)*.32));
  badge.style.pointerEvents=front<.4?'none':'auto'
 })
}
let scrollAngle=0;
function positionScene(){
 const r=el.getBoundingClientRect(),mobile=innerWidth<=850;
 const progress=Math.min(1,Math.max(0,(scrollY-12)/Math.max(240,r.height*.88)));
 const ease=progress*progress*(3-2*progress);
 const bounds=story.getBoundingClientRect(),h=innerHeight;
 const weight=smooth(h,.08*h,bounds.top)*(1-smooth(.85*h,0,bounds.bottom));
 const q=Number(story.dataset.progress)||0;
 storyTarget=q;
 const gallery=story.classList.contains('watching')&&weight>.7;
 const reading=story.classList.contains('teaching')&&weight>.1;
 const room=reading&&mobile?h-120-story.querySelector('.tourNav').getBoundingClientRect().bottom:0;
 const phoneScale=reading?Math.max(.12,Math.min(.84,.96*room/r.height)):Math.min(1,(h-(h<=690?212:170))*(h<=690?.32:.39)/r.height);
 const scale=1-ease*(mobile?.08:.24)+weight*(mobile?phoneScale-.92:reading?.09:.3);
 const heroShift=Math.min(innerWidth*(mobile?.045:.032),48)*(1-ease);
 const x=r.left+heroShift+ease*(mobile?0:(innerWidth-r.width*.41-r.left-r.width/2));
 const y=r.top+scrollY+ease*((innerHeight-r.height)/2+30-r.top-scrollY);
 const xx=x+(innerWidth*(mobile?.5:reading?.81:.72)-r.width*.5-x)*weight;
 const centre=reading&&mobile?h-116-room/2:h*(mobile?(h<=690?.675:.626):.51);
 const yy=y+(centre-r.height*.5-y)*weight;
 orbit.hidden=!reading||weight<.94||(mobile&&room<8);
 if(!orbit.hidden){
  const space=mobile&&room<64?room+44:room;
  const size=mobile?Math.min(28,Math.round(space*.27)):Math.round(Math.min(52,innerWidth*.034));
  const cx=xx+r.width/2;
  const rx=mobile?Math.min(innerWidth*.39,space*1.6):Math.min(innerWidth-cx-size*.72,innerWidth*.168);
  const ry=mobile?Math.min(space*.37,room*.5+24):Math.min(r.height*scale*.39,h*.29);
  ring={x:cx,y:yy+r.height/2-(mobile?3:r.height*scale*.04),rx,ry,size};
  if(mobile&&room<64)ring.y+=20;
  for(const badge of badges)badge.style.width=badge.style.height=size+'px'
 }
 // Enlarge only the artwork, keeping the mobile stage and controls fixed.
 const zoom=mobile&&reading?weight:0;
 const artY=yy-zoom*Math.min(6,Math.max(0,room)*.05);
 view.style.transform='translate3d('+xx+'px,'+artY+'px,0) scale('+scale*(1+.20*zoom)+')';
 const fade=Math.min(1,Math.max(0,(document.querySelector('#projects').getBoundingClientRect().top-h*.45)/(h*.55)));
 const opacity=Math.max(1-ease,weight, bounds.top<h ? .08*fade:0);
 view.style.opacity=opacity;
 visible=opacity>.001;
 if(!visible)actors.forEach(a=>a.hit.hidden=true);
 const live=!gallery&&(progress<.08||weight>.94)&&!(mobile&&reading&&room<64);
 view.dataset.live=live?'yes':'no';view.style.pointerEvents='none';
 if(!live)turntable.hidden=true;
 panel.hidden=!live;hint.style.visibility=live&&!reading?'visible':'hidden';
 panel.style.top=Math.min(innerHeight-(mobile?110:60),yy+r.height*(1+scale)/2-3)+'px';
 panel.style.left=limits(xx+r.width/2,Math.min(178,innerWidth/2),Math.max(innerWidth-178,innerWidth/2))+'px';
 if(!live&&drag)drag=null;
 if(!paused)scrollAngle=.19*Math.sin(scrollY/254);
 schedule()
}
window.addEventListener('scroll',positionScene,{passive:true});
window.addEventListener('resize',positionScene);
function resize(){
 positionScene();
 const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
 renderer.setSize(w,h,true);
 const half=Math.max(3.32,3.7*h/w);cam.top=half;cam.bottom=-half;cam.left=-half*w/h;cam.right=-cam.left;cam.updateProjectionMatrix();schedule()
}
let pending=false;
function schedule(){if(!pending&&visible&&!document.hidden){pending=true;requestAnimationFrame(render)}}
function render(now){
 pending=false;if(!visible||document.hidden)return;
 if(!paused&&now-last<32){schedule();return}
 const dt=Math.min(.065,(now-last)/1000);if(!paused)t+=dt*(storyTarget>0&&story.classList.contains('teaching')?.32:1);last=now;
 yaw+=(target-yaw)*.16;root.rotation.y=yaw+scrollAngle+.075*Math.sin(t*.72);
 head.rotation.y=-.27+.26*Math.sin(t*1.25);head.rotation.z=.065*Math.sin(1.6*t);head.rotation.x=.065*Math.cos(t*1.2);
 eyes.forEach(e=>e.scale.y=.21*(1-.94*Math.exp(-Math.pow((t%3.8-3.4)*14,2))));
 arm.rotation.z=-.61+.31*Math.sin(3.6*t);arm.rotation.x=.28+.12*Math.cos(t*2);
 icons.forEach((g,i)=>{g.position.y=[.14,1.94,2.01][i]+.09*Math.sin(t*1.8+i);g.rotation.y=.24*Math.sin(t+i);g.rotation.z=.11*Math.cos(t+i)});
 pulses.forEach((m,i)=>m.position.copy(route.getPointAt((t*.17+i/3)%1)));
 code.forEach((m,i)=>m.scale.x=.8+.2*Math.sin(t*3-i*.7));
 if(!paused)storyTime+=(storyTarget-storyTime)*.24;
 storyPose(storyTime);
 tapPose(now);
 orbitFrame(dt);
 cam.updateMatrixWorld();poseInput(dt);renderer.render(scene,cam);if(wake||!paused||actors.some(a=>a.tapAt!=null)||Math.abs(target-yaw)>.001)schedule()
}
new ResizeObserver(resize).observe(el);
view.addEventListener('focus',()=>{if(scrollY>el.clientHeight)el.scrollIntoView({block:'center'})});
document.addEventListener('visibilitychange',schedule);resize()
})();
