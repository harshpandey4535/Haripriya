// Build the public pages only. Content, links and CMS bindings stay in the base site.
import fs from 'node:fs';
import path from 'node:path';
import { assembly } from './assembly.mjs';

const dist = path.resolve('dist');
const out = path.join(dist, 'assets/hp-motion');
fs.mkdirSync(out, {recursive:true});
for (const file of ['motion.js','motion.css','site.webp']) {
  fs.copyFileSync(new URL(file, import.meta.url), path.join(out,file));
}

const icons = [
  'M4 21L20 5l7 7-16 16H4zM16 9l7 7M4 21l7 7M3 12V4h8M29 20v8h-8',
  'M3 7l14-4 12 5-14 5zM3 7v4l5 2v7l-5 2v3l12 5 14-6v-3l-5-2v-6l5-2V8M15 13v4l-4-2v8l4 2v5M15 17l9-4M15 25l14-4',
  'M3 28h14M7 28V8l4-5 5 5v20M7 11l9 8-9 8M16 11l-9 8 9 8M2 11h28L16 7H2zM25 11v9m-2 2a2 2 0 1 0 2-2',
  'M3 28V12L16 4l13 8v16H3zm5 0V16h16v12M8 20h16M8 24h16M14 11h4'
];
const art = 'assets/hp-motion/';
const blueprint = fs.readFileSync(new URL('blueprint.svg',import.meta.url),'utf8')
  .replace('<svg ','<svg class="hp-plan" preserveAspectRatio="xMidYMid slice" ')
  .replaceAll('<path ', '<path pathLength="1" ');
const stageViews = [null,'assets/hp-refresh/steel-frame-detail-small.webp',art+'site.webp','assets/hp-refresh/warehouse-hero-small.webp'];
function home(html) {
  const note = html.match(/<div class="hero-note">.*?<strong>(.*?)<\/strong><span>(.*?)<\/span><\/div>/);
  if (!note || !html.includes('hp-refresh-showcase-art')) throw Error('Missing stage labels or artwork');
  const labels = note[2].split(' · ');
  if (labels.length !== 4) throw Error('Expected four building stages');
  const buttons = labels.map((name,i) => `<button type="button" data-phase="${i}" aria-pressed="${i===3}">
    <svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="${icons[i]}"/></svg>
    <span><small>0${i+1}</small>${name}</span></button>`).join('');
  const rail = `<div class="hp-rail"><div class="container">
    <strong>${note[1]}</strong><div class="hp-steps" role="group" aria-label="View the four building stages">${buttons}</div>
    <a class="hp-next" href="#hp-services" aria-label="Scroll to explore services">Scroll to explore <span>↓</span></a>
  </div></div>`;
  const views = stageViews.map((file,i) => {
    const content = file ? `<img src="${file}" alt="" fetchpriority="${i===3?'high':'low'}">` : blueprint;
    return `<div class="hp-view${i===3?' hp-current':''}">${content}</div>`;
  }).join('');
  const artBox = `<div class="hp-refresh-hero-art hp-opening" aria-hidden="true">
    <div class="hp-camera">${views}</div><div class="hp-scan"></div></div>`;

  // Trace the actual crane, slings, truss and roof in the supplied 1344 × 756 photo.
  // Re-use the same image inside the foreground clip for precise occlusion at any width.
  const scene = `<section id="hp-services" class="hp-site" aria-label="Our services">
    <svg viewBox="0 0 1344 756" aria-hidden="true" class="hp-landscape">
      <defs>
        <clipPath id="hp-front">
          <path d="M0 696L0 590H49L273 300L326 227L331 217L354 231L357 244L348 254L338 247L291 312L255 361L255 370L241 384L223 406L205 463L161 581L195 640L205 640L211 515L422 436L507 441L520 433L763 475L869 437L1136 466L1294 546V620H1344V756H0Z"/>
          <path d="M258 443L472 392L473 410L259 458Z"/>
          <rect x="343" y="237" width="13" height="107"/>
          <path d="M348 337L413 409L408 411L348 346L307 435L302 432Z M347 340H350V426H347Z"/>
        </clipPath>
      </defs>
      <image width="1344" height="756" href="${art}site.webp"/>
      <g class="hp-type"><text x="44" y="457" textLength="1256" lengthAdjust="spacingAndGlyphs">OUR SERVICES</text></g>
      <image width="1344" height="756" href="${art}site.webp" clip-path="url(#hp-front)"/>
    </svg></section>`;
  return html.replace(note[0],'')
    .replace(/<div class="hp-refresh-hero-art".*?<\/div>/,artBox)
    .replace(/<div class="hero-bottom container">.*?<\/div>/,rail)
    .replace(/<section class="hp-refresh-showcase"[\s\S]*?<\/section>/,scene)
    .replace('<h1>Built for business.<br><em>Engineered to last.</em></h1>',
      '<h1><span><b>Built for business.</b></span> <span><em>Engineered to last.</em></span></h1>')
    .replace(/(<div class="process-grid">)([\s\S]*?)(<\/div><\/div><\/section>)/, (_,start,steps,end) => {
      let i=0;
      return start+steps.replaceAll('<div><span>',()=>'<div>'+assembly(i++)+'<span>')+end;
    });
}

for (const name of fs.readdirSync(dist).filter(n=>n.endsWith('.html') && n!=='admin.html')) {
  const file=path.join(dist,name);
  let html=fs.readFileSync(file,'utf8');
  if (name==='index.html') html=home(html);
  html=html.replace('</head>','<link rel="stylesheet" href="assets/hp-motion/motion.css">\n</head>')
    .replace('</body>','<script src="assets/hp-motion/motion.js" defer></script>\n</body>');
  fs.writeFileSync(file,html);
}
