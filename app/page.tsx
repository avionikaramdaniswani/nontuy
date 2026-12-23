import Home from './home'
import {catalog} from './catalog'
export default async function Page(){return <Home {...await catalog()}/>}