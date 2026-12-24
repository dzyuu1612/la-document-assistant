import test from 'node:test'
import assert from 'node:assert/strict'
import {app,retrieve} from './server.mjs'
import {extract} from './extract.mjs'

test('Vietnamese ranking and original page',()=>{
 assert.equal(retrieve(['Phụ lục','Hợp đồng số 123'],'hop dong')[0].page,2)
})
test('Unsupported and empty files',async()=>{
 await assert.rejects(extract('bad.exe',Buffer.from('x')))
 await assert.rejects(extract('empty.txt',Buffer.alloc(0)))
})
test('Upload, retrieve, validate question, delete',async t=>{
 const server=app(':memory:').listen(0,'127.0.0.1')
 t.after(()=>server.close())
 await new Promise(resolve=>server.once('listening',resolve))
 const url='http://127.0.0.1:'+server.address().port+'/api/docs'
 const body=new FormData()
 body.append('file',new Blob(['Hóa đơn 99']),'mẫu.txt')
 const {id}=await (await fetch(url,{method:'POST',body})).json()
 const doc=url+'/'+id
 assert.deepEqual((await (await fetch(doc)).json()).pages,['Hóa đơn 99'])
 assert.equal((await fetch(doc+'/ask',{method:'POST',body:'{}'})).status,400)
 assert.equal((await fetch(doc,{method:'DELETE'})).status,200)
 assert.equal((await fetch(doc)).status,404)
})
