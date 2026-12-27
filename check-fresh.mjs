import fs from 'node:fs'
import assert from 'node:assert/strict'

const questions=JSON.parse(fs.readFileSync('fresh-pdf.json','utf8'))
const load=name=>fs.readFileSync('eval/history/pdf-new-'+name+'.jsonl','utf8').trim().split(/\r?\n/).map(JSON.parse)
function median(items){
 const sorted=items.slice().sort((a,b)=>a-b)
 return (sorted[Math.floor((items.length-1)/2)]+sorted[Math.floor(items.length/2)])/2
}
function summary(label,rows){
 let top=0,citations=0
 assert.equal(new Set(rows.map(r=>r.id)).size,rows.length)
 for(const r of rows){
  const source=questions[r.id-1]
  assert.equal(source.q,r.q)
  assert.equal(source.file,r.file)
  assert.equal(source.page,r.page)
  assert.equal(r.model,'qwen3.5:4b')
  const pages=[...r.answer.matchAll(/\[(?:page|trang)\s+(\d+)\]/giu)].map(m=>Number(m[1]))
  if(pages.length&&pages.every(p=>p===r.page&&r.sourcePages.includes(p)))citations++
  if(r.sourcePages[0]===r.page)top++
 }
 const warm=rows.filter(r=>r.id!==1).map(r=>r.ms)
 console.log({label,count:rows.length,top,citations,medianMs:median(rows.map(r=>r.ms)),warmMedianMs:median(warm),coldMs:rows.find(r=>r.id===1)?.ms,totalMs:rows.reduce((n,r)=>n+r.ms,0),repeatMedianMs:rows.every(r=>r.cached)?median(rows.map(r=>r.repeatMs)):null})
}
const before=load('before')
const final=load(process.argv[2]||'final')
assert.equal(before.length,20)
assert.equal(final.length,questions.length)
summary('before',before)
summary('after',final.filter(r=>r.id<=20))
summary('additional',final.filter(r=>r.id>20))
summary('all',final)
const verified=new Map(final.map(row=>[row.id,row]))
if(!process.argv[2]){
 for(const [name,count] of [['portable',13],['metro',3]]){
  const batch=load(name)
  assert.equal(new Set(batch.map(r=>r.id)).size,count)
  for(const row of batch){
   assert.ok(row.cached && row.correctPage)
   verified.set(row.id,row)
  }
 }
 summary('latest result per question, mixed runs',[...verified.values()])
}
for(const r of verified.values())console.log(r.id,questions[r.id-1].expected,'=>',r.answer)
