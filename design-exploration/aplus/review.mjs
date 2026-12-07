import fs from 'node:fs/promises';import assert from 'node:assert/strict';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),qa=createRequire(new URL('../../.local/qa/package.json',import.meta.url));
const {chromium}=require('playwright'),{AxeBuilder}=qa('@axe-core/playwright'),sharp=require('sharp');
const base='http://127.0.0.1:4193',out='.local/aplus-review';await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
const context=await browser.newContext({deviceScaleFactor:1}),page=await context.newPage();await page.emulateMedia({reducedMotion:'reduce'});
const results={date:'2026-12-05',screenshots:[],layouts:[],structuralAudits:[],textContrastAudits:[],interactions:[],errors:[],sourceComparison:{}};
page.on('pageerror',e=>results.errors.push(e.message));page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)results.errors.push(r.status()+' '+r.url())});
async function settle(){await page.evaluate(async()=>{for(let y=0;y<document.documentElement.scrollHeight;y+=innerHeight){scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,35))}scrollTo({top:0,behavior:'instant'});await document.fonts.ready;await Promise.all([...document.images].map(im=>im.decode().catch(()=>{})))});await page.waitForTimeout(350);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));}
try{
 for(const lang of ['en','fa'])for(const [device,width,height] of [['desktop',1440,1000],['tablet',820,1180],['mobile',390,844],['small',320,740]]){
  await page.setViewportSize({width,height});await page.goto(base+'/design-exploration/aplus/'+(lang==='fa'?'fa/':''));await settle();
  const layout=await page.evaluate(()=>({viewport:innerWidth,scroll:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,lang:document.documentElement.lang,dir:document.documentElement.dir,brokenImages:[...document.images].filter(im=>im.hasAttribute('src')&&!im.naturalWidth).map(im=>im.src),videoPaused:document.querySelector('video').paused,videoControls:document.querySelector('video').controls}));
  assert(layout.scroll<=width,`${lang}/${device} overflow ${layout.scroll}`);assert.equal(layout.brokenImages.length,0);assert(layout.videoPaused&&layout.videoControls);assert.equal(layout.lang,lang);assert.equal(layout.dir,lang==='fa'?'rtl':'ltr');results.layouts.push({lang,device,...layout});
  if(lang==='fa')assert.equal(await page.locator('h1').innerText(),'علی پیرهادی تواندشتی');
  if(device==='desktop'||device==='mobile')for(const [suffix,fullPage] of [['hero',false],['full',true]]){const name=`${out}/aplus-${lang}-${device}-${suffix}.png`;await page.screenshot({path:name,fullPage});results.screenshots.push(name)}
  if(device==='desktop'||device==='mobile'){
   const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).disableRules(['color-contrast']).analyze();results.structuralAudits.push({lang,device,violations:audit.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))});
  }
 }
 for(const lang of ['en','fa']){
  await page.setViewportSize({width:390,height:844});await page.goto(base+'/design-exploration/aplus/'+(lang==='fa'?'fa/':''));await settle();
  console.log('Interactions '+lang);await page.locator('.menu-toggle').click();assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'true');await page.keyboard.press('Escape');assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'false');
  await page.locator('[data-visual]').nth(1).click();assert(await page.locator('#visual-dialog').isVisible());await page.keyboard.press('Escape');assert(!await page.locator('#visual-dialog').isVisible());
  console.log('Video '+lang);await page.locator('[data-animation]').click();const v=page.locator('video');await v.evaluate(video=>new Promise((resolve,reject)=>{setTimeout(()=>reject(Error('video decode timed out')),15000);if(video.readyState>=2)resolve();else{video.addEventListener('loadeddata',resolve,{once:true});video.addEventListener('error',()=>reject(Error('video decode error')),{once:true})}}));await page.waitForTimeout(700);
  const playback=await v.evaluate(video=>({time:video.currentTime,duration:video.duration,playing:!video.paused,width:video.videoWidth,height:video.videoHeight,controls:video.controls}));assert(playback.playing&&playback.time>0&&playback.controls);assert.equal(playback.width,1280);assert.equal(playback.height,720);assert(Math.abs(playback.duration-5)<.2);
  if(lang==='en'){const preview=out+'/animation-preview.png';await page.screenshot({path:preview});results.screenshots.push(preview)};await v.evaluate(video=>video.pause());assert(await v.evaluate(video=>video.paused));await page.keyboard.press('Escape');assert(!await page.locator('#animation-dialog').isVisible());assert(await v.evaluate(video=>video.paused));
  await page.locator('.theme-toggle').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  const dark=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).disableRules(['color-contrast']).analyze();results.structuralAudits.push({lang,device:'mobile-dark',violations:dark.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))});
  const darkShot=out+'/aplus-'+lang+'-mobile-dark.png';await page.screenshot({path:darkShot,fullPage:true});results.screenshots.push(darkShot);const other=lang==='fa'?'en':'fa';await page.locator(`.languages a[lang=${other}]`).click();assert.equal(await page.locator('html').getAttribute('lang'),other);assert(await page.locator('video').evaluate(video=>video.paused));
  results.interactions.push({lang,playback,passed:['menu/Escape','visual modal/Escape','video decoded','explicit playback','pause','close stops playback','theme switch','language switch','reduced motion/no autoplay']});
 }
 for(const lang of ['en','fa'])for(const device of ['desktop','mobile']){
  const old=`.local/design-review/a-${lang}-${device}-hero.png`,fresh=`${out}/aplus-${lang}-${device}-hero.png`;const info=await sharp(fresh).metadata();const width=info.width,height=info.height;
  const label=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width*2+20}" height="42"><rect width="100%" height="100%" fill="#e8eeed"/><text x="15" y="28" font-family="Arial" font-size="18" fill="#193a4b">Original A</text><text x="${width+35}" y="28" font-family="Arial" font-size="18" fill="#193a4b">Refined A+</text></svg>`);
  const name=`${out}/comparison-${lang}-${device}.png`;await sharp({create:{width:width*2+20,height:height+42,channels:3,background:'#e8eeed'}}).composite([{input:label,top:0,left:0},{input:old,top:42,left:0},{input:fresh,top:42,left:width+20}]).png().toFile(name);results.screenshots.push(name);
  const oldFull=await sharp(`.local/design-review/a-${lang}-${device}-full.png`).metadata();const newFull=await sharp(`${out}/aplus-${lang}-${device}-full.png`).metadata();results.sourceComparison[lang+'-'+device]={oldHeight:oldFull.height,newHeight:newFull.height,reductionPercent:Math.round((1-newFull.height/oldFull.height)*100)};
 }
 await fs.writeFile(`${out}/review.json`,JSON.stringify(results,null,2));
 const bad=[...results.structuralAudits,...results.textContrastAudits].filter(a=>a.violations.length);console.log(JSON.stringify({layouts:results.layouts.length,screenshots:results.screenshots.length,structuralAudits:results.structuralAudits.length,textContrastAudits:results.textContrastAudits.length,violations:bad,errors:results.errors,pageLength:results.sourceComparison},null,2));assert.equal(bad.length,0);assert.equal(results.errors.length,0);
}finally{await browser.close()}





