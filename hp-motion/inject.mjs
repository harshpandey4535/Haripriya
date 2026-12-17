/* Isolated home-only insertion. Reject incomplete media and changed homepage markers. */
import fs from 'node:fs';
import path from 'node:path';
const base=process.cwd(),dist=path.join(base,'dist');
const source=path.join(base,'hp-motion','media');
const dest=path.join(dist,'assets','hp-motion');
const media=[
'haripriya-peb-desktop.mp4','haripriya-peb-mobile.mp4',
'haripriya-peb-desktop-poster.webp','haripriya-peb-mobile-poster.webp',
'haripriya-peb-desktop-matte.png','haripriya-peb-mobile-matte.png'
];
for(const name of media){
 const f=path.join(source,name);
 if(!fs.existsSync(f)||fs.statSync(f).size<200)
  throw Error('Cinematic PEB video asset missing: '+name+'. Deployment deliberately blocked.');
}
fs.mkdirSync(dest,{recursive:true});
for(const name of [...media,'motion.css','motion.js']){
 const sourcePath=media.includes(name)?path.join(source,name):path.join(base,'hp-motion',name);
 fs.copyFileSync(sourcePath,path.join(dest,name));
}
const home=path.join(dist,'index.html');
const original=fs.readFileSync(home,'utf8');
const marker='<section class="intro-section section-pad">';
if(!original.includes('class="hero hero-home"')||!original.includes(marker)||original.indexOf('class="hero hero-home"')>original.indexOf(marker))
 throw Error('Original approved hero/intro markers differ; stop rather than altering existing sections.');
if(original.includes('hp-motion-track'))throw Error('Animation already installed.');
const markup=[
'<!-- START isolated Haripriya 3D PEB scroll film -->',
'<section class="hp-motion-track" id="hp-motion-construction" aria-label="Scroll-controlled industrial construction sequence">',
'  <div class="hp-motion-scene">',
'    <picture class="hp-motion-poster">',
'      <source media="(max-width:680px)" srcset="assets/hp-motion/haripriya-peb-mobile-poster.webp">',
'      <img src="assets/hp-motion/haripriya-peb-desktop-poster.webp" alt="Partially assembled steel warehouse, roof truss and mobile crane" decoding="async">',
'    </picture>',
'    <video class="hp-motion-video" muted playsinline preload="metadata" disablepictureinpicture tabindex="-1" aria-hidden="true" poster="assets/hp-motion/haripriya-peb-desktop-poster.webp">',
'      <source src="assets/hp-motion/haripriya-peb-mobile.mp4" type="video/mp4" media="(max-width:680px)">',
'      <source src="assets/hp-motion/haripriya-peb-desktop.mp4" type="video/mp4">',
'    </video>',
'    <span class="hp-motion-letters" aria-hidden="true">OUR SERVICES</span>',
'    <picture class="hp-motion-matte" aria-hidden="true">',
'      <source media="(max-width:680px)" srcset="assets/hp-motion/haripriya-peb-mobile-matte.png">',
'      <img src="assets/hp-motion/haripriya-peb-desktop-matte.png" alt="" decoding="async">',
'    </picture>',
'    <span class="hp-motion-sr-only">A crane installs a steel roof truss and a pre-engineered warehouse is completed. Continue scrolling to the original website.</span>',
'  </div>',
'</section>',
'<link rel="stylesheet" href="assets/hp-motion/motion.css">',
'<script src="assets/hp-motion/motion.js" defer></script>',
'<!-- END isolated Haripriya 3D PEB scroll film -->'
].join('\n');
const updated=original.replace(marker,markup+'\n'+marker);
if(updated.replace(markup+'\n','')!==original)throw Error('Homepage content preservation check failed');
fs.writeFileSync(home,updated);
console.log('Haripriya film inserted after hero, original site untouched.');
