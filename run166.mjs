import {spawnSync} from 'node:child_process'
import fs from 'node:fs'
import assert from 'node:assert/strict'
process.env.GHIM_CHECK_REIMPORT='1'
const [prefix='run166',folder]=process.argv.slice(2)
const files=[prefix+'-140.jsonl',prefix+'-26.jsonl']
for(const file of files)assert(!fs.existsSync(file)&&!fs.existsSync(file+'.errors'),'Choose a new run prefix')
let failed=false
for(const [i,script] of ['run140.mjs','run-holdout.mjs'].entries()){
 const result=spawnSync(process.execPath,[script,files[i],...(i&&folder?[folder]:[])],{stdio:'inherit',windowsHide:true})
 if(result.status!==0)failed=true
}
for(const [i,file] of files.entries()){
 const rows=fs.readFileSync(file,'utf8').trim().split(/\r?\n/).map(JSON.parse)
 const ids=new Set(rows.map(r=>r.id))
 assert.equal(rows.length,i?26:140)
 assert.equal(ids.size,rows.length)
 for(const r of rows){
  assert.equal(r.model,(process.env.DOC_MODEL||'qwen3.5:4b'))
  const cited=[...r.answer.matchAll(/\[(?:page|trang)\s+(\d+)\]/giu)].map(m=>Number(m[1]))
  if(!cited.includes(r.page)||cited.some(p=>p!==r.page||!r.sourcePages.includes(p))){
   console.log('Check citation',file,r.id,cited)
   failed=true
  }
 }
 console.log(file,rows.length,'model answers')
}
process.exitCode=failed?1:0
