import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url),qa=createRequire(new URL('../.local/qa/package.json',import.meta.url));
const {chromium}=require('playwright'),{AxeBuilder}=qa('@axe-core/playwright'),sharp=require('sharp');
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));process.chdir(root);
const out='.local/design-review',base='http://127.0.0.1:4192';
await fs.mkdir(out,{recursive:true});await fs.mkdir('design-exploration/previews',{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
const context=await browser.newContext({deviceScaleFactor:1}),page=await context.newPage();
await page.emulateMedia({reducedMotion:'reduce'});
const results={date:'2026-12-05',baseline:'a969223',screenshots:[],layouts:[],audits:[],interactions:[],errors:[],productionHashes:{}};
page.on('pageerror',e=>results.errors.push(e.message));
page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)results.errors.push(`${r.status()} ${r.url()}`)});
async function settleImages(){await page.evaluate(async()=>{for(let y=0;y<document.documentElement.scrollHeight;y+=innerHeight){scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,35))}scrollTo({top:0,behavior:'instant'});await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))});}
try {
 for(const id of ['a','b','c'])for(const lang of ['en','fa'])for(const [device,width,height] of [['desktop',1440,1000],['mobile',390,844]]){
  await page.setViewportSize({width,height});const url=`/design-exploration/${id}/${lang==='fa'?'fa/':''}`;
  await page.goto(base+url);await settleImages();
  const metrics=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,dir:document.documentElement.dir,lang:document.documentElement.lang,brokenImages:[...document.images].filter(i=>!i.naturalWidth).map(i=>i.src),resources:performance.getEntriesByType('resource').map(r=>({name:new URL(r.name).pathname,bytes:r.transferSize}))}));
  results.layouts.push({concept:id,lang,device,...metrics});
  const name=`${id}-${lang}-${device}`;
  for(const [suffix,fullPage] of [['full',true],['hero',false]]){const p=`${out}/${name}-${suffix}.png`;await page.screenshot({path:p,fullPage});results.screenshots.push(p)}
  if(device==='desktop')await sharp(`${out}/${name}-hero.png`).resize(800,556).webp({quality:85}).toFile(`design-exploration/previews/${id}-${lang}.webp`);
  if(process.env.RUN_AUDITS==='1'){const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).disableRules(['color-contrast']).analyze();results.audits.push({concept:id,lang,device,passes:audit.passes.length,excluded:['color-contrast'],violations:audit.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))});}
 }
 for(const id of ['a','b','c'])for(const lang of ['en','fa']){
  await page.setViewportSize({width:320,height:740});await page.goto(`${base}/design-exploration/${id}/${lang==='fa'?'fa/':''}`);await page.evaluate(()=>document.fonts.ready);
  const size=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));results.layouts.push({concept:id,lang,device:'320px',...size});
  await page.locator('[data-category="Structures"]').click();const filtered=await page.locator('[data-visual-category]:visible').count();if(filtered!==1)results.errors.push(`${id}/${lang}: filter returned ${filtered}`);
  await page.locator('[data-category="All"]').click();if(await page.locator('[data-visual-category]:visible').count()!==4)results.errors.push(`${id}/${lang}: reset filter`);
  const zoom=page.locator('[data-zoom]').first();await zoom.click();if(!await page.locator('dialog').isVisible())results.errors.push(`${id}/${lang}: dialog failed`);await page.keyboard.press('Escape');if(await page.locator('dialog').isVisible())results.errors.push(`${id}/${lang}: dialog escape`);
  await page.locator('.menu-button').click();if(await page.locator('.menu-button').getAttribute('aria-expanded')!=='true')results.errors.push(`${id}/${lang}: menu`);await page.keyboard.press('Escape');
  const before=await page.locator('html').getAttribute('data-theme');await page.locator('.theme-button').click();if(await page.locator('html').getAttribute('data-theme')===before)results.errors.push(`${id}/${lang}: theme`);
  if(process.env.RUN_AUDITS==='1'){const opposite=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).disableRules(['color-contrast']).analyze();results.audits.push({concept:id,lang,device:'320px-opposite-theme',passes:opposite.passes.length,excluded:['color-contrast'],violations:opposite.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))});}
  const other=lang==='en'?'fa':'en';await page.locator(`.language a[lang=${other}]`).click();if(await page.locator('html').getAttribute('lang')!==other)results.errors.push(`${id}/${lang}: language link`);
  results.interactions.push(`${id}/${lang}: categories, zoom, Escape, menu, theme, language`);
 }
 const baseline=(await fs.readFile('.local/baseline-files.txt','utf8')).trim().split(/\r?\n/);
 for(const file of baseline)results.productionHashes[file]=crypto.createHash('sha256').update(await fs.readFile(file)).digest('hex');
 await fs.writeFile(`${out}/results.json`,JSON.stringify(results,null,2));
 console.log(JSON.stringify({screenshots:results.screenshots.length,layouts:results.layouts.length,overflow:results.layouts.filter(r=>r.scroll>r.width),audits:results.audits.length,violations:results.audits.filter(r=>r.violations.length),errors:results.errors},null,2));
 if(results.layouts.some(r=>r.scroll>r.width)||results.audits.some(r=>r.violations.length)||results.errors.length)process.exitCode=1;
}finally{await browser.close()}
