// Populate a clean checkout from our exact GitHub release, never from a moving PGYER URL.
import {existsSync, mkdirSync, writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {release,packages,root} from './manifest.mjs'

mkdirSync(join(root,'downloads'),{recursive:true})
for(const [key,name] of Object.entries(packages)){
  const target=join(root,name)
  if(existsSync(target))continue
  const entry=release.editions[key]
  const url=entry.backupDownloadUrl
  assert(/^https:\/\/github\.com\/syichen810-create\/Nuda-site\/releases\/download\/v[\d.]+(?:-build\.\d+)?\/[\w.-]+\.apk$/.test(url))
  console.log('恢复已发布安装包 '+name)
  const res=await fetch(url,{signal:AbortSignal.timeout(180000)})
  assert(res.ok,'GitHub Release 下载失败 '+res.status)
  const buf=Buffer.from(await res.arrayBuffer())
  assert.equal(buf.length,entry.apkBytes)
  assert.equal(createHash('sha256').update(buf).digest('hex').toUpperCase(),entry.sha256)
  writeFileSync(target,buf,{flag:'wx'})
}
