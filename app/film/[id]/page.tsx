import Home from '../../home'
import {catalog} from '../../catalog'
import {notFound} from 'next/navigation'
export default async function FilmPage({params}:{params:Promise<{id:string}>}){
 const {id}=await params
 if(!/^[\w-]{1,180}$/.test(id))notFound()
 const {films,demo}=await catalog()
 const film=films.find(f=>f.id===id)
 if(!film)notFound()
 let data:any={}
 if(!demo)try{
 const res=await fetch('https://indocast.site/api/drakorid/details?slug='+encodeURIComponent(id),{headers:{'x-api-key':process.env.INDOCAST_API_KEY||''},next:{revalidate:300},signal:AbortSignal.timeout(12000),redirect:'error'})
 data=(await res.json()).data||{}
 }catch{}
 const meta=Object.fromEntries(Object.entries(data.details||{}).map(([k,v])=>[k.toLowerCase().replace(/:$/,'').trim(),v]))
 function text(v:any):string{return Array.isArray(v)?v.map(text).filter(Boolean).join(', '):typeof v==='object'?String(v?.name||v?.title||''):String(v??'')}
 const episodes:number[]=Array.isArray(data.episodes)?data.episodes.map((v:any)=>Number(String(v?.episode??v?.number??v?.title??v).match(/\d+/)?.[0])).filter((n:number)=>n>0&&n<10000):[]
 const details={
 rating:text(data.rating||meta.rating||meta.score||meta.skor),
 synopsis:text(data.synopsis||data.description||meta.sinopsis)||(demo?film.description:''),
 cast:text(data.cast)||text(meta.pemeran),
 genre:text(data.genres||meta.genre||meta.genres)||(demo?film.genre:''),
 status:text(data.status||meta.status),
 duration:text(meta.duration||meta.durasi)||(demo?film.duration:''),
 banner:String(data.banner||data.backdrop||'').startsWith('https://')?String(data.banner||data.backdrop):'',
 episodes:[...new Set(episodes)].sort((a,b)=>a-b)
 }
 return <Home films={[film]} demo={demo} details={details}/>
}
