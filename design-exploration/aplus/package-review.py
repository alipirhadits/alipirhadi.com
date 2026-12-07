"""Package reviewed originals without modifying or resizing them."""
from pathlib import Path
import json, hashlib, zipfile
ROOT=Path(__file__).resolve().parents[2]
HERE=Path(__file__).resolve().parent
OUT=ROOT/'.local/aplus-review'
review=json.loads((OUT/'review.json').read_text(encoding='utf-8-sig'))
def lum(h):
    rgb=[int(h[i:i+2],16)/255 for i in (1,3,5)]
    return sum(w*(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4) for w,v in zip([.2126,.7152,.0722],rgb))
def contrast(a,b):
    x,y=sorted([lum(a),lum(b)]);return round((y+.05)/(x+.05),2)
pairs=[]
for theme,bg,ink,muted,accent,warm,surface in [('light','#f7f7f2','#152d3b','#4e6570','#126d77','#80603c','#e8eef0'),('dark','#0c1620','#edf3f4','#b3c3cc','#80d7db','#e4c090','#182837')]:
    for role,fg in [('ink',ink),('muted',muted),('accent',accent),('conceptual label',warm)]:
        for background in [bg,surface]:pairs.append({'theme':theme,'role':role,'foreground':fg,'background':background,'ratio':contrast(fg,background)})
for fg in ['#d2dfe6','#a1e4df','#b8cbd6','#c1d4df']:pairs.append({'theme':'scientific stage','foreground':fg,'background':'#102031','ratio':contrast(fg,'#102031')})
assert min(p['ratio'] for p in pairs)>=4.5
(OUT/'palette-contrast.json').write_text(json.dumps(pairs,indent=2))
assets=[]
for name,kind,description in [
 ('flow-hero','computed-demo','Steady 2D potential flow extruded for display; normalized computed speed.'),
 ('flow-section','computed-demo','Alternate view of the same computed flow case, not an independent study.'),
 ('fem-stress','computed-demo','CST plane-stress plate with hole; element stress MPa; deformation x2000.'),
 ('thermal-field','computed-demo','2D dimensionless steady layered conduction extruded for display.'),
 ('verification-plot','numerical-verification','Computed conduction versus analytical resistance benchmark; no experiments.'),
 ('pavement-assembly','conceptual','Generic multilayer pavement assembly; no mechanical solve.'),
 ('porous-geometry','conceptual','Procedural irregular grains; no gravity packing or transport solve.'),
 ('experimental-fixture','conceptual','Generic apparatus; no owner geometry or sensor locations.')]:
    assets.append({'id':name,'classification':kind,'description':description,'creator':'Independent code-generated A+ review asset','source':'science/compute.py and science/render.py','ownerResearchAsset':False,'approvedForProduction':False,'files':[f'assets/{name}{s}' for s in ['.png','.webp','-900.webp']]})
