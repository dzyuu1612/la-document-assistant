import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {clarify} from './clarification.mjs'

// This file runs in a separate node:test worker. Use synthetic text only.
process.env.DOC_MODEL='qwen3.5:2b'
const {ask}=await import('./server.mjs')
test('A quoted identifier does not expose a neighbouring record in the answer',async()=>{
 const source='Phiếu xuất VT-003 ghi nhận 17 hộp giấy xanh. Phiếu xuất VT-004 ghi nhận 19 bút mực.'
 const r=await ask([source],'VT003','vi',async()=>source+' [trang 1]')
 assert.match(r.answer,/17 hộp giấy/)
 assert.doesNotMatch(r.answer,/VT-004/)
 assert.match(r.answer,/\[trang 1\]/)
})
test('For an ambiguous limit, quote the short cited policy, including its exception',async()=>{
 const source='Điều 4 — Kho hàng. Ngưỡng cho phép là từ 1 đến 6 độ. Đúng 6 độ vẫn hợp lệ.'
 const r=await ask([source],'Đúng 6 độ có vượt ngưỡng chưa?','vi',async()=> 'Vượt ngưỡng cho phép của kho hàng [trang 1].')
 assert.equal(r.answer,'“'+source+'” [trang 1]')
})
test('Unit from another row cannot override a unique row heading',async()=>{
 const source='Price | Last week | Current\nOil ($/litre) | 9.99 | 12.37\nGrain ($/ton) | 3.33 | 5.12'
 const r=await ask([source],'What is the current price of Oil?','en',async()=> 'Oil costs 12.37 $/ton [page 1].')
 assert.match(r.answer,/12\.37 \$\/litre/)
})
test('Arrival question is about the attendee, not a change of schedule',()=>{
 assert.match(clarify('Hội nghị có được đến sau giờ bắt đầu không?'),/người tham dự/)
})
test('Desktop launcher uses a separate network-restricted profile and no system URL fallback',()=>{
 const src=readFileSync(new URL('./launcher/GhimLauncher.cs',import.meta.url),'utf8')
 assert.doesNotMatch(src,/--host-resolver-rules|--disable-infobars/)
 for(const flag of ['--disable-sync','--disable-extensions','--proxy-bypass-list=127.0.0.1','--proxy-server=http://ghim-blocked.invalid:80','--disable-quic'])assert.ok(src.includes(flag))
 assert.doesNotMatch(src,/FileName\s*=\s*launch\b/)
})

test('Exclusion questions keep the explicit non-requirement in the cited policy',async()=>{
 const source='Hồ sơ xin học bổng chỉ cần bảng điểm. Không yêu cầu chứng chỉ ngoại ngữ.'
 const r=await ask([source],'Hồ sơ xin học bổng thiếu chứng chỉ ngoại ngữ có bị loại không?','vi',async()=> 'Hồ sơ xin học bổng thiếu chứng chỉ ngoại ngữ. [trang 1]')
 assert.match(r.answer,/Không yêu cầu chứng chỉ/)
})

test('A complete deadline comparison is preserved for refund eligibility',async()=>{
 const source='Người mua được hoàn tiền khi hủy trước giờ mở cửa ít nhất 12 giờ.'
 const answer='Hủy sớm 16 giờ không bị từ chối hoàn tiền vì đã đủ 12 giờ [trang 1].'
 const r=await ask([source],'Hủy sớm 16 giờ có bị từ chối hoàn tiền không?','vi',async()=>answer)
 assert.equal(r.answer,answer)
})

import {retrieve} from './retrieval.mjs'
test('Heading search distinguishes unit numbers and keeps physical pages',()=>{
 const pages=['Unit 12: First','Unit 2: Networks']
 assert.deepEqual(retrieve(pages,'What is the title of Unit 2?'),[{page:2,text:pages[1]}])
})
test('A printed contents number is not a chapter length',()=>{
 const rows=retrieve(['Mục lục\nModule 3: Networks 42'],'Module 3 là chủ đề gì?')
 assert.deepEqual(rows,[{page:1,text:'Module 3: Networks'}])
})
test('Find the group size from a short informal question',()=>{
 assert.equal(retrieve(['Danh sách nhóm','Mỗi nhóm 4 sinh viên'],'nhóm mấy sv z')[0].page,2)
})
test('Delivery radius uses the line following the banner',()=>{
 assert.match(retrieve(['FREE SHIP\n5 KM'],'Miễn phí giao hàng trong bán kính bao nhiêu km?')[0].text,/5 KM/)
})
test('Ignore repeated large shared backgrounds only after the first occurrence',async()=>{
 const {majorFigure}=await import('./regions.mjs')
 const {OPS}=await import('pdfjs-dist/legacy/build/pdf.mjs')
 const page={getViewport:()=>({width:800,height:700,transform:[800,0,0,700,0,0]}),
  getOperatorList:async()=>({fnArray:[OPS.paintImageXObject],argsArray:[['g_template',800,700]]})}
 const seen=new Set()
 assert.ok(await majorFigure(page,seen))
 assert.equal(await majorFigure(page,seen),null)
})
test('Keep the printed name when the model only returns romanization',async()=>{
 const source='Lesson\n3\n我叫王明\nMy name is Wang Ming'
 const result=await ask([source],'What is the Chinese name of Wang Ming?','en',async()=> 'Wang Ming [page 1]')
 assert.equal(result.answer,'王明 [page 1]')
})
test('The title keeps its original script and translation',async()=>{
 const result=await ask(['Lesson\n3\n我叫王明\nMy name is Wang Ming'],'What is the title of Lesson 3?','en',async()=> 'Wang Ming [page 1]')
 assert.equal(result.answer,'我叫王明 / My name is Wang Ming [page 1]')
})
