const demo=[
['Spring','Fantasi','2019','8 menit','WhWc3b3KhnY','Seorang penggembala kecil dan anjingnya menjelajah lembah berkabut untuk membangunkan para penjaga musim.'],
['Charge','Aksi','2022','4 menit','UXqq0ZvbOnk','Seorang ayah menyusup ke pabrik robot demi mencari energi untuk keluarganya.'],
['Sintel','Fantasi','2010','15 menit','eRsGyueVLvQ','Sintel melintasi pegunungan bersalju untuk menemukan kembali naga kecil sahabatnya.'],
['Wing It!','Komedi','2023','4 menit','u9lj-c29dxI','Eksperimen di sebuah pesawat luar angkasa berujung kekacauan.'],
['Sprite Fright','Horor','2021','11 menit','_cMxraX_5RE','Sekelompok remaja berkemah di hutan dan bertemu makhluk kecil yang menyimpan rahasia.'],
['Tears of Steel','Fiksi ilmiah','2012','12 menit','R6MlUcmOul8','Para ilmuwan di Amsterdam berusaha memperbaiki masa lalu demi menyelamatkan dunia.'],
['Big Buck Bunny','Komedi','2008','10 menit','aqz-KE-bpKQ','Seekor kelinci penyabar menyusun rencana untuk menghadapi tiga pengganggu.'],
['Cosmos Laundromat','Fantasi','2015','12 menit','Y-rmzh0PI3c','Di pulau terpencil, seekor domba mendapat kesempatan mencoba kehidupan baru.']
].map(([title,genre,year,duration,id,description])=>({title,genre,year,duration,id,description}))

export type Film=typeof demo[number]&{image?:string}
export async function catalog():Promise<{films:Film[],demo:boolean,offline?:boolean}>{
 const key=process.env.INDOCAST_API_KEY
 if(!key)return {films:demo,demo:true}
 try{
 const r=await fetch('https://indocast.site/api/drakorid/trending',{headers:{'x-api-key':key},redirect:'error',next:{revalidate:300},signal:AbortSignal.timeout(15000)})
 const {data}=await r.json()
 const catalog=new Map<string,Film>()
 for(const [group,genre] of [['hari_ini','Hari ini'],['minggu_ini','Minggu ini'],['bulan_ini','Bulan ini']]){
 for(const v of data[group]||[]){
 if(!v.title||!v.imageUrl?.startsWith('https://')||catalog.has(v.id))continue
 catalog.set(v.id,{id:v.id,image:v.imageUrl,title:v.title.replace(/ *\(\d{4}\)$/,''),genre,year:v.title.match(/\d{4}/)?.[0]||'Serial',duration:'#'+v.rank,description:'Peringkat '+v.rank+' di daftar trending '+genre.toLowerCase()+' DrakorID.'})
 }}
 if(catalog.size)return {films:[...catalog.values()],demo:false}
 }catch{}
 return {films:demo,demo:true,offline:true}
}