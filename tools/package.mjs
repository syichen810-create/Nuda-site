import { mkdirSync, copyFileSync, readFileSync, lstatSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { root, files } from './manifest.mjs'

const dist=join(root,'dist')
mkdirSync(dist,{recursive:true})
function inspect(dir,prefix=''){
  assert(!lstatSync(dir).isSymbolicLink(),'拒绝向链接目录写入 '+dir)
  for(const entry of readdirSync(dir,{withFileTypes:true})){
    const item=prefix+entry.name
    if(entry.isDirectory()) inspect(join(dir,entry.name),item+'/')
    else assert(entry.isFile() && files.includes(item),'dist 里有不属于此版本的文件。请先将其移走 '+item)
  }
}
inspect(dist)
const sha=file=>createHash('sha256').update(readFileSync(file)).digest('hex')
let bytes=0
for(const item of files){
  const from=join(root,item),to=join(dist,item)
  mkdirSync(dirname(to),{recursive:true})
  copyFileSync(from,to)
  assert.equal(sha(from),sha(to),'复制后内容不一致 '+item)
  bytes+=lstatSync(to).size
}
console.log('dist/  ·  '+files.length+' files  ·  '+(bytes/1024/1024).toFixed(2)+' MiB')
