import {el,button,panel,heading,sectionIcon,dateRange,partitionTrips,localDate} from '../ui.js';

// Categorie fisse del progetto Travel Pocket, indipendenti dalle categorie bagagli.
export const DOCUMENT_CATEGORIES=Object.freeze([
 {id:'transport',label:'Trasporti',icon:'transport'},
 {id:'identity',label:'Documenti',icon:'identity'},
 {id:'lodging',label:'Alloggi',icon:'lodging'},
 {id:'booking',label:'Prenotazioni',icon:'booking'},
 {id:'medicine',label:'Farmaci',icon:'medicine'},
 {id:'other',label:'Altro',icon:'other'}
].map(Object.freeze));

function tripLink(t){
 return el('a',{className:'document-trip',href:'#documenti/'+t.id},
  sectionIcon('plane'),
  el('span',{className:'document-trip-details'},el('strong',{},t.name),el('span',{className:'small'},dateRange(t.startDate,t.endDate)),el('span',{className:'small'},'Nessun record')),
  el('span',{className:'document-chevron','aria-hidden':'true'},'›'));
}

export function documentsHome(root,state,archived=false){
 const {active,archived:past}=partitionTrips(state.trips);
 const trips=archived?past:active;
 if(archived)root.append(button('← Documenti di viaggio',()=>location.hash='documenti','secondary'));
 root.append(heading(archived?'Viaggi precedenti':'Viaggi programmati'));
 if(!trips.length)root.append(panel(el('p',{},archived?'Nessun viaggio archiviato.':'Non hai viaggi programmati. Creali dalla sezione Viaggi.'),!archived?button('Vai ai viaggi',()=>location.hash='viaggi','secondary'):null));
 else root.append(el('div',{className:'document-trip-list'},trips.map(tripLink)));
 if(!archived)root.append(button('Archivio viaggi ('+past.length+')',()=>location.hash='documenti-archivio','secondary'));
}

export function documentsTrip(root,trip){
 const isArchived=trip.endDate<localDate();
 root.append(el('div',{className:'actions'},button('← '+(isArchived?'Archivio documenti':'Documenti di viaggio'),()=>location.hash=isArchived?'documenti-archivio':'documenti','secondary'),button('Dashboard viaggio',()=>location.hash='viaggio/'+trip.id,'secondary')),
  el('article',{className:'hero document-hero'},el('h2',{},sectionIcon('documents'),trip.name),el('p',{},dateRange(trip.startDate,trip.endDate)),el('div',{className:'document-stats'},el('div',{},el('strong',{},'0'),el('span',{},'Record')),el('div',{},el('strong',{},'0'),el('span',{},'PDF allegati')))),
  el('p',{className:'small document-stage-note'},'Anteprima STEP 09B: la gestione dei record e degli allegati sarà attivata nei prossimi step.'));
 const categories=el('div',{className:'document-categories'});
 for(const c of DOCUMENT_CATEGORIES){
  categories.append(el('details',{className:'document-category'},el('summary',{},sectionIcon(c.icon),el('span',{className:'document-category-label'},el('strong',{},c.label),el('span',{className:'small'},'0 record')),el('span',{className:'document-chevron','aria-hidden':'true'},'⌄')),el('div',{className:'document-category-body'},el('p',{},'Nessun record presente.'))));
 }
 root.append(categories);
}
