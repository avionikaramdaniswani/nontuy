import Home from '../../home'
import {catalog,info,words} from '../../catalog'
import {platform,source} from '../../platforms'
import {notFound} from 'next/navigation'
export default async function FilmPage({params}:{params:Promise<{id:string}>}){
 const {id}=await params,n=source(id)
 if(!platform(n)||!/^[-\w]{1,360}$/.test(id))notFound()
 const film=(await catalog(n)).find(f=>f.id===id)
 if(!film)return <main className="emptyProvider"><a href={'/platform/'+n}>← Kembali ke katalog</a><p>Judul tidak ditemukan di katalog terbaru.</p></main>
 const {d,rows}=await info(film)
 const meta=d.details||{}
 const details={
 rating:words(d.rating||d.voteAverage||d.score||meta.rating),
 synopsis:words(d.synopsis||d.sinopsis||d.description||d.overview||meta.sinopsis||film.description),
 cast:words(d.cast||d.actors||d.author),
 genre:words(d.genres||d.genre||meta.genre||film.genre),
 status:words(d.status),
 duration:d.runtimeMinutes?d.runtimeMinutes+' menit':words(d.duration),
 banner:words(d.banner||d.backdrop||d.backdropPath||d.coverHorizontal||d.coverLandscape||d.cover?.landscape).replace(/^http:/,'https:'),
 episodes:rows.map((r,i)=>n==='drakorid'?r.num:i+1),
 labels:rows.map(r=>(r.season>1?'S'+r.season+' · ':'')+r.label),
 }
 return <Home films={[film]} details={details}/>
}
