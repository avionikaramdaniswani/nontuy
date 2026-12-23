'use client'

export async function account(payload:object){
 const res=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
 const result=await res.json()
 if(!res.ok)throw Error(result.error||'Permintaan gagal.')
 return result
}
