const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const types={'.html':'text/html','.js':'application/javascript','.png':'image/png','.webmanifest':'application/manifest+json','.txt':'text/plain'}
http.createServer((req,res)=>{
 const name=req.url.split('?')[0].slice(1)||'index.html'
 const type=types[path.extname(name)]
 if(!/^[a-z0-9.-]+$/i.test(name)||!type){res.writeHead(404);return res.end()}
 fs.readFile(path.join(__dirname,name),(err,data)=>{
  if(err){res.writeHead(404);return res.end()}
  res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-cache'})
  res.end(data)
 })
}).listen(8277,'127.0.0.1',()=>console.log('Fish Hunt 2027 at http://127.0.0.1:8277/'))
