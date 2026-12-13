// Gallery-only lifecycle controller. The rendering module is imported on request.
const modelDialog=document.querySelector('#engineering-model-dialog');
if(modelDialog){
 const ui=JSON.parse(document.querySelector('#model-ui').textContent),host=document.querySelector('#model-canvas-host'),stage=document.querySelector('.model-stage'),poster=document.querySelector('#model-poster'),status=document.querySelector('#model-status'),controls=document.querySelector('.model-controls'),mode=document.querySelector('#model-mode'),view=document.querySelector('#model-view'),fullscreen=document.querySelector('#model-fullscreen'),shell=document.querySelector('#model-shell');
 let session=0,instance=null,loading=null,trigger=null;
 const failure=message=>{instance?.dispose();instance=null;controls.disabled=true;stage.setAttribute('aria-busy','false');poster.hidden=false;status.textContent=message;stage.dataset.state='fallback';if(modelDialog.open)document.querySelector('.model-close').focus()};
 const clean=()=>{session++;loading?.abort();loading=null;instance?.dispose();instance=null;host.replaceChildren();poster.hidden=false;controls.disabled=true;stage.setAttribute('aria-busy','false');stage.dataset.state='closed';if(document.fullscreenElement===shell)document.exitFullscreen().catch(()=>{}).finally(()=>trigger?.focus());else trigger?.focus()};
 for(const button of document.querySelectorAll('[data-model-open]'))button.addEventListener('click',async()=>{
  if(modelDialog.open)return;trigger=button;const ticket=++session;loading=new AbortController();const signal=loading.signal;mode.value='solid';view.value='isometric';controls.querySelectorAll('input[type=checkbox]').forEach(c=>c.checked=true);poster.hidden=false;controls.disabled=true;status.textContent=ui.loading;stage.dataset.state='loading';stage.setAttribute('aria-busy','true');modelDialog.showModal();
  try{
   const [module,model]=await Promise.all([import('./model-viewer.js'),fetch(ui.model,{signal}).then(r=>{if(!r.ok)throw Error('Model request failed');return r.json()})]);
   if(ticket!==session||signal.aborted||!modelDialog.open)return;
   instance=module.createViewer(host,model,ui,failure);poster.hidden=true;controls.disabled=false;stage.dataset.state='ready';stage.setAttribute('aria-busy','false');status.textContent=ui.ready;
   fullscreen.disabled=!document.fullscreenEnabled||!shell.requestFullscreen;if(fullscreen.disabled)status.textContent+=' '+ui.fullscreenError;
  }catch(error){if(ticket===session&&error.name!=='AbortError')failure(ui.error)}
 });
 document.querySelector('.model-close').addEventListener('click',()=>modelDialog.close());modelDialog.addEventListener('close',clean);
 mode.addEventListener('change',()=>instance?.setMode(mode.value));view.addEventListener('change',()=>instance?.preset(view.value));
 host.addEventListener('model-preset',event=>{view.value=event.detail});
 controls.querySelectorAll('[data-camera]').forEach(button=>button.addEventListener('click',()=>{instance?.action(button.dataset.camera);if(button.dataset.camera==='reset')view.value='isometric'}));
 const updateComponents=()=>{const checked=[...controls.querySelectorAll('input[type=checkbox]')];for(const c of checked)instance?.setVisible(c.value,c.checked);status.textContent=checked.some(c=>c.checked)?ui.ready:ui.empty};
 controls.querySelectorAll('input[type=checkbox]').forEach(c=>c.addEventListener('change',updateComponents));document.querySelector('#model-show-all').addEventListener('click',()=>{controls.querySelectorAll('input[type=checkbox]').forEach(c=>c.checked=true);updateComponents()});
 fullscreen.addEventListener('click',async()=>{try{if(document.fullscreenElement===shell)await document.exitFullscreen();else await shell.requestFullscreen()}catch{status.textContent=ui.fullscreenError}});
 document.addEventListener('fullscreenchange',()=>{const active=document.fullscreenElement===shell;fullscreen.setAttribute('aria-pressed',String(active));fullscreen.textContent=active?ui.exitFullscreen:ui.fullscreen});
 modelDialog.addEventListener('keydown',event=>{
  if(event.key!=='Tab')return;
  const focusable=[...modelDialog.querySelectorAll('a[href],button,input,select,summary,canvas[tabindex]')].filter(e=>!e.matches(':disabled')&&e.getClientRects().length&&![...modelDialog.querySelectorAll('details:not([open])')].some(d=>d.contains(e)&&d.querySelector('summary')!==e));
  const first=focusable[0],last=focusable.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
 });
 window.addEventListener('pagehide',()=>{if(modelDialog.open)modelDialog.close();else clean()});
}
