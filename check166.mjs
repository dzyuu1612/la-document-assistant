import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {cases} from './corpus.mjs'
const json=file=>JSON.parse(readFileSync(file,'utf8'))
const lines=file=>readFileSync(file,'utf8').trim().split(/\r?\n/).map(JSON.parse).sort((a,b)=>a.id-b.id)
const manifest=json('fresh-pdf.json')
const rubric=json('rubric.json')
const prefix=process.argv[2]||'eval/history/main166'
const legacy=lines(prefix+'-140.jsonl')
const fresh=lines(prefix+'-26.jsonl')
const baseline=lines('eval/history/scan-baseline.jsonl')
function review(rows,spec){
 assert.equal(rows.length,spec.length)
 const unexpected=[]
 for(const [i,r] of rows.entries()){
  assert.equal(r.id,i+1)
  assert.equal(r.q,spec[i].q)
  assert.equal(r.page,spec[i].page)
  assert.equal(r.model,(process.env.DOC_MODEL||'qwen3.5:4b'))
  assert.ok(r.answer.trim())
  const citations=[...r.answer.matchAll(/\[(?:trang|page)\s+(\d+)\]/giu)].map(m=>Number(m[1]))
  if(!citations.includes(r.page)||citations.some(p=>p!==r.page||!r.sourcePages.includes(p)))unexpected.push(r.id)
  if(process.argv.includes('--review'))console.log(r.id,r.q,'|',spec[i].expected||rubric[i],'|',r.answer)
 }
 console.log({count:rows.length,top:rows.filter(r=>r.page===r.sourcePages[0]).length,unexpected})
 if(unexpected.length)process.exitCode=1
}
review(legacy,cases)
review(fresh,manifest)
function median(values){
 const sorted=[...values].sort((a,b)=>a-b)
 return (sorted[Math.floor((sorted.length-1)/2)]+sorted[Math.floor(sorted.length/2)])/2
}
for(const [label,rows] of [['previous',baseline],['release',fresh]]){
 const scanned=rows.filter(r=>/^(nom-vn|OCRmyPDF)/.test(r.file))
 assert.equal(scanned.length,13)
 const uploads=[...new Map(scanned.map(r=>[r.file,r])).values()]
 assert.equal(uploads.length,4)
 console.log(label,{
  ocrMs:uploads.map(r=>r.loadMs),totalImportMs:uploads.reduce((n,r)=>n+r.loadMs,0),
  medianImportMs:median(uploads.map(r=>r.loadMs)),reimportMs:uploads.map(r=>r.reimportMs),
  medianScanQuestionMs:median(scanned.map(r=>r.ms)),
  scanQuestionTotalMs:scanned.reduce((n,r)=>n+r.ms,0),
  medianRepeatMs:median(scanned.map(r=>r.repeatMs))
 })
}
