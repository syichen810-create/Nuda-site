import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { basename } from 'node:path'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

process.chdir(fileURLToPath(new URL('..', import.meta.url)))
const read = (file) => readFileSync(file, 'utf8').replace(/^\uFEFF/, '').trim()
const json = (file) => JSON.parse(read(file))
const cfg = json('src/config.json')
assert(/^https:\/\/[a-z\d.-]+(:\d+)?\/([a-z\d._~-]+\/)*$/i.test(cfg.siteURL), '请使用以 / 结尾的 HTTPS 站点地址')
assert.equal(typeof cfg.allowSearchIndex, 'boolean')
const v = json('version.json')
const history = json('src/history.json')
const icons = json('src/lucide.json')
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const inline = o => JSON.stringify(o).replaceAll('<', '\\u003c')
const version = v.versionName
assert(/^\d+(?:\.\d+){1,3}$/.test(version))
const releaseTag = v.releaseTag || 'v'+version
assert(/^v\d+(?:\.\d+){1,3}(?:-build\.\d+)?$/.test(releaseTag))
const release = 'https://github.com/syichen810-create/Nuda-site/releases/tag/' + releaseTag

const icon = name => {
  assert(icons[name], '缺少图标 ' + name)
  return `<svg class="ico i-${name}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`
}
const data = { ...cfg, version, android: '<svg class="android" viewBox="0 0 28 23" fill="currentColor" aria-hidden="true"><path d="m6.5 4.2 2.1 3.7A12.8 12.8 0 0 0 1 19.5h26A12.8 12.8 0 0 0 19.4 8l2.2-3.8a.85.85 0 1 0-1.48-.84l-2.34 4.05a13.4 13.4 0 0 0-7.55 0L7.96 3.37a.84.84 0 1 0-1.46.83ZM8.2 15.35a1.22 1.22 0 1 1 0-2.44 1.22 1.22 0 0 1 0 2.44Zm11.6 0a1.22 1.22 0 1 1 0-2.44 1.22 1.22 0 0 1 0 2.44Z" fill-rule="evenodd"/></svg>',
  group: v.feedbackGroup.qqGroupNumber, groupName: v.feedbackGroup.name, mail: cfg.feedbackEmail,
  header:read('src/header.html'), footer:read('src/footer.html'), dialogs:read('src/dialogs.html'),
  galleryCount:cfg.gallery.length, release
}
const names = {full:'完整版',lite:'轻量版'}
let editions = ''
for(const key of Object.keys(names)){
  const item = v.editions[key]
  const file = basename(new URL(item.backupDownloadUrl).pathname)
  assert(/^[A-Za-z0-9._-]+\.apk$/.test(file))
  const path='./downloads/'+file
  const apk = readFileSync(path)
  assert.equal(apk.byteLength,item.apkBytes,'安装包大小不符 '+key)
  assert.equal(createHash('sha256').update(apk).digest('hex').toUpperCase(),item.sha256.toUpperCase(),'安装包校验失败 '+key)
  data[key+'Path']=path
  data[key+'Size']=item.apkSize
  data[key+'RoundedSize']=(item.apkBytes/1048576).toFixed(1)+' MB'
  data[key+'Github']=item.backupDownloadUrl
  data[key+'Pgyer']=item.downloadUrl
  data[key+'Sha']=item.sha256
  const summary=key==='full'?'教务、Excel、PDF 导入，支持离线识别课表与通知截图。':'教务、Excel、PDF 导入和文本通知识别，不含图片识别。'
  editions+=`<div class="edition">
    <div class="edition-info">
      <h3>${names[key]} <span>${esc(item.apkSize)}</span></h3>
      <p>${summary}</p>
      <a class="edition-link" href="${esc(item.downloadUrl)}" target="_blank" rel="noopener noreferrer" data-picker="${key}">{{i:QrCode}} 扫码或备用下载</a>
    </div>
    <a class="ts-button primary" href="${path}" data-apk="${key}" download aria-label="下载${names[key]} APK">{{i:Download}}<span>下载${names[key]}</span></a>
  </div>\n`
}
data.editions=editions
data.dots=cfg.gallery.map(([name,label,description],i)=>{
  assert(existsSync('screenshots/'+name+'.webp'), '截图不存在 '+name)
  return `<button type="button" data-shot="${esc(name)}" data-label="${esc(label)}" data-detail="${esc(description)}" aria-label="${i+1}，${esc(label)}"></button>`
}).join('')
data.dialogs+='<script id="download-data" type="application/json">'+inline(v.editions)+'</script>'
const schema={ '@context':'https://schema.org', '@type':'SoftwareApplication', name:'Nuda 简课表',
  applicationCategory:'EducationalApplication', operatingSystem:cfg.minAndroid, softwareVersion:version,
  inLanguage:'zh-CN', image:cfg.siteURL+'app-icon.png', url:cfg.siteURL,
  screenshot:cfg.siteURL+'screenshots/schedule.webp',
  offers:{'@type':'Offer',price:'0',priceCurrency:'CNY'},downloadUrl:new URL(data.fullPath,cfg.siteURL).href }
