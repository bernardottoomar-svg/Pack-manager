import {createRequire} from 'node:module'; const {chromium}=createRequire(import.meta.url)('playwright');
import {cpSync,mkdtempSync,rmSync,readFileSync,statSync} from 'node:fs';
import {createServer} from 'node:http';
import {resolve,join,extname,sep} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
// Run against a local checkout of the exact V1.0 baseline. Never against production.
const candidate=fileURLToPath(new URL('../',import.meta.url));
if(!process.argv[2])throw Error('Usage: node tests/step-09b.mjs /path/to/1.0.0-rc.1');
const baseline=resolve(process.argv[2]);
if(!readFileSync(join(baseline,'index.html'),'utf8').includes('1.0.0-rc.1'))throw Error('V1 baseline required');
const preview=mkdtempSync(join(tmpdir(),'pack-09b-'));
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
 await page.goto(url);await page.locator('#content').getByText('Non hai ancora viaggi programmati.').waitFor();await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);await page.reload();await page.locator('#content').getByText('Non hai ancora viaggi programmati.').waitFor();
 await page.evaluate(async()=>{const {mutateState}=await import('./js/db.js');const dt=(d)=>{const a=new Date();a.setDate(a.getDate()+d);return [a.getFullYear(),String(a.getMonth()+1).padStart(2,'0'),String(a.getDate()).padStart(2,'0')].join('-')};await mutateState(s=>{s.trips.push({id:'00000000-0000-4000-8000-000000000001',name:'Viaggio Test A',startDate:dt(5),endDate:dt(10),destinations:[{id:'00000000-0000-4000-8000-000000000003',name:'Località A'}]},{id:'00000000-0000-4000-8000-000000000002',name:'Viaggio Test B',startDate:dt(-20),endDate:dt(-5),destinations:[{id:'00000000-0000-4000-8000-000000000004',name:'Località B'}]});s.containers.push({id:'00000000-0000-4000-8000-000000000005',tripId:'00000000-0000-4000-8000-000000000001',type:'hold23',name:'Valigia Test',weightKg:12,limitKg:23});s.items.push({id:'00000000-0000-4000-8000-000000000006',containerId:'00000000-0000-4000-8000-000000000005',name:'Oggetto Test',categoryId:'base-0',quantity:2,prepared:true});s.templates.push({id:'00000000-0000-4000-8000-000000000007',name:'Template Test',items:[{id:'00000000-0000-4000-8000-000000000008',name:'Test',categoryId:'base-0',quantity:null}]})})});
 const before=await page.evaluate(async()=> (await import('./js/db.js')).readState());assert.equal(before.items[0].prepared,true);pass('V1.0 seeded with trips, baggage, prepared item, template');const originalBackup=await page.evaluate(async()=>{const {makeBackup,validateBackup}=await import('./js/backup.js');const b=makeBackup(await (await import('./js/db.js')).readState());validateBackup(b);return b});
 copy(candidate);
 await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()});
 await page.waitForFunction(()=>document.querySelector('.eyebrow').textContent.includes('2.0.0-dev.1'),{},{timeout:20000});
 const after=await page.evaluate(async()=> (await import('./js/db.js')).readState());assert.deepEqual(after,before);pass('V1→V2 app update via service worker preserves exact IndexedDB state');const afterBackup=await page.evaluate(async b=>{const {makeBackup,validateBackup}=await import('./js/backup.js');const parsed=validateBackup(b);const current=makeBackup(await (await import('./js/db.js')).readState());return {parsed,current}},originalBackup);assert.deepEqual(afterBackup.current.data,originalBackup.data);assert.equal(afterBackup.parsed.schemaVersion,1);pass('V1 backup validates and exports identical data in development build');
 await page.locator('nav a[href="#documenti"]').click();await page.locator('a.document-trip').filter({hasText:'Viaggio Test A'}).waitFor();assert.equal(await page.locator('a.document-trip').count(),1);assert.equal(await page.locator('nav a[aria-current=page]').getAttribute('href'),'#documenti');pass('Documenti tab active trips only, nav state correct');
 await page.getByRole('link',{name:/Viaggio Test A/}).click();await page.locator('.document-hero').waitFor();assert.equal(await page.locator('.document-category').count(),6);assert.deepEqual(await page.locator('.document-category-label strong').allTextContents(),['Trasporti','Documenti','Alloggi','Prenotazioni','Farmaci','Altro']);pass('Exact six categories');
 for(const row of await page.locator('.document-category summary').all()){await row.click();assert.equal(await row.locator('..').getAttribute('open'),'');}assert.equal(await page.locator('.document-category[open]').count(),6);await page.locator('.document-category summary').first().click();assert.equal(await page.locator('.document-category[open]').count(),5);pass('Independent expand/collapse');

 await page.getByRole('button',{name:'Dashboard viaggio',exact:true}).click();await page.getByText('Valigia Test',{exact:true}).waitFor();await page.getByRole('button',{name:'Documenti di viaggio',exact:true}).click();await page.locator('.document-category').first().waitFor();pass('Round trip via dashboard, baggage preserved');
 await page.getByRole('button',{name:'← Documenti di viaggio',exact:true}).click();await page.getByRole('button',{name:'Archivio viaggi (1)',exact:true}).click();await page.getByRole('link',{name:/Viaggio Test B/}).click();await page.getByRole('button',{name:'← Archivio documenti',exact:true}).waitFor();pass('Archived trips and return navigation');
 await page.goto(url+'#documenti/missing');await page.waitForURL('**/#documenti');await page.locator('a.document-trip').waitFor();pass('Missing trip fallback');
 await page.evaluate(async()=>{const {mutateState}=await import('./js/db.js');await mutateState(s=>{s.trips.find(t=>t.id==='00000000-0000-4000-8000-000000000001').name='Viaggio rinominato'})});await page.locator('nav a[href="#viaggi"]').click();await page.getByText('Viaggio rinominato',{exact:true}).waitFor();await page.locator('nav a[href="#documenti"]').click();await page.getByRole('link',{name:/Viaggio rinominato/}).waitFor();assert.equal(await page.locator('a.document-trip').count(),1);pass('Same trip identity, rename reflected');
 const storageBeforeNavigation=await page.evaluate(async()=> (await import('./js/db.js')).readState());await page.getByRole('link',{name:/Viaggio rinominato/}).click();await page.locator('.document-category').first().waitFor();const storageAfterNavigation=await page.evaluate(async()=> (await import('./js/db.js')).readState());assert.deepEqual(storageBeforeNavigation,storageAfterNavigation);pass('Document navigation makes no data writes');
 await context.setOffline(true);await page.reload();await page.locator('.document-category').first().waitFor();await page.locator('.document-category summary').first().click();assert.equal(await page.locator('.document-category[open]').count(),1);pass('Offline reload with module and interactive categories');
 const afterOffline=await page.evaluate(async()=> (await import('./js/db.js')).readState());assert.deepEqual(afterOffline,storageBeforeNavigation);pass('Offline navigation preserves archive');
 for(const [w,h] of [[320,568],[390,844],[844,390],[768,1024],[1024,768]]){await page.setViewportSize({width:w,height:h});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`overflow ${w}x${h}`);assert.equal(await page.locator('nav a').count(),4);for(const n of await page.locator('nav a').all()){const b=await n.boundingBox();assert.ok(b.width>0&&b.height>=44)}}pass('No horizontal overflow at five phone/tablet sizes');
 assert.deepEqual(errors,[]);pass('No browser JavaScript errors');
} finally {await browser?.close();await new Promise(r=>server.close(r));rmSync(preview,{recursive:true,force:true})}
