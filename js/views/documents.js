import {el,button,panel,heading,sectionIcon,dateRange,partitionTrips,localDate} from '../ui.js';
import {DOCUMENT_CATEGORIES,DOCUMENT_NAME_LIMIT,DOCUMENT_DESCRIPTION_LIMIT,documentRecordsForTrip,saveDocumentRecord,replicateDocumentRecord,removeDocumentRecord,pdfsForRecord,pdfCountForTrip,pdfBytes,PDF_ARCHIVE_LIMIT} from '../model.js';
import {mutateState} from '../db.js';
import {preparePdfBatch,humanBytes,openOrDownloadPdf,canSharePdfs,sharePdfs} from '../pdf.js';

// Keep accordion state while the view is re-rendered after a mutation.
const openByTrip=new Map(),noticeByTrip=new Map();
const opened=tripId=>{if(!openByTrip.has(tripId))openByTrip.set(tripId,new Set());return openByTrip.get(tripId)};
const recordCount=n=>n===1?'1 record':n+' record';
const pdfCount=n=>n+' PDF';
const refresh=()=>dispatchEvent(new Event('pack-render'));

function tripLink(state,t){
 const count=documentRecordsForTrip(state,t.id).length;
 return el('a',{className:'document-trip',href:'#documenti/'+t.id},
  sectionIcon('plane'),
  el('span',{className:'document-trip-details'},el('strong',{},t.name),el('span',{className:'small'},dateRange(t.startDate,t.endDate)),el('span',{className:'small'},count?recordCount(count)+' · '+pdfCount(pdfCountForTrip(state,t.id)):'Nessun record')),
  el('span',{className:'document-chevron','aria-hidden':'true'},'›'));
}

export function documentsHome(root,state,archived=false){
 const {active,archived:past}=partitionTrips(state.trips);
 const trips=archived?past:active;
 if(archived)root.append(button('← Documenti di viaggio',()=>location.hash='documenti','secondary'));
 root.append(heading(archived?'Viaggi precedenti':'Viaggi programmati'));
 if(!trips.length)root.append(panel(el('p',{},archived?'Nessun viaggio archiviato.':'Non hai viaggi programmati. Creali dalla sezione Viaggi.'),!archived?button('Vai ai viaggi',()=>location.hash='viaggi','secondary'):null));
 else root.append(el('div',{className:'document-trip-list'},trips.map(t=>tripLink(state,t))));
 if(!archived)root.append(button('Archivio viaggi ('+past.length+')',()=>location.hash='documenti-archivio','secondary'));
}

function categorySelect(value){
 const select=el('select',{required:true,'aria-label':'Categoria'},DOCUMENT_CATEGORIES.map(c=>el('option',{value:c.id},c.label)));
 select.value=value;
 return select;
}
const field=(label,control)=>el('label',{className:'field'},el('span',{},label),control);

