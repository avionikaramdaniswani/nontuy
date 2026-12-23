import {Suspense} from 'react'
import Access from './access'

import './access.css'

export default async function Layout({children}:{children:React.ReactNode}){
 const posters=Array.from({length:6},(_,i)=>'/art/'+i+'.svg')
 return <><Suspense fallback={<main>Memuat…</main>}><Access posters={posters}/></Suspense>{children}</>
}
