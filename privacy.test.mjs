import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {DatabaseSync} from 'node:sqlite'
import {randomUUID} from 'node:crypto'
import {app} from './server.mjs'
import {migrate,reveal,protect} from './privacy.mjs'
import {extract} from './extract.mjs'

const sample='Mẫu giả lập, mã phiếu LA-0069. Tên người nhận Nguyễn Văn Ba.'
const code=randomUUID()
async function fixture(t,generate=async()=> 'OK'){
 const server=app(':memory:',{accessCode:code,generate}).listen(0,'127.0.0.1')
 await once(server,'listening')
 t.after(()=>server.close())
 const url='http://127.0.0.1:'+server.address().port
 const request=(path='',opts={})=>fetch(url+'/api/docs'+path,{...opts,headers:{Authorization:'Bearer '+code,...opts.headers}})
 const upload=async(text,name='đơn.txt')=>{
  const body=new FormData()
  body.append('file',new Blob([text]),name)
  return request('',{method:'POST',body})
 }
 const add=async text=>(await (await upload(text)).json()).id
 const ask=(id,question)=>request('/'+id+'/ask',{method:'POST',body:JSON.stringify({question})})
 return {url,request,upload,add,ask}
}
test('Disk storage requires authentication when no unlock code is configured',async t=>{
 const {mkdtempSync,rmSync}=await import('node:fs')
 const {join}=await import('node:path')
 const {tmpdir}=await import('node:os')
 const dir=mkdtempSync(join(tmpdir(),'ghim-disk-'))
 const server=app(join(dir,'docs.sqlite')).listen(0,'127.0.0.1')
 await once(server,'listening')
 t.after(async ()=>{server.close();await once(server,'close');rmSync(dir,{recursive:true,force:true})})
 const url='http://127.0.0.1:'+server.address().port
 assert.deepEqual(await (await fetch(url+'/status')).json(),{app:'Ghim',locked:true})
 assert.equal((await fetch(url+'/api/docs')).status,401)
})
test('Login required before listing local documents',async t=>{
 const {url,add,request}=await fixture(t)
 await add(sample)
 const r=await fetch(url+'/api/docs')
 assert.equal(r.status,401)
 assert.deepEqual(Object.keys(await r.json()).sort(),['code','error'])
 assert.equal((await (await request()).json()).length,1)
})
test('Privacy headers for local assets and API',async t=>{
 const {url,request}=await fixture(t)
 for(const path of ['/','/client.js','/style.css','/sample.pdf','/api/docs']){
  const r=path==='/api/docs'?await request():await fetch(url+path)
  assert.equal(r.status,200)
  assert.equal(r.headers.get('cache-control'),'no-store')
  assert.equal(r.headers.get('x-frame-options'),'DENY')
  assert.equal(r.headers.get('x-content-type-options'),'nosniff')
  assert.match(r.headers.get('content-security-policy'),/connect-src 'self'/)
  assert.equal(r.headers.get('referrer-policy'),'no-referrer')
 }
})
test('Only selected text reaches model and no previous questions or filenames',async t=>{
 const trace=[]
 const {add,ask}=await fixture(t,async (_,payload)=>{trace.push(JSON.parse(payload));return 'OK'})
 const other='Phiếu hàng mã LA-9824. Nội dung ví dụ khác.'
 const a=await add(sample),b=await add(other)
 for(const [id,text] of [[a,sample],[b,other],[a,sample]]){
  const response=await (await ask(id,'Mã phiếu?')).json()
  assert.deepEqual(response.sources,[{page:1,text}])
  assert.deepEqual(trace.at(-1),{question:'Mã phiếu?',sources:response.sources})
 }
 assert.equal(trace.length,3)
})
test('Unknown identifier does not send a model request',async t=>{
 let called=false
 const {add,ask}=await fixture(t,async()=>{called=true})
 const r=await (await ask(await add(sample),'LA-9999')).json()
 assert.deepEqual(r.sources,[])
 assert.equal(called,false)
})
test('Deleted record no longer selectable',async t=>{
 const {add,request,ask}=await fixture(t)
 const id=await add(sample)
 await request('/'+id,{method:'DELETE'})
 assert.deepEqual(await (await request()).json(),[])
 assert.equal((await ask(id,'Mã phiếu')).status,404)
})
test('Model error details remain local',async t=>{
 const {ask,add}=await fixture(t,async()=>{throw Error('internal fixture message')})
 const r=await (await ask(await add(sample),'Mã phiếu')).json()
 assert.ok(r.fallback)
 assert.ok(!JSON.stringify(r).includes('internal fixture message'))
})
test('DPAPI UTF-8 round trip for filenames, multiple scripts and pages',()=>{
 for(const text of ['Hồ sơ 2026.pdf',sample,'🍀','Đà Nẵng','New York','a'.repeat(50000)]){
  const encrypted=protect(text)
  assert.equal(reveal(encrypted),text)
  assert.notDeepEqual(encrypted,Buffer.from(text))
 }
})
test('Migration checks content before commit and is repeatable',()=>{
 const db=new DatabaseSync(':memory:')
 try{
  db.exec('CREATE TABLE docs(id INTEGER PRIMARY KEY,name TEXT,pages TEXT)')
  db.prepare('INSERT INTO docs VALUES(1,?,?)').run('tệp.txt',JSON.stringify([sample]))
  migrate(db);migrate(db)
  const row=db.prepare('SELECT * FROM docs').get()
  assert.equal(reveal(row.name),'tệp.txt')
  assert.deepEqual(JSON.parse(reveal(row.pages)),[sample])
 }finally{db.close()}
})
test('Incomplete import rolls back the entire batch',()=>{
 const db=new DatabaseSync(':memory:')
 try{
  db.exec('CREATE TABLE docs(id INTEGER PRIMARY KEY,name TEXT,pages TEXT)')
  const add=db.prepare('INSERT INTO docs VALUES(?,?,?)')
  add.run(1,'mẫu.txt',JSON.stringify([sample]));add.run(2,'blank.txt','')
  assert.throws(()=>migrate(db))
  assert.equal(db.prepare('SELECT name FROM docs WHERE id=1').get().name,'mẫu.txt')
 }finally{db.close()}
})
for(const value of [null,{},[],42,true,'','    ','\n','...','😂','\u200b','a'.repeat(1501)]){
 test('Invalid question '+JSON.stringify(value).slice(0,16),async t=>{
  const {add,ask}=await fixture(t)
  assert.equal((await ask(await add(sample),value)).status,400)
 })
}
for(const [name,bytes] of [['empty.txt',Buffer.alloc(0)],['notes.csv',Buffer.from('sample')],['blank.txt',Buffer.from('   ')],['text.txt',Buffer.from([255])],['long.txt',Buffer.alloc(2000001,65)]]){
 test('File validation '+name,async()=>assert.rejects(extract(name,bytes)))
}
import {retrieve} from './retrieval.mjs'
import {pages,cases} from './corpus.mjs'
for(const {q,page} of cases){
 test('Page '+page+' · '+q,()=>{
  const sources=retrieve(pages,q)
  assert.equal(sources[0]?.page,page)
  for(const s of sources)assert.ok(pages[s.page-1].includes(s.text))
 })
}
test('Grouped short hotline',()=>assert.equal(retrieve(['Kế toán 1900 9999','Tổng đài 1900 1234'],'19001234')[0]?.page,2))
for(const code of ['XX-71209','PX-0000000007','Điều 8.300','Article 77.3','INV-0007']){
 test('No matching reference '+code,()=>assert.deepEqual(retrieve(pages,code),[]))
}
test('Invalid citation does not appear as an answer',async t=>{
 const {add,ask}=await fixture(t,async()=> 'Mẫu [trang 82]')
 const response=await (await ask(await add(sample),'Mã phiếu?')).json()
 assert.equal(response.fallback,true)
})
test('Question normalization preserves codes and amounts',async t=>{
 let corrected
 const {add,ask}=await fixture(t,async (_,request)=>{corrected=JSON.parse(request).question;return 'OK'})
 await ask(await add('Hóa đơn AB-002. Tổng tiền 900 đồng.'),'bill AB-002 hết bn z?')
 assert.match(corrected,/AB-002 tổng cộng bao nhiêu tiền/)
})
test('Bounded generation and recovery after two concurrent requests',async t=>{
 const {promise:full,resolve:started}=Promise.withResolvers()
 const {promise:resume,resolve:finish}=Promise.withResolvers()
 let count=0
 const {add,ask}=await fixture(t,async()=>{
  if(++count===2)started()
  await resume
  return 'OK'
 })
 const id=await add(sample)
 const first=ask(id,'Mã phiếu?'),second=ask(id,'Mã phiếu?')
 await full
 try{assert.equal((await ask(id,'Mã phiếu?')).status,429)}
 finally{finish()}
 assert.equal((await first).status,200)
 assert.equal((await second).status,200)
 assert.equal((await ask(id,'Mã phiếu?')).status,200)
})

