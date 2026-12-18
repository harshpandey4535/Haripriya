import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

execFileSync(process.execPath,['--check','hp-motion/motion.js']);
const pages = fs.readdirSync('dist').filter(name=>name.endsWith('.html'));
assert.equal(pages.length,15);
for (const name of pages) {
  const html = fs.readFileSync('dist/'+name,'utf8');
  const original = fs.readFileSync(name,'utf8');
  const hooks = s => [...s.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  const ids = hooks(html);
  for (const hook of hooks(original)) assert.ok(ids.includes(hook),name+' lost '+hook);
  assert.equal(new Set(ids).size,ids.length, name+' has duplicate IDs');
  assert.equal((html.match(/hp-motion\/motion.js/g)||[]).length,name==='admin.html'?0:1);
  assert.doesNotMatch(html,/<video\b|\.mp4/);
  for (const [,url] of html.matchAll(/(?:src|href)="(assets\/[^"]+|[\w-]+\.html)"/g)) {
    assert.ok(fs.existsSync('dist/'+url),'Missing '+url+' in '+name);
  }
}
const home = fs.readFileSync('dist/index.html','utf8');
assert.equal((home.match(/data-phase=/g)||[]).length,4);
assert.equal((home.match(/class="hp-build"/g)||[]).length,4);
assert.match(home,/clip-path="url\(#hp-front\)"/);
for (const f of ['admin.js','public-cms.js','site.js']) {
  assert.deepEqual(fs.readFileSync('dist/assets/'+f),fs.readFileSync('assets/'+f));
}
console.log('Passed motion, links, local assets, page IDs, admin and CMS regression checks');
