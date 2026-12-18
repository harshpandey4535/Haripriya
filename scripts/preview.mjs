import http from 'node:http';import fs from 'node:fs';import path from 'node:path';
const root=path.resolve('dist');if(!fs.existsSync(root)){console.error('Run npm run build first');process.exit(1)}
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.ico':'image/x-icon'};
http.createServer((req,res)=>{
 const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 const file=path.resolve(root,'.'+(name==='/'?'/index.html':name));
 if(!file.startsWith(root+path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()){res.writeHead(404);res.end('Not found');return}
 res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream'});
 fs.createReadStream(file).pipe(res);
}).listen(4173,()=>console.log('Haripriya preview at http://localhost:4173'));
