import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {brotliDecompressSync} from 'node:zlib';
import {execFileSync} from 'node:child_process';
// The GitHub checkout ships the base site in an archive. Never overwrite
// editable site files or the build entry point in a local working copy.
if (!fs.existsSync('scripts/build.mjs')) {
  const packed = fs.readFileSync('haripriya-site-source.tar.br');
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'haripriya-build-'));
  try {
    const tar = path.join(temp, 'source.tar');
    fs.writeFileSync(tar, brotliDecompressSync(packed));
    execFileSync('tar', ['-xf', tar, '--skip-old-files', '--exclude=package.json'], {stdio:'inherit'});
  } finally {
    fs.rmSync(temp, {recursive:true, force:true});
  }
}
await import('./scripts/build.mjs');

/* Apply the client-approved colour layer after the archived site is built.
   This preserves all HTML layouts, content, and CMS logic. */
const themeSource=path.join(process.cwd(),'brand-theme.css');
const output=path.join(process.cwd(),'dist');
const targetTheme=path.join(output,'assets','brand-theme.css');
fs.copyFileSync(themeSource,targetTheme);
let themedPages=0;
for(const name of fs.readdirSync(output).filter(n=>n.endsWith('.html'))){
  const file=path.join(output,name);
  const source=fs.readFileSync(file,'utf8');
  if(source.includes('assets/brand-theme.css')){themedPages++;continue;}
  if(!source.includes('</head>'))throw Error('Cannot inject brand stylesheet into '+name);
  fs.writeFileSync(file,source.replace('</head>','<link rel="stylesheet" href="assets/brand-theme.css">\n</head>'));
  themedPages++;
}
console.log('Applied blue-and-white Haripriya theme to '+themedPages+' pages.');

// Approved lightweight static visual integration. No video media is built or shipped.
await import('./hp-refresh/inject.mjs');

// Architectural motion and interactive stages across all public pages.
await import('./hp-motion/inject.mjs');
