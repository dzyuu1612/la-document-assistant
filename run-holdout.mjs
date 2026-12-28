import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {once} from 'node:events'
import {join} from 'node:path'
process.env.LA_MODEL_PORT='13188'
process.env.LA_BATCH='0'
const {app}=await import('./server.mjs')
const rows=JSON.parse(fs.readFileSync(new URL('./fresh-pdf.json',import.meta.url)))
const [dest='fresh-results.jsonl',folder]=process.argv.slice(2)
if(fs.existsSync(dest))throw Error('Choose a new output file: '+dest)
let failures=0
const server=app(':memory:').listen(0,'127.0.0.1')
await once(server,'listening')
const base='http://127.0.0.1:'+server.address().port+'/api/docs'
async function load({file,lang,sha256,url}){
 const buf=folder?fs.readFileSync(join(folder,file)):Buffer.from(await (await fetch(url)).arrayBuffer())
 if(createHash('sha256').update(buf).digest('hex')!==sha256)throw Error('File mismatch: '+file)
 const form=new FormData();form.append('file',new Blob([buf]),file)
 const r=await fetch(base,{method:'POST',body:form,headers:{'X-Language':lang}})
 const data=await r.json()
 if(!r.ok)throw Error(data.error)
 return {...await (await fetch(base+'/'+data.id)).json(),reused:!!data.reused}
}
try{
 for(const file of [...new Set(rows.map(r=>r.file))]){
  const group=rows.filter(r=>r.file===file)
  if(process.argv[4]&&!process.argv[4].split(',').includes(file))continue
  const start=Date.now()
  let doc
  try{doc=await load(group[0])}catch(e){failures++;console.log(file,e.message);for(const {id} of group)fs.appendFileSync(dest,JSON.stringify({id,file,error:e.message})+'\n');continue}
  const loadMs=Date.now()-start
  if(doc.reused)throw Error('Initial upload unexpectedly reused')
  let reimportMs
  if(process.env.GHIM_CHECK_REIMPORT==='1'){
   const again=Date.now()
   const copy=await load(group[0])
   reimportMs=Date.now()-again
   if(JSON.stringify(copy.pages)!==JSON.stringify(doc.pages)||copy.id===doc.id)throw Error('Bad reimport')
   console.log('Reimport',file,reimportMs,copy.reused)
   await fetch(base+'/'+copy.id,{method:'DELETE'})
   if(!copy.reused)reimportMs=undefined
  }
  console.log(file,doc.pages.map(s=>s.length),Date.now()-start)
  if(process.env.LA_INSPECT_DIR)fs.writeFileSync(join(process.env.LA_INSPECT_DIR,file+'.json'),JSON.stringify(doc.pages))
  for(const {id,q,lang,page} of group){
   const started=Date.now()
   const res=await fetch(base+'/'+doc.id+'/ask',{method:'POST',body:JSON.stringify({question:q,lang})})
   const {model,answer,sources=[],error}=await res.json()
   const ms=Date.now()-started
   const cited=[...(answer||'').matchAll(/\[(?:page|trang)\s+(\d+)\]/giu)].map(m=>Number(m[1]))
   const correctPage=cited.includes(page)&&cited.every(p=>p===page&&sources.some(s=>s.page===p))
   if(model!==(process.env.DOC_MODEL||'qwen3.5:4b')||!correctPage)failures++
   const repeat=Date.now()
   const again=await (await fetch(base+'/'+doc.id+'/ask',{method:'POST',body:JSON.stringify({question:q,lang})})).json()
   const repeatMs=Date.now()-repeat
   if(!again.cached||again.answer!==answer)failures++
   const row={ms,repeatMs,loadMs,reimportMs,cached:!!again.cached,correctPage,id,file,q,page,model,answer,sourcePages:sources.map(s=>s.page),error}
   fs.appendFileSync(dest,JSON.stringify(row)+'\n')
   console.log(id,answer)
  }
 }
}finally{server.close()}
if(!fs.existsSync(dest))throw Error('No test files matched')
process.exit(failures?1:0)
