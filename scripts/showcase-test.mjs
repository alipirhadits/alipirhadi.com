// Phase 3 scientific content, approval gates and interactive viewer regressions.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {approvedProject} from './showcase.mjs';
const require=createRequire(import.meta.url),{chromium}=require('playwright');
const data=JSON.parse(await fs.readFile('content/showcase.json','utf8'));
assert.deepEqual(Object.keys(data.ui.en).sort(),Object.keys(data.ui.fa).sort());
for(const item of [...data.extraAssets,...data.cases])for(const [key,value] of Object.entries(item))if(value&&typeof value==='object'&&'en'in value)assert(value.en&&value.fa,`${item.id}: ${key}`);
for(const prefix of ['', 'fa/'])for(const page of ['', 'research/', 'gallery/']){const html=await fs.readFile(prefix+page+'index.html','utf8');for(const id of ['cfd','fem','civil','transport','experiments','data'])assert.equal((html.match(new RegExp('id="discipline-'+id+'"','g'))||[]).length,1,'Preserve legacy discipline fragment: '+prefix+page+id);}
const checks=JSON.parse(await fs.readFile('assets/engineering/science/verification.json','utf8'));
for(const d of data.cases)assert(Number.isFinite(d.metric.path.split('.').reduce((v,k)=>v?.[k],checks)),d.id);
// Nothing here is an owner project; these records exist only in memory to test gates.
const context={lang:'en',local:v=>v?.en||v||'',esc:s=>String(s??''),media:()=>'<i data-test-media></i>',verified:[],publicationUrl:'/publications/'};
const fixture={id:'test-only',approved:true,confidentiality:'public',title:{en:'Test fixture'},role:{en:'ROLE-SENTINEL'},results:{en:'RESULT-SENTINEL'},evidence:[]};
assert.equal(approvedProject({...fixture,approved:false},context),'');
assert.equal(approvedProject({...fixture,confidentiality:'private'},context),'');
assert(!approvedProject(fixture,context).includes('SENTINEL'));
assert(approvedProject({...fixture,evidence:['https://example.org/evidence']},context).includes('ROLE-SENTINEL'));
assert(!approvedProject({...fixture,media:[{approved:false}]},context).includes('data-test-media'));
assert(approvedProject({...fixture,media:[{approved:true}]},context).includes('data-test-media'));
const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
const base=process.env.PREVIEW_URL||'http://127.0.0.1:4187',out={languages:[],heroBounds:[],errors:[]};
try{for(const lang of ['en','fa']){
 const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'}),p=await context.newPage();p.on('pageerror',e=>out.errors.push(e.message));const prefix=lang==='fa'?'/fa':'',visible=()=>p.locator('[data-gallery-item]:visible');
 await p.goto(base+prefix+'/gallery/');assert.equal(await visible().count(),9);
 await p.locator('#gallery-discipline').selectOption('cfd');assert.equal(await visible().count(),2);
 await visible().first().locator('[data-visual]').click();const title=await p.locator('#visual-title').innerText();assert(await p.locator('#visual-original').getAttribute('href'));assert((await p.locator('#visual-method').innerText()).length>30);
 await p.locator('[data-visual-next]').click();assert.notEqual(await p.locator('#visual-title').innerText(),title);
 assert(await p.locator('#visual-playback').isVisible());assert.equal(await p.locator('#visual-video').count(),1);assert(await p.locator('#visual-video').evaluate(v=>v.paused&&v.controls&&v.preload==='none'));
 await p.locator('#visual-video').evaluate(v=>v.play());await p.waitForFunction(()=>document.querySelector('#visual-video').currentTime>0);assert.equal(await p.locator('#visual-video').evaluate(v=>v.videoWidth),1280);
 await p.keyboard.press(lang==='fa'?'ArrowLeft':'ArrowRight');assert.equal(await p.locator('#visual-title').innerText(),title);assert.equal(await p.locator('#visual-video').count(),0);
 await p.keyboard.press('Escape');assert(await visible().first().locator('[data-visual]').evaluate(e=>e===document.activeElement));
 await p.locator('#gallery-discipline').selectOption('pavement');await p.locator('#gallery-classification').selectOption('computed');assert.equal(await visible().count(),0);assert(await p.locator('#gallery-empty').isVisible());
 await p.locator('#gallery-filters button[type=reset]').click();await p.waitForFunction(()=>document.querySelector('#gallery-count').textContent==='9');assert.equal(await visible().count(),9);
 for(const category of ['fem','thermal','porous','pavement','experiments','computing']){await p.locator('#gallery-discipline').selectOption(category);assert.equal(await visible().count(),category==='pavement'?2:1);await visible().first().locator('[data-visual]').click();assert(await p.locator('[data-visual-next]').isDisabled());await p.keyboard.press('Escape')}
 await p.locator('#gallery-discipline').selectOption('');await p.locator('#gallery-classification').selectOption('verification');assert.equal(await visible().count(),1);
 await visible().first().locator('[data-visual]').click();for(let i=0;i<18;i++){await p.keyboard.press(i<12?'Tab':'Shift+Tab');assert(await p.locator('#visual-dialog').evaluate(d=>d.contains(document.activeElement)))}await p.keyboard.press('Escape');
 await p.goto(base+prefix+'/research/');assert.equal(await p.locator('.research-chapter').count(),4);for(const detail of await p.locator('.research-limits').all()){await detail.locator('summary').click();assert((await detail.innerText()).length>50)}assert.equal(await p.locator('.research-chapter img').count(),0);assert.equal(await p.locator('.chapter-evidence .evidence-citation').count(),5);
 await p.goto(base+prefix+'/projects/');assert.equal(await p.locator('.engineering-evidence .evidence-citation').count(),3);assert.equal(await p.locator('.owner-study').count(),0);assert.equal(await p.locator('.method-directory li').count(),3);
 await p.goto(base+prefix+'/gallery/');await p.locator('[data-video]').click();const formats=await p.locator('#visual-video').evaluate(async v=>{const decoded=[];for(const extension of ['webm','mp4']){v.pause();v.replaceChildren();v.src='/assets/engineering/flow-tracers.'+extension;v.load();try{await Promise.race([v.play(),new Promise((_,reject)=>setTimeout(()=>reject(Error('Codec playback timeout')),8000))]);await new Promise(resolve=>setTimeout(resolve,250));decoded.push({extension,decoded:v.videoWidth===1280&&v.currentTime>0,width:v.videoWidth,time:v.currentTime})}catch(error){decoded.push({extension,decoded:false,error:error.message})}finally{v.pause()}}return decoded});assert(formats.find(x=>x.extension==='webm').decoded);if(process.env.REQUIRE_MP4==='1')assert(formats.find(x=>x.extension==='mp4').decoded);out.mediaFormats??=[];out.mediaFormats.push({lang,formats});await p.keyboard.press('Escape');
 await p.route('**/flow-tracers.*',r=>r.abort());await p.locator('[data-video]').click();await p.locator('#visual-video').evaluate(v=>{void v.play().catch(()=>{})});await p.waitForFunction(()=>document.querySelector('#visual-video-status').textContent.length>0);await p.locator('#visual-image').evaluate(image=>image.decode());assert(await p.locator('#visual-image').isVisible());await p.keyboard.press('Escape');await p.unroute('**/flow-tracers.*');
 await p.goto(base+prefix+'/');assert.equal(await p.locator('main img').count(),1);assert.equal(await p.locator('img[src*="flow-section"]').count(),0);
 for(const section of await p.locator('.engineering,.lab-invitation,.publications').all()){await section.scrollIntoViewIfNeeded();assert(await section.evaluate(e=>e.getBoundingClientRect().height>150));}
 if(lang==='fa')for(const width of [1440,1280,1024,820,601,390,320]){await p.setViewportSize({width,height:1000});await p.evaluate(()=>document.fonts.ready);const b=await p.locator('.hero-art img').boundingBox();assert(b.x>=-1&&b.x+b.width<=width+1,'Full Persian image and legend must stay in viewport');assert.equal(await p.locator('.hero-art img').evaluate(i=>getComputedStyle(i).objectFit),'contain');out.heroBounds.push({viewport:width,...b})}
 out.languages.push({lang,passed:['eight classified figures plus canonical model link','combined filters / empty / reset','all discipline categories','filtered viewer navigation and wrap','RTL arrow keys','original image links and scientific captions','native animation controls / pause / cleanup','keyboard focus trap and restoration','four publication-led research chapters and project evidence index','approval gates','six compact disciplines without repeated images','offscreen section rendering on scroll']});await context.close();
}
assert.equal(out.errors.length,0);
}finally{await fs.mkdir('.local/phase3',{recursive:true});await fs.writeFile('.local/phase3/showcase-results.json',JSON.stringify(out,null,2));await browser.close()}
console.log('PASS: bilingual showcase, gallery, media, keyboard, scientific evidence, approval gates and Persian hero bounds.');
