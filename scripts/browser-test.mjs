import fs from 'node:fs/promises';import assert from 'node:assert/strict';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),{chromium}=require('playwright');
const base=process.env.PREVIEW_URL||'http://127.0.0.1:4187';
await fs.mkdir('qa/screenshots',{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
const results={date:new Date().toLocaleDateString('en-CA',{timeZone:'America/New_York'}),pages:[],errors:[],screenshots:[],interactionChecks:[]};
const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage();
page.on('pageerror',e=>results.errors.push(e.message));page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400&&!r.url().includes('missing-test'))results.errors.push(`${r.status()} ${r.url()}`)});
for(const lang of ['en','fa'])for(const [name,width,height] of [['desktop',1440,1000],['tablet',820,1180],['mobile',390,844],['compact',360,800],['small',320,740]]){
 await page.setViewportSize({width,height});
 for(const key of ['','about/','research/','publications/','projects/','gallery/','awards/','cv/','contact/','lab/']){
 const url=(lang==='fa'?'/fa/':'/')+key;await page.goto(base+url);await page.evaluate(()=>document.fonts.ready);
 const metrics=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,lang:document.documentElement.lang,dir:document.documentElement.dir,title:document.title,loadMs:Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd),transferBytes:performance.getEntriesByType('resource').reduce((s,r)=>s+r.transferSize,0)}));
 assert(metrics.scroll<=width,`${url} ${name} overflow: ${metrics.scroll} > ${width}`);assert.equal(metrics.lang,lang);assert.equal(metrics.dir,lang==='fa'?'rtl':'ltr');results.pages.push({url,viewport:name,...metrics});
 if(!key){assert.equal((await page.locator('h1').innerText()).replace(/\s+/g,' ').trim(),lang==='fa'?'علی پیرهادی تواندشتی':'Ali Pirhadi Tavandashti');assert.equal(await page.locator('[data-expertise]').count(),6);assert.equal(await page.locator('[data-featured-publication]').count(),3);assert.equal(await page.locator('.hero-actions a').count(),1);assert.equal(await page.locator('.hero-actions [data-animation]').count(),1);const file=`qa/screenshots/${lang}-${name}.png`;await page.screenshot({path:file,fullPage:true});results.screenshots.push(file)}
 }
}
await page.setViewportSize({width:1440,height:1000});await page.goto(base+'/publications/');
const visible=()=>page.locator('[data-publication]:visible').count();const total=await visible();
await page.locator('#search').fill('Westergaard');assert.equal(await visible(),1);await page.locator('#search').fill('not-a-real-publication');assert.equal(await visible(),0);assert(await page.locator('#no-results').isVisible());await page.getByRole('button',{name:'Reset filters'}).click();await page.waitForTimeout(50);assert.equal(await visible(),total);
await page.locator('#authorship').selectOption('first');const first=await visible();assert(first>=5);await page.locator('#year').selectOption('2024');assert.equal(await visible(),1);await page.getByRole('button',{name:'Reset filters'}).click();await page.waitForTimeout(50);
await page.locator('#area').selectOption('fem');assert(await visible()>=1);await page.locator('#area').selectOption('');await page.locator('#type').selectOption('preprint');assert.equal(await visible(),1);await page.locator('#type').selectOption('');
for(const sort of ['oldest','newest','title']){await page.locator('#sort').selectOption(sort);const groups=await page.locator('.publication-items').evaluateAll(gs=>gs.map(g=>[...g.querySelectorAll('[data-publication]')].map(c=>({date:c.dataset.date,title:c.dataset.title}))));for(const items of groups){for(let i=1;i<items.length;i++)assert(sort==='title'?items[i-1].title.localeCompare(items[i].title,'en')<=0:sort==='oldest'?items[i-1].date.localeCompare(items[i].date)<=0:items[i-1].date.localeCompare(items[i].date)>=0)}}
results.interactionChecks.push('search, no-results, reset, year, area, authorship, type, and all three sorts');
await page.evaluate(()=>{document.documentElement.dataset.theme='dark'});await page.locator('.theme-toggle').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'light');await page.reload();assert.equal(await page.locator('html').getAttribute('data-theme'),'light');await page.screenshot({path:'qa/screenshots/en-desktop-light.png',fullPage:true});
await page.locator('.language a[lang=fa]').click();assert(new URL(page.url()).pathname==='/fa/publications/');await page.locator('#search').fill('Westergaard');assert.equal(await visible(),1);await page.locator('.language a[lang=en]').click();assert(new URL(page.url()).pathname==='/publications/');results.interactionChecks.push('theme switch and persistence; equivalent-page language switches and Persian search');
await page.setViewportSize({width:390,height:844});await page.goto(base+'/');const menu=page.locator('.menu-toggle');await menu.click();assert.equal(await menu.getAttribute('aria-expanded'),'true');await page.keyboard.press('Escape');assert.equal(await menu.getAttribute('aria-expanded'),'false');assert(await menu.evaluate(e=>e===document.activeElement));results.interactionChecks.push('mobile menu toggle, Escape dismissal and focus return');
await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior),'auto');results.interactionChecks.push('reduced-motion support');
// Progressive enhancement, print readability and wide-gallery source regressions.
for(const lang of ['en','fa']){
 const staticContext=await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:740}}),staticPage=await staticContext.newPage();await staticPage.goto(base+(lang==='fa'?'/fa/':'/'));assert(await staticPage.locator('#main-nav').isVisible());assert(!await staticPage.locator('.menu-toggle').isVisible());assert(await staticPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await staticContext.close();
 await page.goto(base+(lang==='fa'?'/fa/':'/')+'cv/');await page.evaluate(()=>document.documentElement.dataset.theme='dark');await page.emulateMedia({media:'print'});assert.equal(await page.locator('p:not(.eyebrow)').first().evaluate(e=>getComputedStyle(e).color),'rgb(51, 51, 51)');await page.emulateMedia({media:'screen'});
}
await page.setViewportSize({width:1440,height:1000});await page.goto(base+'/gallery/');assert(await page.locator('[data-visual] img').first().evaluate(async image=>{await image.decode();return !image.currentSrc.includes('-900.')}));
results.interactionChecks.push('EN/FA no-JavaScript mobile navigation, dark-theme print readability, wide Gallery source selection');
const response=await page.goto(base+'/missing-test');assert.equal(response.status(),404);assert(await page.getByRole('link',{name:'Return home'}).isVisible());
assert.equal(results.errors.length,0,JSON.stringify(results.errors));
await fs.writeFile('qa/browser-results.json',JSON.stringify(results,null,2));console.log(`PASS: ${results.pages.length} page/viewport checks; ${results.screenshots.length+1} screenshots; ${results.interactionChecks.join('; ')}; no JS errors or failed local resources.`);await browser.close();
