// Explicit maintenance command; never executed during build or in the browser.
import fs from 'node:fs/promises';
const dois=JSON.parse(await fs.readFile('content/publications.json','utf8')).map(p=>p.doi).filter(Boolean);
await fs.mkdir('.local',{recursive:true});
const results=await Promise.all(dois.map(async doi=>{try{const r=await fetch('https://api.crossref.org/works/'+doi);if(!r.ok)throw Error(r.status);const {message:m}=await r.json();return {doi,title:m.title?.[0],authors:m.author?.map(a=>[a.given,a.family].filter(Boolean).join(' ')),journal:m['container-title']?.[0],volume:m.volume,issue:m.issue,pages:m.page,article:m['article-number'],date:m.published?.['date-parts']?.[0],type:m.type,url:m.URL,verified:true};}catch(e){return{doi,verified:false,error:e.message}}}));
await fs.writeFile('.local/doi-checks.json',JSON.stringify(results,null,2));
console.log(JSON.stringify(results,null,2));
