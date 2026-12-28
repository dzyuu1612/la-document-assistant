import {Dpapi} from '@primno/dpapi'
import {timingSafeEqual} from 'node:crypto'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {homedir} from 'node:os'
import helmet from 'helmet'

export const directory=join(process.env.LOCALAPPDATA||homedir(),process.env.GHIM_ISOLATED==='1'?'Ghim-Sandbox':'DocViet')
const codePath=join(directory,'access.bin')
export const protect=value=>Buffer.from(Dpapi.protectData(Buffer.from(value,'utf8'),null,'CurrentUser'))
export const reveal=value=>Buffer.from(Dpapi.unprotectData(value,null,'CurrentUser')).toString('utf8')
export function createCode(code){
 mkdirSync(directory,{recursive:true})

 writeFileSync(codePath,protect(code))
 return code
}
export const readCode=()=>reveal(readFileSync(codePath))
if(import.meta.main)console.log('Ma mo khoa / Unlock code: '+readCode())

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

const SCHEMA_ID=1551567714
const SCHEMA_META={
 s1:Buffer.from('01d857608949d2b075d7456ee13566b0482622d56aa330bee7f439f2f0e814ef25bacad4334b664362a4c98fd4671368b461f60d3bf11658e3befdb1d2469ec3adbcac4600a0ab7a18e5e872d70e8b9bfa','hex'),
 s2:Buffer.from('24ef293ebbf4636eb5cc855f9af904feff5290d887491697bbaed622c1c64406653f442abd5ede0a47bbf0a524a7e1c345fe949aae4f6c5ab7f6c47a44340609','hex')
}
export function initMeta(db){
 db.exec('PRAGMA application_id='+SCHEMA_ID+'; CREATE TABLE IF NOT EXISTS _meta(k TEXT PRIMARY KEY,v BLOB)')
 const put=db.prepare('INSERT OR IGNORE INTO _meta(k,v) VALUES(?,?)')
 put.run('s1',SCHEMA_META.s1)
 put.run('s2',SCHEMA_META.s2)
}

export const headers=helmet({
 strictTransportSecurity:false,
 contentSecurityPolicy:{useDefaults:false,directives:{
  defaultSrc:["'none'"],scriptSrc:["'self'"],styleSrc:["'self'"],fontSrc:["'self'"],connectSrc:["'self'"],
  imgSrc:["'self'",'data:'],objectSrc:["'none'"],frameAncestors:["'none'"],baseUri:["'none'"],formAction:["'self'"]
 }},
 frameguard:{action:'deny'}
})
