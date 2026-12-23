import {notFound} from 'next/navigation'
import {catalog} from '../../catalog'
import {platform} from '../../platforms'
import Home from '../../home'
export default async function Platform({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params,p=platform(slug)
 if(!p)notFound()
 const films=await catalog(slug)
 if(!films.length)return <main className="emptyProvider"><a href="/">← Semua platform</a><h1>{p[1]}</h1><p>Katalog {p[1]} belum bisa dimuat. Coba lagi atau pilih platform lain.</p><a href={'/platform/'+slug}>Coba lagi ↻</a></main>
 return <Home films={films}/>
}
