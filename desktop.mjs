import {createHmac,randomUUID} from 'node:crypto'
import {authorized,readCode} from './privacy.mjs'

export const appPort=process.env.GHIM_ISOLATED==='1'?3188:3187
export function proof(code,challenge){
 return createHmac('sha256',code).update('ghim-server:'+challenge).digest('hex')
}
function sign(code,value){
 return createHmac('sha256',code).update('ghim-launch:'+value).digest('hex')
}
export function ticket(code,now=Date.now()){
 const value=now+'.'+randomUUID()
 return value+'.'+sign(code,value)
}
export function sessions(code){
 const used=new Map(),active=new Map()
 const idle=900000
 function prune(now){
  for(const map of [used,active])for(const [key,end] of map)if(end<=now)map.delete(key)
 }
 return {
  exchange(header,now=Date.now()){
   prune(now)
   const parts=/^Bearer (\d{13})\.([a-f0-9-]{36})\.([a-f0-9]{64})$/.exec(header)
   if(!parts)return
   const [,time,id,mac]=parts
   if(+time>now||now>=+time+30000||used.has(id)||!authorized('Bearer '+mac,sign(code,time+'.'+id)))return
   used.set(id,+time+30000)
   const token=randomUUID()
   active.set('Bearer '+token,now+idle)
   return token
  },
  valid(header,now=Date.now()){
   prune(now)
   if(!active.has(header))return false
   active.set(header,now+idle)
   return true
  },
  revoke:header=>active.delete(header)
 }
}

export async function launchUrl(base,code){
 const challenge=randomUUID()
 const response=await fetch(base+'/status',{headers:{'X-Ghim-Challenge':challenge},redirect:'error',signal:AbortSignal.timeout(1800)})
 if(response.status!==200)throw Error('Unavailable')
 const status=await response.json()
 if(status.app!=='Ghim'||status.locked!==true||!authorized('Bearer '+status.proof,proof(code,challenge)))throw Error('Unverified server')
 return base+'/#launch='+ticket(code)
}
if(import.meta.main){
 try{
  const url=await launchUrl('http://127.0.0.1:'+appPort,readCode())
  if(!process.argv.includes('--check'))console.log(url)
 }catch{process.exitCode=1}
}
