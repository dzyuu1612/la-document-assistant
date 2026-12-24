import {pages,cases} from './corpus.mjs'
import {retrieve} from './retrieval.mjs'
import assert from 'node:assert/strict'
const variants={
 upper:q=>q.toUpperCase(),
 plain:q=>q.normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d').replaceAll('Đ','D'),
 decomposed:q=>q.normalize('NFD'),
 spacing:q=>'   '+q.replace(/\s+/gu,'   ')+'   ',
 noisy:q=>'🤔 … '+q+' ?!! 😅',
 polite:q=>'Ad ơi, '+q+' cho mình biết với ạ'
}
for(const [group,change] of Object.entries(variants)){
 let top1=0,top5=0
 for(const {page,q} of cases){
  const result=retrieve(pages,change(q))
  assert.ok(result.length<=5)
  for(const s of result)assert.ok(pages[s.page-1].includes(s.text))
  if(result[0]?.page===page)top1++
  if(result.some(s=>s.page===page))top5++
 }
 console.log(group,cases.length,top1,top5)
}
