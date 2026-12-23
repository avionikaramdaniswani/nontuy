'use client'
import Drama from './drama'
import {useEffect,useState,useRef} from 'react'
import {Play,Bookmark,Search,X,ChevronLeft,ChevronRight,Check,Clapperboard,UserRound} from 'lucide-react'
import {account} from './account'
import Link from 'next/link'
import type {Film} from './catalog'
type Library={saved:string[],time:Record<string,number>}
const empty:Library={saved:[],time:{}}
function Player({id,start,save}:{id:string,start:number,save:(t:number)=>void}){
 const root=useRef<HTMLDivElement>(null)
 useEffect(()=>{
 const box=root.current!
 const el=document.createElement('div')
 box.append(el)
 if(!document.querySelector('#yt-api')){
 const script=document.createElement('script')
 script.id='yt-api';script.src='https://www.youtube.com/iframe_api';document.head.append(script)
 }
 let player:any,ended=false
 const init=setInterval(()=>{
 const YT=(window as any).YT
 if(!YT?.Player)return
 clearInterval(init)
 player=new YT.Player(el,{videoId:id,playerVars:{autoplay:1,start},events:{onStateChange:({data}:{data:number})=>{if(data===0){ended=true;save(0)}else if(data===1)ended=false}}})
 },150)
 function sync(){const t=Math.floor(player?.getCurrentTime?.());if(!ended&&t>0)save(t)}
 const timer=setInterval(sync,10000)
 window.addEventListener('pagehide',sync)
 return ()=>{sync();clearInterval(timer);clearInterval(init);window.removeEventListener('pagehide',sync);player?.destroy();box.replaceChildren()}
 },[id])
 return <><div className="screen" ref={root}/><a href={'https://youtu.be/'+id} target="_blank" rel="noreferrer">Buka di YouTube ↗</a></>
}
type Details={rating:string,synopsis:string,genre:string,cast:string,status:string,duration:string,banner:string,episodes:number[]}
export default function Home({films,demo,offline,details}:{films:Film[],demo?:boolean,offline?:boolean,details?:Details}){
 const [index,select]=useState(0),[tab,setTab]=useState('Beranda'),[q,search]=useState(''),[genre,filter]=useState('Semua')
 const [modal,open]=useState(''),[uid,user]=useState(''),[msg,message]=useState(''),[ready,enable]=useState(false)
 const [episode,choose]=useState(1)
 const [lib,set]=useState(empty),latest=useRef(empty),queue=useRef(Promise.resolve())
 useEffect(()=>{
 setTab(new URLSearchParams(location.search).get('tab')||'Beranda')
 fetch('/api/account',{cache:'no-store'}).then(r=>r.json()).then(u=>{
 if(u.error)message(u.error)
 user(u.username||'')
 latest.current=u.library||JSON.parse(localStorage.getItem('nontuy')||'null')||empty
 set(latest.current);enable(true)
 }).catch(()=>message('Gagal memuat akun.'))
 const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')open('')}
 window.addEventListener('keydown',escape)
 return ()=>window.removeEventListener('keydown',escape)
 },[])
 function update(value:Library){
 if(!ready)return
 latest.current=value;set(value)
 if(uid)queue.current=queue.current.then(()=>account({action:'save',library:value})).catch(()=>message('Koleksi gagal disinkronkan. Coba masuk lagi.'))
 else localStorage.setItem('nontuy',JSON.stringify(value))
 }

 function toggle(id:string){update({...lib,saved:lib.saved.includes(id)?lib.saved.filter(x=>x!==id):[...lib.saved,id]})}
 function navigate(t:string){if(details){location.href='/?tab='+encodeURIComponent(t);return}setTab(t);search('');filter('Semua')}
 const film=films[index],home=tab==='Beranda'&&!q
 const list=films.filter(f=>(tab!=='Daftarku'||lib.saved.includes(f.id))&&(tab!=='Riwayat'||lib.time[f.id]>0)&&(genre==='Semua'||genre===f.genre)&&f.title.toLowerCase().includes(q.toLowerCase()))
 const move=(d:number)=>select((index+d+films.length)%films.length)
 const cover=(id:string)=>'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'
 const active=lib.saved.includes(film.id)
 return <>
 <header><button className="logo" onClick={()=>navigate('Beranda')}><i><Play fill="white" size={20}/></i>non<span>tuy</span></button>
 <nav>{['Beranda','Jelajahi','Daftarku','Riwayat'].map(t=><button key={t} className={tab===t?'active':''} onClick={()=>navigate(t)}>{t}</button>)}</nav>
 {!details&&<label><Search size={18}/><input placeholder="Cari film..." type="search" value={q} onChange={e=>search(e.target.value)}/></label>}
 <button className="login" style={{marginLeft:details?"auto":undefined}} onClick={()=>{if(uid)open('account');else location.href='/masuk?next='+encodeURIComponent(location.pathname)}}><UserRound size={17}/>{uid?'Akun':'Masuk'}</button></header>
 {(msg||offline)&&<aside>{msg||'API tidak tersedia. Menampilkan film demo.'}</aside>}
 {details?<Detail {...{film,details,uid,lib,open,toggle,active,choose}}/>:<>{home&&<section className={demo?"":"drakor"} style={{backgroundImage:'linear-gradient(90deg,#09090b 1%,#09090be6 20%,transparent 86%),linear-gradient(0deg,#09090b,transparent 55%),url('+(film.image||'https://i.ytimg.com/vi/'+film.id+'/maxresdefault.jpg')+'),url('+(film.image||cover(film.id))+')'}}>
 {film.image&&<img className="poster" src={film.image} alt=""/>}<div className="tag"><Clapperboard size={17}/> PILIHAN NONTUY</div>
 <h1>{film.title}</h1><b>{film.year}　·　{film.genre}　·　{film.duration}</b>
 <p>{film.description}</p>
 <div className="row"><button className="primary" onClick={()=>location.href='/film/'+film.id}><Play size={19} fill="white"/>{lib.time[film.id]?'Lanjut Nonton':'Nonton Sekarang'}</button>
 <button className="secondary" disabled={!ready} onClick={()=>toggle(film.id)}>{active?<Check size={18}/>:<Bookmark size={18}/>} {active?'Tersimpan':'Daftarku'}</button></div>
 <div className="arrows"><button aria-label="Sebelumnya" onClick={()=>move(-1)}><ChevronLeft/></button>{index+1} / {films.length}<button aria-label="Berikutnya" onClick={()=>move(1)}><ChevronRight/></button></div></section>}
 <main><div className="heading"><h2>{q?'Hasil pencarian':home?(demo?'Pilihan untukmu':'Trending di DrakorID'):tab}</h2>{home&&<button onClick={()=>navigate('Jelajahi')}>Lihat semua <ChevronRight size={16}/></button>}</div>
 {!home&&<div className="genres">{['Semua',...new Set(films.map(f=>f.genre))].map(g=><button key={g} className={genre===g?'primary':'secondary'} onClick={()=>filter(g)}>{g}</button>)}</div>}
 {!list.length&&<p>{tab==='Daftarku'?'Tekan ikon penanda untuk menyimpan film.':tab==='Riwayat'?'Belum ada tontonan yang cocok.':'Film tidak ditemukan. Coba judul atau genre lain.'}</p>}
 <div className={demo?"gridFilms":"gridFilms dramas"}>{list.map(f=><article key={f.id}>
 <Link prefetch={false} className="movie" href={"/film/"+f.id}><div className="thumb" style={{backgroundImage:'url('+(f.image||cover(f.id))+')'}}><small>{f.duration}</small></div>
 <strong>{f.title}</strong><div>{f.genre} · {f.year}{lib.time[f.id]>0?(demo?' · Lanjut ':' · Ep '+Math.floor(lib.time[f.id]/100000)+' ')+Math.floor(lib.time[f.id]%100000/60)+':'+String(lib.time[f.id]%100000%60).padStart(2,'0'):''}</div></Link>
 <button className="mark" disabled={!ready} aria-label={'Simpan '+f.title} aria-pressed={lib.saved.includes(f.id)} onClick={()=>toggle(f.id)}><Bookmark size={17} fill={lib.saved.includes(f.id)?'white':'none'}/></button></article>)}</div>
 <footer>Nontuy {demo&&<> · Koleksi demo dari <a href="https://studio.blender.org/films/">Blender Studio ↗</a></>}</footer></main></>}
 {modal&&<div className="overlay" onClick={()=>open('')}><div role="dialog" aria-modal="true" className={modal==='account'?'account':'video'} onClick={e=>e.stopPropagation()}>
 <button className="close" aria-label="Tutup" onClick={()=>open('')}><X/></button>
 {modal==='account'?<><h2>Hai, {uid}</h2><button className="primary" onClick={async()=>{try{await account({action:"logout"});location.reload()}catch{message("Gagal keluar. Coba lagi.");open("")}}}>Keluar</button></>:uid&&<><h2>{films.find(f=>f.id===modal)?.title}</h2>{!demo?<Drama initial={episode} episodes={details?.episodes||[]} id={modal} lib={lib.time} save={(episode,time)=>update({...latest.current,time:{...latest.current.time,[modal]:episode*100000+time}})}/>:<Player id={modal} start={lib.time[modal]||0} save={t=>update({...latest.current,time:{...latest.current.time,[modal]:t}})}/> } </>}
 </div></div>}
 </>
}


