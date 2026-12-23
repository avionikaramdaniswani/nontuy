import {Suspense} from 'react'
import Access from './access'
import {catalog} from '../catalog'
import './access.css'

export default async function Layout({children}:{children:React.ReactNode}){
 const {films}=await catalog()
 const posters=films.slice(0,6).map(f=>f.image||'https://i.ytimg.com/vi/'+f.id+'/hqdefault.jpg')
 return <><Suspense fallback={<main>Memuat…</main>}><Access posters={posters}/></Suspense>{children}</>
}
