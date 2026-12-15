(()=>{
const find=s=>document.querySelector(s), story=find('.robotStory'),slot=find('.storyCopy'),panel=find('.storyPanel');
const syllabus=find('#course');
find('.bonus').id='capstones';
syllabus.removeAttribute('id');syllabus.hidden=true;story.append(syllabus);story.id='course';
story.setAttribute('aria-label','Course and project tour');
const frames=[],titles=[];
function add(title,node){
 node.classList.add('tourPage');node.hidden=true;frames.push(node);titles.push(title);slot.append(node)
}
slot.replaceChildren();
const make=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e};
course.modules.forEach(([name,desc],i)=>{
 const page=document.createElement('div');page.className='unit';
 const num=make('div','Module '+(i+1));num.className='unitNumber';
 page.append(num,make('h3',name),make('p',desc));
 add('Module '+(i+1)+' · '+name,page)
});
const count=frames.length;
const titleRow=make('div','');titleRow.className='lessonHeading';
const countLabel=make('span','');
titleRow.append(make('h2','What you’ll learn'),countLabel);
const prompt=make('div','');prompt.className='scrollCue';
prompt.innerHTML='<span aria-hidden="true">↓</span> Scroll to continue';
panel.prepend(titleRow);
panel.append(prompt);
let firstShown=false;
function reveal(node,dir){
 if(reduced.matches)return;
 node.getAnimations().forEach(a=>a.cancel());
 node.animate([
  {opacity:0,transform:'perspective(950px) translate3d(5%,'+dir*36+'%,-195px) rotateX('+dir*-42+'deg) rotateY(-12deg)'},
  {opacity:1,transform:'perspective(950px) translate3d(0,'+dir*-2+'%,18px) rotateX('+dir*4+'deg) rotateY(1deg)',offset:.72},
  {opacity:1,transform:'perspective(950px) translateZ(0)'}
 ],{duration:380,easing:'cubic-bezier(.17,.69,.28,1)'});
 const glint=make('span','');glint.className='glint';node.append(glint);
 glint.animate([{transform:'translateX(-100%)'},{transform:'translateX(100%)'}],{duration:360,easing:'ease-out'}).onfinish=()=>glint.remove();
}
const bar=find('.sceneBar'),segments=frames.map(()=>make('i',''));bar.replaceChildren(...segments);
panel.querySelector(':scope > a').remove();
const nav=make('div','');nav.className='tourNav';
nav.innerHTML='<button type="button" aria-label="Previous section">←</button><select aria-label="Jump to a module or section"></select><button type="button" aria-label="Next section">→</button><a href="#plans">Fees ↗</a>';
const [prev,next]=nav.querySelectorAll('button'),select=nav.querySelector('select');
titles.forEach((label,i)=>select.add(new Option(label,i)));
panel.append(nav);
let step,active=-1,top;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const position=()=> (top-story.getBoundingClientRect().top)/step;
const last=count-1;
function measure(){
 // Mobile browser chrome changes the usable height mid-gesture.
 const current=innerWidth<=850&&step?position():NaN;
 const pinned=current>=-.005&&current<=last+.005?Math.round(current):null;
 top=find('body>header').offsetHeight;
 const usable=innerHeight-top-(innerWidth<=850?66:0);
 step=Math.round(Math.max(320,usable*.7));
 story.style.setProperty('--top',top+'px');
 story.style.setProperty('--stage',usable+'px');
 story.style.setProperty('--advance','1');
 story.style.height=(usable+step*last)+'px';
 if(pinned!==null){go(pinned);return}
 update()
}
function go(i){
 if(i>last){find('#academy').scrollIntoView();return}
 window.scrollTo({top:scrollY+(Math.max(0,i)-position())*step,behavior:'instant'});
 update()
}
function update(){
 const raw=position();
 const i=Math.min(last,Math.max(0,Math.round(raw)));
 story.dataset.progress=String(i/Math.max(1,last));
 if(!firstShown&&raw>-.48&&i===0){firstShown=true;reveal(frames[0],1)}
 if(active===i)return;
 const direction=i>active?1:-1;

 slot.querySelectorAll('.outgoing').forEach(n=>n.remove());
 if(active>=0&&active<count&&i<count&&!reduced.matches){
  const outgoing=frames[active].cloneNode(true);
  outgoing.classList.add('outgoing');outgoing.setAttribute('aria-hidden','true');outgoing.inert=true;
  outgoing.querySelectorAll('.glint').forEach(n=>n.remove());slot.append(outgoing);
  outgoing.animate([{opacity:1,transform:'perspective(950px) translateZ(0)'},{opacity:0,transform:'perspective(950px) translate3d(-7%,'+direction*-45+'%,-210px) rotateX('+direction*46+'deg) rotateY(14deg)'}],{duration:180,easing:'ease-in',fill:'forwards'}).onfinish=()=>outgoing.remove()
 }
 if(active>=0)frames[active].hidden=true;
 story.classList.toggle('teaching',i<count);
 titleRow.hidden=prompt.hidden=i>=count;
 countLabel.textContent=String(i+1).padStart(2,'0')+' / '+count;
 segments.forEach((s,k)=>s.hidden=i<count&&k>=count);
 active=i;
 frames[i].hidden=false;
 slot.scrollTop=0;select.value=String(i);prev.disabled=i===0;
 segments.forEach((s,k)=>s.className=k===i?'current':k<i?'done':'');
 if(raw>-.48)reveal(frames[i],direction)
}
prev.onclick=()=>go(active-1);next.onclick=()=>go(active+1);select.onchange=()=>go(+select.value);
window.jumpToLesson=go;
function canScroll(node,dy){
 return dy>0?node.scrollHeight-node.clientHeight-node.scrollTop>2:node.scrollTop>2
}
// Let the document scroll freely outside the curriculum, including at both exits.
function destination(dy,target){
 const raw=position(),dir=Math.sign(dy);
 if(raw<-.005)return dy>0&&raw*step+dy>=-1?0:null;
 if(raw>last+.005)return dy<0&&(raw-last)*step+dy<=1?last:null;
 if(panel.contains(target)&&canScroll(panel,dy)&&getComputedStyle(panel).overflowY==='auto')return null;
 const index=dir>0?Math.floor(raw+.005)+1:Math.ceil(raw-.005)-1;
 return index>=0&&index<=last?index:null
}
const excluded=e=>e.target.closest('dialog,[role="dialog"],textarea,input,[contenteditable]')||find('dialog[open]');
// Time the next step from the last actual transition. Ignored wheel events
// never extend the interval, even when the pointer stays on the same card.
let lastStep=-Infinity,previous=-Infinity,sign=0,total=0,peak=0;
window.addEventListener('wheel',e=>{
 if(e.ctrlKey||!e.cancelable||e.defaultPrevented||excluded(e)||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return;
 const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
 const now=e.timeStamp,dir=Math.sign(dy),amount=Math.abs(dy);
 const gap=now-previous;
 const fresh=gap>150||dir!==sign;
 previous=now;sign=dir;
 if(fresh){total=0;peak=0}
 const index=destination(dy,e.target);
 if(index===null){total=0;return}
 e.preventDefault();
 // Forget old peaks so a sustained slower scroll can follow a fast flick.
 peak=Math.max(peak*Math.exp(-gap/250),amount);
 // A fading trackpad flick should settle on the new lesson.
 if(!fresh&&(now-lastStep<320||amount<peak*.28))return;
 total+=amount;
 if(total<8)return;
 total=0;lastStep=now;go(index)
},{passive:false});
let swipe=null;
window.addEventListener('touchstart',e=>{
 swipe=e.touches.length===1&&!excluded(e)&&!e.target.closest('.robotHandle,.orbitGrip')?{x:e.touches[0].clientX,y:e.touches[0].clientY,start:position()}:null
},{passive:true});
window.addEventListener('touchmove',e=>{
 if(!swipe||e.touches.length!==1)return;
 const dy=swipe.y-e.touches[0].clientY;
 if(swipe.done){if(e.cancelable)e.preventDefault();return}
 if(Math.abs(dy)<=Math.abs(swipe.x-e.touches[0].clientX))return;
 swipe.dir=Math.sign(dy);
 // Always take one step from the module where this finger landed.
 const inside=innerWidth<=850&&swipe.start>=-.005&&swipe.start<=last+.005;
 const index=inside?Math.round(swipe.start)+swipe.dir:destination(dy,e.target);
 if(inside&&(index<0||index>last))return;
 if(index===null)return;
 if(!e.cancelable){
  if(swipe.start>=-.005&&swipe.start<=last+.005){
   swipe.stop=Math.max(0,Math.min(last,Math.round(swipe.start)+swipe.dir));
   swipe.done=true;go(swipe.stop)
  }
  return
 }
 e.preventDefault();
 if(Math.abs(dy)>=24){swipe.done=true;go(index)}
},{passive:false});
// Catch native momentum entering the lessons from either side.
window.addEventListener('scroll',()=>{
 if(!swipe||!swipe.dir)return;
 const p=position();
 if(swipe.stop!==undefined){
  if(Math.abs(p-swipe.stop)>.005)go(swipe.stop);
  return
 }
 if(swipe.done)return;
 if((swipe.start<-.005&&p>=0&&swipe.dir>0)||(swipe.start>last+.005&&p<=last&&swipe.dir<0)){
  swipe.done=true;swipe.stop=swipe.dir>0?0:last;go(swipe.stop)
 }
},{passive:true});
window.addEventListener('touchend',()=>{const current=swipe;setTimeout(()=>{if(current===swipe)swipe=null},2000)});
for(const type of ['keydown','wheel','click'])window.addEventListener(type,()=>swipe=null,{capture:true,passive:true});
window.addEventListener('touchcancel',()=>swipe=null);
window.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||excluded(e)||e.target.closest('button,a,select'))return;
 const dir=({ArrowDown:1,ArrowUp:-1,PageDown:1,PageUp:-1,' ':e.shiftKey?-1:1})[e.key];
 if(!dir||position()<-.005||position()>last+.005)return;
 const index=destination(dir,e.target);
 if(index!==null){e.preventDefault();go(index)}
});
window.addEventListener('scroll',update,{passive:true});
window.addEventListener('resize',measure);
measure();
if(['#projects','#course','#academy','#capstones'].includes(location.hash))requestAnimationFrame(()=>location.hash==='#course'?go(0):find(location.hash).scrollIntoView({behavior:'instant'}))
})();
