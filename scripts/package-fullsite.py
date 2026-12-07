"""Freeze finalized review files, seal a fresh ZIP, extract and verify every entry.

Run after all tests and reports have completed. No append/reuse of staging trees.
"""
from pathlib import Path
import json,hashlib,zipfile,uuid,shutil,subprocess,datetime,os
ROOT=Path(__file__).resolve().parents[1]
os.chdir(ROOT)
OUT=ROOT/'.local/fullsite-review'
def read(name):return json.loads((OUT/name).read_text(encoding='utf-8-sig'))
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
review=read('accessibility.json');lh=read('lighthouse-summary.json');direct=read('performance-direct.json');firefox=read('firefox.json')
assert len(review['audits'])==80 and len(review['layouts'])==80
assert not review['errors'] and all(not a['violations'] and not a['incomplete'] for a in review['audits'])
assert len(lh)==4 and len(direct['measurements'])==4 and not firefox['errors']
assert (OUT/'homepage-walkthrough.mp4').stat().st_size>1000
assert (ROOT/'CNAME').read_bytes()==(OUT/'CNAME.before').read_bytes()
assert (ROOT/'content/publications.json').read_bytes()==(OUT/'publications.before.json').read_bytes()
stage=OUT/('frozen-'+uuid.uuid4().hex);stage.mkdir()
def copy(src,dest):
 p=stage/dest;p.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(src,p)
files=subprocess.check_output(['git','ls-files','-c','-o','--exclude-standard'],text=True,encoding='utf-8').splitlines()
for name in sorted(set(files)):
 p=ROOT/name
 if p.is_file():copy(p,Path('source')/name)
for p in (OUT/'screenshots').glob('*.png'):copy(p,Path('screenshots')/p.name)
assert len(list((stage/'screenshots').glob('*.png')))==80
for p in (OUT/'lighthouse').glob('*.json'):copy(p,Path('reports/lighthouse')/p.name)
for name in ['accessibility.json','keyboard-journal.json','firefox.json','lighthouse-summary.json','performance-direct.json','media-compatibility.json','recording-timeline.json','prior-archive-audit.json','preservation.json']:
 copy(OUT/name,Path('reports')/name)