assets.append({'id':'flow-tracers','classification':'computed-field-illustrative-replay','description':'Steady 2D trajectories replayed with phase offsets; not physical transient timing.','ownerResearchAsset':False,'approvedForProduction':False,'files':['assets/flow-tracers.mp4']})
(HERE/'PROVENANCE.json').write_text(json.dumps(assets,indent=2))
length='\n'.join(f"- {k}: {v['oldHeight']} → {v['newHeight']} px ({v['reductionPercent']}% shorter)." for k,v in review['sourceComparison'].items())
report=f'''# Concept A+ — Advanced Computational Engineering Portfolio

Local visual prototype only. Awaiting founder visual approval. No merge, push, publication, deployment or production integration has occurred. Dedicated branch: feature/visual-engineering-redesign.

## Known capture limitation

The Persian mobile full-page Chrome capture has a blank hero-image region. Its separate hero screenshot shows the image correctly. The underlying original engineering asset is included and intact. This capture artifact remains unresolved: the replacement browser capture was not executed because automatic approval review reached its usage limit. Do not interpret this archive as final visual approval or a production release.

## Visual quality

One cinematic composition with a dominant computed flow stage, six discipline-specific illustrations and compact scientific editorial content. Eight original 1800 × 1100 engineering images include detailed triangular FEM mesh, normalized flow, thermal contours, multilayer pavement, generic apparatus, porous geometry and an actual verification plot. Computed versus conceptual labels remain visible. Image details can be enlarged. Small legends require enlargement on mobile; color alone must not be used to infer research conclusions. Experimental and engineering-AI capabilities are represented by generic apparatus and numerical verification, not claimed validation or AI performance results.

Native screenshot height comparison with original A:
{length}

## Accessibility and behavior

Passed {len(review['layouts'])} responsive EN/FA checks at 1440, 820, 390 and 320 px; no horizontal overflow or broken images. Six axe structural audits (light desktop/mobile, dark mobile in both languages) report zero violations with color-contrast disabled. Automated color-contrast scanning did not complete; it is not reported as a pass. A separate WCAG luminance calculation checks {len(pairs)} declared text/background pairs: minimum {min(p['ratio'] for p in pairs)}:1. This is palette coverage, not proof for every rendered pixel or scientific colormap.

Verified keyboard Escape, modal closing, mobile menu, language/theme switches, video decoding, explicit playback, pause and stop on close. Video has native accessible controls, static poster, no autoplay and no external runtime. Reduced-motion mode does not start playback; visitors may explicitly request it. H.264 playback was checked in installed Chrome; bundled Chromium could not decode it. This is not a cross-browser certification or a screen-reader/user study. The existing production browser regression suite also passed 90 page/viewport checks with no JavaScript errors or failed local resources. The repository static check passed 20 pages and 400 internal references. No accessibility conformance certification is claimed.

Persian uses Vazirmatn with RTL layout. Confirmed name: علی پیرهادی تواندشتی. Official English: Ali Pirhadi Tavandashti. Bibliographic names and existing records are unchanged. No private owner data or commercial-solver output was used. Read science/METHODS.md and PROVENANCE.json for limitations.

## Package contents and use

screenshots/: eight original-resolution full-page/hero captures (EN/FA × desktop/mobile); comparisons/: original A alongside A+ at native screenshot resolution; original-A/: untouched comparison source screenshots; prototype/: independent prototype source, original PNG/WebP assets, MP4, numerical source and provenance; reports/: actual browser/contrast results; support/: existing locally hosted Persian font and license.

MANIFEST.json records SHA-256 and original byte counts. The ZIP is byte-verified after writing; original screenshots are not resized. Responsive -900.webp files are separately generated asset variants, not resized screenshots. Open the repository localhost preview at /design-exploration/aplus/ or /design-exploration/aplus/fa/. The package is a review/source archive, not a production deployment. Existing production-page links need the unchanged repository preview. Deferred academy/LMS work is excluded.
'''
(HERE/'REVIEW.md').write_text(report,encoding='utf-8')
files=[]
for p in HERE.rglob('*'):
    if p.is_file():files.append((p,'prototype/'+p.relative_to(HERE).as_posix()))
for name in review['screenshots']:
    p=ROOT/name;files.append((p,('comparisons/' if p.name.startswith('comparison') else 'screenshots/')+p.name))
for lang in ['en','fa']:
    for device in ['desktop','mobile']:
        for kind in ['full','hero']:
            p=ROOT/f'.local/design-review/a-{lang}-{device}-{kind}.png';files.append((p,'original-A/'+p.name))
for name in ['review.json','palette-contrast.json']:files.append((OUT/name,'reports/'+name))
for p in (ROOT/'assets/fonts').iterdir():
    if p.is_file():files.append((p,'support/fonts/'+p.name))
manifest=[{'path':arc,'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()} for p,arc in files]
target=OUT/'concept-A-plus-review.zip'
with zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    for p,arc in files:z.write(p,arc)
    z.writestr('README.md',report)
    z.writestr('MANIFEST.json',json.dumps(manifest,indent=2))
with zipfile.ZipFile(target) as z:
    assert z.testzip() is None
    for m in manifest:assert hashlib.sha256(z.read(m['path'])).hexdigest()==m['sha256']
print(json.dumps({'zip':str(target),'files':len(manifest)+2,'bytes':target.stat().st_size,'minimumPaletteContrast':min(p['ratio'] for p in pairs),'byteVerification':'passed'},indent=2))


