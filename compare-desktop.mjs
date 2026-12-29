import fs from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {cases} from './corpus.mjs'
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const rubric=read('rubric.json')
const targets=cases.map((c,i)=>({...c,expected:rubric[i]})).concat(read('fresh-pdf.json'))
const marks=read('eval/history/desktop-review.json')
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const stats=[]
function report(m){
 const all=[140,26].flatMap(n=>{
  const rows=fs.readFileSync('eval/history/desktop-'+m+'-'+n+'.jsonl','utf8').trim().split(/\r?\n/).map(JSON.parse).sort((a,b)=>a.id-b.id)
  assert.equal(rows.length,n)
  return rows.map((r,i)=>{assert.equal(i+1,r.id);return r})
 })
 const digest=createHash('sha256').update(JSON.stringify(all)).digest('hex')
 assert.equal(digest,marks.hash[m],'Results changed. Review the answers again before assigning marks.')
 const out=all.map((r,i)=>{
  assert.equal(r.model,'qwen3.5:'+m)
  assert.equal(r.q,targets[i].q)
  assert.equal(r.page,targets[i].page)
  const pages=[...r.answer.matchAll(/\[(?:trang|page)\s+(\d+)\]/giu)].map(a=>Number(a[1]))
  const valid=pages.length>0&&pages.every(x=>x===r.page&&r.sourcePages.includes(x))
  const reason=marks[m][i+1]
  return {...r,valid,reason}
 })
 const median=a=>{a.sort((a,b)=>a-b);return (a[Math.floor(a.length/2)]+a[Math.floor((a.length-1)/2)])/2}
 const times=a=>median(a.map(r=>r.ms))
 const pdf=out.slice(140),scans=pdf.filter(r=>/^(nom-vn|OCRmyPDF)/.test(r.file))
 const summary={quoted:out.filter(r=>r.answer.startsWith('“')).length,model:m,total:out.length,content:out.filter(r=>!r.reason).length,top:out.filter(r=>r.sourcePages[0]===r.page).length,pages:out.filter(r=>r.valid).length,both:out.filter(r=>r.valid&&!r.reason).length,median:times(out),legacy:times(out.slice(0,140)),pdf:times(pdf),scan:times(scans),import:median([...new Map(scans.map(r=>[r.file,r.loadMs])).values()]),repeat:median(pdf.map(r=>r.repeatMs)),invalidPages:out.flatMap((r,i)=>r.valid?[]:[i+1])}
 stats.push(summary)
 console.log(summary)
 return out
}
const a=report('2b'),b=report('4b')
const cell=r=>'<td><div>'+esc(r.answer)+'</div><small>'+r.ms+' ms · '+(r.valid?'Đúng trang':'Sai hoặc thừa trang')+'</small>'+(r.reason?'<p>'+esc(r.reason)+'</p>':'')+'</td>'
const html='<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Ghim · 166 câu</title><style>body{max-width:1350px;margin:3% auto;padding:0 18px;color:#192e35;font:16px/1.52 system-ui}table{border-collapse:collapse;width:100%;min-width:860px}td,th{text-align:left;vertical-align:top;padding:16px;border-bottom:1px solid #cad6da;width:33%}th{background:#183942;color:white;position:sticky;top:0}td div{white-space:pre-wrap;overflow-wrap:anywhere}small{display:block;color:#386761;margin-top:8px}td p{color:#9c3418}tr.issue{background:#fff4e7}aside{display:flex;flex-wrap:wrap;gap:8px 24px;color:#194946}aside p{border-left:3px solid #207765;padding:8px 14px;background:#edf7f4}body:has(input:checked) tr.good{display:none}label{display:block;margin:20px 0}section{overflow:auto;max-height:76vh}</style><h1>Ghim · Đối chiếu 166 câu</h1><div>140 câu trên văn bản và 26 câu trên PDF. Các ô màu cam cần xem lại. Thời gian tính bằng mili giây. Nội dung do Codex đối chiếu theo ý chính. Dẫn trang được kiểm tra tự động. Kết quả bao gồm bước trích nguyên văn và kiểm tra đơn vị của Ghim.</div><aside>'+stats.map(s=>'<p><b>'+s.model.toUpperCase()+'</b> · Đạt nội dung '+s.content+'/166 · Đúng trang '+s.pages+'/166 · Trung vị hỏi đáp PDF '+s.pdf+' ms · Trung vị nhập scan '+s.import+' ms</p>').join('')+'</aside><label><input type="checkbox"> Chỉ hiện câu cần xem lại</label><section><table><thead><tr><th>Câu hỏi và đáp án tham chiếu</th><th>Qwen3.5 2B</th><th>Qwen3.5 4B</th></tr></thead><tbody>'+targets.map((t,i)=>'<tr class="'+([a[i],b[i]].every(r=>r.valid&&!r.reason)?'good':'issue')+'"><td><b>'+(i+1)+' · '+esc(t.q)+'</b><small>'+esc(t.expected)+' · Trang '+t.page+'</small></td>'+cell(a[i])+cell(b[i])+'</tr>').join('')+'</tbody></table></section></html>'
fs.writeFileSync('compare166.html',html)