import {sessions,ticket,launchUrl} from './desktop.mjs'
import {createServer} from 'node:http'

test('Desktop verifies server, exchanges once and revokes access',async t=>{
 const {url}=await fixture(t)
 await assert.rejects(launchUrl(url,randomUUID()))
 const link=new URL(await launchUrl(url,code))
 const launch=link.hash.slice('#launch='.length)
 const exchange=()=>fetch(url+'/api/session',{method:'POST',headers:{Authorization:'Bearer '+launch}})
 for(const [method,path] of [['GET',''],['POST',''],['DELETE','/1'],['POST','/1/ask']]){
  assert.equal((await fetch(url+'/api/docs'+path,{method,headers:{Authorization:'Bearer '+launch}})).status,401)
 }
 const {token}=await (await exchange()).json()
 assert.equal((await exchange()).status,401)
 const headers={Authorization:'Bearer '+token}
 assert.equal((await fetch(url+'/api/docs',{headers})).status,200)
 await fetch(url+'/api/session',{headers,method:'DELETE'})
 assert.equal((await fetch(url+'/api/docs',{headers})).status,401)
})

test('Expired or altered launch tickets and idle sessions fail closed',()=>{
 const now=Date.now(),auth=sessions(code)
 assert.equal(auth.exchange('Bearer '+ticket(code,now-30000),now),undefined)
 assert.equal(auth.exchange('Bearer '+ticket(randomUUID(),now),now),undefined)
 const token=auth.exchange('Bearer '+ticket(code,now),now)
 assert.ok(token)
 assert.equal(auth.valid('Bearer '+token,now+900000),false)
})

