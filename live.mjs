import {pages} from './corpus.mjs'
process.env.LA_MODEL_PORT='13188'
const {app}=await import('./server.mjs')
import {once} from 'node:events'
const samples=[
 [1,'vi','bill INV-007 hết bn z','1.250.000'],
 [2,'vi','PX-0007 có mấy thùng?','08'],
 [3,'en','How long is the warranty on HD-17A?','18'],
 [4,'vi','Điều 2.1 ứng tối đa bn %?','70'],
 [5,'vi','Điều 2.10 quyết toán mấy ngày?','05'],
 [6,'vi','Khách có được vào phòng máy một mình ko?','không'],
 [7,'en','Điều 7.5: Can visitors enter the archive with an escort?','no'],
 [8,'vi','Điều 8.3 huỷ trước mấy giờ để đc hoàn tiền?','24'],
 [9,'en','Article 8.30: how many hours in advance to exchange tickets?','48'],
 [11,'vi','AT-100 bắt đầu lúc mấy giờ?','14:00'],
 [15,'vi','QC-019 có bao nhiêu mẫu bị loại?','05'],
 [17,'en','SH-004: what is the shipping fee?','90.000']
]
const server=app(':memory:').listen(0,'127.0.0.1')
await once(server,'listening')
const url='http://127.0.0.1:'+server.address().port+'/api/docs'
try{
 for(const [page,lang,question,expected] of samples){
  const body=new FormData()
  body.append('file',new Blob([pages[page-1]]),'demo.txt')
  const {id}=await (await fetch(url,{method:'POST',body})).json()
  const result=await (await fetch(url+'/'+id+'/ask',{method:'POST',body:JSON.stringify({lang,question})})).json()
  console.log(JSON.stringify({page,lang,question,expected,answer:result.answer,model:result.model,excerptCount:result.sources?.length}))
 }
}catch(error){console.error(error.message);process.exitCode=1}finally{server.close();process.exit(process.exitCode||0)}
