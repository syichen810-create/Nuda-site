// Offline integrity checks. No dependency install, accounts or network access required.
import { readFileSync, lstatSync } from 'node:fs'
import { join, posix } from 'node:path'
import { createHash } from 'node:crypto'
import { Script } from 'node:vm'
import assert from 'node:assert/strict'
import { cfg, release, packages, root, pages, files, read, json } from './manifest.mjs'

const bytes=file=>readFileSync(join(root,file))
const home=read('index.html')
const version=release.versionName
const site=new URL(cfg.siteURL)
assert.equal(site.protocol,'https:')
assert(site.pathname.endsWith('/'))
assert(json('src/history.json')[0].version.startsWith('v'+version+' '),'更新日志与版本清单不符')
assert.equal(json('src/history.json')[0].date,release.releaseDate)
const downloaded=new Set(Object.values(packages))
let rawBytes=0,links=0
for(const name of files){
  const stat=lstatSync(join(root,name))
  assert(stat.isFile() && (stat.size || name==='.nojekyll'),'无效文件 '+name)
  if(!downloaded.has(name))rawBytes+=stat.size
  if(name.endsWith('.js'))new Script(read(name),{filename:name})
  if(name.endsWith('.webp'))assert.equal(bytes(name).toString('ascii',8,12),'WEBP',name)
  if(name.endsWith('.woff2'))assert.equal(bytes(name).toString('ascii',0,4),'wOF2',name)
}
const hashes=new Set()
for(const [key,name] of Object.entries(packages)){
  const entry=release.editions[key]
  const content=bytes(name)
  const sha=createHash('sha256').update(content).digest('hex').toUpperCase()
  assert.equal(sha,entry.sha256.toUpperCase(),key+' SHA-256')
  assert.equal(content.length,entry.apkBytes,name)
  assert.equal((content.length/1048576).toFixed(2)+' MB',entry.apkSize,key+' size')
  assert.equal(content.readUInt32LE(0),0x04034b50,'无效 APK '+name)
  assert(entry.backupDownloadUrl.includes('/'+(release.releaseTag || 'v'+version)+'/'))
  assert.equal(new URL(entry.backupDownloadUrl).hostname,'github.com')
  assert.equal(new URL(entry.downloadUrl).hostname,'www.pgyer.com')
  const anchors=(home.match(/<a\b[^>]*>/gi)||[]).filter(a=>a.includes('data-apk="'+key+'"'))
  assert(anchors.length && anchors.every(a=>a.includes('href="./'+name+'"') && /\sdownload[\s>]/.test(a)),'下载链接不对应 '+name)
  hashes.add(sha)
}
assert.equal(hashes.size,2,'请检查两个安装包是否相同')
for(const key of ['apkSize','apkBytes','sha256','downloadUrl','backupDownloadUrl']){
  assert.equal(release[key],release.editions.full[key],key+' 默认清单与完整版不符')
}
const docs=new Map(pages.map(file=>[file,read(file)]))
const matches=(s,re)=>Array.from(s.matchAll(re),m=>m[1])
const ids=new Map([...docs].map(([f,h])=>[f,matches(h,/\sid="([^"]+)"/g)]))
function ref(value,source){
  if(value.startsWith('data:'))return
  assert(!/^[a-z]+:|^\/|\\|\.\.\//i.test(value),'需使用站内相对路径 '+value)
  const [path,fragment]=value.split('#')
  const name=path ? posix.join(posix.dirname(source),path.split('?')[0]) : source
  assert(files.includes(name),source+' 无效引用 '+name)
  if(fragment)assert(ids.get(name)?.includes(fragment),source+' 找不到锚点 '+value)
  links++
}
for(const [file,html] of docs){
  const canonical=cfg.siteURL+(file==='index.html'?'':file)
  assert(!html.includes('{{') && !html.includes('\uFFFD'),file+' 检查模板和编码')
  assert(html.includes('<html lang="zh-CN">'))
  assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length,1,file+' h1')
  assert(html.includes('rel="canonical" href="'+canonical+'"'))
  assert(html.includes('property="og:url" content="'+canonical+'"'))
  assert(html.includes('property="og:image" content="'+cfg.siteURL+'assets/share.jpg"'))
  assert(html.includes('name="robots" content="'+(cfg.allowSearchIndex?'index, follow, max-image-preview:large':'noindex, nofollow')+'"'))
  assert.equal(new Set(ids.get(file)).size,ids.get(file).length,file+' 重复 id')
  for(const name of matches(html,/\s(?:aria-labelledby|aria-controls|for)="([^"]+)"/g)){
    assert(ids.get(file).includes(name),file+' 关联目标不存在 '+name)
  }
  for(const tag of html.match(/<img\b[^>]*>/gi)||[])assert(/\salt="/.test(tag),file+' 缺少图片说明')
  for(const tag of html.match(/<a\b[^>]*target="_blank"[^>]*>/gi)||[])assert(tag.includes('noopener noreferrer'))
  for(const url of matches(html,/\ssrc="([^"]+)"/g))ref(url,file)
  for(const url of matches(html,/\shref="([^"]+)"/g)){
    if(url==='mailto:'+cfg.feedbackEmail || url===canonical)continue
    if(url.startsWith('https://')){
      assert(['github.com','www.pgyer.com','wj.qq.com'].includes(new URL(url).hostname),'未知外部链接 '+url)
    }else ref(url,file)
  }
  const inline=html.match(/<script id="download-data" type="application\/json">(.+?)<\/script>/)
  assert.deepEqual(JSON.parse(inline[1]),release.editions,file+' 版本清单不符')
}
for(const css of files.filter(f=>f.endsWith('.css'))){
  for(const link of matches(read(css),/url\(\s*["']?([^"')\s]+)["']?\s*\)/g))ref(link,css)
}
const gallery=cfg.gallery.map(a=>a[0])
assert.deepEqual(matches(home,/data-shot="([^"]+)"/g),gallery)
for(const id of matches(home,/data-(?:gallery|service)="([^"]+)"/g)){
  assert(id==='rooms'||gallery.includes(id),'截图引用错误 '+id)
}
const schema=JSON.parse(home.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])
assert.equal(schema.softwareVersion,version)
assert.equal(schema.downloadUrl,cfg.siteURL+packages.full)
assert.equal(schema.url,cfg.siteURL)
assert.equal(schema.operatingSystem,cfg.minAndroid)
assert.equal(schema.screenshot,cfg.siteURL+'screenshots/schedule.webp')
const jpg=bytes('assets/share.jpg')
assert.equal(jpg.readUInt16BE(0),0xffd8,'share.jpg')
let size=null
for(let i=2;i+10<jpg.length && jpg[i]===255;){
  const marker=jpg[i+1]
  if(marker===192||marker===194){size=[jpg.readUInt16BE(i+7),jpg.readUInt16BE(i+5)];break}
  if(marker===0xda)break
  i+=2+jpg.readUInt16BE(i+2)
}
assert.deepEqual(size,[1200,630],'分享图尺寸')
console.log('已验证 '+pages.length+' 个页面，'+links+' 个本地引用，'+gallery.length+' 张截图，两个 v'+version+' 签名发布文件的字节数与 SHA-256。')
console.log('站点文件合计 '+(rawBytes/1024/1024).toFixed(2)+' MiB（不含 APK）。')