// A single editor stages both text and files. Only Salva record writes to IndexedDB.
function recordDialog(state,trip,categoryId,original=null,moveOnly=false){
 const title=moveOnly?'Sposta record':original?'Modifica record':'Nuovo record';
 const d=el('dialog',{className:'editor-dialog record-dialog','aria-labelledby':'record-editor-title'});
 const form=el('form',{className:'editor-body'});
 const category=categorySelect(original?.categoryId??categoryId);
 const name=el('input',{type:'text',required:true,maxLength:DOCUMENT_NAME_LIMIT,value:original?.name??'',placeholder:'Es. Volo di andata'});
 const description=el('textarea',{rows:4,maxLength:DOCUMENT_DESCRIPTION_LIMIT,value:original?.description??'',placeholder:'Note o informazioni utili'});
 const status=el('p',{className:'error',role:'alert'});
 const save=el('button',{type:'submit',className:'primary'},moveOnly?'Sposta record':'Salva record');
 const cancel=button('Annulla',()=>d.close(),'secondary');
 const close=button('Chiudi',()=>d.close(),'secondary compact');
 const initialFiles=original?pdfsForRecord(state,original):[];
 let staged=[...initialFiles],busy=false;
 const picker=el('input',{type:'file',multiple:true,accept:'.pdf,application/pdf',hidden:true,'aria-label':'Seleziona PDF'});
 const pick=button('+ Aggiungi PDF',()=>picker.click(),'secondary pdf-add');
 const list=el('div',{className:'pdf-list'}),feedback=el('p',{className:'small',role:'status','aria-live':'polite'});
 const pdfSection=el('section',{className:'pdf-section'},heading('Allegati PDF'),list,pick,picker,el('p',{className:'small'},'Max 15 MiB per file · 50 MiB di PDF nell’archivio. Salva il record per confermare le modifiche.'),feedback);
 function setBusy(value){busy=value;save.disabled=cancel.disabled=close.disabled=pick.disabled=picker.disabled=value;name.disabled=description.disabled=category.disabled=value;for(const b of list.querySelectorAll('button'))b.disabled=value}
 function fileButton(label,f,action,cls='secondary compact'){const b=button(label,()=>{if(!busy)action()},cls);b.setAttribute('aria-label',label+' '+f.name);return b}
 function share(files){if(busy)return;sharePdfs(files).then(()=>{feedback.textContent='Condivisione completata dal sistema.'}).catch(e=>{feedback.textContent=e.name==='AbortError'?'Condivisione annullata.':e.message})}
 function renderFiles(){
  list.replaceChildren();if(!staged.length){list.append(el('p',{className:'small'},'Nessun PDF allegato.'));return}
  for(const f of staged){
   const actions=el('div',{className:'pdf-actions'},fileButton('Apri',f,()=>openOrDownloadPdf(f)),fileButton('Salva file',f,()=>openOrDownloadPdf(f,true)));
   if(canSharePdfs([f]))actions.append(fileButton('Condividi',f,()=>share([f])));
   actions.append(fileButton('Rimuovi',f,()=>{if(!confirm('Rimuovere «'+f.name+'» dal record?'))return;staged=staged.filter(x=>x.id!==f.id);feedback.textContent='Rimozione in attesa di salvataggio.';renderFiles()},'danger-link compact'));
   list.append(el('article',{className:'pdf-card','data-pdf-id':f.id},el('div',{className:'pdf-card-name'},sectionIcon('pdf'),el('div',{},el('strong',{},f.name),el('p',{className:'small'},humanBytes(f.size)))),actions));
  }
  if(staged.length>1&&canSharePdfs(staged))list.append(button('Condividi tutti i PDF',()=>share(staged),'secondary pdf-add'));
 }
 picker.addEventListener('change',async()=>{
  const files=Array.from(picker.files??[]);picker.value='';if(!files.length||busy)return;
  setBusy(true);feedback.textContent='Verifica dei PDF…';status.textContent='';
  try{
   const prepared=await preparePdfBatch(files),next=[...staged];let added=0;
   for(const f of prepared)if(!next.some(x=>x.name===f.name&&x.sha256===f.sha256)){next.push(f);added++}
   // Early estimate: exclude only files unique to this record that are staged for removal.
   const retained=new Set(next.map(f=>f.id));const shared=new Set(state.documentRecords.filter(r=>r.id!==original?.id).flatMap(r=>r.attachmentIds));
   const freed=initialFiles.filter(f=>!retained.has(f.id)&&!shared.has(f.id)).reduce((n,f)=>n+f.size,0);
   const known=new Set(state.documentFiles.map(f=>f.id));const extra=next.filter(f=>!known.has(f.id)).reduce((n,f)=>n+f.size,0);
   if(pdfBytes(state)-freed+extra>PDF_ARCHIVE_LIMIT)throw Error('Limite archivio PDF di 50 MiB superato. Nessun allegato aggiunto.');
   staged=next;renderFiles();feedback.textContent=added===0?'I PDF selezionati sono già presenti.':`${added} PDF ${added===1?'aggiunto alla scheda. Salva per conservarlo.':'aggiunti alla scheda. Salva per conservarli.'}`;
  }catch(e){feedback.textContent='Importazione annullata: '+e.message;}
  finally{setBusy(false)}
 });
 if(moveOnly)form.append(el('p',{},original.name));
 else{form.append(field('Nome',name),field('Descrizione (facoltativa)',description));renderFiles()}
 form.append(field('Categoria',category),!moveOnly?pdfSection:null,status,save,cancel);
 d.append(el('div',{className:'editor-header'},el('h2',{id:'record-editor-title'},title),close),form);
 d.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
 d.addEventListener('close',()=>d.remove(),{once:true});
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(busy)return;
  if(!name.value.trim()){status.textContent='Inserisci un nome per il record.';name.focus();return}
  if(moveOnly&&category.value===original.categoryId){d.close();return}
  const fields={categoryId:category.value,name:name.value,description:description.value};
  setBusy(true);status.textContent='';
  try{
   await mutateState(s=>saveDocumentRecord(s,trip.id,fields,original,moveOnly?null:staged));
   opened(trip.id).add(category.value);d.close();refresh();
  }catch(err){status.textContent=err.message;setBusy(false)}
 });
 document.body.append(d);d.showModal();
}

