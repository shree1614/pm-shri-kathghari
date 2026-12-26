'use strict';
// School-approved email and supplied Google Maps link; embed uses the matching school map listing.
const SCHOOL={"email":"uhskathghari@gmail.com","mapsLink":"https://maps.app.goo.gl/jrKjqHF7vcGAm65a9?g_st=aw","mapsEmbed":"https://maps.google.com/maps?q=U.H.S+Kathghari%2C+9H8V%2BXJ7%2C+Rautdih%2C+Jharkhand+815353%2C+India&z=17&output=embed"};
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const translations=window.SITE_HI||{};
let language='en';try{language=localStorage.getItem('kathghari-language')==='hi'?'hi':'en'}catch{}
const tr=(s)=>language==='hi'?(translations[s]??s):s;
const isHi=()=>language==='hi';
const originalTitle=document.title;
const staticText=[];
const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
while(walker.nextNode()){
 const node=walker.currentNode,parent=node.parentElement;
 if(parent&& !parent.closest('script,style') && node.nodeValue.trim())staticText.push([node,node.nodeValue]);
}
const staticAttrs=[];
$$('[alt],[aria-label],[placeholder],[title]').forEach(el=>['alt','aria-label','placeholder','title'].forEach(attr=>{
 if(el.hasAttribute(attr))staticAttrs.push([el,attr,el.getAttribute(attr)]);
}));
const noticeRows=$$('.notice-row').map(row=>({row,en:row.textContent.trim()}));
function localizeStatic(){
 document.documentElement.lang=language;document.title=tr(originalTitle);
 staticText.forEach(([node,original])=>{const key=original.trim();const translated=tr(key);node.nodeValue=original.replace(key,translated)});
 staticAttrs.forEach(([el,attr,original])=>el.setAttribute(attr,tr(original)));
 const btn=$('#langToggle');btn.textContent=isHi()?'English':'हिन्दी';btn.setAttribute('aria-pressed',String(isHi()));btn.setAttribute('aria-label',isHi()?'Switch to English':'Switch to Hindi');
}
let toastTimer;
function toast(message){const t=$('#toast');t.textContent=tr(message);t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,3000)}
async function copyText(value){try{await navigator.clipboard.writeText(value);toast('Copied to clipboard')}catch{const a=document.createElement('textarea');a.value=value;document.body.appendChild(a);a.select();try{if(!document.execCommand('copy'))throw new Error();toast('Copied to clipboard')}catch{toast('Please select the text and copy it manually.')}a.remove()}}
const toggle=$('#menuToggle'),nav=$('#navigation');
function closeNav(){toggle.setAttribute('aria-expanded','false');nav.classList.remove('open')}
toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')==='true';toggle.setAttribute('aria-expanded',String(!open));nav.classList.toggle('open',!open)});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeNav));document.addEventListener('keydown',e=>{if(e.key==='Escape')closeNav()});
function setPreference(id,cls,key){const button=$(id);let saved=false;try{saved=localStorage.getItem(key)==='1'}catch{}document.documentElement.classList.toggle(cls,saved);button.setAttribute('aria-pressed',String(saved));button.onclick=()=>{const on=document.documentElement.classList.toggle(cls);button.setAttribute('aria-pressed',String(on));try{localStorage.setItem(key,on?'1':'0')}catch{}}}
setPreference('#fontSize','large-text','kathghari-large');setPreference('#contrast','high-contrast','kathghari-contrast');
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const navSections=$$('nav a').map(x=>document.querySelector(x.hash)).filter(Boolean);
if('IntersectionObserver'in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)$$('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+e.target.id))}),{rootMargin:'-24% 0px -55% 0px'});
 navSections.forEach(el=>observer.observe(el));
 const nums=$$('[data-count]');
 const counterObserver=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(!e.isIntersecting)return;const el=e.target;counterObserver.unobserve(el);const target=Number(el.dataset.count);
  if(reduced.matches)return;
  const start=performance.now();el.setAttribute('aria-label',target.toLocaleString('en-IN'));
  function tick(now){const progress=Math.min(1,(now-start)/950),eased=1-Math.pow(1-progress,3);el.textContent=Math.round(target*eased).toLocaleString('en-IN');if(progress<1)requestAnimationFrame(tick)}
  requestAnimationFrame(tick)
 }),{threshold:.5});nums.forEach(el=>counterObserver.observe(el));
}
const back=$('#backTop');addEventListener('scroll',()=>{back.hidden=scrollY<700},{passive:true});back.onclick=()=>window.scrollTo({top:0,behavior:reduced.matches?'auto':'smooth'});
const slides=[
{src:'assets/hero-community.webp',alt:'School community gathered in front of PM SHRI U.H.S. Kathghari',caption:'Together at Kathghari'},
{src:'assets/learning-projects.webp',alt:'Students holding learning projects in front of the school',caption:'Ideas come to life'},
{src:'assets/exposure-visit.webp',alt:'Students and teachers during an educational exposure visit',caption:'Learning beyond the classroom'}
];let slide=0;
function showSlide(step=0){slide=(slide+step+slides.length)%slides.length;const s=slides[slide],hero=$('#heroImage');hero.src=s.src;hero.alt=tr(s.alt);$('#heroCaption').textContent=tr(s.caption);$('#heroCount').textContent=String(slide+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');if(step&&!reduced.matches&&hero.animate)hero.animate([{opacity:.35},{opacity:1}],{duration:420,easing:'ease-out'})}
$('#heroPrev').onclick=()=>showSlide(-1);$('#heroNext').onclick=()=>showSlide(1);
const catalog=window.SCHOOL_GALLERY||[],categories=['All','Learning','Celebrations','Sports & wellness','Community','Trips'];
let selected='All',search='',limit=12,filtered=[],activePhoto=0,activeTrigger=null;
const grid=$('#galleryGrid'),filters=$('#filters'),box=$('#lightbox');
const pictureTitle=item=>isHi()?(item.titleHi||item.title):item.title;
const pictureAlt=item=>isHi()?(item.altHi||item.alt):item.alt;
categories.forEach(category=>{const b=document.createElement('button');b.type='button';b.dataset.category=category;b.onclick=()=>choose(category);filters.append(b)});
function choose(category,scroll=false){selected=category;search='';$('#gallerySearch').value='';limit=12;renderGallery();if(scroll)$('#gallery').scrollIntoView({behavior:reduced.matches?'auto':'smooth'})}
function renderGallery(){
 const query=search.toLowerCase().trim();
 filtered=catalog.filter(x=>(selected==='All'||x.category===selected)&&(!query||[x.title,x.titleHi,x.alt,x.altHi,x.category,translations[x.category]].filter(Boolean).join(' ').toLowerCase().includes(query)));
 Array.from(filters.children).forEach(b=>{b.textContent=tr(b.dataset.category);b.setAttribute('aria-pressed',String(b.dataset.category===selected))});
 grid.replaceChildren();filtered.slice(0,limit).forEach((item,index)=>{
  const b=document.createElement('button');b.type='button';b.className='gallery-card';b.setAttribute('aria-label',(isHi()?'चित्र खोलें: ':'Open photo: ')+pictureTitle(item));
  const wrap=document.createElement('span');wrap.className='gallery-image';
  const img=document.createElement('img');img.src=item.src;img.alt=pictureAlt(item);img.loading='lazy';
  const zoom=document.createElement('span');zoom.className='zoom';zoom.textContent='+';zoom.setAttribute('aria-hidden','true');wrap.append(img,zoom);
  const info=document.createElement('span');info.className='card-info';
  const title=document.createElement('strong');title.textContent=pictureTitle(item);
  const cat=document.createElement('small');cat.textContent=tr(item.category);
  info.append(title,cat);b.append(wrap,info);b.onclick=()=>openPhoto(index,b);grid.append(b)
 });
 if(!filtered.length){const p=document.createElement('p');p.className='empty';p.textContent=tr('No photographs match your search. Try another category or search term.');grid.append(p)}
 const shown=Math.min(limit,filtered.length);
 $('#galleryCount').textContent=filtered.length?(isHi()?`${filtered.length} में से ${shown} चित्र दिखाए जा रहे हैं`:`Showing ${shown} of ${filtered.length} photographs`):tr('No matching photographs');
 $('#loadMore').hidden=filtered.length<=limit;$('#resetGallery').hidden=selected==='All'&&!search;
}
$('#gallerySearch').oninput=e=>{search=e.target.value;limit=12;renderGallery()};$('#loadMore').onclick=()=>{limit+=12;renderGallery()};$('#resetGallery').onclick=()=>choose('All');$$('[data-cat]').forEach(el=>el.onclick=()=>choose(el.dataset.cat,true));$$('[data-filter-link]').forEach(el=>el.addEventListener('click',()=>choose(el.dataset.filterLink)));
function displayPhoto(){const item=filtered[activePhoto];if(!item)return;$('#lightboxImage').src=item.src;$('#lightboxImage').alt=pictureAlt(item);$('#lightboxCaption').textContent=pictureTitle(item)+' · '+tr(item.category);$('#lightboxIndex').textContent=(activePhoto+1)+' / '+filtered.length}
function openPhoto(index,trigger){activePhoto=index;activeTrigger=trigger;displayPhoto();box.showModal();$('#closeLightbox').focus()}
function movePhoto(step){if(!filtered.length)return;activePhoto=(activePhoto+step+filtered.length)%filtered.length;displayPhoto()}
$('#closeLightbox').onclick=()=>box.close();$('#lightboxPrev').onclick=()=>movePhoto(-1);$('#lightboxNext').onclick=()=>movePhoto(1);box.addEventListener('click',e=>{if(e.target===box)box.close()});box.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();movePhoto(-1)}if(e.key==='ArrowRight'){e.preventDefault();movePhoto(1)}});box.addEventListener('close',()=>activeTrigger?.focus());
let touchX=null;
box.addEventListener('touchstart',e=>{touchX=e.changedTouches[0]?.clientX??null},{passive:true});box.addEventListener('touchend',e=>{if(touchX!==null){const dx=(e.changedTouches[0]?.clientX??touchX)-touchX;if(Math.abs(dx)>60)movePhoto(dx>0?-1:1)}touchX=null},{passive:true});
function filterNotices(){const q=$('#noticeSearch').value.toLowerCase().trim();let count=0;noticeRows.forEach(({row,en})=>{row.hidden=q&&!([en,row.textContent].join(' ').toLowerCase().includes(q));if(!row.hidden)count++});$('#noNotices').hidden=count!==0}
$('#noticeSearch').addEventListener('input',filterNotices);
$('#copyCode').onclick=()=>copyText('20070903501');
function showOffice(){
 if(SCHOOL.email){const c=$('#officeInfo');const a=c.querySelector('a')||document.createElement('a');a.href='mailto:'+SCHOOL.email;a.textContent=SCHOOL.email;if(!c.contains(a))c.replaceChildren(a)}
 if(SCHOOL.mapsLink)$('#mapLink').href=SCHOOL.mapsLink;
 if(SCHOOL.mapsEmbed){const frame=$('#schoolMap');if(frame.getAttribute('src')!==SCHOOL.mapsEmbed)frame.src=SCHOOL.mapsEmbed;document.querySelector('.map-caption span').textContent=tr('School location')}
}
function createDraft(focus=true){
 const name=$('#name').value.trim(),topic=$('#topic').value,message=$('#message').value.trim();
 if(!name||!message){if(focus)toast('Please fill in your name and message.');return}
 const subject=isHi()?topic+' संबंधी पूछताछ':topic+' enquiry';
 const draft=isHi()?`सेवा में, विद्यालय कार्यालय, पीएम श्री उत्क्रमित उच्च विद्यालय कठघरी\n\nविषय: ${subject}\n\n${message}\n\nसादर,\n${name}`:`To the School Office, PM SHRI U.H.S. Kathghari\n\nSubject: ${subject}\n\n${message}\n\nRegards,\n${name}`;
 $('#draftText').value=draft;$('#draftResult').hidden=false;$('#draftStatus').textContent=tr(SCHOOL.email?'Your message is ready. Open your email app to review and send it.':'Your draft is ready. It has not been sent.');
 if(SCHOOL.email){$('#emailDraft').href='mailto:'+SCHOOL.email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(draft);$('#emailDraft').hidden=false}
 if(focus)$('#draftText').focus()
}
$('#contactForm').addEventListener('submit',e=>{e.preventDefault();createDraft()});
$('#copyDraft').onclick=()=>copyText($('#draftText').value);
$('#downloadDraft').onclick=()=>{const url=URL.createObjectURL(new Blob([$('#draftText').value],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='school-enquiry.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);toast('Enquiry draft saved')};
function applyLanguage(){localizeStatic();showSlide();renderGallery();filterNotices();showOffice();if(!$('#draftResult').hidden)createDraft(false)}
$('#langToggle').onclick=()=>{language=isHi()?'en':'hi';try{localStorage.setItem('kathghari-language',language)}catch{}applyLanguage()};
applyLanguage();