copy(ROOT/'qa/browser-results.json','reports/regression.json')
copy(OUT/'homepage-walkthrough.mp4','recording/homepage-walkthrough.mp4')
for p in OUT.glob('firefox-*.png'):copy(p,Path('screenshots-firefox')/p.name)
copy(ROOT/'qa/FULLSITE-REVIEW.md','REVIEW.md');copy(ROOT/'qa/ASSET-WORKFLOW.md','ASSET-WORKFLOW.md')
changed=subprocess.check_output(['git','diff','--name-only','e82ba51'],text=True,encoding='utf-8').splitlines()
untracked=subprocess.check_output(['git','ls-files','-o','--exclude-standard'],text=True,encoding='utf-8').splitlines()
(stage/'CHANGED-FILES.txt').write_text('\n'.join(sorted(set(changed+untracked)))+'\n',encoding='utf-8')
commit=subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip()
(stage/'ROLLBACK.md').write_text(f'''# Rollback on the development branch

Current local HEAD: {commit}. The implementation is confined to feature/visual-engineering-redesign. No release action is authorized.

For a committed implementation, create a safety branch and revert its implementation commit with `git revert <implementation-commit>`, then run `node scripts/build.mjs` and `node scripts/check.mjs`. Do not use a hard reset or delete unrelated work. For uncommitted work, save the complete working tree first and restore only the paths listed in CHANGED-FILES.txt from the desired baseline using Git review tools. New demonstration assets must be reviewed separately before removal.

Pre-integration baseline: e82ba51. Existing production publishing configuration is unchanged. Reverting development work does not authorize a merge, deployment, DNS change or public release.
''',encoding='utf-8')
rows=''.join(f'<tr><td>{a["lang"]}</td><td>{a["device"]}</td><td>{a["scores"]["performance"]}</td><td>{a["metrics"]["largest-contentful-paint"]["display"]}</td></tr>' for a in lh)
images=''.join(f'<li><a href="screenshots/{p.name}">{p.name}</a></li>' for p in sorted((stage/'screenshots').glob('*.png')))
html=f'''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Full-site implementation review</title><style>body{{font:16px/1.7 system-ui;margin:40px auto;padding:0 24px;max-width:1100px;color:#172f3c;background:#f4f3ed}}a{{color:#12646c}}video{{width:100%}}td,th{{padding:10px 24px;border-bottom:1px solid #bdc9cc;text-align:left}}</style><h1>Approved A+ — full-site implementation review</h1><p>Development only. Founder approval of the completed site is required before merge, deployment or publication.</p><p><a href="REVIEW.md">Final review and limitations</a> · <a href="ASSET-WORKFLOW.md">Asset replacement</a> · <a href="ROLLBACK.md">Rollback</a> · <a href="CHANGED-FILES.txt">Changed files</a> · <a href="MANIFEST.json">SHA-256 manifest</a></p><video controls preload="none" src="recording/homepage-walkthrough.mp4"></video><h2>Lighthouse laboratory measurements</h2><table><tr><th>Language</th><th>Device</th><th>Performance</th><th>LCP</th></tr>{rows}</table><p>Raw Lighthouse and direct measurements are separate experiments with different throttling methods. See REVIEW.md for conditions and interpretation.</p><h2>All redesigned pages, both languages and themes</h2><ul>{images}</ul><h2>Local preview</h2><p>From the extracted source directory run <code>node scripts/serve.mjs</code>, then open <code>http://127.0.0.1:4187/</code>. Generated pages and source are included; no external application runtime is needed.</p></html>'''
(stage/'START-HERE.html').write_text(html,encoding='utf-8')
(stage/'README.txt').write_text('Open START-HERE.html. REVIEW.md is the authoritative report for this full-site build. Historical Phase 2/A+ documents under source/ are not current performance claims. All screenshots are native-resolution captures. MANIFEST.json covers every payload file except itself; the external .sha256 seals the ZIP. No merge, deployment or publication is authorized.\n',encoding='utf-8')
# Snapshot all byte contents before generating the manifest; do not mutate staging afterward.
payload={p.relative_to(stage).as_posix():p.read_bytes() for p in sorted(stage.rglob('*')) if p.is_file()}
manifest=[{'path':name,'bytes':len(b),'sha256':hashlib.sha256(b).hexdigest()} for name,b in payload.items()]
payload['MANIFEST.json']=json.dumps(manifest,ensure_ascii=False,indent=2).encode('utf-8')
tempzip=OUT/('sealed-'+stage.name+'.zip')
with zipfile.ZipFile(tempzip,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for name,b in payload.items():z.writestr(name,b)
extracted=OUT/('clean-extraction-'+uuid.uuid4().hex);extracted.mkdir()
with zipfile.ZipFile(tempzip) as z:
 names=z.namelist();assert len(names)==len(set(names))
 assert set(names)==set(payload) and z.testzip() is None
 for name in names:assert (extracted/name).resolve().is_relative_to(extracted.resolve())
 z.extractall(extracted)
for entry in manifest:
 p=extracted/entry['path'];assert p.is_file() and p.stat().st_size==entry['bytes'] and sha(p)==entry['sha256'],entry['path']
assert {p.relative_to(extracted).as_posix() for p in extracted.rglob('*') if p.is_file()}==set(payload)
for p in (OUT/'screenshots').glob('*.png'):assert p.read_bytes()==(extracted/'screenshots'/p.name).read_bytes()
target=ROOT.parent/'Full-site-Aplus-implementation-review.zip';os.replace(tempzip,target)
digest=sha(target);target.with_suffix('.zip.sha256').write_text(digest+'  '+target.name+'\n',encoding='ascii')
result={'archive':str(target),'sha256':digest,'bytes':target.stat().st_size,'payloadFiles':len(manifest),'archiveEntries':len(payload),'duplicateNames':0,'missingFiles':0,'hashMismatches':0,'cleanExtraction':str(extracted),'everyManifestEntryVerified':True,'screenshotsUnchanged':80}
(OUT/'package-verification.json').write_text(json.dumps(result,indent=2),encoding='utf-8');print(json.dumps(result,indent=2))