function replicateDialog(state,trip,original){
 const d=el('dialog',{className:'editor-dialog replica-dialog','aria-labelledby':'replica-title'});
 const form=el('form',{className:'editor-body'});
 const {active,archived}=partitionTrips(state.trips.filter(t=>t.id!==trip.id));
 const close=button('Chiudi',()=>d.close(),'secondary compact'),cancel=button('Annulla',()=>d.close(),'secondary');
 const save=el('button',{type:'submit',className:'primary',disabled:true},'Replica');
 const status=el('p',{className:'error',role:'alert'});
 const inputs=[];
 let busy=false;
 const selected=()=>inputs.filter(i=>i.checked).map(i=>i.value);
 function update(){const n=selected().length;save.disabled=busy||!n;save.textContent=n?'Replica in '+n+(n===1?' viaggio':' viaggi'):'Replica'}
 function setBusy(value){busy=value;cancel.disabled=close.disabled=value;for(const input of inputs)input.disabled=value;update()}
 function group(label,trips){
  if(!trips.length)return null;
  return el('fieldset',{className:'replica-group'},el('legend',{},label),
   trips.map(t=>{
    const input=el('input',{type:'checkbox',value:t.id,onChange:update});inputs.push(input);
    return el('label',{className:'replica-target'},input,el('span',{},el('strong',{},t.name),el('span',{className:'small'},dateRange(t.startDate,t.endDate))));
   }));
 }
 form.append(el('div',{className:'replica-source'},el('strong',{},original.name),el('span',{className:'small'},DOCUMENT_CATEGORIES.find(c=>c.id===original.categoryId).label+' · '+pdfCount(original.attachmentIds.length))),
  active.length||archived.length?el('p',{},'Seleziona i viaggi di destinazione. Le copie mantengono categoria, descrizione e PDF, e sono modificabili separatamente.'):el('p',{},'Non ci sono altri viaggi in cui replicare questo record.'),
  group('Viaggi programmati',active),group('Viaggi precedenti',archived),status,
  inputs.length?save:null,inputs.length?cancel:null);
 d.append(el('div',{className:'editor-header'},el('h2',{id:'replica-title'},'Replica in altri viaggi'),close),form);
 d.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
 d.addEventListener('close',()=>d.remove(),{once:true});
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(busy||!selected().length)return;
  const targets=selected();setBusy(true);status.textContent='';
  try{
   await mutateState(s=>replicateDocumentRecord(s,original,targets));
   noticeByTrip.set(trip.id,'Record replicato in '+targets.length+(targets.length===1?' viaggio.':' viaggi.'));
   d.close();refresh();
  }catch(err){status.textContent=err.message;setBusy(false)}
 });
 document.body.append(d);d.showModal();
}

