// Standalone development server. Only the public website files are available over loopback.
import { createServer } from 'node:http'
import { createReadStream, statSync } from 'node:fs'
import { parse, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
const dist = process.argv.includes('--dist')
const base = fileURLToPath(new URL(dist ? '../dist/' : '../',import.meta.url))
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8','.json':'application/json; charset=utf-8','.apk':'application/vnd.android.package-archive','.xml':'application/xml; charset=utf-8'}
const port = Number(process.env.PORT||4173)
const server = createServer((req,res)=>{
  function error(code){ res.writeHead(code,{'Content-Type':'text/plain'}); res.end(String(code)) }
  if(!['GET','HEAD'].includes(req.method))return error(405)
  let path
  try{
    path=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
  }catch{return error(400)}
  path=path.replace(/^\/Nuda-site\//,'/').replace(/^\//,'') || 'index.html'
  if(!/^(index\.html|terms\.html|privacy\.html|changelog\.html|app-icon\.png|version\.json|robots\.txt|sitemap\.xml|(?:assets|screenshots|downloads)\/[a-zA-Z0-9._/-]+)$/.test(path)||path.includes('..'))return error(404)
  const file=resolve(base,path)
  if(!file.startsWith(resolve(base)+sep)) return error(404)
  let fileStat
  try{fileStat=statSync(file)}catch{return error(404)}
  if(!fileStat.isFile()) return error(404)
  const {base:name,ext}=parse(file), {size}=fileStat
  const headers={'Content-Type':types[ext]||'application/octet-stream','Content-Length':size, 'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Accept-Ranges':'bytes'}
  if(ext==='.apk')headers['Content-Disposition']='attachment; filename="'+name+'"'
  let status=200, start=0, end=size-1
  const range=/^bytes=(\d+)-(\d*)$/i.exec(req.headers.range||'')
  if(range){
    start=Number(range[1])
    if(range[2])end=Math.min(Number(range[2]),end)
    if(start>end||start>=size) return error(416)
    status=206
    headers['Content-Range']='bytes '+start+'-'+end+'/'+size
    headers['Content-Length']=end-start+1
  }
  res.writeHead(status,headers)
  if(req.method==='HEAD'||size===0)return res.end()
  const source=createReadStream(file,{start,end})
  source.on('error',()=>res.destroy())
  res.on('close',()=>source.destroy())
  source.pipe(res)
})
server.listen(port,'127.0.0.1',()=>console.log('Nuda  http://127.0.0.1:'+server.address().port+'/'))

