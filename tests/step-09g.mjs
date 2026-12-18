import {createRequire} from 'node:module'; const {chromium}=createRequire(import.meta.url)('playwright');
import {cpSync,mkdtempSync,rmSync,readFileSync,statSync} from 'node:fs';
import {createServer} from 'node:http';
import {resolve,join,extname,sep} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
// Fresh-install, cross-module regression suite for the current candidate only.
const candidate=fileURLToPath(new URL('../',import.meta.url));
const preview=mkdtempSync(join(tmpdir(),'pack-09g-'));
const copy=source=>cpSync(source,preview,{recursive:true,filter:path=>!path.split(sep).includes('.git')&&!path.split(sep).includes('node_modules')});
copy(candidate);
const mime={'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=createServer((req,res)=>{try{const pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);let path=resolve(preview,'.'+pathname);if(path!==preview&&!path.startsWith(preview+sep))throw Error('Invalid path');if(statSync(path).isDirectory())path=join(path,'index.html');res.writeHead(200,{'Content-Type':mime[extname(path)]||'application/octet-stream','Cache-Control':'no-store'});res.end(readFileSync(path))}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser,activePage;
try {
 browser=await chromium.launch(process.env.PACK_CHROMIUM?{executablePath:process.env.PACK_CHROMIUM}:{});
const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,timezoneId:'Europe/Rome'});
const page=await context.newPage();activePage=page;page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));

