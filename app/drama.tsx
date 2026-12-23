import {useState,useEffect,useRef} from 'react'
import {source,platform} from './platforms'
type Result={src?:string,hls?:boolean,preview?:boolean,pages?:string[],text?:string,error?:string}
export default function Drama({initial,id,lib,save}:{initial:number,episodes:number[],id:string,lib:Record<string,number>,save:(episode:number,time:number)=>void}){
 const [quality,res]=useState('720'),[data,set]=useState<Result>({}),[msg,status]=useState('')
 const video=useRef<HTMLVideoElement>(null)
 const n=source(id),reading=platform(n)?.[2]==='Bacaan'
 useEffect(()=>{
 const abort=new AbortController()
 set({});status(reading?'Memuat bab…':'Memuat video…')
 fetch('/api/drama?id='+encodeURIComponent(id)+'&episode='+initial+'&quality='+quality,{signal:abort.signal})
 .then(async r=>{if(r.status===401){location.href='/masuk?next='+encodeURIComponent(location.pathname);return}
 const result=await r.json()
 if(!abort.signal.aborted){set(result);status(result.error||'');if(result.text||result.pages?.length)save(initial,1)}})
 .catch(()=>{if(!abort.signal.aborted)status('Gagal memuat konten.')})
 return ()=>abort.abort()
 },[id,initial,quality])
 useEffect(()=>{
 const el=video.current,src=data.src
 if(!el||!src)return
 let stopped=false,cleanup=()=>{}
 if(data.hls&&!el.canPlayType('application/vnd.apple.mpegurl')){
 import('hls.js').then(({default:Hls})=>{
 if(stopped)return
 if(!Hls.isSupported()){status('HLS tidak didukung browser ini.');return}
 const h=new Hls();cleanup=()=>h.destroy()
 h.on(Hls.Events.ERROR,(_,err)=>{if(err.fatal)status('Tautan HLS gagal dimuat.')})
 h.loadSource(src);h.attachMedia(el)
 }).catch(()=>status('Pemutar gagal dimuat.'))
 }else el.src=src
 return ()=>{stopped=true;cleanup()}
 },[data])
 return <>
 {n==='drakorid'&&<select value={quality} onChange={e=>res(e.target.value)}>{['720','480','360'].map(x=><option key={x} value={x}>{x}p</option>)}</select>}
 {msg&&<p role="status">{msg}</p>}
 {data.preview&&<p>Cuplikan dari penyedia</p>}
 {data.pages?.map((src,i)=><img key={i} src={src} loading="lazy" alt={'Halaman '+(i+1)} style={{width:'100%'}}/>)}
 {data.text&&<p style={{whiteSpace:'pre-line',marginInline:'auto'}}>{data.text}</p>}
 {data.src&&<video ref={video} className="screen" controls autoPlay playsInline onLoadedMetadata={e=>{if(Math.floor(lib[id]/100000)===initial)e.currentTarget.currentTime=lib[id]%100000}} onTimeUpdate={e=>{const t=Math.floor(e.currentTarget.currentTime);if(t&&t%10===0&&lib[id]!==initial*100000+t)save(initial,t)}} onPause={e=>{if(e.currentTarget.currentTime)save(initial,Math.floor(e.currentTarget.currentTime))}} onEnded={()=>save(0,0)} onError={()=>status('Video gagal diputar. Coba judul lain.')}/>}
 </>
}
