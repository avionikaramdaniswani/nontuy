import {platform,source} from './platforms'
export type Film={id:string,title:string,image:string,genre:string,year:string,duration:string,description:string,ref:string,path:string,kind:string}
const routes:Record<string,string>={drakorid:'trending',iqiyi:'trending',moviebox:'tabdata?page=1',dramovnime:'list',komiku:'terbaru',mangaplus:'ranking?lang=ind&type=hottest'}
export async function request(n:string,path:string,body?:object,play=false){
 if(!platform(n)||!process.env.INDOCAST_API_KEY)return null
 try{
 const res=await fetch('https://indocast.site/api/'+n+'/'+path,{headers:{'x-api-key':process.env.INDOCAST_API_KEY,'Content-Type':'application/json'},redirect:'error',signal:AbortSignal.timeout(15000),...(body?{method:'POST',body:JSON.stringify(body)}:{}),...(body||play?{cache:'no-store' as const}:{next:{revalidate:300}})})
 if(!res.ok)return null
 const data=await res.json()
 return data.data??data
 }catch{return null}
}
export function words(v:any):string{return Array.isArray(v)?v.map(words).filter(Boolean).join(', '):typeof v==='object'?String(v?.name||v?.title||''):String(v??'')}
export function normalize(n:string,x:any){
 const out=new Map<string,Film>()
 function walk(v:any,group='',level=0){
 if(!v||typeof v!=='object'||level>6||out.size>=120)return
 if(Array.isArray(v)){for(const item of v)walk(item,group,level+1);return}
 const ref=String(v.subjectId||v.seriesId||v.book_id||v.idkomik||v.id||v.slug||v.path||'')
 const path=String(v.detailPath||v.pathdetail||v.path||v.slug||ref)
 const title=words(v.title||v.judul)
 const image=words(v.cover_url||v.posterPath||v.coverVertical||v.portraitThumbnail||v.coverPortrait||v.coverUrl||v.cover?.potrait||v.cover||v.images?.[0]?.url||v.thumbnail||v.imageUrl).replace(/^http:/,'https:')
 if(title&&/^https:\/\//.test(image)&&ref&&v.type!=='url'){
 const id=n==='drakorid'?ref:n+'--'+ref
 if(!/^[\w-]{1,360}$/.test(id)||out.has(id))return
 const year=words(v.releaseDate||v.releaseYear||v.release_year||title.match(/\((\d{4})\)/)?.[1]).slice(0,4)
 const genre=words(v.genres||v.genre).split(',')[0]||group||platform(n)![1]
 const duration=v.rank?'#'+v.rank:v.runtimeMinutes?v.runtimeMinutes+' menit':v.voteAverage||v.rating?'★ '+(v.voteAverage||v.rating):v.episodeCount?v.episodeCount+' ep':year||platform(n)![1]
 out.set(id,{id,ref,path,kind:String(v.contentType||v.subjectType||v.type||''),title:title.replace(/ *\(\d{4}\)$/,''),image,genre,year,duration,description:words(v.overview||v.synopsis||v.description||v.deskripsi||v.author||v.subtitle).slice(0,250)})
 return
 }
 for(const [k,item] of Object.entries(v)){
 if(/^(images|cast|genres|tags|actors|recommendations|ads)$/.test(k))continue
 walk(item,words(v.section_title||v.sectionName||v.title||({hari_ini:'Hari ini',minggu_ini:'Minggu ini',bulan_ini:'Bulan ini'} as Record<string,string>)[k]||group),level+1)
 }
 }
 walk(n==='viu'?x?.sections:x)
 return [...out.values()]
}
export async function catalog(n:string){
 const x=await request(n,routes[n]||'home',n==='dramovnime'?{channelId:'2',page:1,perPage:36}:undefined)
 return normalize(n,x)
}
export async function info(f:Film){
 const n=source(f.id),id=encodeURIComponent(f.ref),p=encodeURIComponent(f.path)
 const endpoints:Record<string,string>={
 drakorid:'details?slug='+id,filmbox:'details?detailPath='+p+'&id='+id,iqiyi:'detail?pathplay='+p+'&lang=id_id',viu:'detail?series_id='+id,wetv:'detail?cid='+id,bstation:'detail?season_id='+id,anichin:'detail?path='+p,animekompi:'detail?path='+p,idlix:'detail?slug='+p+'&type='+(f.kind==='movie'?'movies':'series'),moviebox:'detail?subjectId='+id,komiku:'detail?slug='+p,goodnovel:'detail?book_id='+id,mangaplus:'detail?titleId='+id+'&lang=ind',dramovnime:'info?id='+id
 }
 const raw=await request(n,endpoints[n]||'detail?id='+id)||{}
 const d={...raw,...raw.detail,...raw.series}
 const rows:{num:number,label:string,item:any,season:number}[]=[]
 const add=(item:any,season=1)=>{
 if(n==='anichin'&&item?.episode_number==='HIATUS')return
 const val=item?.episodeNumber??item?.episodeNum??item?.episode_number??item?.episode??item?.number??item?.name??item?.title??item
 const num=Number(String(val).match(/\d+/)?.[0])||rows.length+1
 rows.push({item,season,num,label:words(item?.title||item?.name||item?.label)||'Episode '+num})
 }
 const seasons=n==='bstation'?d.sections:d.seasons_list||d.seasons||d.sections
 if(Array.isArray(seasons))for(const s of seasons){
 if(Array.isArray(s.episodes))for(const v of s.episodes)add(v,s.seasonNumber||s.season||1)
 }
 if(!rows.length){
 const items=[d.episodes,d.episode_list,d.chapters,d.latest_chapters].find(Array.isArray)
 if(items)for(const v of items)add(v)
 }
 if(d.first_chapter&&!rows.some(r=>r.item?.id===d.first_chapter.id))add(d.first_chapter)
 if(['viu','anichin','animekompi','goodnovel'].includes(n))rows.sort((a,b)=>a.num-b.num)
 if(!rows.length&&['filmbox','idlix','moviebox','dramovnime'].includes(n))add(1)
 return {d,rows}
}
