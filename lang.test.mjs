import assert from 'node:assert/strict'
import {once} from 'node:events'
import test from 'node:test'
import {app,retrieve} from './server.mjs'

async function api(t,generate){
 const server=app(':memory:',{generate}).listen(0,'127.0.0.1')
 t.after(()=>server.close())
 await once(server,'listening')
 const base='http://127.0.0.1:'+server.address().port+'/api/docs'
 return (path='',options)=>fetch(base+path,options)
}

async function upload(request,name='Hóa đơn tháng Tư.txt',language='vi',content='Hóa đơn số VN-42. Tổng tiền 420.000 ₫.'){
 const body=new FormData()
 body.append('file',new Blob([content]),name)
 return request('',{method:'POST',body,headers:{'X-Language':language}})
}

function ask(request,id,question,header,lang){
 return request('/'+id+'/ask',{
  method:'POST',headers:{'Content-Type':'application/json','X-Language':header},
  body:JSON.stringify({question,lang})
 })
}

test('Vietnamese and English question prompts retain the exact source text',async t=>{
 const source='Hóa đơn số VN-42. Tổng tiền 420.000 ₫.'
 const prompts=[]
 const request=await api(t,async (instruction,payload)=>{
  prompts.push({instruction,...JSON.parse(payload)})
  return instruction.startsWith('Write')?'Invoice VN-42 [page 1]':'Hóa đơn VN-42 [trang 1]'
 })
 const uploaded=await upload(request)
 assert.equal(uploaded.status,201)
 const {id}=await uploaded.json()
 const doc=await (await request('/'+id)).json()
 assert.equal(doc.name,'Hóa đơn tháng Tư.txt')
 assert.deepEqual(doc.pages,[source])
 const vi=await (await ask(request,id,'Số hóa đơn là gì?','vi')).json()
 const en=await (await ask(request,id,'What is the invoice number?','vi','en')).json()
 assert.match(vi.answer,/Hóa đơn VN-42 \[trang 1\]/)
 assert.match(en.answer,/Invoice VN-42 \[page 1\]/)
 assert.equal(prompts.length,2)
 for(const prompt of prompts)assert.deepEqual(prompt.sources,[{page:1,text:source}])
})

test('Unsupported formats, invalid questions, and unavailable AI use the selected language',async t=>{
 const request=await api(t,async ()=>{throw new Error('AI unavailable')})
 const invalid=await upload(request,'notes.csv','en')
 assert.equal(invalid.status,422)
 assert.match((await invalid.json()).error,/^Supported formats/)
 const {id}=await (await upload(request)).json()
 const empty=await ask(request,id,'  ','en','vi')
 assert.equal(empty.status,400)
 assert.match((await empty.json()).error,/^Câu hỏi/)
 const result=await (await ask(request,id,'Invoice?','en')).json()
 assert.equal(result.fallback,true)
 assert.equal(result.model,'Keyword search')
 assert.equal(result.sources[0].page,1)
 const vi=await (await ask(request,id,'Hóa đơn?','vi')).json()
 assert.equal(vi.model,'Tìm theo từ khóa')
})

test('Retrieval matches Vietnamese accents and common terms across both languages',()=>{
 assert.equal(retrieve(['Phụ lục','Hóa đơn số VN-42.'],'What is the invoice number?')[0].page,2)
 assert.equal(retrieve(['Appendix','Invoice number VN-42.'],'Số hóa đơn là gì?')[0].page,2)
 assert.equal(retrieve(['Phụ lục','Hóa đơn số VN-42.'],'hoa don')[0].page,2)
})
