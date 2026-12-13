import fs from 'node:fs/promises';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),{chromium}=require('playwright');
const base=process.env.PREVIEW_URL||'http://127.0.0.1:4187';
await fs.mkdir('qa/screenshots',{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
const context=await browser.newContext({deviceScaleFactor:1}),page=await context.newPage();
await page.emulateMedia({reducedMotion:'reduce'});
const paths=[];
async function settle(){await page.evaluate(async()=>{document.querySelectorAll('.page-home .publications,.page-home .engineering,.page-home .lab-invitation,.page-home .home-closing').forEach(e=>e.style.contentVisibility='visible');for(const image of document.images)image.loading='eager';await document.fonts.ready;await Promise.all([...document.images].map(image=>image.decode().catch(()=>{})));await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))});}
async function shot(name,fullPage=false){const path=`qa/screenshots/${name}.png`;await page.screenshot({path,fullPage});paths.push(path)}
try {
  for(const lang of ['en','fa'])for(const [device,width,height] of [['desktop',1440,1000],['mobile',390,844]]){
    await page.setViewportSize({width,height});await page.goto(base+(lang==='fa'?'/fa/':'/'));await settle();
    await shot(`${lang}-home-${device}`,true);
    await shot(`${lang}-hero-${device}`);
    const expertise=page.locator('#engineering');
    await expertise.scrollIntoViewIfNeeded();
    await page.evaluate(()=>scrollTo({top:document.querySelector('#engineering').getBoundingClientRect().top+scrollY-100,behavior:'instant'}));
    await shot(`${lang}-expertise-${device}-viewport`);
    const path=`qa/screenshots/${lang}-expertise-${device}.png`;await expertise.screenshot({path});paths.push(path);
  }
  await page.setViewportSize({width:1440,height:1000});await page.goto(base+'/');await page.evaluate(()=>document.documentElement.dataset.theme='light');await settle();await shot('en-home-desktop-light',true);await shot('en-hero-desktop-light');
  for(const lang of ['en','fa'])for(const key of ['publications','research']){
    await page.goto(base+(lang==='fa'?'/fa/':'/')+key+'/');await settle();await shot(`${lang}-${key}-desktop`,true);await shot(`${lang}-${key}-desktop-viewport`);
  }
  await fs.writeFile('qa/screenshots/manifest.json',JSON.stringify({pixelScale:1,viewports:{desktop:[1440,1000],mobile:[390,844]},paths},null,2));
  console.log(`Captured ${paths.length} original-resolution screenshots; no image resizing.`);
} finally {await browser.close()}