const url='http://127.0.0.1:'+server.address().port+'/';let checks=0;
const pass=name=>console.log('PASS '+(++checks)+' '+name);
const content=page.locator('#content'),dialog=page.locator('dialog[open]');
const btn=(name,root=page)=>root.getByRole('button',{name,exact:true});
const state=()=>page.evaluate(async()=>{const {readState}=await import('./js/db.js'),s=await readState();return {...s,documentFiles:await Promise.all(s.documentFiles.map(async f=>({...f,blob:[...new Uint8Array(await f.blob.arrayBuffer())]})))}});
const normalized=s=>({...s,revision:0});
const waitState=async predicate=>{for(let i=0;i<100;i++){const s=await state();if(predicate(s))return s;await new Promise(r=>setTimeout(r,25))}throw Error('state not updated')};
const open=async(hash,locator)=>{await page.goto(url+'#'+hash);await locator.waitFor()};
const finish=async(name)=>{await btn(name,dialog).click();await dialog.waitFor({state:'hidden'})};
const row=name=>content.locator('.item-row').filter({has:page.getByText(name,{exact:true})});
const doc=name=>content.locator('.document-record').filter({has:page.getByText(name,{exact:true})});
const cat=id=>content.locator('[data-category="'+id+'"]');
const showCat=async id=>{if(await cat(id).getAttribute('open')===null)await cat(id).locator(':scope > summary').click()};
 // Synthetic, structurally valid one-page PDF with offsets and xref table; no personal data.
 function pdf(text){const stream=`BT /F1 14 Tf 50 750 Td (${text}) Tj ET`,objs=[`<< /Type /Catalog /Pages 2 0 R >>`,`<< /Type /Pages /Kids [3 0 R] /Count 1 >>`,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>`,`<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>`,`<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`];let output='%PDF-1.4\n',offsets=[0];for(let i=0;i<objs.length;i++){offsets.push(Buffer.byteLength(output));output+=`${i+1} 0 obj\n${objs[i]}\nendobj\n`}const cross=Buffer.byteLength(output);output+=`xref\n0 6\n0000000000 65535 f \n${offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${cross}\n%%EOF\n`;return Buffer.from(output)}

const one={name:'biglietto-fixture.pdf',mimeType:'application/pdf',buffer:pdf('TEST G')};
// Deterministic API responses only; not a live forecast.
await page.addInitScript(()=>{
 const original=window.fetch.bind(window);
 const iso=d=>{const a=new Date();a.setDate(a.getDate()+d);return [a.getFullYear(),String(a.getMonth()+1).padStart(2,'0'),String(a.getDate()).padStart(2,'0')].join('-')};
 window.fixtureWeatherMode='ok';
 window.fetch=(input,init)=>{
  const u=new URL(typeof input==='string'?input:input.url,location.href);
  if(u.hostname==='geocoding-api.open-meteo.com')return Promise.resolve(new Response(JSON.stringify({results:[{name:'Roma',admin1:'Lazio',country:'Italia',latitude:41.9,longitude:12.5,timezone:'Europe/Rome'}]}),{status:200,headers:{'Content-Type':'application/json'}}));
  if(u.hostname==='api.open-meteo.com'){
   if(window.fixtureWeatherMode==='error')return Promise.resolve(new Response('{}',{status:503}));
   return Promise.resolve(new Response(JSON.stringify({daily:{time:[iso(1),iso(2),iso(3)],temperature_2m_min:[5,6,7],temperature_2m_max:[12,14,13],weather_code:[3,61,61],precipitation_sum:[0,1,1],snowfall_sum:[0,0,0]}}),{status:200,headers:{'Content-Type':'application/json'}}));
  }return original(input,init)
 };
});
await page.goto(url);await content.getByText('Non hai ancora viaggi programmati.').waitFor();
await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);await page.reload();await content.getByText('Non hai ancora viaggi programmati.').waitFor();
const empty=await state();assert.equal(empty.schemaVersion,3);assert.equal(empty.trips.length,0);assert.equal(empty.documentRecords.length,0);
const pwa=await page.evaluate(async()=>{const manifest=await(await fetch('./manifest.webmanifest')).json();return {manifest,cache:await caches.keys(),icons:await Promise.all(manifest.icons.map(i=>fetch(i.src).then(r=>r.ok)))}});
assert.equal(pwa.manifest.display,'standalone');assert.ok(pwa.cache.includes('pack-manager-shell-'+(process.env.PACK_EXPECTED_VERSION||'2.0.0-dev.5')));assert.equal((await page.locator('.eyebrow').textContent()).trim(),'PACK MANAGER · '+(process.env.PACK_EXPECTED_VERSION||'2.0.0-dev.5'));assert.ok(pwa.icons.every(Boolean));assert.equal(await page.locator('nav a').count(),4);pass('Fresh install schema 3, manifest, cached shell, icon files and four tabs');
const dates=await page.evaluate(()=>{const date=d=>{const a=new Date();a.setDate(a.getDate()+d);return [a.getFullYear(),String(a.getMonth()+1).padStart(2,'0'),String(a.getDate()).padStart(2,'0')].join('-')};return {start:date(1),end:date(5),pastStart:date(-10),pastEnd:date(-5),futureStart:date(30),futureEnd:date(35)}});
const tripForm=async(name,start,end,resolvePlace=false)=>{
 await btn('+ Nuovo viaggio').click();await page.getByLabel('Nome viaggio').fill(name);await page.getByLabel('Partenza',{exact:true}).first().fill(start);await page.getByLabel('Ritorno',{exact:true}).fill(end);await page.getByLabel('Destinazione',{exact:true}).fill('Roma');
 if(resolvePlace){await btn('Cerca località per meteo').click();await btn('Roma, Lazio, Italia').click()}
};
await tripForm('Viaggio Test G',dates.start,dates.end,true);await content.getByText('5 giorni',{exact:true}).waitFor();await btn('Aggiungi Valigia stiva 23 kg').click();await btn('Aggiungi Valigia stiva 23 kg').click();await btn('Aggiungi Zaino (bagaglio a mano)').click();
await btn('+ Bagaglio di altra tipologia').click();await page.getByLabel('Nome',{exact:true}).fill('Sacca Test');await page.getByLabel('Limite di peso (kg, facoltativo)').fill('8');await btn('Aggiungi bagaglio').click();await page.getByRole('switch').check();await btn('Salva viaggio').click();
await page.waitForURL(/#viaggio\//);await btn('Documenti di viaggio').waitFor();
let s=await state();const a=s.trips[0].id,held=s.containers.filter(c=>c.type==='hold23'),bag=held[0].id,bag2=held[1].id,outfit=s.containers.find(c=>c.type==='outfit').id,custom=s.containers.find(c=>c.type==='custom').id;
assert.equal(s.containers.length,5);assert.equal(s.containers.find(c=>c.id===custom).limitKg,8);assert.equal(s.trips[0].destinations[0].latitude,41.9);pass('Trip duration, geocoding selection, repeated bags, custom limit and outfit');
await content.getByText(/5° \/ 14°/).waitFor();await content.getByText(/Copertura:.*parziale/).waitFor();await content.getByText(/Pioggia/).waitFor();
s=await state();assert.equal(s.weather.length,1);const weather=s.weather[0];assert.equal(weather.min,5);assert.equal(weather.max,14);assert.equal(weather.rain,true);pass('Weather aggregate, partial dates and precipitation via deterministic Open-Meteo responses');
await page.evaluate(()=>{window.fixtureWeatherMode='error'});await btn('Aggiorna meteo').click();await content.getByText(/Errore di aggiornamento · ultimo dato salvato/).waitFor();assert.deepEqual((await state()).weather,[weather]);pass('Weather error preserves previous cached forecast');
await open('bagaglio/'+bag,btn('Modifica nome e peso'));await btn('Modifica nome e peso').click();await dialog.getByLabel('Nome',{exact:true}).fill('Valigia Test');await dialog.getByLabel('Peso effettivo (kg)').fill('24');await dialog.getByLabel('Limite di peso (kg)').fill('23');await finish('Salva modifiche');await content.getByText(/Eccedenza: 1 kg/).waitFor();
assert.equal((await state()).containers.find(c=>c.id===bag).weightKg,24);pass('Bag rename and measured weight with overweight feedback');
async function addItem(name,category,qty=null,newCategory=null){
 await btn('+ Aggiungi oggetto').click();await dialog.getByLabel('Nome oggetto').fill(name);await dialog.locator('select').selectOption(category);
 if(newCategory)await dialog.getByRole('textbox',{name:'Nuova categoria',exact:true}).fill(newCategory);
 if(qty!==null){await btn('+ Aggiungi quantità',dialog).click();await dialog.getByLabel('Quantità',{exact:true}).fill(String(qty))}
 await finish('Salva oggetto');await content.getByRole('button',{name,exact:true}).waitFor();
}
await addItem('Magliette Test','base-0',3);await addItem('Caricatore Test','__new__',null,'Categoria Test G');
s=await state();const shirt=s.items.find(i=>i.name==='Magliette Test'),charger=s.items.find(i=>i.name==='Caricatore Test');assert.equal(shirt.quantity,3);assert.equal(charger.quantity,null);assert.ok(s.categories.some(c=>c.name==='Categoria Test G'&&c.id===charger.categoryId));pass('Items with optional quantities and custom categories');
await content.getByLabel('Preparato: Magliette Test',{exact:true}).check();await waitState(x=>x.items.find(i=>i.id===shirt.id).prepared);
await btn('Pronti').click();await btn('Magliette Test').waitFor();await content.getByText('Caricatore Test',{exact:true}).waitFor({state:'detached'});
await btn('Da preparare').click();await btn('Caricatore Test').waitFor();await content.getByText('Magliette Test',{exact:true}).waitFor({state:'detached'});await btn('Tutti').click();await btn('Magliette Test').waitFor();pass('Bag check state and ready/pending/all filters');
await btn('Magliette Test').click();await dialog.getByLabel('Quantità',{exact:true}).fill('4');await finish('Salva oggetto');assert.equal((await state()).items.find(i=>i.id===shirt.id).prepared,false);assert.equal((await state()).items.find(i=>i.id===shirt.id).quantity,4);pass('Change quantity resets preparation state');
await content.getByLabel('Preparato: Caricatore Test',{exact:true}).check();await waitState(x=>x.items.find(i=>i.id===charger.id).prepared);
await row('Caricatore Test').locator('summary').click();await btn('Sposta',row('Caricatore Test')).click();await dialog.locator('select').selectOption(bag2);await finish('Sposta');
assert.equal((await state()).items.find(i=>i.id===charger.id).containerId,bag2);assert.equal((await state()).items.find(i=>i.id===charger.id).prepared,true);pass('Move across bags preserves data and checked state');
await open('bagaglio/'+outfit,btn('Modifica outfit'));await content.getByText('Contenitore virtuale · nessun peso',{exact:true}).waitFor();await addItem('Scarpe viaggio','base-1');pass('Outfit behaves as independent virtual container without weight');
await open('picklist/'+a,btn('Da preparare'));await content.getByText('Scarpe viaggio',{exact:true}).waitFor();assert.equal(await content.getByText('Caricatore Test',{exact:true}).count(),0);
await btn('Tutti').click();await content.getByText('Caricatore Test',{exact:true}).waitFor();await content.locator('.form-grid select').first().selectOption('bag');await content.locator('.form-grid select').nth(1).selectOption(bag);await content.getByText('Scarpe viaggio',{exact:true}).waitFor({state:'detached'});await content.getByLabel('Preparato: Magliette Test',{exact:true}).check();await waitState(x=>x.items.find(i=>i.id===shirt.id).prepared);pass('Picklist grouping, bag/status filtering and shared preparation state');
await open('bagaglio/'+bag,btn('Salva come template'));assert.equal(await content.getByLabel('Preparato: Magliette Test',{exact:true}).isChecked(),true);
await btn('Salva come template').click();await dialog.getByLabel('Nome template').fill('Lista Test G');page.once('dialog',d=>d.accept());await finish('Salva');s=await state();const template=s.templates.find(t=>t.name==='Lista Test G');assert.equal(template.items.length,1);assert.equal(template.items[0].quantity,4);assert.ok(!('prepared' in template.items[0]));pass('Save bag template without preparation flags or bag identity');
await open('template/'+template.id,btn('Rinomina'));await btn('+ Aggiungi oggetto').click();await dialog.getByLabel('Nome oggetto').fill('Cavo Template');await dialog.locator('select').selectOption('base-4');await finish('Salva oggetto');await btn('Cavo Template').waitFor();
await btn('Duplica').click();await dialog.getByLabel('Nome template').fill('Lista Test G copia');await finish('Salva');s=await waitState(x=>x.templates.length===2);const templateCopy=s.templates.find(t=>t.id!==template.id);assert.equal(templateCopy.items.length,2);assert.notEqual(templateCopy.items[0].id,template.items[0].id);pass('Template editable and duplicable with independent IDs');
await open('bagaglio/'+custom,btn('Importa da template'));await btn('Importa da template').click();await dialog.locator('select').selectOption(template.id);await dialog.getByRole('checkbox',{name:/Magliette Test/}).uncheck();await finish('Importa selezionati');s=await state();assert.equal(s.items.filter(i=>i.containerId===custom).length,1);assert.equal(s.items.find(i=>i.containerId===custom).name,'Cavo Template');assert.equal(s.items.find(i=>i.containerId===custom).prepared,false);pass('Selective template import adds only checked rows without preparation status');
await open('viaggi',btn('+ Nuovo viaggio'));await tripForm('Viaggio Archivio G',dates.pastStart,dates.pastEnd);await btn('Salva viaggio').click();await page.waitForURL(/#viaggio\//);await btn('Documenti di viaggio').waitFor();const b=(await state()).trips.find(t=>t.name==='Viaggio Archivio G').id;
await open('viaggi',btn('+ Nuovo viaggio'));await btn('Archivio viaggi (1)').click();await content.getByText('Viaggio Archivio G',{exact:true}).waitFor();assert.equal(await content.getByText('Viaggio Test G',{exact:true}).count(),0);pass('Completed trip automatically classified in travel archive');
await open('viaggi',btn('+ Nuovo viaggio'));await tripForm('Viaggio Futuro G',dates.futureStart,dates.futureEnd,true);await btn('Salva viaggio').click();await page.waitForURL(/#viaggio\//);await content.getByText('È troppo presto!',{exact:true}).waitFor();const c=(await state()).trips.find(t=>t.name==='Viaggio Futuro G').id;pass('Weather too-early state distinct from connection and cache');
await open('viaggio/'+a,btn('Documenti di viaggio'));await btn('Documenti di viaggio').click();await cat('identity').waitFor();assert.equal(await content.locator('.document-category').count(),6);
await context.setOffline(true);await showCat('identity');await btn('+ Aggiungi record',cat('identity')).click();await dialog.getByLabel('Nome',{exact:true}).fill('Passaporto Test');await dialog.getByLabel('Descrizione (facoltativa)',{exact:true}).fill('Fixture offline');
await dialog.locator('input[type=file]').setInputFiles(one);await dialog.getByText(/1 PDF aggiunto/).waitFor();await finish('Salva record');await doc('Passaporto Test').waitFor();
s=await state();const original=s.documentRecords.find(r=>r.tripId===a);assert.equal(s.documentFiles.length,1);assert.deepEqual(s.documentFiles[0].blob,[...one.buffer]);const cachedWeather=s.weather;pass('Offline document creation from shared trip dashboard with byte-perfect PDF');
await doc('Passaporto Test').locator('summary').click();await btn('Replica',doc('Passaporto Test')).click();await dialog.locator('input[type=checkbox][value="'+b+'"]').check();await dialog.locator('input[type=checkbox][value="'+c+'"]').check();await finish('Replica in 2 viaggi');await content.getByText('Record replicato in 2 viaggi.',{exact:true}).waitFor();s=await state();assert.equal(s.documentRecords.length,3);assert.equal(s.documentFiles.length,1);assert.ok(s.documentRecords.every(r=>r.attachmentIds[0]===original.attachmentIds[0]));pass('Offline replica in archived and future trip shares PDF without duplication');
await open('documenti',btn('Archivio viaggi (1)'));await btn('Archivio viaggi (1)').click();await content.getByRole('link',{name:/Viaggio Archivio G/}).click();await cat('identity').waitFor();await showCat('identity');await doc('Passaporto Test').waitFor();await page.reload();await cat('identity').waitFor();await showCat('identity');await doc('Passaporto Test').waitFor();
await doc('Passaporto Test').locator('.document-record-open').click();const dl=page.waitForEvent('download');await btn('Salva file '+one.name,dialog).click();assert.deepEqual(readFileSync(await (await dl).path()),one.buffer);await finish('Annulla');pass('Archived document remains accessible, reloadable and downloadable offline');
await open('viaggio/'+a,btn('Documenti di viaggio'));await content.getByText(/Offline · ultimo aggiornamento disponibile/).waitFor();assert.deepEqual((await state()).weather,cachedWeather);pass('Cached weather persists offline after navigation and reload');
await context.setOffline(false);await btn('Duplica').click();await page.getByLabel('Nome viaggio').fill('Viaggio Duplicato G');await page.getByLabel('Partenza',{exact:true}).first().fill(dates.futureStart);await page.getByLabel('Ritorno',{exact:true}).fill(dates.futureEnd);await btn('Duplica viaggio').click();await page.waitForURL(/#viaggio\//);await btn('Documenti di viaggio').waitFor();
s=await state();const d=s.trips.find(t=>t.name==='Viaggio Duplicato G').id,dupe=s.containers.filter(x=>x.tripId===d);assert.equal(dupe.length,5);assert.ok(dupe.every(x=>x.weightKg===null));assert.equal(s.items.filter(i=>dupe.some(x=>x.id===i.containerId)).length,4);assert.ok(s.items.filter(i=>dupe.some(x=>x.id===i.containerId)).every(i=>!i.prepared));assert.equal(s.documentRecords.filter(r=>r.tripId===d).length,0);pass('Trip duplication preserves bags/items independently, resets weights/checks and does not copy documents');
await open('bagaglio/'+custom,btn('Elimina bagaglio'));page.once('dialog',d=>d.accept());await btn('Elimina bagaglio').click();await page.waitForURL('**/#viaggio/'+a);await btn('Documenti di viaggio').waitFor();await content.getByText('Aggiornamento…',{exact:true}).waitFor({state:'detached'});s=await state();assert.ok(!s.containers.some(x=>x.id===custom));assert.ok(!s.items.some(x=>x.containerId===custom));assert.equal(s.documentRecords.length,3);assert.equal(s.documentFiles.length,1);pass('Bag deletion cascades only its items; document archive unaffected');
await context.setOffline(true);await open('impostazioni',btn('Esporta backup JSON'));const beforeBackup=await state();await btn('Esporta backup JSON').click();await btn('Scarica file JSON',dialog).waitFor();const exp=page.waitForEvent('download');await btn('Scarica file JSON',dialog).click();const backup=JSON.parse(readFileSync(await (await exp).path(),'utf8'));await btn('Chiudi',dialog).last().click();assert.equal(backup.data.documentFiles.length,1);assert.equal(backup.data.documentRecords.length,3);assert.equal(backup.data.items.length,beforeBackup.items.length);assert.equal(backup.data.weather.length,1);assert.equal(backup.data.templates.length,2);pass('End-to-end offline backup includes all V1 and V2 collections');
for(const [w,h] of [[320,568],[390,844],[844,390],[768,1024],[1024,768]]){await page.setViewportSize({width:w,height:h});for(const [hash,locator] of [['viaggi',btn('+ Nuovo viaggio')],['viaggio/'+a,btn('Documenti di viaggio')],['bagaglio/'+bag,btn('Modifica nome e peso')],['picklist/'+a,btn('Tutti')],['template/'+template.id,btn('Rinomina')],['documenti/'+a,cat('identity')],['impostazioni',btn('Esporta backup JSON')]]){await open(hash,locator);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,hash+' '+w+'x'+h)}}
pass('Seven core views in five phone/tablet orientations fit viewport offline');
await open('viaggio/'+a,btn('Elimina'));page.once('dialog',d=>d.accept());await btn('Elimina').click();await page.waitForURL('**/#viaggi');s=await state();assert.ok(!s.trips.some(t=>t.id===a));assert.equal(s.weather.length,0);assert.equal(s.documentRecords.length,2);assert.equal(s.documentFiles.length,1);assert.equal(s.templates.length,2);pass('Travel deletion cascades its bag/items/meteo/records only, retains shared PDFs and templates');
await open('impostazioni',btn('Importa backup JSON'));await content.locator('input[type=file][accept=".json,application/json"]').setInputFiles({name:'fixture-g.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});await dialog.getByText('Dati da importare',{exact:true}).waitFor();await dialog.getByLabel('Ho compreso che i dati attuali verranno sostituiti.').check();page.once('dialog',d=>d.accept());await finish('Sostituisci archivio');assert.deepEqual(normalized(await state()),normalized(beforeBackup));pass('Full UI restore reproduces combined archive byte-for-byte, all IDs and state');
await page.reload();await btn('Esporta backup JSON').waitFor();assert.deepEqual(normalized(await state()),normalized(beforeBackup));assert.deepEqual(errors,[]);pass('Offline reload after restore, no uncaught application JavaScript errors');
await context.close();console.log('TOTAL '+checks+' PASS');
} catch(e){if(activePage){console.log('FAIL navigation:',activePage.url());console.log('FAIL page:',(await activePage.locator('body').innerText().catch(()=>'' )).slice(0,6000));}throw e} finally {await browser?.close();await new Promise(r=>server.close(r));rmSync(preview,{recursive:true,force:true})}
