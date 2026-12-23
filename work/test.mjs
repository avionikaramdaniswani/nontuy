import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {spawn} from 'node:child_process'
const origin='http://127.0.0.1:3048'
const child=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','3048'],{stdio:'inherit',env:{...process.env,NONTUY_TEST:'memory',DATABASE_URL:''}})
try{
for(let i=0;i<50;i++){try{if((await fetch(origin+'/api/account')).ok)break}catch{}await new Promise(r=>setTimeout(r,400))}
let cookie=''
async function run(action,status,fields={},path='/api/account'){
 const r=await fetch(origin+path,{headers:{origin,cookie,'Content-Type':'application/json'},...(action?{method:'POST',body:JSON.stringify({action,...fields})}:{})})
 console.log(action||path,r.status)
 const data=await r.json()
 assert.equal(r.status,status,JSON.stringify(data))
 if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0]
 return data
}
const username='test_a',email='test@example.invalid',password=randomUUID()
const video='/api/drama?id=show&episode=1'
await run('',401,{},video)
await run('register',400,{username,email,password,confirm:'different'})
await run('register',200,{username,email,password,confirm:password})
assert.equal((await run('',200)).username,username)
const prev=cookie
await run('save',200,{library:{saved:['test'],time:{}}})
await run('logout',200)
cookie=prev
await run('',401,{},video)
await run('login',401,{username,password:'wrongpassword'})
await run('login',200,{username,password})
assert.deepEqual((await run('',200)).library.saved,['test'])
await run('logout',200)
await run('login',200,{username:email,password})
await run('logout',200)
}finally{child.kill()}
