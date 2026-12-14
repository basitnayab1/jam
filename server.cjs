const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, 'dist');
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.ico':'image/x-icon','.webp':'image/webp','.woff2':'font/woff2','.webmanifest':'application/manifest+json','.mp4':'video/mp4','.vtt':'text/vtt; charset=utf-8','.xml':'application/xml; charset=utf-8','.txt':'text/plain; charset=utf-8'};
http.createServer((req, res) => {
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{'Allow':'GET, HEAD'});return res.end();}
  let requested;
  try {requested = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);} catch {res.writeHead(400);return res.end('Bad request');}
  let file = path.resolve(root, '.' + requested);
  if (file!==root && !file.startsWith(root + path.sep)) {res.writeHead(403);return res.end('Forbidden');}
  fs.stat(file, (err, stat) => {
    if(err)return notFound();
    if(stat.isDirectory()){
      if(!requested.endsWith('/')){res.writeHead(301,{'Location':requested+'/'});return res.end();}
      file=path.join(file,'index.html');
      return fs.stat(file,(err,info)=>err?notFound():send(info));
    }
    send(stat);
    function notFound(){fs.readFile(path.join(root,'404.html'),(error,body)=>{res.writeHead(404,{'Content-Type':'text/html; charset=utf-8','X-Robots-Tag':'noindex'});res.end(error?'Not found':body);});}
    function send(info){
      const headers={'Content-Type':types[path.extname(file)] || 'application/octet-stream','Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'};
      if(req.headers.range){
        const match=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
        let start=0,end=info.size-1;
        if(match){
          if(match[1]){start=Number(match[1]);if(match[2])end=Math.min(end,Number(match[2]));}
          else if(match[2])start=Math.max(0,info.size-Number(match[2]));
        }
        if(!match || (!match[1]&&!match[2]) || !Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start>end || start>=info.size){res.writeHead(416,{'Content-Range':`bytes */${info.size}`});return res.end();}
        res.writeHead(206,{...headers,'Content-Range':`bytes ${start}-${end}/${info.size}`,'Content-Length':end-start+1});
        if(req.method==='HEAD')return res.end();
        return fs.createReadStream(file,{start,end}).pipe(res);
      }
      res.writeHead(200,{...headers,'Content-Length':info.size});
      if(req.method==='HEAD')return res.end();
      fs.createReadStream(file).pipe(res);
    }
  });
}).listen(4173, '127.0.0.1', () => console.log('QuickTV Pakage: http://127.0.0.1:4173'));
