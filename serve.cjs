const http=require('http'),fs=require('fs')
http.createServer((req,res)=>{
const name=req.url==='/'?'index.html':req.url.slice(1)
if(!['index.html','game.js','three.js','fish.js'].includes(name)){res.writeHead(404);return res.end()}
res.setHeader('Content-Type',name.endsWith('js')?'application/javascript':'text/html')
fs.createReadStream(__dirname+'/'+name).pipe(res)
}).listen(8277,'127.0.0.1')
