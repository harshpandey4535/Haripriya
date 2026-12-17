import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {brotliDecompressSync} from 'node:zlib';
import {execFileSync} from 'node:child_process';
const packed=fs.readFileSync(new URL('./haripriya-site-source.tar.br',import.meta.url));
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'haripriya-build-'));
try{
 const tar=path.join(temp,'source.tar');
 fs.writeFileSync(tar,brotliDecompressSync(packed));
 execFileSync('tar',['-xf',tar,'-C',process.cwd()],{stdio:'inherit'});
}finally{fs.rmSync(temp,{recursive:true,force:true})}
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
