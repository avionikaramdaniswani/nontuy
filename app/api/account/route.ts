import {hash,verify} from '@node-rs/argon2'
import {randomBytes} from 'node:crypto'
import {cookies} from 'next/headers'
import {session,digest,query} from '../../db'
const reply=(data:object,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
const fail=(error:string,status=400)=>reply({error},status)
const unavailable=()=>fail('Koneksi database belum siap. Coba lagi nanti.',503)
export async function GET(){
 try{const u=await session();return reply(u?{username:u.username,library:u.library}:{username:''})}catch{return unavailable()}
}
const attempts=new Map<string,number[]>()
function limited(key:string,max:number){
 const now=Date.now(),recent=(attempts.get(key)||[]).filter(t=>now-t<60000)
 if(recent.length>=max)return true
 attempts.set(key,[...recent,now]);return false
}
export async function POST(req:Request){
 if(req.headers.get('origin')!==new URL(req.url).protocol+'//'+req.headers.get('host')||!req.headers.get('content-type')?.startsWith('application/json'))return fail('Permintaan ditolak.',403)
 if(Number(req.headers.get('content-length'))>100000)return fail('Data terlalu besar.')
 const body=await req.json().catch(()=>null)
 if(!body)return fail('Permintaan tidak valid.')
 const jar=await cookies(),previous=jar.get('nontuy_sid')?.value
 try{
 if(body.action==='logout'){
 if(previous)await query('DELETE FROM public.nontuy_session WHERE token_hash=$1',[digest(previous)])
 jar.delete('nontuy_sid');return reply({ok:true})
 }
 if(body.action==='save'){
 const u=await session()
 if(!u)return fail('Silakan masuk lagi.',401)
 const lib=body.library
 if(!Array.isArray(lib?.saved)||!lib.saved.every((v:unknown)=>typeof v==='string')||!lib.time||typeof lib.time!=='object'||!Object.values(lib.time).every(Number.isSafeInteger)||JSON.stringify(lib).length>90000)return fail('Koleksi tidak valid.')
 await query('UPDATE public."user" SET library=$1::jsonb WHERE id=$2',[JSON.stringify(lib),u.id])
 return reply({ok:true})
 }
 const register=body.action==='register'
 if(!register&&body.action!=='login')return fail('Aksi tidak dikenal.')
 const name=String(body.username||'').trim().toLowerCase(),email=String(body.email||'').trim().toLowerCase(),pwd=body.password
 if(!name||name.length>254||typeof pwd!=='string'||!pwd||pwd.length>128)return fail('Periksa data yang kamu isi.')
 if(limited('global',120)||limited('id:'+name,10))return fail('Terlalu banyak percobaan. Tunggu satu menit.',429)
 const settings={memoryCost:19456,timeCost:2,parallelism:1}
 let u
 if(register){
 if(!/^[a-z0-9_.]{3,30}$/.test(name))return fail('Username harus 3–30 huruf, angka, titik atau garis bawah.')
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)||email.length>254)return fail('Email tidak valid.')
 if(pwd.length<8||pwd!==body.confirm)return fail('Gunakan minimal 8 karakter dan pastikan kedua password sama.')
 ;[u]=await query('INSERT INTO public."user"(username,email,password_hash) VALUES ($1,$2,$3) RETURNING id,username',[name,email,await hash(pwd,settings)])
 }else{
 ;[u]=await query('SELECT id,username,password_hash FROM public."user" WHERE username=$1 OR email=$1',[name])
 if(!u)await hash(pwd,settings)
 if(!u||!await verify(u.password_hash,pwd))return fail('Username, email, atau password salah.',401)
 }
 const token=randomBytes(32).toString('hex')
 await query('DELETE FROM public.nontuy_session WHERE expires_at<=now() OR token_hash=$1',[digest(previous||'')])
 await query("INSERT INTO public.nontuy_session VALUES ($1,$2,now()+interval '7 days')",[digest(token),u.id])
 jar.set('nontuy_sid',token,{httpOnly:true,sameSite:'lax',secure:new URL(req.url).protocol==='https:'||process.env.COOKIE_SECURE==='true',path:'/',maxAge:604800})
 return reply({username:u.username})
 }catch(e:any){if(e.code==='23505')return fail('Username atau email sudah digunakan.',409);return unavailable()}
}
