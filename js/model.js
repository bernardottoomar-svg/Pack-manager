export const SCHEMA_VERSION=1;
export const TYPES=['hold23','hold10','carryBackpack','travelBackpack','custom','outfit'];
const labels=['Abbigliamento','Calzature','Beauty','Farmacia','Elettronica','Documenti','Accessori','Sport','Altro','A portata di mano'];
export const newId=()=>crypto.randomUUID();
export function initialState(){return {schemaVersion:SCHEMA_VERSION,revision:0,trips:[],containers:[],items:[],categories:labels.map((name,i)=>({id:'base-'+i,name})),templates:[],weather:[]};}
const fail=m=>{throw new Error(m)};
const assert=(ok,m)=>{if(!ok)fail(m)};
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const name=x=>typeof x==='string'&&x.trim().length>0;
const id=x=>typeof x==='string'&&x.length>0;
const date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
const weight=x=>x===null||(typeof x==='number'&&Number.isFinite(x)&&x>=0);
const qty=x=>x===null||(Number.isSafeInteger(x)&&x>0);
export const normalizeName=x=>x.trim().normalize('NFC').toLocaleLowerCase('it');
function index(list,label){assert(Array.isArray(list),label+': elenco non valido');const m=new Map();for(const x of list){assert(obj(x)&&id(x.id)&&!m.has(x.id),label+': ID mancante o duplicato');m.set(x.id,x)}return m}
export function validateState(s){
 assert(obj(s)&&s.schemaVersion===SCHEMA_VERSION&&Number.isSafeInteger(s.revision)&&s.revision>=0,'Schema non valido o incompatibile');
 const trips=index(s.trips,'Viaggi'),containers=index(s.containers,'Contenitori'),items=index(s.items,'Oggetti'),cats=index(s.categories,'Categorie'),templates=index(s.templates,'Template'),weather=index(s.weather,'Meteo');
 const names=new Set();for(const c of cats.values()){assert(name(c.name),'Categoria non valida');const n=normalizeName(c.name);assert(!names.has(n),'Categoria duplicata');names.add(n)}
 for(let i=0;i<labels.length;i++)assert(cats.get('base-'+i)?.name===labels[i],'Categoria iniziale mancante');
 const dests=new Map();for(const t of trips.values()){assert(name(t.name)&&date(t.startDate)&&date(t.endDate)&&t.startDate<=t.endDate,'Viaggio non valido');assert(Array.isArray(t.destinations)&&t.destinations.length>0,'Destinazioni mancanti');for(const d of index(t.destinations,'Destinazioni').values()){assert(name(d.name)&&!dests.has(d.id),'Destinazione non valida');assert((d.startDate==null&&d.endDate==null)||(date(d.startDate)&&date(d.endDate)&&t.startDate<=d.startDate&&d.startDate<=d.endDate&&d.endDate<=t.endDate),'Date destinazione non valide');const coords=d.latitude!=null||d.longitude!=null;assert(!coords||(Number.isFinite(d.latitude)&&Math.abs(d.latitude)<=90&&Number.isFinite(d.longitude)&&Math.abs(d.longitude)<=180&&name(d.timezone)),'Coordinate non valide');dests.set(d.id,{trip:t,d})}}
 const outfits=new Set();for(const c of containers.values()){assert(trips.has(c.tripId)&&name(c.name)&&TYPES.includes(c.type),'Bagaglio non valido');assert(weight(c.weightKg)&&weight(c.limitKg)&&(c.limitKg===null||c.limitKg>0),'Peso non valido');if(c.type==='outfit'){assert(c.weightKg===null&&c.limitKg===null&&!outfits.has(c.tripId),'Outfit non valido');outfits.add(c.tripId)}}
 const row=x=>assert(name(x.name)&&cats.has(x.categoryId)&&qty(x.quantity),'Oggetto non valido');
 for(const i of items.values()){row(i);assert(containers.has(i.containerId)&&typeof i.prepared==='boolean','Riferimento o spunta non validi')}
 for(const t of templates.values()){assert(name(t.name),'Template non valido');for(const i of index(t.items,'Righe template').values()){row(i);assert(!('prepared' in i)&&!('containerId' in i),'Riga template non indipendente')}}
 for(const w of weather.values()){const d=dests.get(w.destinationId);assert(d&&d.trip.id===w.tripId&&typeof w.updatedAt==='string'&&Number.isFinite(Date.parse(w.updatedAt)),'Cache meteo non valida');assert(date(w.startDate)&&date(w.endDate)&&w.startDate<=w.endDate&&w.startDate>=(d.d.startDate??d.trip.startDate)&&w.endDate<=(d.d.endDate??d.trip.endDate),'Copertura meteo non valida');assert(Number.isFinite(w.min)&&Number.isFinite(w.max)&&w.min<=w.max&&Number.isInteger(w.code)&&typeof w.rain==='boolean'&&typeof w.snow==='boolean','Valori meteo non validi')}
 return s;
}
export function progress(rows){const total=rows.length,done=rows.filter(x=>x.prepared===true).length;return {total,done,percent:total?Math.round(done/total*100):0,complete:total>0&&done===total}}
export function removeContainer(s,id){s.items=s.items.filter(i=>i.containerId!==id);s.containers=s.containers.filter(c=>c.id!==id)}
export function removeTrip(s,id){for(const c of s.containers.filter(c=>c.tripId===id))removeContainer(s,c.id);s.weather=s.weather.filter(w=>w.tripId!==id);s.trips=s.trips.filter(t=>t.id!==id)}
export function counts(s){return {trips:s.trips.length,bags:s.containers.filter(c=>c.type!=='outfit').length,items:s.items.length,templates:s.templates.length}}
