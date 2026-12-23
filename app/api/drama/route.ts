import {session} from '../../db'
export async function GET(req:Request){
 const params=new URL(req.url).searchParams,id=params.get('id')||'',episode=params.get('episode'),quality=params.get('quality')||'720'
 if(!/^[a-zA-Z0-9_-]{1,180}$/.test(id)||!['360','480','720'].includes(quality)||(episode!==null&&!/^\d{1,4}$/.test(episode)))return Response.json({error:true},{status:400})
 if(!episode)return Response.json({error:true},{status:400})
 if(!await session())return Response.json({error:true},{status:401})
 try{
 const r=await fetch('https://indocast.site/api/drakorid/'+(episode?'play':'details?slug='+id),{headers:{'x-api-key':process.env.INDOCAST_API_KEY||'','Content-Type':'application/json'},redirect:'error',cache:'no-store',signal:AbortSignal.timeout(16000),...(episode?{method:'POST',body:JSON.stringify({id,episode,quality})}:{})})
 const {data}=await r.json()
 const src=typeof data==='string'?data:data?.url||data?.playUrl||data?.stream_url||data?.videoUrl
 if(r.ok&&typeof src==='string'&&src.startsWith('https://'))return Response.json({src})
 }catch{}
 return Response.json({error:true},{status:502})
}
