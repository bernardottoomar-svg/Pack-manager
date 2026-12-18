import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {setTimeout as delay} from 'node:timers/promises';
const require=createRequire(import.meta.url),{chromium}=require('playwright');
const origin='https://bernardottoomar-svg.github.io/Pack-manager/';
const cert='f631ce5a1aad63fec06b3ffa33069641d192fb18';
const files=execFileSync('git',['ls-tree','-r','--name-only',cert],{encoding:'utf8'}).trim().split('\n').filter(p=>/^(assets\/|css\/|js\/)/.test(p)||['index.html','manifest.webmanifest','sw.js'].includes(p));
assert.equal(files.length,22);
const digest=b=>createHash('sha256').update(b).digest('hex');
let pass=0;
function ok(s){console.log('PASS '+(++pass)+' '+s)}
async function fetchExact(path,expectedPath=path){
 const expected=execFileSync('git',['show',cert+':'+expectedPath],{maxBuffer:10*1024*1024});
 let error;
 for(let attempt=0;attempt<15;attempt++){
  try{
   const url=new URL(path,origin);url.searchParams.set('_pack_verify',cert.slice(0,12)+'-'+attempt);
   const res=await fetch(url,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(20000),headers:{'Cache-Control':'no-cache'}});
   assert.equal(res.status,200);
   const actual=Buffer.from(await res.arrayBuffer());
   assert.equal(digest(actual),digest(expected),'SHA-256 mismatch '+path);
   return res.headers.get('content-type');
  }catch(e){error=e;if(attempt<14)await delay(4000)}
 }
 throw error;
}
await fetchExact('','index.html');ok('Production root matches certified HTML');
for(const f of files){const type=await fetchExact(f);if(f.endsWith('.js'))assert.match(type??'',/javascript|ecmascript/);if(f.endsWith('.png'))assert.match(type??'',/image\/png/);ok('Live asset matches certified bytes: '+f)}
const manifest=JSON.parse(execFileSync('git',['show',cert+':manifest.webmanifest'],{encoding:'utf8'}));
assert.equal(manifest.id,'./');assert.equal(manifest.scope,'./');assert.equal(manifest.start_url,'./');assert.equal(manifest.display,'standalone');ok('Manifest identity, scope and standalone preserved');
const browser=await chromium.launch({headless:true});
try{
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(origin,{waitUntil:'domcontentloaded'});
 await page.getByText('PACK MANAGER · 2.0.0',{exact:true}).waitFor({timeout:30000});
 await page.getByText('Risorse offline inizializzate.',{exact:true}).waitFor({timeout:30000});
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:20000});
 assert.equal(await page.locator('nav a').count(),4);ok('Production Chromium loads V2.0.0 and Service Worker');
 await page.locator('nav a[href="#impostazioni"]').click();
 await page.getByText('Pack Manager · 2.0.0',{exact:true}).waitFor();
 await page.getByText('Schema dati 3 · Archivio IndexedDB',{exact:true}).waitFor();
 const state=await page.evaluate(async()=>{const {readState}=await import('./js/db.js');const s=await readState();return {schema:s.schemaVersion,trips:s.trips.length,pdfs:s.documentFiles.length}});
 assert.deepEqual(state,{schema:3,trips:0,pdfs:0});ok('Fresh isolated Chromium profile: empty schema 3');
 await context.setOffline(true);
 await page.reload({waitUntil:'domcontentloaded'});
 await page.getByText('Schema dati 3 · Archivio IndexedDB',{exact:true}).waitFor();
 await page.locator('nav a[href="#documenti"]').click();
 await page.getByRole('heading',{name:'Documenti di viaggio',exact:true}).waitFor();
 assert.equal(errors.length,0,errors.join('\n'));ok('Production PWA offline reload and Documenti, no uncaught JS errors');
 await context.close();
}finally{await browser.close()}
console.log('TOTAL '+pass+' PASS');
