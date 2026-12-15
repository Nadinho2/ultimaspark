const $=id=>document.getElementById(id);
const chapters=course.modules;
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const dateText=new Date(course.start+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
document.querySelectorAll('[data-date]').forEach(el=>el.textContent=dateText);
$('lessons').innerHTML=chapters.map(([title,desc],i)=>'<details '+(i?'':'open')+'><summary><small>'+String(i+1).padStart(2,'0')+'</small>'+escapeText(title)+'</summary><p>'+escapeText(desc)+'</p></details>').join('');
let index=0,timer;
function slide(n){
 index=(n+chapters.length)%chapters.length;
 $('counter').textContent=String(index+1).padStart(2,'0')+' / '+chapters.length;
 $('topic').textContent=chapters[index][0];$('description').textContent=chapters[index][1];
 [...$('tracks').children].forEach((b,i)=>b.classList.toggle('on',i<=index));
}
function pause(){clearInterval(timer);timer=null;$('play').textContent='▶  Play briefing'}
function jump(n){pause();slide(n)}
chapters.forEach(([title],i)=>{let b=document.createElement('button');b.setAttribute('aria-label',title);b.onclick=()=>jump(i);$('tracks').append(b)});
slide(0);
$('next').onclick=()=>jump(index+1);$('prev').onclick=()=>jump(index-1);
$('play').onclick=()=>{if(timer)return pause();if(index===chapters.length-1)slide(0);$('play').textContent='Ⅱ  Pause briefing';timer=setInterval(()=>index===chapters.length-1?pause():slide(index+1),8000)};
$('time').oninput=()=>{$('hours').textContent=$('time').value;$('saved').textContent=5.5*$('time').value+' hours'};
const modal=document.querySelector('dialog'), plans=['General Cohort','Executive Cohort','VIP One-on-One'];
let plan=0;
function screen(title,html){pause();$('heading').textContent=title;$('body').innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0}
$('close').onclick=()=>modal.close();
modal.onclose=()=>{$('body').replaceChildren()};
const action=(id,label,secondary=false)=>'<button id="'+id+'" class="btn '+(secondary?'btn-secondary':'btn-emerald')+'">'+label+'</button>';
// Only announce anonymous milestones inside the page. No cookies or external requests.
function track(event){
 window.dispatchEvent(new CustomEvent('academy:milestone',{detail:event}))
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a');if(!el)return;
 if(el.matches('[data-plan]'))track('plan'+el.dataset.plan);
 else if(el.matches('#payFull,[data-full-payment]'))track('checkout'+plan);
 else if(el.matches('[href*="wa.me"]'))track('whatsapp');
 else if(el.matches('[href*="UltimaSpark.pdf"]'))track('download');
 else if(el.matches('[href="#plans"]'))track('fees')
});
$('road').onclick=()=>{
 track('roadmap');
 window.jumpToLesson(0);
};

function checkout(i){
 plan=i;
 const payment='https://checkout.bachs.io/pay/pl_';
 const whatsapp=(total,part)=>{
  const msg='Hello Chibueze, I would like to join the '+plans[i]+' for AI Implementation and Automation Mastery at '+total+'. Please send me the payment and registration details for the first instalment of '+part+'.';
  return 'https://wa.me/2348130896049?text='+encodeURIComponent(msg)
 };
 let content;
 if(i===0){
  const regions=[
   ['Nigeria only','NGN','₦200,000','₦100,000','aa8499bc5d33'],
   ['Outside Nigeria','USD','US$200','US$100','1a57f719ed30']
  ];
  content='<p>Pay in full through Secure Payments (Bachs). Choose your location.</p>'+
   '<div class="paymentPair">'+regions.map(([location,currency,total,part,code])=>
    '<a data-full-payment href="'+payment+code+'" target="_blank" rel="noopener noreferrer"><span>'+location+'</span><strong>'+total+'</strong><span>Pay in '+currency+' ↗</span></a>'
   ).join('')+'</div>'+
   '<p><b>Prefer instalments?</b><br>Pay 50% now and the balance before '+dateText+'. Arrange your first payment on WhatsApp.</p>'+
   '<div class="paymentPair deposits">'+regions.map(([location,currency,total,part])=>
    '<a href="'+whatsapp(total,part)+'" target="_blank" rel="noopener noreferrer"><span>'+location+'</span><b>'+part+' ↗</b></a>'
   ).join('')+'</div>';
 }else{
  const [total,part,code]=i===2?['US$700','US$350','4b786ec40bf4']:['US$300','US$150','3bd3fa920d9b'];
  content='<strong id="total">'+total+'</strong><small>Full payment</small><a id="payFull" class="btn btn-emerald" href="'+payment+code+'" target="_blank" rel="noopener noreferrer">Pay through Secure Payments (Bachs) ↗</a><p><b>Prefer instalments?</b><br>'+part+' upfront (50%) and '+part+' (50%) one month after your first payment. '+(i===2?'You can also arrange two payments of US$175 for the balance. ':'')+'Full tuition due: '+total+'.</p><a class="btn btn-secondary" href="'+whatsapp(total,part)+'" rel="noopener" target="_blank">Arrange instalments on WhatsApp ↗</a>';
 }
 screen(plans[i],content+'<a class="btn btn-secondary" href="tel:+2348130896049">Call +234 813 089 6049</a>'+(i<2?action('vip','Compare VIP',true):'')+action('back','Return to plans',true));
 if(i<2)$('vip').onclick=()=>checkout(2);
 $('back').onclick=()=>modal.close()
}
document.querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>checkout(Number(b.dataset.plan)));
