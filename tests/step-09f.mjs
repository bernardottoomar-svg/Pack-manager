import {createRequire} from 'node:module'; const {chromium}=createRequire(import.meta.url)('playwright');
import {cpSync,mkdtempSync,rmSync,readFileSync,statSync} from 'node:fs';
import {createServer} from 'node:http';
import {resolve,join,extname,sep} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
// Run against a local checkout of V1.0, 09B–09E or the certified 2.0.0 baseline. Never against production.
const candidate=fileURLToPath(new URL('../',import.meta.url));
if(!process.argv[2])throw Error('Usage: node tests/step-09f.mjs /path/to/baseline');
const baseline=resolve(process.argv[2]);
if(!/PACK MANAGER · (?:1\.0\.0-rc\.1|2\.0\.0-dev\.[1234]|2\.0\.0)<\/span>/.test(readFileSync(join(baseline,'index.html'),'utf8')))throw Error('V1, 09B–09E or exact 2.0.0 baseline required');
const preview=mkdtempSync(join(tmpdir(),'pack-09f-'));
const copy=source=>cpSync(source,preview,{recursive:true,filter:path=>!path.split(sep).includes('.git')&&!path.split(sep).includes('node_modules')});
copy(baseline);
const mime={'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=createServer((req,res)=>{try{const pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);let path=resolve(preview,'.'+pathname);if(path!==preview&&!path.startsWith(preview+sep))throw Error('Invalid path');if(statSync(path).isDirectory())path=join(path,'index.html');res.writeHead(200,{'Content-Type':mime[extname(path)]||'application/octet-stream','Cache-Control':'no-store'});res.end(readFileSync(path))}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try {
 browser=await chromium.launch(process.env.PACK_CHROMIUM?{executablePath:process.env.PACK_CHROMIUM}:{});
const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
const url='http://127.0.0.1:'+server.address().port+'/';let checks=0;
function pass(name){console.log('PASS '+(++checks)+' '+name)}
 const A='00000000-0000-4000-8000-000000000001',B='00000000-0000-4000-8000-000000000002',C='00000000-0000-4000-8000-000000000003',R='00000000-0000-4000-8000-000000000012';
 const state=()=>page.evaluate(async()=>{const s=await (await import('./js/db.js')).readState();return {...s,...(s.documentFiles?{documentFiles:await Promise.all(s.documentFiles.map(async f=>({...f,blob:[...new Uint8Array(await f.blob.arrayBuffer())]})))}:{})}});
 const category=id=>page.locator(`[data-category="${id}"]`);
 const record=name=>page.locator('.document-record').filter({has:page.getByText(name,{exact:true})});
 const dialog=page.locator('dialog[open]');
 const ensureOpen=async id=>{if(await category(id).getAttribute('open')===null)await category(id).locator(':scope > summary').click()};
 const create=async(id,name)=>{await ensureOpen(id);await category(id).getByRole('button',{name:'+ Aggiungi record',exact:true}).click();await dialog.getByLabel('Nome',{exact:true}).fill(name)};
 const save=async name=>{await dialog.getByRole('button',{name:'Salva record',exact:true}).click();await dialog.waitFor({state:'hidden'});await record(name).waitFor()};
 const upload=async files=>{await dialog.locator('input[type=file]').setInputFiles(files);await dialog.locator('.pdf-section [role=status]').waitFor();await page.waitForFunction(()=>!document.querySelector('dialog[open] .pdf-add').disabled)};
 // Synthetic, structurally valid one-page PDF with offsets and xref table; no personal data.
 function pdf(text){const stream=`BT /F1 14 Tf 50 750 Td (${text}) Tj ET`,objs=[`<< /Type /Catalog /Pages 2 0 R >>`,`<< /Type /Pages /Kids [3 0 R] /Count 1 >>`,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>`,`<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>`,`<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`];let output='%PDF-1.4\n',offsets=[0];for(let i=0;i<objs.length;i++){offsets.push(Buffer.byteLength(output));output+=`${i+1} 0 obj\n${objs[i]}\nendobj\n`}const cross=Buffer.byteLength(output);output+=`xref\n0 6\n0000000000 65535 f \n${offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${cross}\n%%EOF\n`;return Buffer.from(output)}
 const one={name:'biglietto-test.pdf',mimeType:'application/pdf',buffer:pdf('TEST UNO')},two={name:'hotel-test.pdf',mimeType:'application/pdf',buffer:pdf('TEST DUE')},three={name:'altro-test.pdf',mimeType:'application/pdf',buffer:pdf('TEST TRE')};

 const snap=()=>page.evaluate(async()=>await (await import('./js/backup.js')).makeBackup(await (await import('./js/db.js')).readState()));
 const normalized=async b=>page.evaluate(async b=>{const s=await (await import('./js/backup.js')).validateBackup(b);return {...s,documentFiles:await Promise.all(s.documentFiles.map(async f=>({...f,blob:[...new Uint8Array(await f.blob.arrayBuffer())]}))) }},b);
 const go=async t=>{await page.goto(url+'#documenti/'+t);await page.locator('.document-category').first().waitFor()};
 const restore=async b=>page.evaluate(async b=>{const {readState}=await import('./js/db.js');const {validateBackup,importBackup}=await import('./js/backup.js');await importBackup(await validateBackup(b),(await readState()).revision)},b);
 const chooser=page.locator('input[type=file][accept=".json,application/json"]');
 const importJson=async b=>chooser.setInputFiles({name:'fixture.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(b))});
 const seedFiles=async()=>{await go(A);await create('identity','Documento PDF preesistente');await upload([one,two]);await save('Documento PDF preesistente');await page.evaluate(async({A,B})=>{const {mutateState}=await import('./js/db.js'),model=await import('./js/model.js');await mutateState(s=>{const record=s.documentRecords.find(r=>r.tripId===A&&r.name==='Documento PDF preesistente');if(model.replicateDocumentRecord)model.replicateDocumentRecord(s,record,[B]);else s.documentRecords.push({...record,id:crypto.randomUUID(),tripId:B,attachmentIds:[...record.attachmentIds]})})},{A,B})};
 await page.goto(url);await page.locator('#content').getByText('Non hai ancora viaggi programmati.').waitFor();await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);await page.reload();await page.locator('#content').getByText('Non hai ancora viaggi programmati.').waitFor();
 await page.evaluate(async({A,B,C,R})=>{
  const {mutateState}=await import('./js/db.js');const dt=d=>{const a=new Date();a.setDate(a.getDate()+d);return [a.getFullYear(),String(a.getMonth()+1).padStart(2,'0'),String(a.getDate()).padStart(2,'0')].join('-')};
  const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
  await mutateState(s=>{
   for(const [key,name,start,end,d] of [[A,'A',5,10,20],[B,'B',-20,-5,21],[C,'C',15,22,22]])s.trips.push({id:key,name:'Viaggio Test '+name,startDate:dt(start),endDate:dt(end),destinations:[{id:id(d),name:'Località '+name}]});
   s.containers.push({id:id(5),tripId:A,type:'hold23',name:'Valigia Test',weightKg:12,limitKg:23},{id:id(9),tripId:A,type:'outfit',name:'Outfit da viaggio',weightKg:null,limitKg:null});s.categories.push({id:id(10),name:'Categoria Test'});s.items.push({id:id(6),containerId:id(5),name:'Oggetto Test',categoryId:id(10),quantity:2,prepared:true});s.templates.push({id:id(7),name:'Template Test',items:[{id:id(8),name:'Test',categoryId:'base-0',quantity:null}]});
   if(s.schemaVersion>=2)s.documentRecords.push({id:R,tripId:A,categoryId:'identity',name:'Record preesistente',description:'Dati originali',...(s.schemaVersion===3?{attachmentIds:[]}:{})});
  });
 },{A,B,C,R});

 const legacySchema=(await state()).schemaVersion;if(legacySchema===3)await seedFiles();
 const before=await state(),oldBackup=await snap();pass('Baseline seeded, including shared PDF references on schema 3');
 copy(candidate);await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()});await page.waitForFunction(expected=>document.querySelector('.eyebrow').textContent.trim()==='PACK MANAGER · '+expected,process.env.PACK_EXPECTED_VERSION||'2.0.0-dev.5',{timeout:20000});
 const migrated={...before,schemaVersion:3,documentRecords:(before.documentRecords??[]).map(r=>({...r,attachmentIds:r.attachmentIds??[]})),documentFiles:before.documentFiles??[]};
 assert.deepEqual(await state(),migrated);pass('Update preserves all baseline collections, record IDs, Blob bytes and revision');
 assert.deepEqual(await normalized(oldBackup),{...migrated,revision:0});pass('Pre-upgrade backup remains importable without data loss');
 if(legacySchema!==3)await seedFiles();
 const intact=await state(),backup=await snap();
 assert.equal(backup.data.documentFiles.length,2);assert.equal(intact.documentRecords.reduce((n,r)=>n+r.attachmentIds.length,0),4);
 assert.equal(backup.data.documentFiles[0].base64,one.buffer.toString('base64'));pass('Backup has two unique payloads and four references');
 const object=await page.evaluate(async()=>{const db=await import('./js/db.js'),b=await import('./js/backup.js'),s=await db.readState();const file=await b.backupFile(s);const envelope=JSON.parse(await file.text());return {size:file.size,text:await file.text(),envelope,count:b.backupCounts(s)}});
 assert.equal(object.size,Buffer.byteLength(object.text));assert.deepEqual(object.envelope.data,backup.data);assert.equal(object.count.pdfFiles,2);assert.equal(object.count.pdfReferences,4);pass('Chunked file serializes identical data with exact UTF-8 size and correct counts');
 await context.setOffline(true);await page.goto(url+'#impostazioni');await page.getByRole('button',{name:'Esporta backup JSON',exact:true}).click();
 await dialog.getByRole('button',{name:'Scarica file JSON',exact:true}).waitFor();const downloading=page.waitForEvent('download');await dialog.getByRole('button',{name:'Scarica file JSON',exact:true}).click();const downloaded=await downloading;const exported=JSON.parse(readFileSync(await downloaded.path(),'utf8'));assert.deepEqual(exported.data,backup.data);await dialog.getByRole('button',{name:'Chiudi',exact:true}).last().click();pass('Offline settings export real download with exact backup contents');
 await importJson(exported);await dialog.getByText('Dati da importare',{exact:true}).waitFor();assert.equal(await dialog.getByRole('button',{name:'Sostituisci archivio',exact:true}).isDisabled(),true);
 const preventive=page.waitForEvent('download');await dialog.getByRole('button',{name:'Scarica backup attuale',exact:true}).click();const savedBefore=JSON.parse(readFileSync(await (await preventive).path(),'utf8'));assert.deepEqual(savedBefore.data,backup.data);
 await dialog.getByRole('button',{name:'Annulla',exact:true}).click();assert.deepEqual(await state(),intact);pass('Preview requires acknowledgement, exports preventive backup and cancels without changes');
 const invalid=structuredClone(exported);invalid.data.documentFiles[0].sha256='0'.repeat(64);await importJson(invalid);await page.getByText(/Importazione annullata: Integrità PDF/).waitFor();assert.equal(await dialog.count(),0);assert.deepEqual(await state(),intact);pass('Corrupt digest rejected before preview or writes');
 await page.evaluate(async()=>{const {mutateState}=await import('./js/db.js');await mutateState(s=>{s.trips[0].name='Modifica prima del ripristino'})});
 await importJson(exported);await dialog.getByText('Dati da importare',{exact:true}).waitFor();await dialog.getByLabel('Ho compreso che i dati attuali verranno sostituiti.').check();page.once('dialog',d=>d.accept());await dialog.getByRole('button',{name:'Sostituisci archivio',exact:true}).click();await dialog.waitFor({state:'hidden'});assert.deepEqual({...await state(),revision:0},{...intact,revision:0});pass('Confirmed offline UI restore reproduces archive byte for byte');
 await importJson(exported);await dialog.getByText('Dati da importare',{exact:true}).waitFor();
 await page.evaluate(async()=>{const {mutateState}=await import('./js/db.js');await mutateState(s=>{s.trips[0].name='Modifica concorrente'})});const newer=await state();
 await dialog.getByLabel('Ho compreso che i dati attuali verranno sostituiti.').check();await dialog.getByRole('button',{name:'Sostituisci archivio',exact:true}).click();await dialog.getByText(/Archivio modificato/).waitFor();assert.deepEqual(await state(),newer);await dialog.getByRole('button',{name:'Annulla',exact:true}).click();pass('Preview revision protection preserves concurrent changes');
 for(const schema of [1,2]){const old=structuredClone(exported);old.schemaVersion=schema;delete old.data.documentFiles;if(schema===1)delete old.data.documentRecords;else old.data.documentRecords.forEach(r=>delete r.attachmentIds);await importJson(old);await dialog.getByText(schema===1?/Il backup V1 non contiene/:/Il backup schema 2 non contiene/).waitFor();await dialog.getByRole('button',{name:'Annulla',exact:true}).click()}
 assert.deepEqual(await state(),newer);pass('Legacy schema previews explicitly disclose loss of records/PDF and allow cancellation');
 const result=await page.evaluate(async()=>{const b=await import('./js/backup.js'),db=await import('./js/db.js'),s=await db.readState();s.documentFiles[0].sha256='0'.repeat(64);let failures=0;try{await b.backupFile(s)}catch{failures++}try{await b.importBackup(s,s.revision)}catch{failures++}return failures});assert.equal(result,2);assert.deepEqual(await state(),newer);pass('Both export and final restore reject damaged local PDF candidate');
 const codec=await page.evaluate(async()=>{const b=await import('./js/backup.js');for(const len of [1,2,3,24575,24576,24577,65537]){const bytes=Uint8Array.from({length:len},(_,i)=>(i*31)%256),encoded=[...b.encodeBase64Parts(bytes)].join(''),decoded=b.decodeBase64(encoded,len);if(decoded.some((n,i)=>n!==bytes[i]))return false}for(const [v,s] of [['AB==',1],['A===',1],['AAAA',1],['AAA=',3]]){let failed=false;try{b.decodeBase64(v,s)}catch{failed=true}if(!failed)return false}return true});assert.equal(codec,true);pass('Chunk boundaries and canonical Base64 verified using browser APIs');
 const limits=await page.evaluate(async()=>{const {parseBackup,BACKUP_FILE_LIMIT}=await import('./js/backup.js');let reads=0,failures=0;for(const size of [0,BACKUP_FILE_LIMIT+1])try{await parseBackup({size,text:async()=>{reads++;return '{}'}})}catch{failures++}return {reads,failures}});assert.deepEqual(limits,{reads:0,failures:2});pass('Oversize and empty input rejected before reading');
 if(process.env.PACK_LARGE==='1'){
  // Synthetic 50 MiB of PDF bytes; native File, WebCrypto, Blob and isolated IndexedDB.
  const large=await page.evaluate(async()=>{const m=await import('./js/model.js'),p=await import('./js/pdf.js'),b=await import('./js/backup.js'),db=await import('./js/db.js');const original=await db.readState(),originalBackup=await b.makeBackup(original),s=await db.readState(),t=s.trips[0];s.documentFiles=[];s.documentRecords=[];
   for(const mib of [15,15,15,5]){
    const bytes=new Uint8Array(mib*1024*1024);bytes.fill(32);bytes.set(new TextEncoder().encode('%PDF-1.4\n'));bytes.set(new TextEncoder().encode('\n%%EOF\n'),bytes.length-7);
    const f=await p.preparePdf(new File([bytes],'fixture-'+mib+'.pdf',{type:'application/pdf'}));m.saveDocumentRecord(s,t.id,{categoryId:'other',name:'Fixture',description:''},null,[f]);
   }
   const file=await b.backupFile(s),restored=(await b.parseBackup(file)).state;const hashes=await Promise.all(restored.documentFiles.map(async f=>await p.hashPdf(new Uint8Array(await f.blob.arrayBuffer()))===f.sha256));
   const size=m.pdfBytes(restored),metadata=state=>({...state,revision:0,documentFiles:state.documentFiles.map(({blob,...fields})=>fields)});
   await b.importBackup(restored,original.revision);
   const persisted=await db.readState(),persistedHashes=await Promise.all(persisted.documentFiles.map(async f=>await p.hashPdf(new Uint8Array(await f.blob.arrayBuffer()))===f.sha256));
   const persistedSize=m.pdfBytes(persisted),persistedMetadata=metadata(persisted),expectedPersistedMetadata=metadata(restored),revisionAdvanced=persisted.revision===original.revision+1;
   await b.importBackup(await b.validateBackup(originalBackup),persisted.revision);
   const recovered=await db.readState(),recoveryMetadata=metadata(recovered),expectedRecoveryMetadata=metadata(original),recoveredRevision=recovered.revision===original.revision+2;
   return {size,backupSize:file.size,hashes,unique:restored.documentFiles.length,persistedSize,persistedHashes,persistedMetadata,expectedPersistedMetadata,revisionAdvanced,recoveryMetadata,expectedRecoveryMetadata,recoveredRevision};
  },null);assert.equal(large.size,50*1024*1024);assert.equal(large.unique,4);assert.ok(large.hashes.every(Boolean));assert.ok(large.backupSize<80*1024*1024);pass('50 MiB archive round-trip with native SHA-256, exact bytes and unique payloads');
  assert.equal(large.persistedSize,50*1024*1024);assert.ok(large.persistedHashes.every(Boolean));assert.deepEqual(large.persistedMetadata,large.expectedPersistedMetadata);assert.ok(large.revisionAdvanced);pass('50 MiB archive committed to real IndexedDB and verified by reading every PDF hash and metadata');
  assert.deepEqual(large.recoveryMetadata,large.expectedRecoveryMetadata);assert.ok(large.recoveredRevision);assert.deepEqual({...await state(),revision:0},{...newer,revision:0});pass('Original isolated archive recovered after 50 MiB restore with exact PDF bytes and metadata');
 }
 await restore(oldBackup);assert.deepEqual({...await state(),revision:0},{...migrated,revision:0});pass('Pre-upgrade backup restore preserves all original collections and bytes');
 assert.deepEqual(errors,[]);pass('No uncaught JavaScript errors');
 await context.close();console.log('TOTAL '+checks+' PASS');
} finally {await browser?.close();await new Promise(r=>server.close(r));rmSync(preview,{recursive:true,force:true})}