test('Unrelated HTTP 200 service cannot trigger desktop launch',async t=>{
 const server=createServer((req,res)=>res.end(JSON.stringify({app:'Ghim',locked:true}))).listen(0,'127.0.0.1')
 await once(server,'listening')
 t.after(()=>server.close())
 await assert.rejects(launchUrl('http://127.0.0.1:'+server.address().port,code),/Unverified/)
})

test('Exact repeats stay isolated by language, selected document and authorization',async t=>{
 let calls=0
 const {add,request,ask,url}=await fixture(t,async()=>String(++calls))
 const first=await add(sample),second=await add(sample)
 const question='Mã phiếu?'
 const fresh=await (await ask(first,question)).json()
 const hit=await (await ask(first,question)).json()
 assert.equal(hit.cached,true)
 assert.equal(hit.answer,fresh.answer)
 assert.equal(calls,1)
 const path='/'+first+'/ask'
 const body=JSON.stringify({question,lang:'en'})
 assert.equal((await fetch(url+'/api/docs'+path,{method:'POST',body})).status,401)
 await request(path,{method:'POST',body})
 assert.equal(calls,2)
 await ask(second,question)
 await ask(first,question)
 assert.equal(calls,4)
 await request('/'+first,{method:'DELETE'})
 assert.equal((await ask(first,question)).status,404)
})
test('Failed model answers are not cached',async t=>{
 let calls=0
 const {add,ask}=await fixture(t,async()=>{if(++calls===1)throw Error();return 'OK'})
 const id=await add(sample)
 assert.ok((await (await ask(id,'Mã phiếu?')).json()).fallback)
 assert.equal((await (await ask(id,'Mã phiếu?')).json()).model,'qwen3.5:4b')
 assert.equal(calls,2)
})

test('Quick lookup requires access, preserves pages and skips inference',async t=>{
 const {url,add,request}=await fixture(t,async()=>assert.fail('Unexpected model call'))
 const id=await add('Doanh thu năm 2025. Quý 3 đạt 142 triệu đồng.')
 const opts={method:'POST',body:JSON.stringify({mode:'lookup',question:'What was revenue for Q3?'})}
 for(const path of ['/warm','/'+id+'/ask']){
  assert.equal((await fetch(url+'/api/docs'+path,opts)).status,401)
 }
 const result=await (await request('/'+id+'/ask',opts)).json()
 assert.equal(result.lookup,true)
 assert.equal(result.sources[0].page,1)
 assert.match(result.sources[0].text,/142/)
 assert.equal(result.answer,undefined)
})

test('A duration cap is quoted only when the cited text and model agree',async()=>{
 const {ask}=await import('./server.mjs')
 const q='Nghỉ bù được chuyển tối đa bao nhiêu ngày?'
 const source='Đăng ký trước 03 ngày. Nghỉ bù được chuyển tối đa 07 ngày.'
 const generated='Nghỉ bù được chuyển tối đa 07 ngày nếu đăng ký trước 03 ngày [trang 1].'
 const invoke=(text,answer=generated)=>ask([text],q,'vi',async()=>answer)
 assert.equal((await invoke(source)).answer,'“Nghỉ bù được chuyển tối đa 07 ngày.” [trang 1]')
 assert.equal((await invoke(source+' Nghỉ khác tối đa 08 ngày.')).answer,generated)
 assert.equal((await invoke(source.replace('07','09'))).answer,generated)
})
test('The locked desktop page never requests a manual secret',async t=>{
 const {url}=await fixture(t)
 const page=await (await fetch(url)).text()
 assert.doesNotMatch(page,/type="password"|id="pass"|id="unlock-submit"/)
 assert.match(page,/Ghim\.exe/)
})
