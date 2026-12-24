import fs from 'node:fs'
import {pages,cases} from './corpus.mjs'
process.env.LA_MODEL_PORT='13188'
process.env.LA_BATCH='1'
const {ask}=await import('./server.mjs')
const path=process.argv[2]||'answers.jsonl'
const existing=new Set(fs.existsSync(path)?fs.readFileSync(path,'utf8').trim().split(/\r?\n/).filter(Boolean).map(line=>JSON.parse(line).id):[])
const subset=process.argv[3]?.split(',').map(Number)
const jobs=cases.map((row,i)=>({...row,id:i+1})).filter(r=>!existing.has(r.id)&&(!subset||subset.includes(r.id)))
let errors=0
async function worker(){
 while(jobs.length&&errors<4){
  const {id,group,q,page}=jobs.shift()
  const lang=group==='tiếng Anh'?'en':'vi'
  const start=Date.now()
  const {answer,sources,model,fallback}=await ask(pages,q.trim(),lang)
  const result={id,group,q,lang,page,model,answer,sourcePages:sources.map(s=>s.page),ms:Date.now()-start}
  if(fallback||!model.includes('qwen')){
   errors++;fs.appendFileSync(path+'.errors',JSON.stringify(result)+'\n')
  }else fs.appendFileSync(path,JSON.stringify(result)+'\n')
  console.log(id,model,result.ms)
 }
}
await Promise.all(Array.from({length:4},worker))
process.exit(errors?1:0)
