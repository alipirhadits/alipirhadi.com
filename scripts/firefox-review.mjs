// Native installed Firefox via Mozilla's WebDriver BiDi endpoint, no browser driver dependency.
// https://developer.mozilla.org/en-US/docs/Web/WebDriver/How_to/Create_BiDi_connection
import fs from'node:fs/promises';import path from'node:path';import{spawn}from'node:child_process';import assert from'node:assert/strict';
const out='.local/fullsite-review',profile=path.resolve(out+'/firefox-profile');await fs.mkdir(profile,{recursive:true});await fs.writeFile(profile+'/user.js','user_pref("media.autoplay.default", 0);\nuser_pref("browser.shell.checkDefaultBrowser", false);');
const child=spawn('C:/Program Files/Mozilla Firefox/firefox.exe',['--headless','--no-remote','--profile',profile,'--remote-debugging-port','9366'],{windowsHide:true,stdio:['ignore','ignore','pipe']});let logs='';child.stderr.on('data',b=>logs+=b);let socket;
for(let i=0;i<30;i++){try{socket=new WebSocket('ws://127.0.0.1:9366/session');await new Promise((res,rej)=>{socket.onopen=res;socket.onerror=rej});break}catch{await new Promise(r=>setTimeout(r,300))}}
assert(socket?.readyState===1,logs);let id=0;const waiting=new Map();socket.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const h=waiting.get(m.id);waiting.delete(m.id);m.type==='error'?h.reject(Error(JSON.stringify(m))):h.resolve(m.result)}};
const send=(method,params)=>new Promise((resolve,reject)=>{const n=++id;waiting.set(n,{resolve,reject});socket.send(JSON.stringify({id:n,method,params}))});
const r={browser:'Firefox',source:'Native installed Firefox using WebDriver BiDi',layouts:[],media:[],errors:[]};
try{r.session=await send('session.new',{capabilities:{}});const{context}=await send('browsingContext.create',{type:'tab'});const evaluate=async expression=>{const x=await send('script.evaluate',{expression,target:{context},awaitPromise:true,userActivation:true});if(x.type==='exception')throw Error(JSON.stringify(x));return x.result.value};
for(const lang of['en','fa'])for(const[device,width,height]of[['desktop',1440,1000],['mobile',390,844]]){
 await send('browsingContext.setViewport',{context,viewport:{width,height},devicePixelRatio:1});
 for(const key of['','about/','research/','publications/','projects/','gallery/','awards/','cv/','contact/','404.html']){
  await send('browsingContext.navigate',{context,url:'http://127.0.0.1:4194/'+(lang==='fa'?'fa/':'')+key,wait:'complete'});
  for(const theme of['light','dark']){await evaluate(`document.documentElement.dataset.theme='${theme}';document.fonts.ready.then(()=>true)`);const data=JSON.parse(await evaluate(`JSON.stringify({width:innerWidth,scroll:document.documentElement.scrollWidth,lang:document.documentElement.lang,dir:document.documentElement.dir,h1:document.querySelector('h1').innerText})`));assert(data.scroll<=data.width);assert.equal(data.lang,lang);r.layouts.push({lang,key,device,theme,...data});}
  if(key===''){await evaluate(`Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))).then(()=>true)`);const shot=await send('browsingContext.captureScreenshot',{context,origin:'document'});await fs.writeFile(out+`/firefox-${lang}-${device}.png`,Buffer.from(shot.data,'base64'));const video=JSON.parse(await evaluate(`(async()=>{const v=document.querySelector('video');v.parentElement.hidden=false;try{await v.play();await new Promise(r=>setTimeout(r,400));return JSON.stringify({decoded:v.videoWidth===1280&&v.currentTime>0,source:v.currentSrc,mp4:v.canPlayType('video/mp4'),webm:v.canPlayType('video/webm')})}finally{v.pause()}})()`));assert(video.decoded);r.media.push({lang,device,...video});}
  if(key==='publications/'){const n=await evaluate(`document.querySelector('#search').value='Westergaard';document.querySelector('#search').dispatchEvent(new Event('input',{bubbles:true}));document.querySelectorAll('[data-publication]:not([hidden])').length`);assert.equal(n,1);}
 }
 console.log('Firefox passed',lang,device);
}
}catch(e){r.errors.push(e.stack);throw e}finally{await fs.writeFile(out+'/firefox.json',JSON.stringify(r,null,2));try{await send('session.end',{})}catch{}socket.close();child.kill()}
