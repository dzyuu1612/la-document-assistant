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
 for(const flag of ['--disable-sync','--disable-extensions','--proxy-bypass-list=127.0.0.1','--host-resolver-rules','--disable-quic'])assert.ok(src.includes(flag))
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
