import {el,button,panel,heading} from '../ui.js';
import {readState} from '../db.js';
import {backupFile,parseBackup,backupCounts,importBackup,eraseArchive,downloadBackup} from '../backup.js';
import {humanBytes} from '../pdf.js';
const labels={trips:'Viaggi',bags:'Bagagli fisici',outfits:'Outfit',items:'Oggetti',prepared:'Oggetti pronti',templates:'Template',templateRows:'Righe nei template',categories:'Categorie',weather:'Previsioni salvate',documentRecords:'Record documentali',pdfReferences:'PDF allegati (riferimenti)',pdfFiles:'File PDF unici',pdfSpace:'Spazio PDF occupato'};
const summary=s=>el('dl',{className:'archive-stats'},Object.entries(backupCounts(s)).map(([k,v])=>el('div',{},el('dt',{},labels[k]),el('dd',{},v))));
const refresh=()=>dispatchEvent(new Event('pack-render'));
function modal(title,build){
 const d=el('dialog',{className:'editor-dialog','aria-label':title}),body=el('div',{className:'editor-body'});
 let busy=false,previous=[];
 const close=()=>{if(!busy)d.close()};
 const lock=value=>{
  if(value===busy)return;busy=value;
  if(value){previous=[...d.querySelectorAll('button,input,select,textarea')].map(control=>[control,control.disabled]);for(const [control] of previous)control.disabled=true}
  else{for(const [control,disabled] of previous)control.disabled=disabled;previous=[]}
 };
 d.append(el('div',{className:'editor-header'},heading(title),button('Chiudi',close,'secondary compact')),body);
 d.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
 d.addEventListener('close',()=>d.remove(),{once:true});
 build(body,close,lock,()=>busy);document.body.append(d);d.showModal();
}
function canShare(file){try{return !!(navigator.share&&navigator.canShare?.({files:[file]}))}catch{return false}}
function backupActions(body,file,msg,lock,isBusy,{download='Scarica file JSON',share='Condividi / Salva su File',primary=false}={}){
 body.append(button(download,()=>{
  if(isBusy())return;
  try{downloadBackup(file);msg.textContent='Download avviato. Verifica che il file sia presente in File.'}catch(e){msg.textContent=e.message}
 },primary?'primary':'secondary'));
 if(canShare(file))body.append(button(share,async()=>{
  if(isBusy())return;lock(true);
  try{await navigator.share({files:[file],title:'Backup Pack Manager'});msg.textContent='Condivisione completata dal sistema. Verifica la destinazione scelta.'}
  catch(e){msg.textContent=e.name==='AbortError'?'Condivisione annullata.':e.message}
  finally{lock(false)}
 },'secondary'));
}
const progressText=(label,status)=>(done,total)=>{status.textContent=label+' · '+done+'/'+total+' PDF verificati'};
async function exportDialog(state,current,status){
 const file=await backupFile(state,progressText('Preparazione backup',status));if(!current())return;
 modal('Esporta backup JSON',(body,close,lock,isBusy)=>{
  const msg=el('p',{role:'status',className:'small'});
  body.append(el('p',{},'Backup completo. I PDF sono stati verificati; i file condivisi sono salvati una sola volta. Il JSON non è cifrato: conservalo in un luogo privato.'),el('p',{className:'small'},file.name+' · '+humanBytes(file.size)));
  backupActions(body,file,msg,lock,isBusy,{primary:true});body.append(msg,button('Chiudi',close,'secondary'));
 });
}
async function previewImport(candidate,current,fileName,isCurrent,status){
 // No destructive preview if the preventive backup cannot be prepared.
 const file=await backupFile(current,progressText('Backup preventivo',status));if(!isCurrent())return;
 modal('Anteprima importazione',(body,close,lock,isBusy)=>{
  const msg=el('p',{role:'alert',className:'error'}),backupMsg=el('p',{role:'status',className:'small'}),ack=el('input',{type:'checkbox'});
  const save=button('Sostituisci archivio',async()=>{
   if(!ack.checked||isBusy())return;
   lock(true);msg.textContent='Verifica finale e ripristino…';
   try{await importBackup(candidate.state,current.revision);lock(false);close();refresh();alert('Archivio ripristinato correttamente.')}
   catch(e){msg.textContent=e.message;lock(false)}
  },'danger-action');save.disabled=true;ack.onchange=()=>save.disabled=!ack.checked;
  body.append(el('p',{className:'small'},fileName+' · Schema '+candidate.schemaVersion+' · Esportato '+new Date(candidate.exportedAt).toLocaleString('it-IT')),
   el('p',{className:'warning-text'},'Il ripristino sostituisce integralmente l’archivio locale. Non unisce i dati.'),
   candidate.schemaVersion<3?el('p',{className:'warning-text'},candidate.schemaVersion===1?'Il backup V1 non contiene record documentali o PDF. Il ripristino rimuoverà quelli attuali.':'Il backup schema 2 non contiene PDF. Il ripristino rimuoverà gli allegati attuali.'):el('p',{className:'small'},'Integrità e riferimenti dei PDF verificati.'),
   heading('Dati da importare'),summary(candidate.state),el('details',{},el('summary',{},'Archivio attuale'),summary(current)),heading('Backup preventivo'),el('p',{},'Salva e verifica una copia dell’archivio attuale prima di sostituirlo. File pronto: '+humanBytes(file.size)+'.'));
  backupActions(body,file,backupMsg,lock,isBusy,{download:'Scarica backup attuale',share:'Condividi backup attuale'});
  body.append(backupMsg,el('label',{className:'check-field'},ack,'Ho compreso che i dati attuali verranno sostituiti.'),msg,save,button('Annulla',close,'secondary'));
 });
}
async function deleteDialog(current,isCurrent,status){
 const file=await backupFile(current,progressText('Backup preventivo',status));if(!isCurrent())return;
 modal('Elimina tutti i dati',(body,close,lock,isBusy)=>{
  const msg=el('p',{role:'alert',className:'error'}),backupMsg=el('p',{role:'status',className:'small'}),ack=el('input',{type:'checkbox'}),second=el('div',{hidden:true}),input=el('input',{type:'text',placeholder:'ELIMINA',autocomplete:'off',autocapitalize:'characters'});
  const next=button('Continua',()=>{next.hidden=true;ack.disabled=true;second.hidden=false;input.focus()},'danger-action');next.disabled=true;ack.onchange=()=>next.disabled=!ack.checked;
  const del=button('Elimina definitivamente',async()=>{if(input.value.trim()!=='ELIMINA'||isBusy())return;lock(true);msg.textContent='Cancellazione in corso…';try{await eraseArchive(current.revision);lock(false);close();refresh();alert('Archivio locale cancellato. Categorie iniziali ripristinate.')}catch(e){msg.textContent=e.message;lock(false)}},'danger-action');del.disabled=true;input.oninput=()=>del.disabled=input.value.trim()!=='ELIMINA';
  second.append(el('p',{className:'warning-text'},'Seconda conferma: digita ELIMINA.'),input,del);
  body.append(el('p',{className:'warning-text'},'Verranno rimossi tutti i viaggi, bagagli, oggetti, template, categorie personalizzate, previsioni salvate, record documentali e PDF allegati. L’app resterà installata.'));
  backupActions(body,file,backupMsg,lock,isBusy,{download:'Scarica backup preventivo',share:'Condividi backup preventivo'});
  body.append(backupMsg,el('label',{className:'check-field'},ack,'Ho compreso che questa operazione cancella il mio archivio.'),next,second,msg,button('Annulla',close,'secondary'));
 });
}
export function settingsView(root,s){
 const layout=el('div',{className:'settings-layout'}),stats=panel(heading('Archivio locale'),summary(s),el('p',{className:'small'},'I riferimenti PDF possono essere più dei file unici. I dati dei dispositivi sono indipendenti.'));
 const backup=panel(heading('Backup JSON'),el('p',{},'Salva una copia completa per proteggere o trasferire il tuo archivio.')),file=el('input',{type:'file',accept:'.json,application/json',hidden:true}),status=el('p',{role:'status',className:'small'});
 const current=()=>layout.isConnected;
 let busy=false;
 async function run(label,task,errPrefix='Operazione annullata: '){
  if(busy||!current())return;busy=true;for(const b of [exportBtn,importBtn,deleteBtn,file])b.disabled=true;status.textContent=label;
  try{await task();status.textContent=''}catch(e){status.textContent=errPrefix+e.message+' Archivio invariato.'}
  finally{busy=false;for(const b of [exportBtn,importBtn,deleteBtn,file])b.disabled=false}
 }
 const exportBtn=button('Esporta backup JSON',()=>run('Preparazione backup locale…',async()=>exportDialog(await readState(),current,status)),'primary');
 const importBtn=button('Importa backup JSON',()=>{if(!busy)file.click()},'secondary');
 file.onchange=()=>{const chosen=file.files?.[0];file.value='';if(!chosen)return;run('Verifica del file…',async()=>{const candidate=await parseBackup(chosen),local=await readState();if(!current())return;status.textContent='File valido. Preparazione backup preventivo…';await previewImport(candidate,local,chosen.name,current,status)},'Importazione annullata: ')};
 const deleteBtn=button('Elimina tutti i dati',()=>run('Preparazione backup preventivo…',async()=>deleteDialog(await readState(),current,status)),'danger-link');
 backup.append(exportBtn,importBtn,file,status,el('p',{className:'small'},'Il backup non viene caricato online. È un file JSON non cifrato, fino a 80 MiB.'));
 const danger=panel(heading('Gestione dati'),el('p',{},'La cancellazione è irreversibile senza un backup.'),deleteBtn);
 const info=panel(heading('Informazioni'),el('p',{},'Pack Manager · 2.0.0-dev.5'),el('p',{},'Schema dati 3 · Archivio IndexedDB'),el('p',{className:'small'},'La cancellazione dei dati del browser o la perdita del dispositivo può causare la perdita dell’archivio. Esegui backup manuali regolarmente.'),el('p',{},'Meteo e geocoding: ',el('a',{href:'https://open-meteo.com/',target:'_blank',rel:'noopener'},'Open-Meteo')));
 layout.append(stats,backup,danger,info);root.append(layout);
}
