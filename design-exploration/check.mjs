import fs from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';
const root=path.resolve(import.meta.dirname,'..');process.chdir(root);
const files=['design-exploration/index.html',...['a','b','c'].flatMap(id=>[`design-exploration/${id}/index.html`,`design-exploration/${id}/fa/index.html`])];
let references=0;
for(const file of files){const h=await fs.readFile(file,'utf8');assert(h.includes('noindex,nofollow'),file+': review-only indexing');assert(!/undefined|\[object Object\]/.test(h));
 const fa=file.includes('/fa/');assert(h.includes(`lang="${fa?'fa':'en'}" dir="${fa?'rtl':'ltr'}"`));
 for(const m of h.matchAll(/(?:href|src)="([^" ]+)"/g)){
  const u=m[1].replaceAll('&amp;','&');if(!u.startsWith('/')&&!u.startsWith('#'))continue;
  const [pathname,hash]=u.split('#');let dest=pathname?'.'+pathname:file;if(dest.endsWith('/'))dest+='index.html';
  assert(await fs.stat(dest).catch(()=>null),`${file}: missing ${u}`);
  if(hash){const target=pathname?await fs.readFile(dest,'utf8'):h;assert(target.includes(`id="${hash}"`),`${file}: missing anchor ${u}`)}references++;
 }
 if(file!=='design-exploration/index.html'){assert(h.includes('Ali Pirhadi<br>Tavandashti'));assert(h.includes(fa?'تصویر مفهومی':'Conceptual illustration'));assert.equal((h.match(/data-visual-category=/g)||[]).length,4);}
}
// Ratios for the text/surface palette. Image-backed text is separately inspected visually.
const lum=hex=>{const v=hex.match(/\w\w/g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return v[0]*.2126+v[1]*.7152+v[2]*.0722};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const pairs=[['edf3f5','080f16'],['adbfc8','111d27'],['83d9d5','080f16'],['182c36','f5f4ef'],['4c626a','eaece8'],['0e6f71','f5f4ef'],['b3c7d1','091923'],['7f542b','f5f4ef']];
const ratios=pairs.map(([text,bg])=>({text:'#'+text,background:'#'+bg,ratio:+ratio(text,bg).toFixed(2)}));for(const r of ratios)assert(r.ratio>=4.5,JSON.stringify(r));
await fs.writeFile('.local/design-review/palette-checks.json',JSON.stringify(ratios,null,2));
console.log(`PASS: 7 local review pages; ${references} references; EN/FA directions; noindex; original-name and conceptual-caption checks; 8 palette contrast pairs >=4.5:1.`);
