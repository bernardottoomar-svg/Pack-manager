import {el,button,panel,heading,sectionIcon,dateRange,partitionTrips,localDate} from '../ui.js';
import {DOCUMENT_CATEGORIES,DOCUMENT_NAME_LIMIT,DOCUMENT_DESCRIPTION_LIMIT,documentRecordsForTrip,saveDocumentRecord,removeDocumentRecord} from '../model.js';
import {mutateState} from '../db.js';

// Keep accordion state while the view is re-rendered after a mutation.
const openByTrip=new Map();
const opened=tripId=>{if(!openByTrip.has(tripId))openByTrip.set(tripId,new Set());return openByTrip.get(tripId)};
const recordCount=n=>n===1?'1 record':n+' record';
const refresh=()=>dispatchEvent(new Event('pack-render'));

function tripLink(state,t){
 const count=documentRecordsForTrip(state,t.id).length;
 return el('a',{className:'document-trip',href:'#documenti/'+t.id},
  sectionIcon('plane'),
  el('span',{className:'document-trip-details'},el('strong',{},t.name),el('span',{className:'small'},dateRange(t.startDate,t.endDate)),el('span',{className:'small'},count?recordCount(count):'Nessun record')),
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

function recordDialog(trip,categoryId,original=null,moveOnly=false){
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
 let busy=false;
 if(moveOnly)form.append(el('p',{},original.name));
 else form.append(field('Nome',name),field('Descrizione (facoltativa)',description));
 form.append(field('Categoria',category),status,save,cancel);
 d.append(el('div',{className:'editor-header'},el('h2',{id:'record-editor-title'},title),close),form);
 d.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
 d.addEventListener('close',()=>d.remove(),{once:true});
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(busy)return;
  if(!name.value.trim()){status.textContent='Inserisci un nome per il record.';name.focus();return}
  if(moveOnly&&category.value===original.categoryId){d.close();return}
  busy=true;save.disabled=cancel.disabled=close.disabled=true;status.textContent='';
  try{
   const fields={categoryId:category.value,name:name.value,description:description.value};
   await mutateState(s=>saveDocumentRecord(s,trip.id,fields,original));
   opened(trip.id).add(category.value);
   d.close();refresh();
  }catch(err){status.textContent=err.message;busy=false;save.disabled=cancel.disabled=close.disabled=false}
 });
 document.body.append(d);d.showModal();
}

function recordRow(trip,r){
 const menu=el('details',{className:'document-record-menu'});
 const edit=()=>{menu.open=false;recordDialog(trip,r.categoryId,r)};
 const move=()=>{menu.open=false;recordDialog(trip,r.categoryId,r,true)};
 const remove=async()=>{
  menu.open=false;
  if(!confirm('Eliminare il record «'+r.name+'»?'))return;
  try{await mutateState(s=>removeDocumentRecord(s,r));refresh()}catch(e){alert(e.message)}
 };
 // Names/descriptions always use text nodes (never HTML).
 const title=el('button',{type:'button',className:'document-record-open',onClick:edit},el('strong',{},r.name),r.description?el('span',{className:'document-record-description'},r.description):null);
 menu.append(el('summary',{'aria-label':'Azioni record '+r.name},'⋯'),el('div',{className:'document-record-actions'},button('Modifica',edit,'secondary compact'),button('Sposta',move,'secondary compact'),button('Elimina',remove,'danger-link compact')));
 return el('div',{className:'document-record','data-record-id':r.id},title,menu);
}

export function documentsTrip(root,state,trip){
 const isArchived=trip.endDate<localDate();
 const records=documentRecordsForTrip(state,trip.id);
 const expanded=opened(trip.id);
 root.append(el('div',{className:'actions'},button('← '+(isArchived?'Archivio documenti':'Documenti di viaggio'),()=>location.hash=isArchived?'documenti-archivio':'documenti','secondary'),button('Dashboard viaggio',()=>location.hash='viaggio/'+trip.id,'secondary')),
  el('article',{className:'hero document-hero'},el('h2',{},sectionIcon('documents'),trip.name),el('p',{},dateRange(trip.startDate,trip.endDate)),el('div',{className:'document-stats'},el('div',{},el('strong',{},records.length),el('span',{},'Record')),el('div',{},el('strong',{},'0'),el('span',{},'PDF allegati')))),
  el('p',{className:'small document-stage-note'},'Gli allegati PDF saranno disponibili nello STEP 09D.'));
 const categories=el('div',{className:'document-categories'});
 for(const c of DOCUMENT_CATEGORIES){
  const rows=records.filter(r=>r.categoryId===c.id);
  const details=el('details',{className:'document-category','data-category':c.id,open:expanded.has(c.id)},
   el('summary',{},sectionIcon(c.icon),el('span',{className:'document-category-label'},el('strong',{},c.label),el('span',{className:'small'},recordCount(rows.length))),el('span',{className:'document-chevron','aria-hidden':'true'},'⌄')),
   el('div',{className:'document-category-body'},rows.length?rows.map(r=>recordRow(trip,r)):el('p',{},'Nessun record presente.'),button('+ Aggiungi record',()=>recordDialog(trip,c.id),'secondary document-add-record')));
  details.addEventListener('toggle',()=>{if(!details.isConnected)return;if(details.open)expanded.add(c.id);else expanded.delete(c.id)});
  categories.append(details);
 }
 root.append(categories);
}
