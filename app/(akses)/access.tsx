'use client'
import Link from 'next/link'
import {usePathname,useSearchParams} from 'next/navigation'
import {useEffect,useState,useRef} from 'react'
import {Play,ArrowLeft,ArrowRight,UserRound,Mail,LockKeyhole,Eye,EyeOff,LoaderCircle} from 'lucide-react'
import {account} from '../account'

export default function Access({posters}:{posters:string[]}){
 const signup=usePathname()==='/daftar'
 const next=useSearchParams().get('next')||'/'
 const back=/^\/(?:film|platform)\/[\w-]{1,360}$/.test(next)?next:'/'
 const suffix=back==='/'?'':'?next='+encodeURIComponent(back)
 const [busy,wait]=useState(false),[error,warn]=useState(''),[show,reveal]=useState(false)
 const form=useRef<HTMLFormElement>(null)
 useEffect(()=>{
  warn('');reveal(false);form.current?.reset()
 },[signup])
 const change=(register:boolean)=> <Link aria-current={signup===register?'page':undefined}
  href={(register?'/daftar':'/masuk')+suffix} scroll={false}
  onClick={e=>{if(busy)e.preventDefault()}}>{register?'Daftar':'Masuk'}</Link>
 return <main className={'access'+(signup?' join':'')}>
  <div className="cinema">
   <Link className="logo" href="/"><i><Play size={20} fill="white"/></i>non<span>tuy</span></Link>
   <div className="fan" aria-hidden="true">{posters.slice(0,3).map((src,i)=>
    <div className="sleeve" key={i}><img src={src} alt=""/><img src={posters[i+3]||src} alt=""/></div>)}</div>
   <div className="pitch"><h2>Satu layar.<br/><em>Ribuan cerita.</em></h2>
   <p>Simpan favoritmu dan lanjutkan dari episode terakhir.</p></div>
  </div>
  <div className="entry">
   <Link className="return" href={back}><ArrowLeft size={16}/>{back==='/'?'Beranda':'Kembali'}</Link>
   <form ref={form} onSubmit={async e=>{
    e.preventDefault()
    if(busy)return
    const fields=Object.fromEntries(new FormData(e.currentTarget))
    if(signup&&fields.confirm!==fields.password){warn('Konfirmasi password belum cocok.');return}
    wait(true);warn('')
    try{await account({...fields,action:signup?'register':'login'});location.replace(back)}
    catch(err){warn(err instanceof Error?err.message:'Coba lagi nanti.');wait(false)}
   }}>
    <div className="rail">{change(false)}{change(true)}</div>
    <div className="intro" key={String(signup)}>
     <h1>{signup?'Buat akun':'Selamat datang'}</h1>
     <p>{signup?'Daftar untuk mulai menonton di Nontuy.':'Masuk untuk melanjutkan tontonanmu.'}</p>
    </div>
    <label>{signup?'Username':'Username atau email'}
     <span><UserRound/><input name="username" autoComplete="username" required maxLength={signup?30:254} placeholder={signup?'Pilih username':'Username atau email kamu'}/></span>
    </label>
    <div className="expand" inert={!signup}><div><label>Email
     <span><Mail/><input name="email" type="email" autoComplete="email" required disabled={!signup} placeholder="nama@email.com"/></span>
    </label></div></div>
    <label>Password
     <span><LockKeyhole/><input type={show?'text':'password'} name="password" autoComplete={signup?'new-password':'current-password'} minLength={8} maxLength={128} required placeholder={signup?'Minimal 8 karakter':'Masukkan password'}/>
     <button type="button" aria-label={show?'Sembunyikan password':'Tampilkan password'} aria-pressed={show} onClick={()=>reveal(!show)}>{show?<EyeOff/>:<Eye/>}</button></span>
    </label>
    <div className="expand" inert={!signup}><div><label>Konfirmasi password
     <span><LockKeyhole/><input name="confirm" type={show?'text':'password'} required disabled={!signup} maxLength={128} autoComplete="new-password" placeholder="Ulangi password"/></span>
    </label></div></div>
    {error&&<p role="alert">{error}</p>}
    <button className="primary" disabled={busy}>{busy?<>Memproses <LoaderCircle className="spin"/></>:<>{signup?'Daftar':'Masuk'} <ArrowRight size={19}/></>}</button>
    <div className="other">{signup?'Sudah punya akun? ':'Belum punya akun? '}{change(!signup)}</div>
   </form>
  </div>
 </main>
}
