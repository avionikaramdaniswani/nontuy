import {session} from '../../db'
import {catalog,info,request} from '../../catalog'
import {platform,source} from '../../platforms'
export async function GET(req:Request){
 const params=new URL(req.url).searchParams,id=params.get('id')||'',episode=params.get('episode')||'',quality=params.get('quality')||'720',n=source(id)
 const fail=(error:string,status=422)=>Response.json({error},{status})
 if(!platform(n)||!/^[-\w]{1,360}$/.test(id)||!['360','480','720'].includes(quality)||!/^\d{1,4}$/.test(episode)||Number(episode)<1)return fail('Pilihan tidak valid.',400)
 if(!await session())return fail('Masuk dulu.',401)
 let data:any
 if(n==='drakorid')data=await request(n,'play',{id,episode,quality},true)
 else{
 const film=(await catalog(n)).find(f=>f.id===id)
 if(!film)return fail('Judul tidak tersedia.')
 const {rows}=await info(film),row=rows[Number(episode)-1]
 if(!row)return fail('Pilihan ini belum tersedia.')
 const {item:v,season,num}=row
 if(v?.isDrm||v?.premium===true||v?.isPremium||v?.isPremier||v?.freeToWatch===false||v?.isFree===false||v?.locked)return fail('Konten berlangganan. Buka layanan resmi untuk menonton.')
 const ref=film.ref,path=film.path
 const paramsMap:Record<string,Record<string,any>>={
 filmbox:{subjectId:ref,detailPath:path,se:film.kind==='1'?0:season,ep:film.kind==='1'?0:typeof v==='number'?v:num,lang:'in_id'},
 viu:{product_id:v.id},wetv:{cid:ref,vid:v.vid},iqiyi:{slug:v.slug,lang:'id_id'},vidio:{id:v.id},
 bstation:{season_id:ref,episode_id:v.episode_id},anichin:{episode_id:v.episode_id},animekompi:{episode_id:v.episode_id},
 idlix:{slug:path,id:film.kind==='movie'?ref:v.id,type:film.kind==='movie'?'movie':'episode'},
 moviebox:{subjectId:ref,se:season,ep:num},dramovnime:{id:ref,se:season,ep:num,detailPath:path},
 mangaplus:{chapterId:v.id,lang:'ind'},komiku:{slug:path,chapter:v.chapterNumber||v.chapter},goodnovel:{book_id:ref,chapter_id:v.id,lang:'id',format:'text'}
 }
 const fields=paramsMap[n]
 if(!fields||Object.values(fields).some(x=>x==null))return fail('Gunakan layanan resmi untuk membuka judul ini.')
 const op=n==='goodnovel'?'read':['komiku','mangaplus'].includes(n)?'view':['filmbox','idlix','moviebox','dramovnime'].includes(n)?'getplay':'play'
 data=await request(n,op+'?'+new URLSearchParams(fields),undefined,true)
 if(op==='read'||op==='view'){
 if(data?.locked)return fail('Bab terkunci. Buka layanan resmi.')
 const pics=data?.halamankomik||data?.pages||data?.images||data?.gambar
 const pages=Array.isArray(pics)?pics.map(p=>p.url||p.imageUrl||p).filter(p=>typeof p==='string'&&p.startsWith('https://')):[]
 const text=data?.text||data?.content
 if(pages.length||typeof text==='string')return Response.json({pages,text:typeof text==='string'?text:''})
 return fail('Bab ini belum tersedia.')
 }
 }
 if(data?.isDrm)return fail('Konten ini memerlukan pemutar resmi.')
 const src=[data,data?.vid_url,data?.hls_url,data?.url,data?.streamUrl,data?.stream_url,data?.hls,data?.hls?.url,data?.allHls?.[0]?.url,data?.playUrl,data?.stream_url,data?.videoUrl,data?.m3u8].find(s=>typeof s==='string'&&s.startsWith('https://'))
 if(!src)return fail('Video belum tersedia dari '+platform(n)![1]+'.')
 return Response.json({src,hls:src.includes('.m3u8')||src===data?.hls_url||src===data?.hls?.url,preview:!!data.preview},{headers:{'Cache-Control':'private, no-store'}})
}
