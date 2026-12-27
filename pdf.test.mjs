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
