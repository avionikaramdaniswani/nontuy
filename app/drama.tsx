import {useState} from 'react'
export default function Drama({initial,episodes,id,lib,save}:{initial:number,episodes:number[],id:string,lib:Record<string,number>,save:(episode:number,time:number)=>void}){
 const [ep,choose]=useState(initial),[quality,res]=useState('720'),[src,play]=useState(''),[msg,status]=useState('')
 async function start(){
 status('Memuat video…')
 try{
 const r=await fetch('/api/drama?id='+encodeURIComponent(id)+'&episode='+ep+'&quality='+quality)
 if(r.status===401){location.reload();return}
 const data=await r.json()
 if(data.src){play(data.src);status('');return}
 }catch{}
 status('Video belum tersedia dari Indocast. Coba kualitas lain atau episode lain.')
 }
 return src?<><video className="screen" controls autoPlay src={src} onLoadedMetadata={e=>{if(Math.floor(lib[id]/100000)===ep)e.currentTarget.currentTime=lib[id]%100000}} onTimeUpdate={e=>{const t=Math.floor(e.currentTarget.currentTime);if(t&&t%10===0&&lib[id]!==ep*100000+t)save(ep,t)}} onPause={e=>save(ep,Math.floor(e.currentTarget.currentTime))} onEnded={()=>save(0,0)} onError={()=>{play('');status('Format atau tautan video tidak dapat diputar di browser ini.')}}/><button onClick={()=>play('')}>Ganti episode</button></>:<><div className="genres">Episode <input type="number" min="1" max="9999" list="eps" value={ep||''} onChange={e=>choose(Number(e.target.value))}/><datalist id="eps">{episodes.map(x=><option key={x}>{x}</option>)}</datalist><select value={quality} onChange={e=>res(e.target.value)}>{['720','480','360'].map(x=><option key={x} value={x}>{x}p</option>)}</select><button className="primary" disabled={!ep||msg==='Memuat video…'} onClick={start}>Putar</button></div>{msg}</>
}
