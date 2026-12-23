'use client'
import {useState,useEffect} from 'react'
import {Play,Search,ArrowUpRight,UserRound,Layers3,LogOut} from 'lucide-react'
import {platforms} from './platforms'
import {account} from './account'
export default function Hub(){
 const [q,query]=useState(''),[cat,category]=useState('Semua'),[name,user]=useState(''),[msg,warn]=useState('')
 useEffect(()=>{fetch('/api/account').then(r=>r.json()).then(x=>user(x.username||'')).catch(()=>warn('Akun belum bisa dimuat.'))},[])
 const cards=platforms.filter(p=>(cat==='Semua'||p[2]===cat)&&p.slice(0,3).join(' ').toLowerCase().includes(q.toLowerCase().trim()))
 return <div className="hub">
 <header><a className="logo" href="/"><i><Play size={20} fill="white"/></i>non<span>tuy</span></a>
 <div className="hubAccount">{name?<><span>{name}</span><button className="secondary" onClick={async()=>{try{await account({action:'logout'});location.reload()}catch{warn('Gagal keluar.')}}}><LogOut size={16}/> Keluar</button></>:<a className="login" href="/masuk"><UserRound size={17}/> Masuk</a>}</div></header>
 <main>{msg&&<p>{msg}</p>}<div className="hubIntro"><div><div className="tag"><Layers3 size={18}/> {platforms.length} PLATFORM</div>
 <h1>Mau buka <span>apa?</span></h1></div>
 <label><Search size={19}/><input type="search" aria-label="Cari platform" placeholder="Cari platform..." value={q} onChange={e=>query(e.target.value)}/></label></div>
 <div className="genres">{['Semua',...new Set(platforms.map(p=>p[2]))].map(c=><button key={c} aria-pressed={cat===c} className={cat===c?'primary':'secondary'} onClick={()=>category(c)}>{c}</button>)}</div>
 <div className="choices">{cards.map(([slug,title,,color,desc])=>
 <a href={'/platform/'+slug} key={slug} style={{'--brand':color} as React.CSSProperties}>
 <ArrowUpRight size={20}/><b>{title}</b><small>{desc}</small></a>)}</div>
 {!cards.length&&<p>Platform tidak ditemukan. Coba nama atau kategori lain.</p>}
 <footer>Nontuy · Satu layar, ribuan cerita.</footer></main></div>
}
