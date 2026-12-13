import fs from 'node:fs';
import {scientificShowcase} from './showcase.mjs';
import {editorialPages} from './editorial.mjs';
const content=JSON.parse(fs.readFileSync(new URL('../content/visuals.json',import.meta.url),'utf8'));
const copy=JSON.parse(fs.readFileSync(new URL('../content/editorial.json',import.meta.url),'utf8'));
export function visualPages(c){
 const {lang,esc,heading}=c,s=content[lang],u=copy[lang];
 const image=(name,alt,_hero=false,sizes='(max-width:600px) 90vw, 50vw')=>`<img src="/assets/engineering/${name}.webp" srcset="/assets/engineering/${name}-900.webp 900w, /assets/engineering/${name}.webp 1800w" sizes="${sizes}" width="1800" height="1100" alt="${esc(alt)}" loading="lazy" decoding="async">`;
 const notice=()=>`<aside class="scientific-notice"><p>${esc(s.sourceNote)}</p><a class="text-link" href="/assets/engineering/science/METHODS.md">${esc(s.methods)} ↗</a></aside>`;
 const showcase=scientificShowcase(c,s,image,notice);
 return {...editorialPages(c),gallery:()=>heading(u.archive,u.archiveTitle,u.archiveIntro)+showcase.gallery(),dialog:showcase.dialog};
}