function Detail({film,details:d,uid,lib,open,toggle,active,choose}:{film:Film,details:Details,uid:string,lib:Library,open:(id:string)=>void,toggle:(id:string)=>void,active:boolean,choose:(n:number)=>void}){
 const art=film.image||'https://i.ytimg.com/vi/'+film.id+'/hqdefault.jpg'
 const last=Math.floor((lib.time[film.id]||0)/100000)
 function watch(n:number){if(!uid){location.href='/masuk?next='+encodeURIComponent(location.pathname);return}choose(n);open(film.id)}
 return <main className="detail">
 <div className="backdrop" style={{backgroundImage:'url('+JSON.stringify(d.banner||art)+')'}}/>
 <Link href="/">← Beranda</Link>
 <div className="feature">
 <img src={art} alt={'Poster '+film.title}/>
 <div><div className="tag">{film.image?'DRAKORID':'BLENDER STUDIO'}　 /　 {film.year}</div>
 <h1>{film.title}</h1>
 <div className="stats"><b>★ {d.rating||'Rating belum tersedia'}</b>{[d.genre,d.status,d.duration,d.episodes.length?d.episodes.length+' episode':''].filter(Boolean).map((v,i)=><span key={i}>{v}</span>)}</div>
 <h3>Sinopsis</h3><p>{d.synopsis||'Sinopsis belum tersedia dari DrakorID.'}</p>
 {d.cast&&<p><strong>Pemeran</strong>{d.cast}</p>}
 <div className="row"><button className="primary" onClick={()=>watch(last||d.episodes[0]||1)}><Play size={18} fill="white"/>{uid?last?'Lanjut Ep. '+last:'Tonton sekarang':'Masuk untuk menonton'}</button>
 <button className="secondary" onClick={()=>toggle(film.id)}>{active?<Check size={18}/>:<Bookmark size={18}/>}{active?'Tersimpan':'Daftarku'}</button></div></div>
 </div>
 {film.image&&<div className="eps"><h2>Episode</h2>
 {d.episodes.length?<div className="genres">{d.episodes.map(n=><button className={last===n?'primary':'secondary'} key={n} onClick={()=>watch(n)}>Episode {n}</button>)}</div>:<><p>DrakorID belum mengirim daftar episode. Pilih nomor untuk mengecek ketersediaannya.</p>
 <form className="row" onSubmit={e=>{e.preventDefault();watch(Number(new FormData(e.currentTarget).get('episode')))}}><input aria-label="Nomor episode" required name="episode" type="number" min={1} max={9999} defaultValue={last||1}/><button className="secondary">{uid?'Pilih episode':'Masuk untuk menonton'}</button></form></>}
 </div>}
 </main>
}
