(()=>{
const posts=[
[null,'Student recordings'],
['7706114332358233351','Project defence · 1'],
['7706633168404663560','Project defence · 2'],
['7705144872377928968','Project defence · 3'],
['7696546770364534068','Meet a past student'],
['7694806235777961223','How I teach'],
['7656051846045240594','Avoid overspending on AI tools'],
['7638721338068208914','Workflows built by students','photo']
];
const get=id=>document.getElementById(id),box=get('screen'),list=get('reels'),origin='https://www.tiktok.com';
let n=0,frame,visible=false,ready=false,timeout,failed=false;
const message=get('message');
function status(text,retry=false){
 const link=get('externalPost');
 link.hidden=!retry;
 if(retry){
  // A direct HTTPS tap lets the mobile OS hand the post to TikTok when enabled.
  const mobile=navigator.userAgentData?.mobile || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
  link.target=mobile?'_self':'_blank';
  link.href=origin+'/@whizzchibz/'+(posts[n][2]||'video')+'/'+posts[n][0];
 }
 else link.removeAttribute('href');
 get('notice').textContent=text;get('retry').hidden=!retry;message.hidden=!text;
}
function tell(type){frame?.contentWindow?.postMessage({'x-tiktok-player':true,type},origin)}
function stop(){clearTimeout(timeout);tell('pause');box.replaceChildren();frame=null;ready=false}
function fail(code){
 stop();failed=true;
 status(code===2005?'TikTok is limiting playback here right now.':'This post couldn’t play here.',true)
}
function active(){return visible&&!document.hidden}
function activate(){
 if(!n||!active()||failed)return;
 if(frame){if(ready){tell('mute');tell('play')}return}
 const [id,title]=posts[n];
 status('Loading '+title+'…');
 frame=document.createElement('iframe');
 frame.allow='autoplay; fullscreen; encrypted-media; picture-in-picture';
 frame.title=title;
 frame.src=origin+'/player/v1/'+id+'?autoplay=1&muted=1&controls=1&rel=0&description=0&music_info=0&fullscreen_button=1';
 frame.onerror=()=>fail();
 box.replaceChildren(frame);
 timeout=setTimeout(()=>{if(!ready)fail()},24000)
}
function select(i){
 stop();failed=false;n=(i+posts.length)%posts.length;
 get('clipTitle').textContent=posts[n][1];
 get('position').textContent=n?n+' / '+(posts.length-1):'TikTok';
 [...list.children].forEach((b,k)=>b.setAttribute('aria-current',String(k===n)));
 if(!n){
  status('');
  const cover=document.createElement('div');
  cover.className='studentCover';
  cover.innerHTML='<span aria-hidden="true">▶</span><b>Swipe to watch past students present their AI automation capstone project.</b><a rel="noopener noreferrer">Watch on TikTok</a>';
  const watch=cover.querySelector('a');
  watch.href=origin+'/@whizzchibz/video/'+posts[1][0];
  watch.target=(navigator.userAgentData?.mobile||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))?'_self':'_blank';
  box.append(cover);
  return
 }
 status('Loading…');activate()
}
posts.forEach(([,title],i)=>{const b=document.createElement('button');b.title=title;b.setAttribute('aria-label',title);b.onclick=()=>select(i);list.append(b)});
get('earlier').onclick=()=>select(n-1);get('later').onclick=()=>select(n+1);
get('retry').onclick=()=>{
 if(ready&&frame){status('');tell('play')}
 else select(n)
};
const pad=document.querySelector('.clips');let start;
pad.onpointerdown=e=>{
 start=undefined;
 if(!e.isPrimary||e.button!==0||e.target.closest('a,button,iframe'))return;
 start=e.clientX;
 pad.setPointerCapture(e.pointerId)
};
pad.onpointercancel=()=>start=undefined;
pad.onpointerup=e=>{if(start!==undefined&&Math.abs(e.clientX-start)>34)select(n===0?1:n+(e.clientX<start?1:-1));start=undefined};
window.addEventListener('message',e=>{
 if(!frame||e.source!==frame.contentWindow||e.origin!==origin)return;
 let data=e.data;
 if(typeof data==='string'){try{data=JSON.parse(data)}catch{return}}
 const {type,value}=data||{};
 if(type==='onPlayerReady'){
  ready=true;clearTimeout(timeout);status('');
  if(active()){tell('mute');tell('play')}else tell('pause')
 }
 if(type==='onStateChange'&&value===1){clearTimeout(timeout);ready=true;status('');if(!active())tell('pause')}
 if(type==='onPlayerError'){
  if(Number(value?.errorCode)===3002){clearTimeout(timeout);ready=true;status('Autoplay was blocked.',true)}
  else fail(Number(value?.errorCode))
 }
});
select(0);
new IntersectionObserver(([entry])=>{
 visible=entry.isIntersecting&&entry.intersectionRatio>=.15;
 if(visible)activate();else tell('pause')
},{threshold:[0,.15]}).observe(box);
document.addEventListener('visibilitychange',()=>document.hidden?tell('pause'):activate())
})();
