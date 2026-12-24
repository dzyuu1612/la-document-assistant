import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {once} from 'node:events'
import {join} from 'node:path'
process.env.LA_MODEL_PORT='13188'
const {app}=await import('./server.mjs')
const rows=JSON.parse(fs.readFileSync(new URL('./pdf-questions.json',import.meta.url)))
const [dest='pdf-run.jsonl',folder]=process.argv.slice(2)
if(fs.existsSync(dest))throw Error('Choose a new output file: '+dest)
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
 return (await fetch(base+'/'+data.id)).json()
}
try{
 for(const file of [...new Set(rows.map(r=>r.file))]){
  const group=rows.filter(r=>r.file===file)
  if(process.argv[4]&&!process.argv[4].split(',').includes(file))continue
  const start=Date.now()
  let doc
  try{doc=await load(group[0])}catch(e){console.log(file,e.message);for(const {id} of group)fs.appendFileSync(dest,JSON.stringify({id,file,error:e.message})+'\n');continue}
  console.log(file,doc.pages.map(s=>s.length),Date.now()-start)
  if(process.env.LA_INSPECT_DIR)fs.writeFileSync(join(process.env.LA_INSPECT_DIR,file+'.json'),JSON.stringify(doc.pages))
  for(const {id,q,lang,page} of group){
   const res=await fetch(base+'/'+doc.id+'/ask',{method:'POST',body:JSON.stringify({question:q,lang})})
   const {model,answer,sources=[],error}=await res.json()
   const row={id,file,q,page,model,answer,sourcePages:sources.map(s=>s.page),error}
   fs.appendFileSync(dest,JSON.stringify(row)+'\n')
   console.log(id,answer)
  }
 }
}finally{server.close()}
process.exit()
