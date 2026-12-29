// Only these files are deployed. Keep source templates, original art and previews private.
import { readFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

export const root = fileURLToPath(new URL('../',import.meta.url))
export const read = name => readFileSync(join(root,name),'utf8').replace(/^\uFEFF/,'')
export const json = name => JSON.parse(read(name))
export const cfg = json('src/config.json')
export const release = json('version.json')
export const pages = ['index.html','privacy.html','terms.html','changelog.html']
export const packages = Object.fromEntries(['full','lite'].map(key=>{
  const name = basename(new URL(release.editions[key].backupDownloadUrl).pathname)
  assert(/^[\w.-]+\.apk$/.test(name), 'Invalid release filename')
  return [key, 'downloads/'+name]
}))
export const files = [
  ...pages,'app-icon.png','version.json','.nojekyll',
  'assets/main.js','assets/campaign.js','assets/nuda.css','assets/share.jpg',
  ...['campus','classroom','folder','night','nuda'].map(name=>'assets/'+name+'.webp'),
  ...['font.css','nuda-sc.woff2','OFL.txt','Noto-OFL.txt'].map(name=>'assets/fonts/'+name),
  ...['qr.min.js','QR-LICENSE.txt','Lucide-LICENSE.txt'].map(name=>'assets/vendor/'+name),
  ...cfg.gallery.map(([name])=>{
    assert(/^[a-z0-9_-]+$/.test(name))
    return 'screenshots/'+name+'.webp'
  }),
  ...Object.values(packages)
]
assert.equal(new Set(files).size,files.length,'Duplicate public filenames')
