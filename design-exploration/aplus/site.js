const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('#navigation');
function closeMenu(){menu.setAttribute('aria-expanded','false');nav.classList.remove('open')}
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)});
nav.addEventListener('click',closeMenu);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus()}});
const theme=document.querySelector('.theme-toggle');
function setTheme(value){document.documentElement.dataset.theme=value;theme.setAttribute('aria-pressed',String(value==='dark'))}
try{const value=localStorage.getItem('aplus-theme');if(value==='dark'||value==='light')setTheme(value)}catch{}
theme.addEventListener('click',()=>{const value=document.documentElement.dataset.theme==='dark'?'light':'dark';setTheme(value);try{localStorage.setItem('aplus-theme',value)}catch{}});
let returnFocus;
for(const b of document.querySelectorAll('[data-visual]'))b.addEventListener('click',()=>{returnFocus=b;const d=document.querySelector('#visual-dialog');d.querySelector('#visual-title').textContent=b.dataset.title;d.querySelector('#visual-kind').textContent=b.dataset.kind;const im=d.querySelector('img');im.src=b.dataset.visual;im.alt=b.dataset.caption;d.querySelector('#visual-caption').textContent=b.dataset.caption;d.showModal()});
for(const d of document.querySelectorAll('dialog')){d.querySelector('.close-dialog').addEventListener('click',()=>d.close());d.addEventListener('close',()=>returnFocus?.focus())}
const player=document.querySelector('#homepage-animation'),video=player.querySelector('video'),play=document.querySelector('[data-animation]'),status=player.querySelector('.video-status');
play.addEventListener('click',async()=>{player.hidden=false;play.setAttribute('aria-expanded','true');status.textContent='';player.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});video.focus();try{await video.play()}catch{status.textContent=status.dataset.error}});
function stop(){video.pause();player.hidden=true;play.setAttribute('aria-expanded','false');play.focus()}
player.querySelector('.stop-animation').addEventListener('click',stop);
video.addEventListener('error',()=>{status.textContent=status.dataset.error});
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{if(e.matches)video.pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause()});
// No autoplay: motion only begins after the visitor explicitly starts the demonstration.

let failedSources=0;const sources=[...video.querySelectorAll('source')];for(const source of sources)source.addEventListener('error',()=>{failedSources++;if(failedSources>=sources.length)status.textContent=status.dataset.error});
