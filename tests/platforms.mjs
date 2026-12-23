// Run after next build with Node 22.19 or newer. No network or live credentials.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {stripTypeScriptTypes} from 'node:module'
const read=file=>readFileSync(file,'utf8')
const js=stripTypeScriptTypes(['platforms','catalog'].map(file=>read('app/'+file+'.ts').replace(/^import .*$/gm,'')).join('\n'))
const {platforms,source,catalog,normalize}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))
const html=read('.next/server/app/index.html')
assert.equal(platforms.length,17)
assert(!html.includes('indocast.site'))
process.env.INDOCAST_API_KEY='mock'
const calls=[]
globalThis.fetch=async url=>{
 calls.push(url)
 return Response.json({items:[{id:'123',title:'Test',cover_url:'https://example.org/x.jpg'}]})
}
for(const [slug] of platforms){
 assert(html.includes('href="/platform/'+slug+'"'))
 calls.length=0
 const films=await catalog(slug)
 assert.equal(calls.length,1)
 assert(calls[0].startsWith('https://indocast.site/api/'+slug+'/'))
 if(films.length)assert.equal(source(films[0].id),slug)
}
calls.length=0
assert.deepEqual(await catalog('unknown'),[])
assert.equal(calls.length,0)
const v=normalize('viu',{sections:[{items:[{seriesId:'42',title:'Show',thumbnail:'https://example.org/show'}]}]})
assert.equal(v[0].id,'viu--42')
assert.equal(normalize('iqiyi',{items:[{id:'42',title:'Show',cover:{potrait:'https://example.org/show'}}]})[0].id,'iqiyi--42')
console.log('OK: 17 platform links, isolated catalog requests, unknown provider rejected, independent IDs')
