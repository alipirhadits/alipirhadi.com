const root=document.documentElement,menu=document.querySelector('.menu-button'),nav=document.querySelector('#navigation');
function closeMenu(){menu?.setAttribute('aria-expanded','false');nav?.classList.remove('open')}
menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)});
nav?.addEventListener('click',closeMenu);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu?.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus()}});
document.querySelector('.theme-button')?.addEventListener('click',e=>{root.dataset.theme=root.dataset.theme==='light'?'dark':'light';e.currentTarget.setAttribute('aria-pressed',String(root.dataset.theme==='light'))});
for(const button of document.querySelectorAll('[data-category]'))button.addEventListener('click',()=>{for(const b of document.querySelectorAll('[data-category]'))b.setAttribute('aria-pressed',String(b===button));for(const figure of document.querySelectorAll('[data-visual-category]'))figure.hidden=button.dataset.category!=='All'&&figure.dataset.visualCategory!==button.dataset.category});
const dialog=document.querySelector('dialog');let returnFocus;
for(const button of document.querySelectorAll('[data-zoom]'))button.addEventListener('click',()=>{returnFocus=button;dialog.querySelector('img').src=button.dataset.zoom;dialog.querySelector('img').alt=button.dataset.caption;dialog.querySelector('#zoom-caption').textContent=button.dataset.caption;dialog.showModal()});
document.querySelector('.dialog-close')?.addEventListener('click',()=>dialog.close());
dialog?.addEventListener('close',()=>returnFocus?.focus());
