import fs from 'node:fs/promises';
const pubs=JSON.parse(await fs.readFile('content/publications.json')),social=JSON.parse(await fs.readFile('content/social.json'));
const urls=[...new Set([...pubs.filter(p=>p.verification.status==='verified').flatMap(p=>[p.publisherUrl,p.doi?'https://doi.org/'+p.doi:null]),...social.map(s=>s.url)].filter(Boolean))];
const results=[];
for(const url of urls){if(url.includes('scholar.google.com')){results.push({url,result:'not fetched; direct profile link only, no Scholar scraping'});continue}try{const r=await fetch(url,{method:'HEAD',redirect:'follow',signal:AbortSignal.timeout(15000)});results.push({url,status:r.status,finalUrl:r.url,result:r.ok?'reachable':r.status===403||r.status===429?'blocked/rate limited; not evidence of a broken URL':'requires review'});}catch(e){results.push({url,result:'network check inconclusive',error:e.message})}}
await fs.writeFile('qa/external-links.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
