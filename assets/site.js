const root=document.documentElement;
const themeButton=document.querySelector('.theme-toggle');
const isLight=()=>root.dataset.theme==='light';
themeButton?.setAttribute('aria-pressed',String(isLight()));
themeButton?.addEventListener('click',()=>{root.dataset.theme=isLight()?'dark':'light';themeButton.setAttribute('aria-pressed',String(isLight()));try{localStorage.setItem('ap-theme',root.dataset.theme)}catch{}});
const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('#main-nav');
const closeMenu=()=>{menu?.setAttribute('aria-expanded','false');nav?.classList.remove('open')};
menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(menu?.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus()}}});
document.addEventListener('click',e=>{if(!nav?.contains(e.target)&&!menu?.contains(e.target))closeMenu()});
const form=document.querySelector('#publication-filters');
if(form){
 const cards=[...document.querySelectorAll('[data-publication]')],groups=[...document.querySelectorAll('[data-group]')];
 const update=()=>{const q=form.q.value.trim().toLowerCase(),year=form.year.value,area=form.area.value,authorship=form.authorship.value,type=form.type.value,sort=form.sort.value;let count=0;
 for(const card of cards){const d=card.dataset;const match=(!q||d.search.includes(q))&&(!year||d.year===year)&&(!area||d.area.split(' ').includes(area))&&(!authorship||d.authorship===authorship)&&(!type||d.type===type);card.hidden=!match;if(match)count++}
 for(const group of groups){const items=group.querySelector('.publication-items');[...items.querySelectorAll('[data-publication]')].sort((a,b)=>sort==='title'?a.dataset.title.localeCompare(b.dataset.title,'en'):sort==='oldest'?a.dataset.date.localeCompare(b.dataset.date):b.dataset.date.localeCompare(a.dataset.date)).forEach(c=>items.append(c));group.hidden=!items.querySelector('[data-publication]:not([hidden])')&&(Boolean(q||year||area||authorship||type)||!group.querySelector('.category-empty'))}
 document.querySelector('#result-number').textContent=count;document.querySelector('#no-results').hidden=count>0;
 };
 form.addEventListener('submit',e=>e.preventDefault());form.addEventListener('input',update);form.addEventListener('change',update);form.addEventListener('reset',()=>requestAnimationFrame(update));update();
}
for(const button of document.querySelectorAll('[data-fullscreen]'))button.addEventListener('click',async()=>{const figure=button.closest('figure');try{if(!document.fullscreenElement)await figure.requestFullscreen();else await document.exitFullscreen()}catch{}});

