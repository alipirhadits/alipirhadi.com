import fs from 'node:fs/promises';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),sharp=require('sharp');
const out='.local/design-review';
// Contact sheets are reduced-size overviews; original PNGs remain untouched.
for(const lang of ['en','fa']){
 const desktop=[];for(const [i,id] of ['a','b','c'].entries())desktop.push({input:await sharp(`${out}/${id}-${lang}-desktop-hero.png`).resize(480,333).png().toBuffer(),left:i*500,top:45});
 const label=Buffer.from(`<svg width="1500" height="45"><rect width="1500" height="45" fill="#e8eeed"/>${['A · Cinematic','B · Laboratory','C · Visual portfolio'].map((s,i)=>`<text x="${i*500+12}" y="29" font-family="Arial" font-size="18" fill="#18313b">${s}</text>`).join('')}</svg>`);
 await sharp({create:{width:1500,height:378,channels:3,background:'#e8eeed'}}).composite([{input:label,left:0,top:0},...desktop]).png().toFile(`${out}/${lang}-desktop-comparison.png`);
 const mobile=[];for(const [i,id] of ['a','b','c'].entries())mobile.push({input:`${out}/${id}-${lang}-mobile-hero.png`,left:i*410+10,top:45});
 const mobileLabel=Buffer.from(`<svg width="1230" height="45"><rect width="1230" height="45" fill="#e8eeed"/>${['A · Cinematic','B · Laboratory','C · Visual portfolio'].map((s,i)=>`<text x="${i*410+12}" y="29" font-family="Arial" font-size="18" fill="#18313b">${s}</text>`).join('')}</svg>`);
 await sharp({create:{width:1230,height:889,channels:3,background:'#e8eeed'}}).composite([{input:mobileLabel,left:0,top:0},...mobile]).png().toFile(`${out}/${lang}-mobile-comparison.png`);
}
console.log('Created EN/FA desktop and mobile comparison sheets; original screenshots preserved.');