function recordRow(state,trip,r){
 const menu=el('details',{className:'document-record-menu'});
 const files=pdfsForRecord(state,r);
 const edit=()=>{menu.open=false;recordDialog(state,trip,r.categoryId,r)};
 const move=()=>{menu.open=false;recordDialog(state,trip,r.categoryId,r,true)};
 const replicate=()=>{menu.open=false;replicateDialog(state,trip,r)};
 const remove=async()=>{
  menu.open=false;
  if(!confirm('Eliminare il record «'+r.name+'»'+(files.length?' e i PDF allegati':'')+'?'))return;
  try{await mutateState(s=>removeDocumentRecord(s,r));refresh()}catch(e){alert(e.message)}
 };
 // Names/descriptions always use text nodes (never HTML).
 const title=el('button',{type:'button',className:'document-record-open',onClick:edit},el('strong',{},r.name),r.description?el('span',{className:'document-record-description'},r.description):null,files.length?el('span',{className:'pdf-count-badge'},pdfCount(files.length)):null);
 const actions=el('div',{className:'document-record-actions'},button('Modifica',edit,'secondary compact'),button('Sposta',move,'secondary compact'),button('Replica',replicate,'secondary compact'));
 if(files.length&&canSharePdfs(files))actions.append(button('Condividi PDF',()=>{menu.open=false;sharePdfs(files).catch(e=>{if(e.name!=='AbortError')alert(e.message)})},'secondary compact'));
 actions.append(button('Elimina',remove,'danger-link compact'));
 menu.append(el('summary',{'aria-label':'Azioni record '+r.name},'⋯'),actions);
 return el('div',{className:'document-record','data-record-id':r.id},title,menu);
}

export function documentsTrip(root,state,trip){
 const isArchived=trip.endDate<localDate();
 const records=documentRecordsForTrip(state,trip.id);
 const expanded=opened(trip.id);
 root.append(el('div',{className:'actions'},button('← '+(isArchived?'Archivio documenti':'Documenti di viaggio'),()=>location.hash=isArchived?'documenti-archivio':'documenti','secondary'),button('Dashboard viaggio',()=>location.hash='viaggio/'+trip.id,'secondary')),
  el('article',{className:'hero document-hero'},el('h2',{},sectionIcon('documents'),trip.name),el('p',{},dateRange(trip.startDate,trip.endDate)),el('div',{className:'document-stats'},el('div',{},el('strong',{},records.length),el('span',{},'Record')),el('div',{},el('strong',{},pdfCountForTrip(state,trip.id)),el('span',{},'PDF allegati')))));
 const notice=noticeByTrip.get(trip.id);
 if(notice){noticeByTrip.delete(trip.id);root.append(el('p',{className:'replica-notice',role:'status'},notice))}
 const categories=el('div',{className:'document-categories'});
 for(const c of DOCUMENT_CATEGORIES){
  const rows=records.filter(r=>r.categoryId===c.id);
  const details=el('details',{className:'document-category','data-category':c.id,open:expanded.has(c.id)},
   el('summary',{},sectionIcon(c.icon),el('span',{className:'document-category-label'},el('strong',{},c.label),el('span',{className:'small'},recordCount(rows.length)+(rows.some(r=>r.attachmentIds.length)?' · '+pdfCount(rows.reduce((n,r)=>n+r.attachmentIds.length,0)):''))),el('span',{className:'document-chevron','aria-hidden':'true'},'⌄')),
   el('div',{className:'document-category-body'},rows.length?rows.map(r=>recordRow(state,trip,r)):el('p',{},'Nessun record presente.'),button('+ Aggiungi record',()=>recordDialog(state,trip,c.id),'secondary document-add-record')));
  details.addEventListener('toggle',()=>{if(!details.isConnected)return;if(details.open)expanded.add(c.id);else expanded.delete(c.id)});
  categories.append(details);
 }
 root.append(categories);
}
