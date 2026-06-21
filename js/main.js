const qs=(s,scope=document)=>scope.querySelector(s);
const qsa=(s,scope=document)=>Array.from(scope.querySelectorAll(s));
const body=document.body;
const assetBase=body.dataset.assetBase||'';

const menu=qs('[data-menu-toggle]');
if(menu){
  menu.addEventListener('click',()=>{
    const open=body.classList.toggle('nav-open');
    menu.setAttribute('aria-expanded',String(open));
  });
  qsa('.nav a').forEach(a=>a.addEventListener('click',()=>{
    body.classList.remove('nav-open');
    menu.setAttribute('aria-expanded','false');
  }));
}

const header=qs('.topbar');
const updateHeader=()=>header&&header.classList.toggle('is-scrolled',scrollY>10);
updateHeader();addEventListener('scroll',updateHeader,{passive:true});

const revealObserver='IntersectionObserver'in window?new IntersectionObserver(entries=>{
  entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target);}});
},{threshold:.14,rootMargin:'0px 0px -40px 0px'}):null;
function watchReveal(el,i=0){el.style.transitionDelay=`${Math.min(i*42,260)}ms`;revealObserver?revealObserver.observe(el):el.classList.add('is-visible')}
qsa('.reveal').forEach(watchReveal);

qsa('[data-tilt]').forEach(card=>{
  let raf=0;
  card.addEventListener('pointermove',e=>{
    cancelAnimationFrame(raf);
    raf=requestAnimationFrame(()=>{
      const r=card.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width-.5;
      const y=(e.clientY-r.top)/r.height-.5;
      card.style.transform=`rotateY(${x*-8}deg) rotateX(${y*7}deg) translateY(-2px)`;
    });
  });
  card.addEventListener('pointerleave',()=>{card.style.transform='';});
});

const playIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.6v12.8c0 .8.9 1.3 1.6.9l10-6.4c.6-.4.6-1.3 0-1.7l-10-6.4C8.9 4.3 8 4.8 8 5.6Z"/></svg>';
const reels=[
  ['Reel 01','Speed Ramp Cut','reel-01'],['Reel 02','Mocha Tracking','reel-02'],['Reel 03','3D Camera Move','reel-03'],['Reel 04','Graph Editor Flow','reel-04'],
  ['Reel 05','Full Project','reel-05'],['Reel 06','Clean Stabilize','reel-06'],['Reel 07','Text Composite','reel-07'],['Reel 08','VFX Breakdown','reel-08']
].map(([title,tag,id])=>({title,tag,poster:`${assetBase}assets/posters/${id}.svg`,src:`${assetBase}assets/videos/${id}.mp4`}));

function fallbackMarkup(item){return `<div class="mock-video" style="--poster:url('${item.poster}')"></div><div class="reel-overlay"><span class="play">${playIcon}</span><div class="reel-info"><strong>${item.title}</strong><span>${item.tag}</span></div></div><span class="live-pill">Preview Loop</span>`}
function createReel(item,index){
  const card=document.createElement('button');
  card.type='button';card.className='reel-card reveal';card.dataset.index=index;card.setAttribute('aria-label',`فتح ${item.title}`);
  card.innerHTML=`<div class="reel-shell"><video muted autoplay loop playsinline preload="metadata" poster="${item.poster}"><source src="${item.src}" type="video/mp4"></video><div class="reel-overlay"><span class="play">${playIcon}</span><div class="reel-info"><strong>${item.title}</strong><span>${item.tag}</span></div></div><span class="live-pill">Auto Play</span></div>`;
  const video=qs('video',card);
  video.addEventListener('error',()=>{qs('.reel-shell',card).innerHTML=fallbackMarkup(item)},{once:true});
  video.addEventListener('loadeddata',()=>video.play().catch(()=>{}),{once:true});
  return card;
}
const grid=qs('[data-reel-grid]');
if(grid){reels.forEach((item,i)=>{const card=createReel(item,i);grid.appendChild(card);watchReveal(card,i);});}

const modal=qs('[data-reel-modal]');
const modalMedia=qs('[data-modal-media]');
const modalTitle=qs('[data-modal-title]');
const modalTag=qs('[data-modal-tag]');
const modalDesc=qs('[data-modal-desc]');
let lastFocus=null;
function modalFallback(item){modalMedia.innerHTML=`<div class="modal-mock-video" style="--poster:url('${item.poster}')"></div>`;modalDesc.textContent='هذا بوستر متحرك مؤقت. ضع فيديو MP4 بنفس الاسم داخل assets/videos ليعمل الفيديو الحقيقي تلقائياً هنا وفي الواجهة.';}
function openReel(index){
  if(!modal)return;const item=reels[index];if(!item)return;
  lastFocus=document.activeElement;modal.hidden=false;body.classList.add('modal-open');
  modalTitle.textContent=item.title;modalTag.textContent=item.tag;modalDesc.textContent='الفيديو يعمل Auto Play داخل الكارت بصوت مكتوم، ويمكن مشاهدته هنا بحجم أكبر مع أدوات التحكم.';
  modalMedia.innerHTML=`<video controls autoplay playsinline poster="${item.poster}"><source src="${item.src}" type="video/mp4"></video>`;
  const v=qs('video',modalMedia);v.addEventListener('error',()=>modalFallback(item),{once:true});v.play().catch(()=>{});
  qs('[data-modal-close]',modal)?.focus();
}
function closeReel(){if(!modal)return;modal.hidden=true;body.classList.remove('modal-open');modalMedia.innerHTML='';lastFocus?.focus?.();}
if(grid){grid.addEventListener('click',e=>{const card=e.target.closest('.reel-card');if(card)openReel(Number(card.dataset.index));});}
if(modal){qsa('[data-modal-close],[data-modal-backdrop]',modal).forEach(el=>el.addEventListener('click',closeReel));addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)closeReel();});}

qsa('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const target=qs(a.getAttribute('href'));if(!target)return;e.preventDefault();target.scrollIntoView({behavior:'smooth',block:'start'});}));

// Lesson videos: show a premium placeholder when the actual MP4 has not been uploaded yet.
qsa('[data-lesson-slot]').forEach(slot=>{
  const video=qs('[data-lesson-video]',slot);
  if(!video)return;
  const markMissing=()=>slot.classList.add('is-missing');
  const markReady=()=>slot.classList.add('is-ready');
  video.addEventListener('loadeddata',markReady,{once:true});
  video.addEventListener('canplay',markReady,{once:true});
  video.addEventListener('error',markMissing,{once:true});
  const source=qs('source',video);
  if(source)source.addEventListener('error',markMissing,{once:true});
  setTimeout(()=>{if(video.networkState===HTMLMediaElement.NETWORK_NO_SOURCE || video.error)markMissing();},900);
});

qsa('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());
