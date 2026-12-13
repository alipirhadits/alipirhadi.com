import fs from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';
const root=path.resolve(import.meta.dirname,'..');process.chdir(root);
const keys=['','about/','research/','publications/','projects/','gallery/','awards/','cv/','contact/','lab/'];
const files=[...keys.map(k=>k+'index.html'),...keys.map(k=>'fa/'+k+'index.html'),'404.html','fa/404.html'];
const exists=async p=>!!(await fs.stat(p).catch(()=>null));
let links=0;
for(const file of files){const html=await fs.readFile(file,'utf8');const lang=file.startsWith('fa/')?'fa':'en';assert(html.includes(`lang="${lang}" dir="${lang==='fa'?'rtl':'ltr'}"`),file+': lang/dir');for(const tag of ['<main','<title>','name="description"','rel="canonical"','hreflang="en"','hreflang="fa"','application/ld+json','aria-label='])assert(html.includes(tag),file+': '+tag);assert(!/undefined|\[object Object\]|TODO/.test(html),file+': invalid content');for(const m of html.matchAll(/(?:href|src)="([^"#]+)(?:#[^"]*)?"/g)){const url=m[1].replaceAll('&amp;','&');if(!url.startsWith('/'))continue;const dest=url.endsWith('/')?url+'index.html':url;assert(await exists('.'+dest),`${file}: missing ${url}`);links++}for(const s of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g))JSON.parse(s[1]);}
const en=JSON.parse(await fs.readFile('content/en.json')),fa=JSON.parse(await fs.readFile('content/fa.json'));assert.deepEqual(Object.keys(en).sort(),Object.keys(fa).sort(),'translation keys');
const pubs=JSON.parse(await fs.readFile('content/publications.json'));assert.equal(new Set(pubs.map(p=>p.id)).size,pubs.length,'unique IDs');assert.equal(new Set(pubs.map(p=>p.doi)).size,pubs.length,'unique DOIs');
for(const p of pubs){assert(p.summary.en&&p.summary.fa,p.id+': translations');assert(p.title&&p.journal&&p.year,p.id);if(p.verification.status==='verified'){assert(p.authors.length,p.id+': authors');assert(p.verification.source.startsWith('https://'),p.id+': source')}if(p.category==='agriculture')assert(!p.featured,p.id+': collaborative prominence');}
const home=await fs.readFile('index.html','utf8');for(const p of pubs.filter(p=>p.category==='agriculture'))assert(!home.includes(p.title),p.id+': homepage');
// Protect the identity hierarchy and public-approval gates for future homepage assets.
const site=JSON.parse(await fs.readFile('content/site.json'));
assert.equal((home.match(/data-featured-publication=/g)||[]).length,3,'homepage publication selection');
assert.equal((home.match(/data-expertise=/g)||[]).length,6,'balanced expertise areas');
const approvedNews=JSON.parse(await fs.readFile('content/news.json')).filter(n=>n.approved&&n.date);
if(!approvedNews.length)assert(!home.includes('class="timeline"'),'empty news must not repeat publications');
const {visualPages}=await import('./visual.mjs');
const homePage=cfg=>visualPages({lang:'en',...cfg}).home();
const base={site,profile:JSON.parse(await fs.readFile('content/profile.json')),research:JSON.parse(await fs.readFile('content/research.json')),verified:pubs.filter(p=>p.verification.status==='verified'),t:en,local:v=>v?.en||v,esc:s=>String(s??''),link:()=>'',geometry:()=>'',award:()=>'',project:()=>'<i data-approved-project></i>',media:()=>'<i data-approved-media></i>',news:[]};
const gated=homePage({...base,projects:[{featured:true,approved:false,confidentiality:'public'},{featured:true,approved:true,confidentiality:'private'},{featured:false,approved:true,confidentiality:'public'}],gallery:[{featured:true,approved:false},{featured:false,approved:true}]});
assert(!gated.includes('featured-projects')&&!gated.includes('featured-media'),'unapproved/unfeatured assets must stay hidden');
const approved=homePage({...base,projects:[{featured:true,approved:true,confidentiality:'public'}],gallery:[{featured:true,approved:true}]});
assert(approved.includes('data-approved-project')&&approved.includes('data-approved-media'),'approved homepage assets must render');
const capped=homePage({...base,projects:Array.from({length:5},()=>({featured:true,approved:true,confidentiality:'public'})),gallery:Array.from({length:5},()=>({featured:true,approved:true}))});
assert.equal((capped.match(/data-approved-project/g)||[]).length,3,'homepage project limit');
assert.equal((capped.match(/data-approved-media/g)||[]).length,3,'homepage media limit');
for(const file of files){const html=await fs.readFile(file,'utf8');assert.equal(html.includes('id="visual-dialog"'),html.includes(' data-visual='),file+': dialog only when used');}
for(const file of files){const html=await fs.readFile(file,'utf8'),levels=[...html.matchAll(/<h([1-6])(?:\s|>)/g)].map(m=>Number(m[1]));for(let i=1;i<levels.length;i++)assert(levels[i]<=levels[i-1]+1,file+': heading-level skip');}
const cname=(await fs.readFile('CNAME','utf8')).trim();assert.equal(cname,'alipirhadi.com');assert(await exists('.nojekyll'));
const publicFiles=[];async function scan(dir){for(const e of await fs.readdir(dir,{withFileTypes:true})){if(['.git','.local','node_modules','screenshots'].includes(e.name))continue;const f=path.join(dir,e.name);if(e.isDirectory())await scan(f);else publicFiles.push(f)}}await scan('.');
for(const file of publicFiles){assert(!/\.(pdf|docx|xlsx|csv|udf)$/i.test(file),'Unexpected private-document/data format: '+file);if(/\.(html|json|js|mjs|md|txt|css|bib)$/.test(file)){const body=await fs.readFile(file,'utf8');assert(!/-----BEGIN (?:RSA |OPENSSH )?PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{30,}|AKIA[A-Z0-9]{16}/.test(body),file+': secret pattern');}}
console.log(`PASS: ${files.length} pages, ${links} internal links/assets, bilingual key parity, unique publications, authorship rules, domain preservation, public file format and credential-pattern checks.`);
