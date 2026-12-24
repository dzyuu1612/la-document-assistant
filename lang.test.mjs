import assert from 'node:assert/strict'
import {once} from 'node:events'
import test from 'node:test'
import {app,ask as answerQuestion,retrieve} from './server.mjs'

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

test('Contact lookups distinguish the department phone from an extension in Vietnamese and English',async ()=>{
 const page='Hỗ trợ khách hàng / Customer Support. Tổng đài 1900 5678. Máy lẻ 205.'
 for(const [question,lang,pattern] of [
  ['19005678 là của bộ phận nào?','vi',/Phân biệt số điện thoại của tổng đài và mã máy lẻ/],
  ['Which department owns phone number 1900 5678?','en',/Distinguish the main phone number from an extension/]
 ]){
  const result=await answerQuestion([page],question,lang,async (instruction,payload)=>{
   assert.match(instruction,pattern)
   assert.deepEqual(JSON.parse(payload).sources,[{page:1,text:page}])
   return lang==='vi'?'Bộ phận hỗ trợ khách hàng [trang 1]':'Customer Support [page 1]'
  })
  assert.match(result.answer,lang==='vi'?/hỗ trợ khách hàng/:/Customer Support/)
 }
})

test('An uncited answer across several pages gets one evidence-aware retry',async ()=>{
 const pages=['Kho phụ có nhiệt độ tối đa 14 °C.','Kho lạnh có nhiệt độ tối đa 8 °C.']
 let calls=0
 const result=await answerQuestion(pages,'Kho lạnh có nhiệt độ tối đa bao nhiêu?','vi',async (instruction,payload)=>{
  const {sources}=JSON.parse(payload)
  assert.equal(sources[0].page,2)
  if(++calls===1){
   assert.equal(sources.length,2)
   return 'Tối đa 8 °C'
  }
  assert.deepEqual(sources,[{page:2,text:pages[1]}])
  assert.match(instruction,/Kiểm tra đoạn \[trang 2\]/)
  return 'Tối đa 8 °C'
 })
 assert.equal(calls,2)
 assert.equal(result.answer,'Tối đa 8 °C [trang 2]')
})

test('A direct source can replace a citation to a related policy',async ()=>{
 const pages=[
  'Giao tiêu chuẩn miễn phí từ 500.000 đồng, ưu đãi không áp dụng cho hỏa tốc.',
  'Giao hỏa tốc nội thành có phí 90.000 đồng. Đơn hỏa tốc không được miễn phí.'
 ]
 let calls=0
 const result=await answerQuestion(pages,'Phí hỏa tốc nội thành có được miễn không?','vi',async (instruction,payload)=>{
  assert.equal(JSON.parse(payload).sources[0].page,2)
  if(++calls===1)return 'Giao hỏa tốc không được miễn phí [trang 1].'
  assert.match(instruction,/\[trang 2\]/)
  return 'Giao hỏa tốc không được miễn phí [trang 2].'
 })
 assert.equal(result.answer,'Giao hỏa tốc không được miễn phí [trang 2].')
})

test('A revision with an invalid citation cannot override a cited answer',async ()=>{
 let calls=0
 const result=await answerQuestion(
  ['Standard delivery can be free.','Express delivery has a fixed fee.'],
  'What is the express delivery fee?','en',
  async (_,payload)=>{
   const {sources}=JSON.parse(payload)
   if(++calls===1){
    assert.equal(sources.length,2)
    return 'There is a delivery fee [page '+sources[1].page+'].'
   }
   assert.equal(sources.length,1)
   return 'The fee is $90 [page 99].'
  }
 )
 assert.equal(calls,2)
 assert.match(result.answer,/^There is a delivery fee/)
})

test('The review can report missing evidence without injecting a citation',async ()=>{
 let calls=0
 const result=await answerQuestion(
  ['The archive accepts visitors on Monday.','The archive opens at 9 am.'],
  'Does the archive charge admission?','en',
  async (instruction)=>{
   if(++calls===1)return 'Admission is free.'
   assert.match(instruction,/return exactly \[NO_SUPPORT\]/)
   return '[NO_SUPPORT]'
  }
 )
 assert.equal(calls,2)
 assert.equal(result.fallback,true)
 assert.doesNotMatch(result.answer,/Admission is free|\[page \d+\]/)
})
