import postgres from 'postgres'
import {cookies} from 'next/headers'
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
type Query=(sql:string,args?:any[])=>Promise<any[]>
const globalDB=globalThis as typeof globalThis & {nontuy?:Promise<Query>}
async function connect():Promise<Query>{
 if(process.env.NONTUY_TEST==='memory'){
 const {PGlite}=await import('@electric-sql/pglite')
 const db=new PGlite()
 await db.exec(await readFile('schema.sql','utf8'))
 return async (sql,args)=>(await db.query(sql,args)).rows
 }
 const url=process.env.DATABASE_URL
 if(!url)throw Error('DATABASE_URL')
 const db=postgres(url,{ssl:{ca:await readFile('supabase-ca.crt','utf8'),rejectUnauthorized:true},prepare:false,max:4,connect_timeout:10})
 return async (sql,args)=>db.unsafe(sql,args)
}
export async function query(sql:string,args:any[]=[]){
 const run=await(globalDB.nontuy??=connect())
 return run(sql,args)
}
export function digest(value:string){return createHash('sha256').update(value).digest('hex')}
export async function session(){
 const token=(await cookies()).get('nontuy_sid')?.value
 if(!token)return null
 return (await query('SELECT u.id,u.username,u.library FROM public.nontuy_session s JOIN public."user" u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>now()',[digest(token)]))[0]||null
}

