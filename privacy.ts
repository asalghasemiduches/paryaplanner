import {db} from '../db/database'
const encoder=new TextEncoder(),decoder=new TextDecoder();let sessionKey:CryptoKey|null=null
const to64=(bytes:Uint8Array)=>{let binary='';for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));return btoa(binary)}
const from64=(value:string)=>Uint8Array.from(atob(value),c=>c.charCodeAt(0))
async function derive(password:string,salt:Uint8Array,iterations:number){const material=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
export async function configureVault(password:string){if(await db.table('privateVault').get('main'))throw new Error('رمز قبلی وجود دارد؛ برای تغییر رمز از گزینه تغییر رمز استفاده کن.');if(password.length<10)throw new Error('رمز باید حداقل ۱۰ نویسه داشته باشد.');const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),key=await derive(password,salt,310000),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,encoder.encode('pariya-vault-verifier-v1'));await db.table('privateVault').put({id:'main',salt:to64(salt),iv:to64(iv),ciphertext:to64(new Uint8Array(cipher)),iterations:310000,updatedAt:new Date().toISOString()});sessionKey=key}
export async function unlockVault(password:string){const row=await db.table('privateVault').get('main');if(!row)throw new Error('ابتدا برای فضای خصوصی رمز تعیین کن.');try{const key=await derive(password,from64(row.salt),row.iterations);const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:from64(row.iv)},key,from64(row.ciphertext));if(decoder.decode(plain)!=='pariya-vault-verifier-v1')throw new Error();sessionKey=key}catch{throw new Error('رمز عبور نادرست است.') }}
export function lockVault(){sessionKey=null}
export function isVaultUnlocked(){return sessionKey!==null}
export async function encryptPrivateText(value:string){if(!sessionKey)throw new Error('ابتدا فضای خصوصی را باز کن.');const iv=crypto.getRandomValues(new Uint8Array(12));const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},sessionKey,encoder.encode(value));return `enc:v1:${to64(iv)}:${to64(new Uint8Array(cipher))}`}
export async function decryptPrivateText(value:string){if(!value.startsWith('enc:v1:'))return value;if(!sessionKey)throw new Error('برای دیدن این نوشته باید فضای خصوصی را باز کنی.');const [, ,iv,cipher]=value.split(':');const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:from64(iv)},sessionKey,from64(cipher));return decoder.decode(plain)}

export async function changeVaultPassword(oldPassword:string,newPassword:string){
 if(newPassword.length<10)throw new Error('رمز جدید باید حداقل ۱۰ نویسه داشته باشد.')
 await unlockVault(oldPassword)
 const letters=await db.letters.toArray();const plain=await Promise.all(letters.map(async row=>({id:row.id,notes:row.notes.startsWith('enc:v1:')?await decryptPrivateText(row.notes):row.notes})))
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),key=await derive(newPassword,salt,310000),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,encoder.encode('pariya-vault-verifier-v1'))
 const encrypted=await Promise.all(plain.map(async row=>{const nonce=crypto.getRandomValues(new Uint8Array(12));const data=await crypto.subtle.encrypt({name:'AES-GCM',iv:nonce},key,encoder.encode(row.notes));return{id:row.id,notes:`enc:v1:${to64(nonce)}:${to64(new Uint8Array(data))}`}}))
 await db.transaction('rw',db.letters,db.table('privateVault'),async()=>{for(const row of encrypted)await db.letters.update(row.id,{notes:row.notes,updatedAt:new Date().toISOString()});await db.table('privateVault').put({id:'main',salt:to64(salt),iv:to64(iv),ciphertext:to64(new Uint8Array(cipher)),iterations:310000,updatedAt:new Date().toISOString()})})
 sessionKey=key
}
