import fs from 'node:fs/promises';import assert from 'node:assert/strict';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),qa=createRequire(new URL('../.local/qa/package.json',import.meta.url));
const {chromium}=require('playwright'),{AxeBuilder}=qa('@axe-core/playwright');
const base=process.env.PREVIEW_URL||'http://127.0.0.1:4187';
const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
const context=await browser.newContext(),page=await context.newPage(),results=[];
for(const lang of ['en','fa'])for(const theme of ['dark','light'])for(const width of [390,1440])for(const key of ['','about/','research/','publications/','projects/','gallery/','awards/','cv/','contact/','lab/','404.html']){
 const url=(lang==='fa'?'/fa/':'/')+key;await page.setViewportSize({width,height:1000});await page.goto(base+url);await page.evaluate(t=>{document.documentElement.dataset.theme=t;document.querySelectorAll('.page-home .publications,.page-home .engineering,.page-home .lab-invitation,.page-home .home-closing').forEach(e=>e.style.contentVisibility='visible')},theme);await page.evaluate(()=>document.fonts.ready);
 const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();results.push({url,theme,width,incomplete:audit.incomplete.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),passes:audit.passes.length,violations:audit.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>n.target)}))});
}
await fs.writeFile('qa/accessibility-results.json',JSON.stringify(results,null,2));await browser.close();
const bad=results.filter(r=>r.violations.length);console.log(JSON.stringify({audits:results.length,violations:bad},null,2));assert.equal(bad.length,0,'Accessibility violations found');
