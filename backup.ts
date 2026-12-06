import {db,backupTables} from '../../db/database'
import type {BackupData} from '../../types'
const APP='pariya-little-universe'
export async function exportBackup(){
 const data:Record<string,unknown>={schemaVersion:3,app:APP,exportedAt:new Date().toISOString()}
 for(const table of backupTables){const rows=await db.table(table).toArray();data[table]=table==='visionImages'?await Promise.all((rows as any[]).map(async row=>({...row,imageData:await blobToDataUrl(row.image),image:undefined}))):rows}
 const blob=new Blob([JSON.stringify(data)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`pariya-backup-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
function blobToDataUrl(blob:Blob):Promise<string>{return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(new Error('خواندن تصویر ناموفق بود.'));reader.readAsDataURL(blob)})}
function dataUrlToBlob(dataUrl:string):Blob{const [head,body]=dataUrl.split(',');if(!head||!body||!head.startsWith('data:'))throw new Error('تصویر داخل فایل پشتیبان معتبر نیست.');const mime=head.match(/data:([^;]+)/)?.[1]??'application/octet-stream';const binary=atob(body);const bytes=new Uint8Array(binary.length);for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);return new Blob([bytes],{type:mime})}
function validateBackup(value:unknown): asserts value is BackupData {
 if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('ساختار فایل پشتیبان معتبر نیست.')
 const data=value as Record<string,unknown>
 if((data.app!==undefined&&data.app!==APP)||![1,2,3].includes(Number(data.schemaVersion)))throw new Error('این فایل، پشتیبان معتبر Pariya نیست.')
 for(const table of backupTables){if(data[table]!==undefined&&!Array.isArray(data[table]))throw new Error(`ساختار بخش ${table} معتبر نیست.`)}
 for(const table of ['tasks','habits'])if(!Array.isArray(data[table]))throw new Error(`بخش ضروری ${table} در فایل وجود ندارد.`);if(Number(data.schemaVersion)>=3&&!Array.isArray(data.goals))throw new Error('بخش اهداف در فایل پشتیبان جدید وجود ندارد.')
 for(const table of backupTables){for(const row of (data[table] as any[]??[])){const key=table==='settings'?row?.key:table==='checkins'?row?.date:row?.id;if(!row||typeof row!=='object'||(typeof key!=='string'&&typeof key!=='number'))throw new Error(`یک رکورد نامعتبر در بخش ${table} وجود دارد.`)}}
}
export async function importBackup(file:File,mode:'merge'|'replace'='merge'){
 if(file.size>100*1024*1024)throw new Error('حجم فایل پشتیبان بیش از ۱۰۰ مگابایت است.')
 let parsed:unknown;try{parsed=JSON.parse(await file.text())}catch{throw new Error('فایل JSON قابل خواندن نیست.')}
 validateBackup(parsed);const data=parsed as Record<string,unknown>
 await db.transaction('rw',...backupTables.map(t=>db.table(t)),async()=>{
  if(mode==='replace')for(const table of backupTables)await db.table(table).clear()
  for(const table of backupTables){const rawRows=data[table] as any[]|undefined;if(!rawRows?.length)continue;const rows=table==='visionImages'?rawRows.map(row=>({...row,image:dataUrlToBlob(String(row.imageData)),imageData:undefined})):rawRows
   if(mode==='replace')await db.table(table).bulkPut(rows)
   else for(const row of rows){const key=table==='settings'?row.key:table==='checkins'?row.date:row.id;const existing=await db.table(table).get(key);if(!existing)await db.table(table).add(row);else if(String(row.updatedAt??'')>String(existing.updatedAt??''))await db.table(table).put(row)}
  }
 })
}