const changes=history.map((r,i)=>`<section><time>${esc(r.date)}</time><h2>${esc(r.version)}</h2><ul>${r.items.map(s=>'<li>'+esc(s)+'</li>').join('')}</ul>${!i?'<a class="text-link" rel="noopener noreferrer" target="_blank" href="{{release}}">GitHub 发布记录 {{i:ArrowUpRight}}</a>':''}</section>`).join('\n')
function render(input, props) {
  let html=input
  for(let round=0;round<6 && html.includes('{{');round++){
    html = html.replace(/\{\{([a-zA-Z:\d]+)\}\}/g,(_,key)=>{
      if(key.startsWith('i:')) return icon(key.slice(2))
      assert(key in props,'模板变量不存在 '+key)
      return props[key]
    })
  }
  assert(!html.includes('{{'),'未替换模板字段')
  return html
}
const pages={
  index:['Nuda 简课表','支持合肥经济学院教务导入、课前实况提醒、考试安排、空教室查询、第二课堂和宿舍用水。免费下载 Nuda 简课表 Android 完整版或轻量版。',read('src/hero.html')+'\n'+read('src/features.html')],
  privacy:['隐私政策','Nuda 简课表本地存储、权限与校园服务联网说明。',read('src/privacy.html')],
  terms:['用户协议','Nuda 简课表使用规范、服务说明与联系方式。',read('src/terms.html')],
  changelog:['更新日志','查看 Nuda 简课表各版本的新功能与改进。',changes]
}
for(const [id,[heading,description,body]] of Object.entries(pages)){
  const home=id==='index'
  const file=id+'.html'
  const props={...data,home:home?'':'./index.html',title:home?heading:heading+' · Nuda 简课表',description,
    gallery:home?read('src/gallery.html'):'', bodyClass:home?'homepage':'document-page',
    robots:cfg.allowSearchIndex?'index, follow, max-image-preview:large':'noindex, nofollow',
    pageURL:cfg.siteURL+(home?'':file),schema:home?'<script type="application/ld+json">'+inline(schema)+'</script>':'',
    preload:home?'<link rel="preload" as="image" href="./assets/campus.webp" fetchpriority="high">':'',
    content:home?body:`<article class="document ${id}"><a href="./index.html" class="text-link back">{{i:ChevronLeft}} 返回首页</a><h1>${heading}</h1><p>Nuda 简课表 · ${id==='changelog'?'Android 版':'更新于 '+(id==='privacy'?cfg.privacyDate:cfg.policyDate)}</p>${body}</article>`
  }
  const out=render(read('src/layout.html'),props)
  writeFileSync(file,out+'\n')
  console.log(file,Buffer.byteLength(out),'bytes')
}
