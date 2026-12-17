// Isolated logic checks. Does NOT exercise real Blob/File, WebCrypto or IndexedDB.
import {readFileSync} from 'node:fs';
async function run(source,base64,unbase64,log){
const compile=(src,deps,exports)=>new Function(...Object.keys(deps),src.replace(/^import .*;\n/gm,'').replace(/\bexport\s+(?=(?:async\s+)?function|const|let|class)/g,'')+"\nreturn {"+exports.join(",")+"};")(...Object.values(deps))
const enc=s=>Uint8Array.from(unescape(encodeURIComponent(s)),c=>c.charCodeAt(0)),dec=b=>decodeURIComponent(escape(Array.from(b,n=>String.fromCharCode(n)).join('')));
class BlobMock{constructor(parts=[],opts={}){this.parts=parts.map(p=>typeof p==='string'?enc(p):p instanceof BlobMock?p:new Uint8Array(p));this.size=this.parts.reduce((n,p)=>n+(p instanceof BlobMock?p.size:p.length),0);this.type=opts.type||''}async arrayBuffer(){let out=new Uint8Array(this.size),off=0;for(const p of this.parts){let q=p instanceof BlobMock?new Uint8Array(await p.arrayBuffer()):p;out.set(q,off);off+=q.length}return out.buffer}async text(){return dec(new Uint8Array(await this.arrayBuffer()))}}
class FileMock extends BlobMock{constructor(parts,name,opts){super(parts,opts);this.name=name}}
const clone=o=>o instanceof BlobMock?o:Array.isArray(o)?o.map(clone):o&&typeof o==='object'?Object.fromEntries(Object.entries(o).map(([k,v])=>[k,clone(v)])):o;
let n=0;const id=()=>'00000000-0000-4000-8000-'+String(++n).padStart(12,'0');
// Stub only: not a cryptographic digest. Browser suite uses native SHA-256.
let hashCalls=0;const hash=async b=>{hashCalls++;let h=2166136261;for(const v of b)h=Math.imul(h^v,16777619)>>>0;return h.toString(16).padStart(8,'0').repeat(8)};
const model=compile(source("js/model.js"),{Blob:BlobMock,crypto:{randomUUID:id}},["SCHEMA_VERSION","validateState","counts","initialState","migrateState","LEGACY_COLLECTIONS","RECORD_COLLECTIONS","STATE_COLLECTIONS","PDF_FILE_LIMIT","PDF_ARCHIVE_LIMIT","PDF_MIME","validPdfName","pdfBytes","replicateDocumentRecord"]);
const pdf=compile(source("js/pdf.js"),{...model,TextDecoder:class{decode(b){return String.fromCharCode(...b)}},Blob:BlobMock},["validatePdfBytes","humanBytes"]);
let local,writeCount=0;const replaceState=async(candidate,revision)=>{if(revision!==local.revision)throw Error('Archivio modificato');local={...clone(candidate),revision:revision+1};writeCount++;return local};
const btoa=s=>base64(Uint8Array.from(s,c=>c.charCodeAt(0))),atob=s=>Array.from(unbase64(s),n=>String.fromCharCode(n)).join('');
const api=compile(source("js/backup.js"),{...model,...pdf,hashPdf:hash,replaceState,Blob:BlobMock,File:FileMock,structuredClone:clone,btoa,atob},["encodeBase64Parts","decodeBase64","makeBackup","validateBackup","parseBackup","backupFile","backupCounts","importBackup","eraseArchive","BACKUP_FILE_LIMIT"]);
compile(source("js/views/settings.js"),{},["settingsView"]);
const assert=(condition,msg)=>{if(!condition)throw Error(msg||'assertion failed')};
let checks=[];function pass(msg){checks.push(msg);log("PASS "+checks.length+" "+msg)}
async function rejects(fn,re){try{await fn()}catch(e){if(!re||re.test(e.message))return;throw e}throw Error("expected rejection")}
for(const len of [1,2,3,24575,24576,24577,65537]){const bytes=Uint8Array.from({length:len},(_,i)=>(i*31)%256),encoded=[...api.encodeBase64Parts(bytes)].join('');assert(encoded===base64(bytes));assert(base64(api.decodeBase64(encoded,len))===encoded)}pass("Base64 canonical chunk roundtrip at boundaries");
for(const [v,s] of [["AB==",1],["A===",1],["AAAA",1],["☃AAA",2],["AA A",2],["AAA=",3],["",0]])await rejects(()=>api.decodeBase64(v,s));
pass("Reject invalid length, alphabet, pad bits and noncanonical padding");
const fixture=model.initialState(),trip1=id(),trip2=id(),record=id(),record2=id(),pdf1=id(),pdf2=id();
fixture.trips.push({id:trip1,name:'Viaggio 日本 🌸',startDate:'2026-12-20',endDate:'2027-01-03',destinations:[{id:id(),name:'Tokyo'}]},{id:trip2,name:'Viaggio 2',startDate:'2027-01-10',endDate:'2027-01-14',destinations:[{id:id(),name:'Roma'}]});
const bytes1=enc('%PDF-1.4\n'+ 'a'.repeat(50000)+'\n%%EOF\n'), bytes2=enc('%PDF-1.4\nSynthetic\n%%EOF\n');
fixture.documentFiles.push({id:pdf1,name:'biglietto-日本.pdf',size:bytes1.length,sha256:await hash(bytes1),blob:new BlobMock([bytes1],{type:model.PDF_MIME})},{id:pdf2,name:'b.pdf',size:bytes2.length,sha256:await hash(bytes2),blob:new BlobMock([bytes2],{type:model.PDF_MIME})});
fixture.documentRecords.push({id:record,tripId:trip1,categoryId:'identity',name:'Documento',description:'Note 🎫',attachmentIds:[pdf1,pdf2]},{id:record2,tripId:trip2,categoryId:'identity',name:'Copia',description:'',attachmentIds:[pdf1]});
model.validateState(fixture);local=clone(fixture);let progress=[];const file=await api.backupFile(fixture,(a,b)=>progress.push([a,b]));const envelope=JSON.parse(await file.text());
assert(file.size===enc(await file.text()).length&&envelope.schemaVersion===3&&envelope.data.documentFiles.length===2);assert(JSON.stringify(progress)==='[[1,2],[2,2]]');pass("Chunked export exact UTF-8 bytes and progress");
assert(envelope.data.documentFiles[0].base64===base64(bytes1));assert(envelope.data.documentFiles[1].base64===base64(bytes2));pass("Two physical PDF payloads preserve exact bytes");
const restored=await api.parseBackup(file);assert(restored.schemaVersion===3);assert(JSON.stringify(restored.state.documentRecords)===JSON.stringify(fixture.documentRecords));assert(base64(new Uint8Array(await restored.state.documentFiles[0].blob.arrayBuffer()))===base64(bytes1));pass("Export and parse preserve Unicode metadata, IDs and shared references");
assert(api.backupCounts(restored.state).pdfFiles===2&&api.backupCounts(restored.state).pdfReferences===3);pass("Physical and reference counts distinct");
const direct=await api.makeBackup(fixture);assert(JSON.stringify(direct.data)===JSON.stringify(envelope.data));pass("Object and chunked-file backup agree");
const empty=await api.parseBackup(await api.backupFile(model.initialState()));assert(empty.state.documentFiles.length===0);pass("Empty archive export/parse");
for(const schema of [1,2]){const b=clone(envelope);b.schemaVersion=schema;delete b.data.documentFiles;if(schema===1)delete b.data.documentRecords;else b.data.documentRecords.forEach(r=>delete r.attachmentIds);const s=await api.validateBackup(b);assert(s.schemaVersion===3&&s.documentFiles.length===0&&s.documentRecords.length===(schema===1?0:2));assert(s.trips[0].name===fixture.trips[0].name)}pass("Legacy schemas 1 and 2 migrate additively");
for(const mutate of [b=>b.data.documentRecords[0].attachmentIds.push('missing'),b=>b.data.documentRecords[0].attachmentIds.push(pdf1),b=>b.data.documentRecords[0].attachmentIds=[pdf1],b=>b.data.documentFiles.push(clone(b.data.documentFiles[0]))]){
 const b=clone(envelope);mutate(b);const previous=hashCalls;await rejects(()=>api.validateBackup(b));assert(hashCalls===previous)}
pass("Invalid graph and duplicate file IDs fail before any digest");
for(const mutate of [b=>b.data.documentFiles[0].sha256='0'.repeat(64),b=>b.data.documentFiles[0].base64=b.data.documentFiles[0].base64.slice(0,-1)+'!',b=>b.data.documentFiles[0].size++,b=>b.schemaVersion=9,b=>b.appId='other',b=>b.data.trips[0].opaque='x']){
 const b=clone(envelope);mutate(b);await rejects(()=>api.validateBackup(b))}
pass("Corrupt hash, encoding, size, version, application and fields rejected");
let bad=clone(fixture);bad.documentFiles[0].sha256='0'.repeat(64);await rejects(()=>api.backupFile(bad),/Integrità/);await rejects(()=>api.importBackup(bad,0),/Integrità/);assert(writeCount===0);pass("Export and restore reject corrupted local payload");
bad=clone(fixture);bad.trips[0].opaque='unexpected';await rejects(()=>api.backupFile(bad),/Campi/);pass("Export does not produce structurally unimportable metadata");
await api.importBackup(restored.state,local.revision);assert(writeCount===1&&local.revision===1);await rejects(()=>api.importBackup(restored.state,0),/modificato/);assert(writeCount===1);pass("Final validation and stale revision delegation to transaction (simulated)");
for(const f of [null,{size:0},{size:api.BACKUP_FILE_LIMIT+1},{size:10,text:async()=>"{bad"}])await rejects(()=>api.parseBackup(f));pass("Missing oversized and malformed JSON rejected without write");
await api.eraseArchive(local.revision);assert(local.documentRecords.length===0&&local.documentFiles.length===0);pass("Explicit erase delegates full reset (simulated)");
log("TOTAL "+checks.length+" PASS (logic only, mocked platform APIs)");
return checks;

}
await run(path=>readFileSync(new URL('../'+path,import.meta.url),'utf8'),bytes=>Buffer.from(bytes).toString('base64'),encoded=>new Uint8Array(Buffer.from(encoded,'base64')),console.log);