const galleryFilters=document.querySelector('#gallery-filters');
if(galleryFilters){
 const items=[...document.querySelectorAll('[data-gallery-item]')];
 const update=()=>{let count=0;for(const item of items){const match=(!galleryFilters.discipline.value||item.dataset.category===galleryFilters.discipline.value)&&(!galleryFilters.classification.value||item.dataset.classification===galleryFilters.classification.value);item.hidden=!match;if(match)count++}document.querySelector('#gallery-count').textContent=count;document.querySelector('#gallery-empty').hidden=count>0};
 galleryFilters.addEventListener('submit',e=>e.preventDefault());galleryFilters.addEventListener('change',update);galleryFilters.addEventListener('reset',()=>requestAnimationFrame(update));update();
}
let visualTrigger,visualCurrent;
const visualDialog=document.querySelector('#visual-dialog');
const visualButtons=[...document.querySelectorAll('[data-visual]')];
const visibleVisuals=()=>visualButtons.filter(b=>!b.closest('[hidden]'));
const stopVisualVideo=()=>{const video=visualDialog?.querySelector('video');if(video){video.pause();video.removeAttribute('src');video.querySelectorAll('source').forEach(s=>s.remove());video.load();video.remove()}};
const showVisual=button=>{
 visualCurrent=button;stopVisualVideo();
 const d=button.dataset,image=visualDialog.querySelector('#visual-image'),playback=visualDialog.querySelector('#visual-playback'),download=visualDialog.querySelector('#visual-download'),status=visualDialog.querySelector('#visual-video-status');
 visualDialog.querySelector('#visual-title').textContent=d.title;visualDialog.querySelector('#visual-kind').textContent=d.kind;visualDialog.querySelector('#visual-caption').textContent=d.caption;visualDialog.querySelector('#visual-method').textContent=d.method||'';status.textContent='';
 image.hidden=false;image.src=d.visual;image.alt=d.caption;playback.hidden=!d.video;download.hidden=!d.video;
 visualDialog.querySelector('#visual-original').href=d.original;
 if(d.video){
  const video=document.createElement('video');video.id='visual-video';video.controls=true;video.playsInline=true;video.loop=true;video.preload='none';video.poster=d.visual;video.setAttribute('aria-describedby','visual-caption visual-method');
  let failures=0;for(const[type,extension]of[['video/webm','webm'],['video/mp4','mp4']]){const source=document.createElement('source');source.src=d.video+'.'+extension;source.type=type;source.addEventListener('error',()=>{if(++failures===2){status.textContent=status.dataset.error;image.hidden=false}});video.append(source)}
  video.addEventListener('error',()=>{status.textContent=status.dataset.error;image.hidden=false});playback.append(video);image.hidden=true;download.href=d.video+'.mp4';
 }
 const items=visibleVisuals(),position=visualDialog.querySelector('#visual-position');position.textContent=`${position.dataset.position} ${items.indexOf(button)+1} ${position.dataset.of} ${items.length}`;
 for(const control of visualDialog.querySelectorAll('[data-visual-prev],[data-visual-next]'))control.disabled=items.length<2;
};
const moveVisual=direction=>{const items=visibleVisuals();if(items.length<2)return;showVisual(items[(items.indexOf(visualCurrent)+direction+items.length)%items.length])};
for(const button of visualButtons)button.addEventListener('click',()=>{visualTrigger=button;showVisual(button);visualDialog.showModal()});
visualDialog?.querySelector('.close-dialog').addEventListener('click',()=>visualDialog.close());
visualDialog?.querySelector('[data-visual-prev]').addEventListener('click',()=>moveVisual(-1));
visualDialog?.querySelector('[data-visual-next]').addEventListener('click',()=>moveVisual(1));
visualDialog?.addEventListener('close',()=>{stopVisualVideo();visualTrigger?.focus()});
visualDialog?.addEventListener('keydown',event=>{
 if(['ArrowLeft','ArrowRight'].includes(event.key)&&!event.target.closest('video,input,select,textarea')){event.preventDefault();moveVisual((event.key==='ArrowRight')===(root.dir!=='rtl')?1:-1);return}
 if(event.key!=='Tab')return;
 const controls=[...visualDialog.querySelectorAll('a[href],button,input,select,textarea,video[controls],summary,[tabindex]')].filter(e=>!e.disabled&&e.tabIndex>=0&&e.getClientRects().length&&![...visualDialog.querySelectorAll('details:not([open])')].some(d=>d.contains(e)&&d.querySelector('summary')!==e));
 const first=controls[0],last=controls.at(-1);if(!first)return;
 if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
 else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)visualDialog?.querySelector('video')?.pause()});
matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change',e=>{if(e.matches)visualDialog?.querySelector('video')?.pause()});
const player=document.querySelector('#homepage-animation');
if(player){
 const video=player.querySelector('video'),play=document.querySelector('[data-animation]'),status=player.querySelector('.video-status');
 play.addEventListener('click',async()=>{player.hidden=false;play.setAttribute('aria-expanded','true');status.textContent='';player.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});video.focus();try{await video.play()}catch{status.textContent=status.dataset.error}});
 const stop=()=>{video.pause();player.hidden=true;play.setAttribute('aria-expanded','false');play.focus()};
 player.querySelector('.stop-animation').addEventListener('click',stop);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!player.hidden)stop()});
 video.addEventListener('error',()=>{status.textContent=status.dataset.error});
 let failures=0;const sources=[...video.querySelectorAll('source')];for(const source of sources)source.addEventListener('error',()=>{if(++failures>=sources.length)status.textContent=status.dataset.error});
 matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change',e=>{if(e.matches)video.pause()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause()});
}
