import {Dpapi} from '@primno/dpapi'
import {timingSafeEqual} from 'node:crypto'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {homedir} from 'node:os'
import helmet from 'helmet'

export const directory=join(process.env.LOCALAPPDATA||homedir(),'DocViet')
const codePath=join(directory,'access.bin')
export const protect=value=>Buffer.from(Dpapi.protectData(Buffer.from(value,'utf8'),null,'CurrentUser'))
export const reveal=value=>Buffer.from(Dpapi.unprotectData(value,null,'CurrentUser')).toString('utf8')
export function createCode(code){
 mkdirSync(directory,{recursive:true})

 writeFileSync(codePath,protect(code))
 return code
}
if(import.meta.main)console.log('Ma mo khoa / Unlock code: '+reveal(readFileSync(codePath)))

export function authorized(header,code){
 if(!code)return false
 const expected=Buffer.from('Bearer '+code)
 const actual=Buffer.from(header||'')
 return actual.length===expected.length && timingSafeEqual(expected,actual)
}

// Upgrade local legacy rows atomically. No document values go into logs.
export function migrate(db){
 db.exec('BEGIN IMMEDIATE')
 try{
  const update=db.prepare('UPDATE docs SET name=?, pages=? WHERE id=?')
  const read=db.prepare('SELECT name,pages FROM docs WHERE id=?')
  for(const {id} of db.prepare("SELECT id FROM docs WHERE typeof(name)='text'").all()){
   const row=read.get(id)
   JSON.parse(row.pages)
   update.run(protect(row.name),protect(row.pages),id)
   const saved=read.get(id)
   if(reveal(saved.name)!==row.name||reveal(saved.pages)!==row.pages)throw Error('Migration check failed')
  }
  db.exec('COMMIT')
 }catch(error){db.exec('ROLLBACK');throw error}
}

export const headers=helmet({
 strictTransportSecurity:false,
 contentSecurityPolicy:{useDefaults:false,directives:{
  defaultSrc:["'none'"],scriptSrc:["'self'"],styleSrc:["'self'"],connectSrc:["'self'"],
  imgSrc:["'self'",'data:'],objectSrc:["'none'"],frameAncestors:["'none'"],baseUri:["'none'"],formAction:["'self'"]
 }},
 frameguard:{action:'deny'}
})
