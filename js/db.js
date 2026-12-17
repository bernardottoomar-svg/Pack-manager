import {initialState,validateState,migrateState,STATE_COLLECTIONS} from './model.js';
const DB_NAME='pack-manager-data',DB_VERSION=3,STORE='archive',KEY='state';
let pending;
export function openDB(){
 if(pending)return pending;
 pending=new Promise((resolve,reject)=>{
  const req=indexedDB.open(DB_NAME,DB_VERSION);
  let blocked=false,upgradeError;
  req.onupgradeneeded=event=>{const db=req.result,tx=req.transaction;
   if(event.oldVersion===0){const store=db.createObjectStore(STORE);store.add(initialState(),KEY);return}
   // Upgrade only inside the atomic versionchange transaction. No reset/fallback on invalid data.
   try{const store=tx.objectStore(STORE),read=store.get(KEY);read.onsuccess=()=>{try{store.put(migrateState(read.result),KEY)}catch(e){upgradeError=e;tx.abort()}}}catch(e){upgradeError=e;tx.abort()}
  };
  req.onerror=()=>reject(upgradeError||req.error||new Error('Database non disponibile'));
  req.onblocked=()=>{blocked=true;reject(new Error('Chiudi le altre finestre di Pack Manager e riprova'))};
  req.onsuccess=()=>{const db=req.result;if(blocked){db.close();return}db.onversionchange=()=>{db.close();pending=undefined};db.onclose=()=>{pending=undefined};resolve(db)};
 }).catch(e=>{pending=undefined;throw e});
 return pending;
}
export async function readState(){
 const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,'readonly');const req=tx.objectStore(STORE).get(KEY);tx.oncomplete=()=>{try{resolve(validateState(req.result))}catch(e){reject(e)}};tx.onabort=()=>reject(tx.error||new Error('Lettura annullata'));tx.onerror=()=>{};});
}
// Mutator must be synchronous: read and write occur inside a single serialized transaction.
export async function mutateState(mutator){
 const db=await openDB();return new Promise((resolve,reject)=>{
 const tx=db.transaction(STORE,'readwrite'),store=tx.objectStore(STORE),req=store.get(KEY);let next,error;
 req.onsuccess=()=>{try{next=validateState(req.result);const oldRevision=next.revision;const result=mutator(next);if(result&&typeof result.then==='function')throw new Error('Mutazione asincrona non consentita');next.revision=oldRevision+1;validateState(next);store.put(next,KEY)}catch(e){error=e;tx.abort()}};
 tx.oncomplete=()=>resolve(next);tx.onabort=()=>{const reason=error||tx.error;reject(reason?.name==='QuotaExceededError'?new Error('Spazio locale insufficiente: nessun dato è stato modificato.'):reason||new Error('Salvataggio annullato'))};tx.onerror=()=>{};
 });
}
export async function replaceState(state,expectedRevision){const candidate=structuredClone(validateState(state));return mutateState(current=>{if(current.revision!==expectedRevision)throw new Error('Archivio modificato: riaprire l’anteprima');for(const key of STATE_COLLECTIONS)current[key]=candidate[key]})}
