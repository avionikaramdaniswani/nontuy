'use client'
import {useState} from 'react'
export async function account(payload:object){
 const res=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
 const result=await res.json()
 if(!res.ok)throw Error(result.error||'Permintaan gagal.')
 return result
}
export default function Account({name}:{name:string}){
 const [signup,mode]=useState(false),[error,warn]=useState(''),[busy,wait]=useState(false)
 return <form onSubmit={async e=>{
 e.preventDefault()
 const fields=Object.fromEntries(new FormData(e.currentTarget))
 wait(true);warn('')
 try{await account({...fields,action:name?'logout':signup?'register':'login'});location.reload()}
 catch(err){warn(err instanceof Error?err.message:'Coba lagi nanti.');wait(false)}
 }}>
 <h2>{name?'Hai, '+name:signup?'Buat akun':'Masuk ke Nontuy'}</h2>
 {!name&&<><p>{signup?'Simpan daftar dan lanjutkan tontonan di perangkat lain.':'Masuk untuk menonton dan menyimpan progresmu.'}</p>
 {signup&&<label>Email<input autoComplete="email" type="email" name="email" required/></label>}
 <label>{signup?'Username':'Username atau email'}<input name="username" autoComplete="username" required maxLength={signup?30:254}/></label>
 <label>Password<input type="password" name="password" required autoComplete={signup?'new-password':'current-password'} minLength={8} maxLength={128} placeholder="Minimal 8 karakter"/></label>
 {signup&&<label>Konfirmasi password<input type="password" name="confirm" autoComplete="new-password" required/></label>}</>}
 {error&&<p role="alert">{error}</p>}
 <button disabled={busy} className="primary">{busy?'Memproses…':name?'Keluar':signup?'Daftar':'Masuk'}</button>
 {!name&&<button type="button" className="switch" onClick={()=>{mode(!signup);warn('')}}>{signup?'Sudah punya akun? Masuk':'Belum punya akun? Daftar'}</button>}
 </form>
}
