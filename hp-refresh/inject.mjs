/**
 * Haripriya template refresh. Runs only against generated dist/index.html.
 * It removes the retired video stage, reuses the site's existing copy,
 * navigation, service card links and client-backed CMS hooks unchanged.
 */
import fs from 'node:fs';
import path from 'node:path';

const root=process.cwd();
const dist=path.join(root,'dist');
const assetDir=path.join(dist,'assets','hp-refresh');
const sourceDir=path.join(root,'hp-refresh','assets');
fs.mkdirSync(assetDir,{recursive:true});
for(const name of ['warehouse-hero-small.webp','peb-construction-small.webp','steel-frame-detail-small.webp']){
  const src=path.join(sourceDir,name);
  if(!fs.existsSync(src))throw Error('Missing approved concept image: '+name);
  fs.copyFileSync(src,path.join(assetDir,name));
}
fs.copyFileSync(path.join(root,'hp-refresh','design.css'),path.join(assetDir,'design.css'));

const file=path.join(dist,'index.html');
let html=fs.readFileSync(file,'utf-8');
const original=html;
if(!html.includes('<section class="hero hero-home">'))throw Error('Cannot safely locate original Haripriya homepage hero');
if(!html.includes('<section class="services-section section-pad section-muted">'))throw Error('Cannot locate original services');
if(html.includes('hp-motion-')||html.includes('<video'))throw Error('Outdated animation still in compiled source');
if(html.includes('hp-refresh-hero-art'))throw Error('Template refresh already installed');

html=html.replace('<body data-page="index.html">','<body class="hp-refresh" data-page="index.html">');
html=html.replace('</head>','<link rel="stylesheet" href="assets/hp-refresh/design.css">\n</head>');
const heroImage=`<div class="hp-refresh-hero-art" aria-hidden="true"><img src="assets/hp-refresh/warehouse-hero-small.webp" alt="" width="1000" height="600" fetchpriority="high"></div>`;
html=html.replace('<section class="hero hero-home"><div class="hero-overlay"></div>',
  `<section class="hero hero-home hp-refresh-hero">${heroImage}<div class="hero-overlay"></div>`);

const showcase=`<section class="hp-refresh-showcase" aria-label="Industrial steel construction and Haripriya's engineering services">
  <div class="hp-refresh-showcase-art"><img src="assets/hp-refresh/peb-construction-small.webp" alt="Concept visualization of a mobile crane lifting a steel roof beam alongside a pre-engineered warehouse under construction" width="1200" height="440" loading="lazy" decoding="async"></div>
</section>`;
const introStart='<section class="intro-section section-pad">';
const servicesStart='<section class="services-section section-pad section-muted">';
const differenceStart='<section class="difference-section section-pad">';
const introIndex=html.indexOf(introStart);
const servicesIndex=html.indexOf(servicesStart);
const differenceIndex=html.indexOf(differenceStart);
if(!(introIndex>0&&servicesIndex>introIndex&&differenceIndex>servicesIndex))throw Error('Approved homepage section ordering unexpected');
let intro=html.slice(introIndex,servicesIndex);
let services=html.slice(servicesIndex,differenceIndex);
// Keep the client's actual service descriptions and original links; showcase is static, not a CMS table.
intro=intro.replace('https://images.pexels.com/photos/12171800/pexels-photo-12171800.jpeg?auto=compress&cs=tinysrgb&w=1200','assets/hp-refresh/steel-frame-detail-small.webp')
 .replace('alt="Modern industrial warehouse exterior"','alt="Steel columns and roof framing against the sky"')
 .replace('01 — THE HARIPRIYA APPROACH','02 — THE HARIPRIYA APPROACH');
services=services.replace(servicesStart,'<section class="services-section section-pad section-muted hp-refresh-services">')
 .replace('02 — WHAT WE BUILD','01 — WHAT WE BUILD');
const oldContentPrefix=html.slice(0,introIndex);
const oldContentSuffix=html.slice(differenceIndex);
html=oldContentPrefix+showcase+'\n'+services+'\n'+intro+oldContentSuffix;
if(!html.includes('assets/public-cms.js')||!html.includes('assets/site.js')||!html.includes('assets/config.js'))throw Error('Required client website scripts missing');
if(!html.includes('<section class="intro-section section-pad">')||!html.includes('class="service-grid"'))throw Error('Required homepage sections missing');
if(html.match(/<video\b/))throw Error('Video must not be deployed');
fs.writeFileSync(file,html);
console.log('Haripriya static concept integrated; original site and CMS preserved. No video built.');