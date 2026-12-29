import test from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas} from '@napi-rs/canvas'
import {PDFDocument} from 'pdf-lib'
import {extract} from './extract.mjs'
import {ask,retrieve} from './server.mjs'
import {clarify} from './clarification.mjs'

async function fixture(mode){
 const pdf=await PDFDocument.create()
 const page=pdf.addPage([600,800])
 const canvas=createCanvas(900,600)
 const c=canvas.getContext('2d')
 c.fillStyle='white';c.fillRect(0,0,900,600)
 c.fillStyle='black';c.font='48px Arial';c.fillText('Batch 083 / 2024',60,85)
 const png=await pdf.embedPng(canvas.toBuffer('image/png'))
 const w=mode==='logo'?50:540
 page.drawImage(png,{x:24,y:340,width:w,height:w*2/3})
 if(mode!=='scan')page.drawText('Report heading',{x:40,y:730,size:14})
 return Buffer.from(await pdf.save())
}
test('Hybrid PDF retains both the visible text and the table in the large image',async()=>{
 const calls=[]
 const pages=await extract('mix.pdf',await fixture('mix'),async (image,kind)=>{
  assert.ok(image.length>1000)
  calls.push(kind)
  return 'Batch | Cost | Tax\n083 | 51.12 | 4.10'
 })
 assert.deepEqual(calls,['figure'])
 assert.match(pages[0],/Report heading/)
 assert.match(pages[0],/51\.12/)
})
test('Small logo is not treated as an OCR page',async()=>{
 const pages=await extract('logo.pdf',await fixture('logo'),async()=>assert.fail())
 assert.deepEqual(pages,['Report heading'])
})
test('Enlarged header keeps serial suffix, flags disagreement and preserves leading zeros',async()=>{
 const pages=await extract('header.pdf',await fixture('scan'),async (_,kind)=>kind==='scan'?'Số: 0B3/QĐ-UBND\nNội dung':'083')
 assert.match(pages[0],/^Số: 083\/QĐ-UBND \[OCR:/)
 assert.match(pages[0],/Nội dung/)
})
test('Dates and weekday names remain distinct from ordinal working days',()=>{
 assert.match(clarify('ngày làm việc thứ sáu'),/thứ 6/)
 assert.equal(clarify('hẹn vào thứ sáu'),'hẹn vào thứ sáu')
 assert.match(clarify('lần thứ hai'),/thứ 2/)
})
test('Short table with many rows is not split from its header',()=>{
 const page='SKU | Name | Cost\n'+Array.from({length:75},(_,i)=>'CODE-'+i+' | Towel | 138').join('\n')
 const [r]=retrieve([page],'CODE-74')
 assert.equal(r.text,page)
})
test('One unique source page can supply a missing citation',async()=>{
 const r=await ask(['Phiếu nhập AB-003.'],'AB-003','vi',async()=> 'Phiếu nhập.')
 assert.match(r.answer,/\[trang 1\]/)
})

import {tableText} from './tables.mjs'
test('Rotated tables preserve adjacent amounts and currencies without absorbing the method',()=>{
 const items=[]
 const page={getViewport:()=>({convertToViewportPoint:(y,x)=>[x,y]})}
 const line=(y,values)=>values.forEach((str,i)=>items.push({str,transform:[0,1,-1,0,y,20+100*i],width:35}))
 line(12,['Serial','Description','Method','Supplier','Amount','Currency'])
 line(24,['1','Chairs','ICB','Oak','120','USD'])
 line(36,['2','Desks','NCB','Acme','910','JPY'])
 line(46,['','','','','10','USD'])
 line(58,['3','Shelves','ICB','Pine','420','GBP'])
 const result=tableText(page,items.reverse())
 assert.match(result,/NCB \| Acme \| 910 \/ 10 \| JPY \/ USD/)
 assert.match(result,/3 \| Shelves/)
})
test('Long tables retain headings and the matching row, duplicate pages do not fill results',()=>{
 const lines=['Serial | Name | Supplier | Amount | Currency']
 for(let i=0;i<110;i++)lines.push(i+' | Monitor | Firm '+i+' | 225 | EUR')
 lines[82]='81 | Camera | Redwood | 150 | USD'
 const page=lines.join('\n')
 const sources=retrieve([page,page],'Which supplier sold the camera?')
 assert.match(sources[0].text,/Serial.*Currency\n81 \| Camera/)
 assert.equal(sources.length,1)
})

test('Financial series tie each value to its own period',()=>{
 const page=['Daily prices','W/E 01/12 | Last Week | Year Ago | Report',
   ...Array.from({length:100},(_,i)=>'Commodity '+i+' | 5.25 | 3.15 | 2.90 | Link')].join('\n')
 const [source]=retrieve([page],'What was the last week price for commodity 55?')
 assert.match(source.text,/Commodity 55 \| W\/E 01\/12: 5.25 \| Last Week: 3.15 \| Year Ago: 2.90/)
})

test('Numbered tables keep the selected heading, reporting note and rows together',()=>{
 const table=n=>['Table '+n+'. Annual data','Reported by '+(100+n)+' offices','Name | Total | Local | Other',
   ...Array.from({length:32},(_,i)=>'Product '+i+' . . . . . . | '+(n*100+i)+' | 3 | 1')].join('\n')
 const sources=retrieve([table(7)+'\n'+table(8)],'What is the total for product 23 in Table 8?')
 assert.match(sources[0].text,/Product 23\s+\| 823/)
 for(const source of sources){
  assert.match(source.text,/Table 8.*\nReported by 108 offices/)
  assert.doesNotMatch(source.text,/Table 7/)
 }
})

test('Do not invent an ISO currency suffix when a table provides bare figures',async()=>{
 const generate=async()=> 'Price was 41.25 USD [page 1].'
 const table='Product | Price | Last month\nCoffee | 41.25 | 30.15'
 const bare=await ask([table],'Coffee price?','en',generate)
 assert.equal(bare.answer,'Price was 41.25 [page 1].')
 const stated=await ask([table+' USD'],'Coffee price?','en',generate)
 assert.equal(stated.answer,'Price was 41.25 USD [page 1].')
})

test('A single deadline is quoted only when supported by its cited source',async()=>{
 const page='Nộp hồ sơ trước ngày 15 tháng\n8 năm 2027.'
 const q='Nộp hồ sơ trước ngày nào?'
 const result=await ask([page],q,'vi',async()=> 'Nộp hồ sơ xét tuyển trước ngày 15 tháng 8 năm 2027 [trang 1].')
 assert.equal(result.answer,'Trước ngày 15 tháng 8 năm 2027 [trang 1]')
 const answer='Không rõ có phải trước ngày 16 tháng 8 năm 2027 [trang 1].'
 assert.equal((await ask([page],q,'vi',async()=>answer)).answer,answer)
})

test('Thin scan gets one full-size retry and keeps the more complete reading',async()=>{
 const widths=[]
 const pages=await extract('scan.pdf',await fixture('scan'),async image=>{
  widths.push(image.readUInt32BE(16))
  return widths.length===1?'Title':'Title and details'
 })
 assert.equal(pages[0],'Title and details')
 assert.equal(widths.length,2)
 assert.ok(widths[1]>widths[0])
})

test('Scan reimport copies encrypted rows only within one live session',async t=>{
 const {app}=await import('./server.mjs')
 const {ticket}=await import('./desktop.mjs')
 const {once}=await import('node:events')
 let calls=0
 const server=app(':memory:',{accessCode:'test',generate:async()=>{calls++;return 'An OCR paragraph with enough text to avoid the full resolution retry.'}}).listen(0,'127.0.0.1')
 await once(server,'listening')
 t.after(()=>server.close())
 const base='http://127.0.0.1:'+server.address().port+'/api/'
 const headers=async()=>({Authorization:'Bearer '+(await (await fetch(base+'session',{method:'POST',headers:{Authorization:'Bearer '+ticket('test')}})).json()).token})
 const a=await headers(),b=await headers()
 const pdf=await fixture('scan')
 async function upload(headers,name){
  const body=new FormData()
  body.append('file',new Blob([pdf]),name)
  const r=await fetch(base+'docs',{method:'POST',headers,body})
  assert.equal(r.status,201)
  return r.json()
 }
 const first=await upload(a,'one.pdf')
 const copy=await upload(a,'two.pdf')
 assert.equal(copy.reused,true)
 assert.notEqual(first.id,copy.id)
 assert.equal(calls,1)
 await fetch(base+'docs/'+copy.id,{method:'DELETE',headers:a})
 await upload(a,'three.pdf')
 assert.equal(calls,2)
 await upload(b,'other.pdf')
 assert.equal(calls,3)
})

test('A bare clause number prefers a labelled section over an unrelated clock time',()=>{
 const docs=['Desk opens at 08:30.', 'Điều 8.3. Refunds.', 'Điều 8.30. Exchange policy.']
 assert.deepEqual(retrieve(docs,'8.30').map(r=>r.page),[3])
 assert.equal(retrieve(['Price 8.30 USD'],'8.30')[0].page,1)
})

test('A lead time for one topic is rechecked without the unrelated deadline',async()=>{
 const pages=['Phép năm. Đơn xin nghỉ phải gửi trước 03 ngày làm việc.',
  'Tạm ứng công tác. Gửi trước 2 ngày làm việc.']
 let calls=0
 const result=await ask(pages,'Annual leave gửi request trước mấy ngày?','vi',async(_,payload)=>{
  calls++
  if(calls===1)return 'Phép năm trước 03 ngày [trang 1]. Tạm ứng trước 2 ngày [trang 2].'
  assert.deepEqual(JSON.parse(payload).sources.map(s=>s.page),[1])
  return 'Trước 03 ngày làm việc [trang 1].'
 })
 assert.equal(calls,2)
 assert.equal(result.answer,'Trước 03 ngày làm việc [trang 1].')
})

test('Search reaches the last page of a PDF longer than 200 pages',async()=>{
 const pdf=await PDFDocument.create()
 for(let i=1;i<=205;i++)pdf.addPage().drawText(i===205?'Reference AB-9352':'Overview '+i)
 const pages=await extract('long.pdf',await pdf.save())
 assert.equal(pages.length,205)
 assert.equal(retrieve(pages,'AB-9352')[0].page,205)
})
test('Large uploads are restricted to PDF and DOCX',async()=>{
 const {uploadLimit}=await import('./extract.mjs')
 for(const name of ['book.PDF','book.docx'])assert.equal(uploadLimit(name),64*1024**2)
 for(const name of ['a.pdf.png','image.jpeg','a.txt'])assert.equal(uploadLimit(name),15*1024**2)
})
