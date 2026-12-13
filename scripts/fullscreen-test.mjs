import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';

// A click dispatches the async handler; it does not await the Fullscreen API.
// Pending entry is neither native success nor the application's explicit fallback.
export async function verifyFullscreen(page, ui, {leaveActive=false}={}){
 const button=page.locator('#model-fullscreen'),available=await button.isEnabled();
 if(available)await button.click();
 const initial=await page.evaluate(()=>({active:document.fullscreenElement?.id||null,pressed:document.querySelector('#model-fullscreen').getAttribute('aria-pressed')}));
 await page.waitForFunction(error=>{
  const active=document.fullscreenElement,pressed=document.querySelector('#model-fullscreen').getAttribute('aria-pressed');
  return (active?.id==='model-shell'&&pressed==='true')||(!active&&document.querySelector('#model-status').textContent.includes(error));
 },ui.fullscreenError,{timeout:10000});
 const active=await page.evaluate(()=>document.fullscreenElement?.id||null);
 if(active){
  assert.equal(active,'model-shell');assert.equal(await button.getAttribute('aria-pressed'),'true');assert.equal(await button.innerText(),ui.exitFullscreen);
  if(!leaveActive){
   await button.click();
   await page.waitForFunction(()=>!document.fullscreenElement&&document.querySelector('#model-fullscreen').getAttribute('aria-pressed')==='false',null,{timeout:10000});
   assert(await page.evaluate(()=>!document.fullscreenElement));assert.equal(await button.innerText(),ui.fullscreen);
  }
  return {outcome:'native',initial};
 }
 assert((await page.locator('#model-status').innerText()).includes(ui.fullscreenError));
 assert(await page.evaluate(()=>!document.fullscreenElement));assert.equal(await button.getAttribute('aria-pressed'),'false');
 assert(await page.locator('canvas').isVisible());assert(await page.locator('#model-mode').isEnabled());
 return {outcome:available?'rejected':'unavailable',initial};
}

// dialog.open clears before the queued close event disposes resources and restores focus.
export async function verifyTeardown(page){
 const context=await page.locator('canvas').evaluateHandle(canvas=>canvas.getContext('webgl2'));
 try{
  await page.locator('.model-close').click();
  const initial=await page.evaluate(()=>({open:document.querySelector('#engineering-model-dialog').open,state:document.querySelector('.model-stage').dataset.state,canvases:document.querySelectorAll('#model-canvas-host canvas').length,focusRestored:document.activeElement.matches('[data-model-open]')}));
  await page.waitForFunction(gl=>!document.querySelector('#engineering-model-dialog').open&&document.querySelector('.model-stage').dataset.state==='closed'&&!document.querySelector('#model-canvas-host canvas')&&!document.fullscreenElement&&document.activeElement.matches('[data-model-open]')&&gl.isContextLost(),context,{timeout:10000});
  assert.equal(await page.locator('canvas').count(),0);assert(await context.evaluate(gl=>gl.isContextLost()));assert(await page.locator('[data-model-open]').evaluate(e=>e===document.activeElement));
  return {initial,contextLost:true,focusRestored:true};
 }finally{await context.dispose()}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const {chromium}=createRequire(import.meta.url)('playwright'),base=process.env.PREVIEW_URL||'http://127.0.0.1:4187',ui=JSON.parse(await fs.readFile('content/interactive-model.json','utf8'));
 const browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader'],...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})}),results=[];
 try{for(const lang of['en','fa'])for(const capability of['native','rejected','unavailable'])for(let iteration=0;iteration<(capability==='unavailable'?1:5);iteration++){
  const context=await browser.newContext(),page=await context.newPage();
  if(capability==='rejected')await context.addInitScript(()=>{Element.prototype.requestFullscreen=function(){window.__deniedCalls=(window.__deniedCalls||0)+1;return Promise.reject(new DOMException('Test permission denial','NotAllowedError'))}});
  if(capability==='unavailable')await context.addInitScript(()=>{HTMLElement.prototype.requestFullscreen=undefined});
  await page.goto(base+(lang==='fa'?'/fa':'')+'/gallery/');await page.locator('[data-model-open]').click();await page.waitForFunction(()=>document.querySelector('.model-stage').dataset.state==='ready');
  const result=await verifyFullscreen(page,ui[lang],{leaveActive:capability==='native'&&iteration%2===1});assert.equal(result.outcome,capability);
  if(capability==='rejected')assert.equal(await page.evaluate(()=>window.__deniedCalls),1);
  await page.locator('canvas').focus();await page.keyboard.press('ArrowLeft');const teardown=await verifyTeardown(page);
  results.push({lang,capability,iteration,...result,teardown});await context.close();
 }}finally{await fs.mkdir('.local/phase4-recovery',{recursive:true});await fs.writeFile('.local/phase4-recovery/fullscreen-'+await browser.version()+'.json',JSON.stringify({platform:process.platform,browser:await browser.version(),cases:results},null,2));await browser.close()}
 console.log(`PASS: ${results.length} fullscreen cases: repeated native entry/exit, permission rejection, unavailability, keyboard and focus restoration in EN/FA.`);
}
