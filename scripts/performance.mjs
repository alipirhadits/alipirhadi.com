import fs from 'node:fs/promises';import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';
const qa=createRequire(new URL('../.local/qa/package.json',import.meta.url));
const {default:lighthouse}=await import(pathToFileURL(qa.resolve('lighthouse')).href);
const {default:desktopConfig}=await import(new URL('./config/desktop-config.js',pathToFileURL(qa.resolve('lighthouse'))).href);
const launcher=await import(pathToFileURL(createRequire(qa.resolve('lighthouse')).resolve('chrome-launcher')).href);
const browser=await launcher.launch({chromePath:process.env.CHROME_PATH,chromeFlags:['--headless','--no-sandbox','--disable-gpu']});
const summary=[];
try{for(const lang of ['en','fa'])for(const formFactor of ['desktop','mobile']){
 const settings={port:browser.port,output:'json',logLevel:'error',onlyCategories:['performance','accessibility','best-practices','seo'],...(formFactor==='desktop'?{preset:'desktop',formFactor:'desktop',screenEmulation:{mobile:false,width:1440,height:1000,deviceScaleFactor:1,disabled:false}}:{})};
 const {lhr}=await lighthouse('http://127.0.0.1:4187/'+(lang==='fa'?'fa/':''),settings,formFactor==='desktop'?desktopConfig:undefined);
 await fs.writeFile(`qa/lighthouse-${lang}-${formFactor}.json`,JSON.stringify(lhr));const entry={lang,formFactor,scores:Object.fromEntries(Object.entries(lhr.categories).map(([k,v])=>[k,Math.round(v.score*100)])),metrics:Object.fromEntries(['first-contentful-paint','largest-contentful-paint','total-blocking-time','cumulative-layout-shift','speed-index'].map(k=>[k,lhr.audits[k].displayValue])),issues:Object.values(lhr.audits).filter(a=>a.score!==null&&a.score<1&&a.details?.type!=='opportunity').map(a=>({id:a.id,title:a.title,score:a.score}))};summary.push(entry);console.log(JSON.stringify(entry));
}}finally{await browser.kill();await fs.writeFile('qa/performance-summary.json',JSON.stringify(summary,null,2));}
