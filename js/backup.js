import {SCHEMA_VERSION,validateState,counts,initialState,migrateState,LEGACY_COLLECTIONS,RECORD_COLLECTIONS,STATE_COLLECTIONS,PDF_FILE_LIMIT,PDF_ARCHIVE_LIMIT,PDF_MIME,validPdfName,pdfBytes} from './model.js';
import {replaceState} from './db.js';
import {validatePdfBytes,hashPdf,humanBytes} from './pdf.js';
export const APP_ID='pack-manager';
export const COLLECTIONS=STATE_COLLECTIONS;
export const BACKUP_FILE_LIMIT=80*1024*1024;
const isObject=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const fail=m=>{throw Error(m)};
const only=(o,keys)=>{if(!isObject(o)||Object.keys(o).some(k=>!keys.includes(k)))fail('Campi non riconosciuti nel backup');return o};
const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const stamp=v=>typeof v==='string'&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString()===v;
export async function validateBackup(envelope){
 only(envelope,['appId','schemaVersion','exportedAt','data']);
 if(envelope.appId!==APP_ID)fail('Il file non appartiene a Pack Manager');
 if(![1,2,SCHEMA_VERSION].includes(envelope.schemaVersion))fail('Versione del backup non compatibile');
 if(!stamp(envelope.exportedAt))fail('Data di esportazione non valida');
 const sourceCollections=envelope.schemaVersion===1?LEGACY_COLLECTIONS:envelope.schemaVersion===2?RECORD_COLLECTIONS:COLLECTIONS;
 const data=only(envelope.data,sourceCollections);
 for(const key of sourceCollections)if(!Array.isArray(data[key]))fail('Collezione mancante o non valida: '+key);
 let files=[];
 if(envelope.schemaVersion===SCHEMA_VERSION){
  let sum=0;const pdfIds=new Set();
  // Check the entire manifest and limits before decoding any payload.
  for(const f of data.documentFiles){
   only(f,['id','name','size','sha256','base64']);
   if(!uuid(f.id)||pdfIds.has(f.id)||!validPdfName(f.name)||!Number.isSafeInteger(f.size)||f.size<=0||f.size>PDF_FILE_LIMIT||typeof f.sha256!=='string'||!/^[a-f0-9]{64}$/.test(f.sha256)||typeof f.base64!=='string'||f.base64.length!==4*Math.ceil(f.size/3))fail('Metadati PDF nel backup non validi');
   pdfIds.add(f.id);sum+=f.size;if(sum>PDF_ARCHIVE_LIMIT)fail('Limite spazio PDF nel backup superato');
  }
  // Reject broken reference graphs before allocating decoded PDF payloads.
  const used=new Set();
  for(const r of data.documentRecords){
   if(!isObject(r)||!Array.isArray(r.attachmentIds)||new Set(r.attachmentIds).size!==r.attachmentIds.length||r.attachmentIds.some(id=>!pdfIds.has(id)))fail('Riferimenti PDF nel backup non validi');
   for(const id of r.attachmentIds)used.add(id);
  }
  if(used.size!==pdfIds.size)fail('PDF senza record collegato nel backup');
  for(const f of data.documentFiles){
   const bytes=decodeBase64(f.base64,f.size);validatePdfBytes(bytes);
   if(await hashPdf(bytes)!==f.sha256)fail('Integrità PDF non verificata: '+f.name);
   files.push({id:f.id,name:f.name,size:f.size,sha256:f.sha256,blob:new Blob([bytes],{type:PDF_MIME})});
  }
 }
 const state=migrateState({...data,...(envelope.schemaVersion===SCHEMA_VERSION?{documentFiles:files}:{}),schemaVersion:envelope.schemaVersion,revision:0});
 validateBackupMetadata(state);
 return state;
}
function validateBackupMetadata(state){
 const ids=new Set();
 function unique(o,base=false){if(!(uuid(o.id)||(base&&/^base-[0-9]$/.test(o.id)))||ids.has(o.id))fail('Identificativo non valido o duplicato');ids.add(o.id)}
 for(const c of state.categories){only(c,['id','name']);unique(c,true)}
 for(const t of state.trips){only(t,['id','name','startDate','endDate','destinations']);unique(t);for(const d of t.destinations){only(d,['id','name','startDate','endDate','latitude','longitude','timezone','placeLabel']);unique(d);for(const k of ['startDate','endDate','timezone','placeLabel'])if(d[k]!=null&&typeof d[k]!=='string')fail('Destinazione non valida');for(const k of ['latitude','longitude'])if(d[k]!=null&&!Number.isFinite(d[k]))fail('Coordinate non valide');if(d.latitude==null&&d.longitude==null&&d.timezone!=null)fail('Fuso senza coordinate');if(d.timezone!=null){try{new Intl.DateTimeFormat('it-IT',{timeZone:d.timezone})}catch{fail('Fuso orario non valido')}}}}
 for(const c of state.containers){only(c,['id','tripId','type','name','weightKg','limitKg']);unique(c)}
 for(const i of state.items){only(i,['id','containerId','name','categoryId','quantity','prepared']);unique(i)}
 for(const t of state.templates){only(t,['id','name','items']);unique(t);for(const i of t.items){only(i,['id','name','categoryId','quantity']);unique(i)}}
 const destinations=new Set();
 for(const w of state.weather){only(w,['id','tripId','destinationId','signature','updatedAt','startDate','endDate','min','max','code','rain','snow']);unique(w);if(destinations.has(w.destinationId)||!stamp(w.updatedAt))fail('Cache meteo duplicata o non valida');destinations.add(w.destinationId);const t=state.trips.find(t=>t.id===w.tripId),d=t.destinations.find(d=>d.id===w.destinationId);const expected=JSON.stringify([t.id,d.id,d.name,d.latitude??null,d.longitude??null,d.timezone??null,d.startDate??t.startDate,d.endDate??t.endDate]);if(w.signature!==expected||!Number.isFinite(d.latitude)||!Number.isFinite(d.longitude))fail('Cache meteo non associata alla destinazione')}
 for(const r of state.documentRecords){only(r,['id','tripId','categoryId','name','description','attachmentIds']);unique(r)}
 for(const f of state.documentFiles)unique(f);
}
// Chunk sizes are multiples of 3 (bytes) and 4 (encoded characters).
// Avoid huge binary strings, regexes and a single full-size JSON serialization.
const RAW_CHUNK=24*1024, BASE64_CHUNK=32*1024;
export function* encodeBase64Parts(bytes){
 for(let i=0;i<bytes.length;i+=RAW_CHUNK)yield btoa(String.fromCharCode(...bytes.subarray(i,i+RAW_CHUNK)));
}
export function decodeBase64(value,size){
 if(typeof value!=='string'||!Number.isSafeInteger(size)||size<=0||size>PDF_FILE_LIMIT||value.length!==4*Math.ceil(size/3))fail('Dimensione o codifica PDF non valida');
 const bytes=new Uint8Array(size);
 let offset=0;
 for(let i=0;i<value.length;i+=BASE64_CHUNK){
  const chunk=value.slice(i,i+BASE64_CHUNK),last=i+chunk.length===value.length;
  if(!(last?/^[A-Za-z0-9+/]*={0,2}$/:/^[A-Za-z0-9+/]+$/).test(chunk))fail('Codifica PDF non valida');
  let binary;try{binary=atob(chunk)}catch{fail('Codifica PDF non valida')}
  if(btoa(binary)!==chunk||offset+binary.length>size)fail('Dimensione o codifica PDF non valida');
  for(let n=0;n<binary.length;n++)bytes[offset++]=binary.charCodeAt(n);
 }
 if(offset!==size)fail('Dimensione PDF non valida');
 return bytes;
}
async function verifiedPdfBytes(file){
 const bytes=validatePdfBytes(new Uint8Array(await file.blob.arrayBuffer()));
 if(bytes.length!==file.size||await hashPdf(bytes)!==file.sha256)fail('Integrità PDF non verificata: '+file.name);
 return bytes;
}
function snapshotState(state){
 // Copy metadata once; the Blob contents themselves are immutable.
 const snapshot=structuredClone(validateState(state));validateBackupMetadata(snapshot);return snapshot;
}
const fileMetadata=f=>({id:f.id,name:f.name,size:f.size,sha256:f.sha256});
const filePrefix=f=>JSON.stringify(fileMetadata(f)).slice(0,-1)+',"base64":"';
const endFile='"}',endEnvelope=']}}';
function prepareExport(state){
 const snapshot=snapshotState(state),exportedAt=new Date().toISOString();
 const envelope={appId:APP_ID,schemaVersion:SCHEMA_VERSION,exportedAt};
 const data=Object.fromEntries(RECORD_COLLECTIONS.map(k=>[k,snapshot[k]]));
 const prefix=JSON.stringify(envelope).slice(0,-1)+',"data":'+JSON.stringify(data).slice(0,-1)+',"documentFiles":[';
 let size=new Blob([prefix,endEnvelope]).size;
 const files=snapshot.documentFiles;
 for(let i=0;i<files.length;i++){const f=files[i];size+=new Blob([filePrefix(f),endFile]).size+4*Math.ceil(f.size/3)+(i?1:0)}
 if(size>BACKUP_FILE_LIMIT)fail('Backup superiore a 80 MiB: nessun dato modificato. Conserva l’archivio e verifica lo spazio prima di procedere.');
 return {envelope,data,prefix,size,files};
}
export async function makeBackup(state){
 const {envelope,data,files}=prepareExport(state);data.documentFiles=[];
 for(const f of files){const bytes=await verifiedPdfBytes(f);data.documentFiles.push({...fileMetadata(f),base64:[...encodeBase64Parts(bytes)].join('')})}
 return {...envelope,data};
}
export async function backupFile(state,onProgress){
 const {envelope,prefix,size,files}=prepareExport(state),parts=[prefix];
 for(let i=0;i<files.length;i++){
  const f=files[i],bytes=await verifiedPdfBytes(f);
  if(i)parts.push(',');parts.push(filePrefix(f));
  for(const chunk of encodeBase64Parts(bytes))parts.push(chunk);
  parts.push(endFile);onProgress?.(i+1,files.length);
 }
 parts.push(endEnvelope);
 const name='Pack-Manager-backup-'+envelope.exportedAt.replace(/[:.]/g,'-')+'.json';
 const file=new File(parts,name,{type:'application/json'});
 if(file.size!==size||file.size>BACKUP_FILE_LIMIT)fail('Dimensione del backup non coerente: nessun dato modificato.');
 return file;
}
export async function parseBackup(file){
 if(!file||!Number.isSafeInteger(file.size)||file.size<=0||file.size>BACKUP_FILE_LIMIT)fail('File assente, vuoto o superiore a 80 MiB');
 let envelope;try{envelope=JSON.parse((await file.text()).replace(/^\uFEFF/,''))}catch{fail('Il file non contiene un JSON valido')}
 const state=await validateBackup(envelope);
 return {state,exportedAt:envelope.exportedAt,schemaVersion:envelope.schemaVersion};
}
export const backupCounts=s=>({...counts(s),outfits:s.containers.filter(c=>c.type==='outfit').length,categories:s.categories.length,weather:s.weather.length,templateRows:s.templates.reduce((n,t)=>n+t.items.length,0),prepared:s.items.filter(i=>i.prepared).length,documentRecords:s.documentRecords.length,pdfReferences:s.documentRecords.reduce((n,r)=>n+r.attachmentIds.length,0),pdfFiles:s.documentFiles.length,pdfSpace:humanBytes(pdfBytes(s))});
export async function importBackup(candidate,revision){
 const snapshot=snapshotState(candidate);
 // Recheck the exact candidate before the destructive transaction; no encoding needed.
 for(const f of snapshot.documentFiles)await verifiedPdfBytes(f);
 return replaceState(snapshot,revision);
}
export async function eraseArchive(revision){return replaceState(initialState(),revision)}
export function downloadBackup(file){const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
