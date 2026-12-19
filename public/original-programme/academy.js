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

async function openBachs(selection, form) {
 const body = $('body');
 if (body.dataset.busy) return;
 const current = body.firstElementChild;
 const params = new URLSearchParams(selection);
 if (form) {
  params.set('name', form.elements.namedItem('name').value.trim());
  params.set('email', form.elements.namedItem('email').value.trim());
 }
 let note = body.querySelector('[role="status"]');
 if (!note) {
  note = document.createElement('p');
  note.setAttribute('role','status');
  body.append(note);
 }
 body.dataset.busy = 'true';
 body.inert = true;
 note.textContent = 'Opening checkout…';
 try {
  const response = await fetch('/api/checkout/programme', {
   method:'POST', headers:{'X-Programme-Checkout':'1'}, body:params
  });
  const result = await response.json();
  if (!modal.open || current !== body.firstElementChild) return;
  if (result.detailsRequired) {
   const i = plan;
   screen(plans[i], '<p>Enter your details to pay through Bachs. After payment, verify this email when you create an account or sign in.</p>'+
    '<form id="payer"><label>Full name<input name="name" autocomplete="name" maxlength="120" required></label>'+
    '<label>Email address<input type="email" name="email" autocomplete="email" maxlength="254" required></label>'+
    '<button class="btn btn-emerald" type="submit">Continue to Bachs ↗</button></form>'+action('back','Change payment option',true));
   $('payer').onsubmit = event => { event.preventDefault(); openBachs(selection,event.currentTarget); };
   $('back').onclick = () => checkout(i);
  } else if (response.ok && result.url) {
   window.location.assign(result.url);
  } else {
   note.textContent = result.error || 'Checkout is unavailable. Please try again.';
   note.scrollIntoView({block:'nearest'});
  }
 } catch {
  note.textContent = 'Could not connect to checkout. Please try again.';
 } finally {
  delete body.dataset.busy;
  body.inert = false;
  if (modal.open && $('payer') && !form) $('payer').elements.namedItem('name').focus();
 }
}

$('body').addEventListener('click', event => {
 const link = event.target.closest('a[href^="#bachs?"]');
 if (!link) return;
 event.preventDefault();
 openBachs(link.getAttribute('href').slice(7));
});

function checkout(i){
 plan=i;
 const payOnSite=(learningType,cohort,currency,portion)=> {
  return '#bachs?'+new URLSearchParams({learningType,cohort,currency,portion:portion||'full'});
 };
 const whatsapp=(total,part)=>{
  const msg='Hello Chibueze, I would like to join the '+plans[i]+' for AI Implementation and Automation Mastery at '+total+'. Please send me the payment and registration details for the first instalment of '+part+'.';
  return 'https://wa.me/2348130896049?text='+encodeURIComponent(msg)
 };
 let content;
 if(i===0){
  const regions=[
   ['Nigeria only','NGN','₦200,000','₦100,000','Feb 2027'],
   ['Outside Nigeria','USD','US$200','US$100','Feb 2027']
  ];
  content='<p>Pay in full through Secure Payments (Bachs). Choose your location.</p>'+
   '<div class="paymentPair">'+regions.map(([location,currency,total,part,cohort])=>
    '<a data-full-payment href="'+payOnSite('cohort',cohort,currency)+'"><span>'+location+'</span><strong>'+total+'</strong><span>Pay in '+currency+' ↗</span></a>'
   ).join('')+'</div>'+
   '<p><b>Prefer instalments?</b><br>Pay 50% now through Bachs. Your dashboard shows the rest, due before '+dateText+'.</p>'+
   '<div class="paymentPair deposits">'+regions.map(([location,currency,total,part,cohort])=>
    '<a href="'+payOnSite('cohort',cohort,currency,'deposit')+'"><span>'+location+'</span><b>Pay '+part+' now ↗</b></a>'
   ).join('')+'</div>';
 }else{
  const offer=i===2
   ? {total:'US$700',part:'US$350',learningType:'one_on_one',cohort:'',currency:'USD'}
   : {total:'US$300',part:'US$150',learningType:'cohort',cohort:'Executive',currency:'USD'};
  content='<strong id="total">'+offer.total+'</strong><small>Full payment</small><a id="payFull" class="btn btn-emerald" href="'+payOnSite(offer.learningType,offer.cohort,offer.currency)+'">Pay through Secure Payments (Bachs) ↗</a><p><b>Prefer instalments?</b><br>'+offer.part+' upfront (50%) and '+offer.part+' (50%) one month after your first payment. '+(i===2?'You can also arrange two payments of US$175 for the balance. ':'')+'Full tuition due: '+offer.total+'.</p><a class="btn btn-emerald" href="'+payOnSite(offer.learningType,offer.cohort,offer.currency,'deposit')+'">Pay first half '+offer.part+' ↗</a><a class="btn btn-secondary" href="'+whatsapp(offer.total,offer.part)+'" rel="noopener" target="_blank">Ask about instalments on WhatsApp ↗</a>';
 }
 screen(plans[i],content+'<a class="btn btn-secondary" href="tel:+2348130896049">Call +234 813 089 6049</a>'+(i<2?action('vip','Compare VIP',true):'')+action('back','Return to plans',true));
 if(i<2)$('vip').onclick=()=>checkout(2);
 $('back').onclick=()=>modal.close()
}
document.querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>checkout(Number(b.dataset.plan)));
