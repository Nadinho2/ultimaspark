(()=>{
 const menu=document.querySelector('body>header'),links=[...document.querySelectorAll('.dock a')];
 const sections=links.map(a=>document.querySelector(a.hash));
 function update(){
  if(!links[0].offsetWidth)return;
  let current=0;
  let closest=-Infinity;
  sections.forEach((s,i)=>{const y=s.getBoundingClientRect().top;if(y<=menu.offsetHeight+window.innerHeight*.14&&y>closest){current=i;closest=y}});
  if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-3)current=links.length-1;
  links.forEach((a,i)=>{if(i===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
 }
 new ResizeObserver(()=>{document.documentElement.style.setProperty('--menu-height',menu.offsetHeight+'px');update()}).observe(menu);
 window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);update()
})();
