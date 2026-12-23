export const platforms=[
 ['filmbox','Filmbox','Film & serial','#ff7742','Film dan serial dunia'],
 ['viu','Viu','Drama Asia','#ffce35','Drama Korea dan Asia'],
 ['iqiyi','iQIYI','Drama Asia','#6ee762','Drama, film dan variety show'],
 ['wetv','WeTV','Drama Asia','#55cdfc','Drama Asia dan lokal'],
 ['vidio','Vidio','Film & serial','#ff5b78','Film dan serial Indonesia'],
 ['drakorid','DrakorID','Drama Asia','#cf95ff','Drama Korea'],
 ['idlix','IDLIX','Film & serial','#ff6066','Film dan serial global'],
 ['moviebox','MovieBox','Film & serial','#52e4ae','Film dan serial populer'],
 ['primevideo','Prime Video','Film & serial','#55bfff','Film dan serial dunia'],
 ['hbo','HBO Max','Film & serial','#a590ff','Film dan serial HBO'],
 ['dramovnime','Dramovnime','Film & serial','#ff91ac','Drama, film dan anime'],
 ['bstation','Bstation','Anime','#63d7ff','Anime Jepang'],
 ['animekompi','Animekompi','Anime','#fcac66','Anime dan jadwal tayang'],
 ['anichin','Anichin','Anime','#8eaaff','Donghua China'],
 ['mangaplus','MANGA Plus','Bacaan','#ff6868','Manga'],
 ['komiku','Komiku','Bacaan','#65c9ff','Manga, manhwa dan manhua'],
 ['goodnovel','GoodNovel','Bacaan','#ffc067','Novel berseri']
]
export const platform=(slug:string)=>platforms.find(p=>p[0]===slug)
export function source(id:string){return id.includes('--')?id.split('--')[0]:'drakorid'}
