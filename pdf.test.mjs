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
