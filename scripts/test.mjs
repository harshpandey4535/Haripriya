import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

for (const file of ['admin.js','public-cms.js','site.js','hp-motion/motion.js']) {
  execFileSync(process.execPath, ['--check', 'assets/'+file]);
  assert.deepEqual(fs.readFileSync('dist/assets/'+file), fs.readFileSync('assets/'+file));
}
const pages = ['index','about','brochures','build-smart','commercial-buildings','contact','factory-industrial','locations','partner-network','peb-warehousing','projects','project','gallery','reviews','admin'];
assert.equal(fs.readdirSync('dist').filter(name=>name.endsWith('.html')).length, pages.length);
const hooks = s => [...s.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
for (const page of pages) {
  const name = page + '.html';
  const html = fs.readFileSync('dist/'+name, 'utf8');
  assert.match(html, /<html\b/i);
  assert.match(html, /<\/html>/i);
  assert.match(html, /assets\/haripriya-logo.png/);
  assert.match(html, /assets\/config.js/);
  const ids = hooks(html);
  for (const hook of hooks(fs.readFileSync(name, 'utf8'))) assert.ok(ids.includes(hook),name+' lost '+hook);
  assert.equal(new Set(ids).size,ids.length, name+' has duplicate IDs');
  assert.equal((html.match(/hp-motion\/motion.js/g)||[]).length,name==='admin.html'?0:1);
  assert.doesNotMatch(html,/<video\b|\.mp4|<!-- assembly/);
  for (const [,url] of html.matchAll(/(?:src|href)="(assets\/[^"]+|[\w-]+\.html)"/g)) {
    assert.ok(fs.existsSync('dist/'+url),'Missing '+url+' in '+name);
  }
}
const home = fs.readFileSync('dist/index.html','utf8');
assert.equal((home.match(/data-phase=/g)||[]).length,4);
assert.equal((home.match(/class="hp-build"/g)||[]).length,4);
assert.match(home,/clip-path="url\(#hp-front\)"/);
const schema = fs.readFileSync('supabase/schema.sql','utf8');
for (const needle of ['enable row level security','is_haripriya_admin','storage.objects','customer_reviews','project_enquiries']) {
  assert.ok(schema.includes(needle));
}
console.log('Passed 15 pages, motion, asset, CMS, admin and schema checks');
