import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
const directory=new URL('../assets/vendor/three/',import.meta.url),manifest=JSON.parse(await fs.readFile(new URL('SOURCE.json',directory),'utf8'));
assert.equal(manifest.package,'three');assert.equal(manifest.license,'MIT');assert.equal(manifest.version,'0.187.0');
for(const [name,record] of Object.entries(manifest.files)){assert(!name.includes('/')&&!name.includes('..'));const bytes=await fs.readFile(new URL(name,directory));assert.equal(bytes.length,record.bytes,name);assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),record.sha256,name)}
assert((await fs.readFile(new URL('LICENSE.txt',directory),'utf8')).includes('Permission is hereby granted'));
console.log('PASS: pinned Three.js vendor files, SHA-256 digests and MIT license.');
