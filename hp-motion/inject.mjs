/* Isolated homepage insertion. Other HTML pages and all original site scripts remain untouched. */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const cwd=process.cwd();
const dist=path.join(cwd,'dist');
// The pre-rendered media are committed as immutable binary shards. Join and verify
// them before extracting into a temporary build directory (not the repo source).
const mediaParts=path.join(cwd,'hp-motion','media-parts');
const parts=Array.from({length:12},(_,i)=>path.join(mediaParts,`part-${String(i).padStart(2,'0')}.tar.gz.part`));
for(const part of parts){
  if(!fs.existsSync(part))throw new Error(`Missing Haripriya pre-rendered media shard: ${path.basename(part)}`);
}
const archive=Buffer.concat(parts.map(file=>fs.readFileSync(file)));
const expected='13e2276ad91f2248c758d878c6396daf90d38bf254f2e76416810bfc5a323f7f';
if(createHash('sha256').update(archive).digest('hex')!==expected){
  throw new Error('Haripriya media archive integrity verification failed');
}
const temporary=fs.mkdtempSync(path.join(os.tmpdir(),'haripriya-motion-'));
const assets=path.join(temporary,'media');
fs.mkdirSync(assets);
const archivePath=path.join(temporary,'media.tar.gz');
fs.writeFileSync(archivePath,archive);
execFileSync('tar',['-xzf',archivePath,'-C',assets],{stdio:'pipe'});
const deployed=path.join(dist,'assets','hp-motion');
const required=[
  'haripriya-peb-desktop.mp4',
  'haripriya-peb-mobile.mp4',
  'haripriya-peb-desktop-poster.webp',
  'haripriya-peb-mobile-poster.webp',
  'haripriya-peb-desktop-matte.png',
  'haripriya-peb-mobile-matte.png',
];
for (const file of required) {
  const full=path.join(assets,file);
  if (!fs.existsSync(full) || fs.statSync(full).size < 200) {
    throw new Error(`Haripriya scroll video asset missing: ${file}. The production build is blocked to avoid shipping an incomplete animation.`);
  }
}
fs.mkdirSync(deployed,{recursive:true});
for (const file of required)fs.copyFileSync(path.join(assets,file),path.join(deployed,file));
fs.rmSync(temporary,{recursive:true,force:true});
for (const file of ['motion.css','motion.js'])fs.copyFileSync(path.join(cwd,'hp-motion',file),path.join(deployed,file));

const homePath=path.join(dist,'index.html');
const original=fs.readFileSync(homePath,'utf8');
const insertionPoint='<section class="intro-section section-pad">';
if (!original.includes('class="hero hero-home"') || !original.includes(insertionPoint)) {
  throw new Error('Approved homepage structure changed: no safe insertion point after hero.');
}
if (original.includes('class="hp-motion-track"'))throw new Error('Animation already inserted.');
const newMarkup=`<!-- START Haripriya cinematic construction film: isolated addition -->
<section class="hp-motion-track" id="hp-motion-construction" aria-label="Scroll-controlled industrial warehouse construction sequence">
  <div class="hp-motion-scene">
    <picture class="hp-motion-poster">
      <source media="(max-width: 680px)" srcset="assets/hp-motion/haripriya-peb-mobile-poster.webp">
      <img src="assets/hp-motion/haripriya-peb-desktop-poster.webp" alt="Steel columns, roof trusses and construction crane at a partially assembled industrial warehouse" decoding="async" loading="eager">
    </picture>
    <video class="hp-motion-video" preload="metadata" muted playsinline disablepictureinpicture aria-hidden="true" tabindex="-1" poster="assets/hp-motion/haripriya-peb-desktop-poster.webp">
      <source src="assets/hp-motion/haripriya-peb-mobile.mp4" type="video/mp4" media="(max-width: 680px)">
      <source src="assets/hp-motion/haripriya-peb-desktop.mp4" type="video/mp4">
    </video>
    <div class="hp-motion-letters" aria-hidden="true">OUR SERVICES</div>
    <picture class="hp-motion-matte" aria-hidden="true">
      <source media="(max-width: 680px)" srcset="assets/hp-motion/haripriya-peb-mobile-matte.png">
      <img src="assets/hp-motion/haripriya-peb-desktop-matte.png" alt="" decoding="async">
    </picture>
    <span class="hp-motion-sr-only">A steel frame is assembled by a crane and becomes a completed industrial warehouse. Continue scrolling for Haripriya's original services and project information.</span>
  </div>
</section>
<link rel="stylesheet" href="assets/hp-motion/motion.css">
<script src="assets/hp-motion/motion.js" defer></script>
<!-- END Haripriya cinematic construction film -->`;
if (original.indexOf('class="hero hero-home"')>original.indexOf(insertionPoint))throw new Error('Hero/intro order changed');
const changed=original.replace(insertionPoint, newMarkup+'\n'+insertionPoint);
if (changed.replace(newMarkup+'\n','')!==original)throw new Error('Regression guard: existing HTML was changed');
fs.writeFileSync(homePath,changed);
console.log('Inserted one isolated cinematic section after the existing homepage hero.');