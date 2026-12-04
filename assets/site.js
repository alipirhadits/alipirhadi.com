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
