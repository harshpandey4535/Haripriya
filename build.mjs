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
