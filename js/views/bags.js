import {el,button,panel,heading,progressBar,dateRange} from '../ui.js';
import {newId,normalizeName,progress,removeContainer} from '../model.js';
import {readState,mutateState} from '../db.js';
import {importTemplate,saveBagTemplate} from './templates.js';

const filters=new Map(),collapsed=new Map(),lastCategory=new Map();
const getBag=(s,id)=>{const c=s.containers.find(x=>x.id===id);if(!c)throw Error('Bagaglio non trovato');return c};
const getItem=(s,id,bagId)=>{const i=s.items.find(x=>x.id===id&&x.containerId===bagId);if(!i)throw Error('Oggetto non trovato o spostato');return i};
const rows=(s,id)=>s.items.filter(i=>i.containerId===id);
const icon=c=>c.type==='custom'?'▢':c.type==='outfit'?'👕':c.type==='hold23'||c.type==='hold10'?'🧳':'🎒';
const kg=n=>Number(n.toFixed(2)).toLocaleString('it-IT',{maximumFractionDigits:2})+' kg';
const field=(label,input)=>el('label',{className:'field'},el('span',{},label),input);
const rerender=()=>dispatchEvent(new Event('pack-render'));
function errorText(msg,e){msg.textContent=e?.message||'Operazione non riuscita'}
function dialog(title,build){
 const d=el('dialog',{className:'editor-dialog'}),body=el('div',{className:'editor-body'}),h=heading(title);
 const close=()=>d.close();
 d.append(el('div',{className:'editor-header'},h,button('Chiudi',close,'secondary compact')),body);
 document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});
 try{build(body,close);d.showModal()}catch(e){d.remove();alert(e.message)}
 return d
}
function weightSummary(c){
 const actual=c.weightKg,limit=c.limitKg;
 const box=el('div',{className:'weight-grid'},el('div',{},el('p',{},'Peso effettivo'),el('strong',{},actual===null?'Non inserito':kg(actual))),el('div',{},el('p',{},'Limite'),el('strong',{},limit===null?'Non impostato':kg(limit))));
 if(actual!==null&&limit!==null){const diff=limit-actual;box.append(el('div',{className:'weight-result'+(diff<0?' overweight':'')},el('strong',{},diff<0?'⚠ Eccedenza: '+kg(-diff):'Peso residuo: '+kg(diff))))}
 return box
}
function editBag(c,after){
 dialog(c.type==='outfit'?'Modifica outfit':'Modifica bagaglio',(body,close)=>{
 const form=el('form',{}),msg=el('p',{role:'alert',className:'error'}),name=el('input',{type:'text',required:true,value:c.name,maxLength:120});
 form.append(field('Nome',name));let weight,limit;
 if(c.type!=='outfit'){weight=el('input',{type:'number',inputMode:'decimal',min:0,step:'any',value:c.weightKg??'',placeholder:'Facoltativo'});limit=el('input',{type:'number',inputMode:'decimal',min:0.01,step:'any',value:c.limitKg??'',placeholder:'Facoltativo'});form.append(field('Peso effettivo (kg)',weight),field('Limite di peso (kg)',limit),el('p',{className:'small'},'Lascia vuoto per rimuovere il valore. Nessuna pesatura dei singoli oggetti.'))}
 const save=el('button',{type:'submit',className:'primary'},'Salva modifiche');form.append(msg,save,button('Annulla',close,'secondary'));
 form.addEventListener('submit',async e=>{e.preventDefault();save.disabled=true;msg.textContent='';try{await mutateState(s=>{const live=getBag(s,c.id);if(JSON.stringify(live)!==JSON.stringify(c))throw Error('Bagaglio modificato altrove: riapri la scheda');live.name=name.value.trim();if(c.type!=='outfit'){live.weightKg=weight.value===''?null:Number(weight.value);live.limitKg=limit.value===''?null:Number(limit.value)}});close();after()}catch(err){errorText(msg,err)}finally{save.disabled=false}});body.append(form)
 })
}
function itemEditor(s,c,item,preferred,after){
 dialog(item?'Modifica oggetto':'Aggiungi oggetto',(body,close)=>{
 const form=el('form',{}),msg=el('p',{role:'alert',className:'error'}),name=el('input',{required:true,type:'text',maxLength:200,value:item?.name||'',placeholder:'Es. Magliette'});
 const category=el('select',{required:true},s.categories.map(cat=>el('option',{value:cat.id},cat.name)),el('option',{value:'__new__'},'+ Nuova categoria'));
 const defaultCat=item?.categoryId||preferred||lastCategory.get(c.id)||'base-8';category.value=s.categories.some(x=>x.id===defaultCat)?defaultCat:'base-8';
 const newName=el('input',{type:'text',maxLength:80,placeholder:'Nome categoria'}),newField=field('Nuova categoria',newName);newField.hidden=true;category.addEventListener('change',()=>{newField.hidden=category.value!=='__new__';newName.required=!newField.hidden});
 let active=item?.quantity!=null;
 const quantity=el('input',{type:'number',inputMode:'numeric',min:1,step:1,value:item?.quantity??1,'aria-label':'Quantità'});
 const minus=button('−',()=>{quantity.value=String(Math.max(1,(Number(quantity.value)||1)-1))},'qty-button');minus.setAttribute('aria-label','Diminuisci quantità');
 const plus=button('+',()=>{const n=Number(quantity.value)||1;quantity.value=String(Math.min(Number.MAX_SAFE_INTEGER,n+1))},'qty-button');plus.setAttribute('aria-label','Aumenta quantità');
 const pill=el('div',{className:'qty-control'},minus,quantity,plus);
 const qtyWrap=el('div',{className:'qty-wrap'},el('span',{},'Quantità'),pill);
 const removeQty=button('Rimuovi quantità',()=>{active=false;quantity.value='1';syncQty()},'secondary compact');
 const addQty=button('+ Aggiungi quantità',()=>{active=true;quantity.value='1';syncQty();quantity.focus()},'secondary compact');
 function syncQty(){qtyWrap.hidden=!active;quantity.disabled=!active;quantity.required=active;removeQty.hidden=!active;addQty.hidden=active}
 syncQty();
 const save=el('button',{type:'submit',className:'primary'},'Salva oggetto');const another=el('button',{type:'submit',className:'secondary'},'Salva e aggiungi un altro');
 form.append(field('Nome oggetto',name),field('Categoria',category),newField,addQty,qtyWrap,removeQty,msg,save,item?null:another,button('Annulla',close,'secondary'));
 form.addEventListener('submit',async e=>{e.preventDefault();const keep=!item&&e.submitter===another;msg.textContent='';save.disabled=another.disabled=true;try{
 const objectName=name.value.trim();if(!objectName)throw Error('Inserisci il nome dell’oggetto');
 const q=active?Number(quantity.value):null;if(active&&(!Number.isSafeInteger(q)||q<1))throw Error('La quantità deve essere un intero positivo');
 let chosen=category.value;
 const next=await mutateState(v=>{getBag(v,c.id);if(chosen==='__new__'){const n=newName.value.trim();if(!n)throw Error('Inserisci il nome della categoria');if(v.categories.some(x=>normalizeName(x.name)===normalizeName(n)))throw Error('Categoria già esistente: selezionala dalla lista');chosen=newId();v.categories.push({id:chosen,name:n})}if(!v.categories.some(x=>x.id===chosen))throw Error('Categoria non disponibile');if(item){const live=getItem(v,item.id,c.id);if(JSON.stringify(live)!==JSON.stringify(item))throw Error('Oggetto modificato altrove: riapri la scheda');if(live.name!==objectName||live.quantity!==q)live.prepared=false;live.name=objectName;live.categoryId=chosen;live.quantity=q}else{v.items.push({id:newId(),containerId:c.id,name:objectName,categoryId:chosen,quantity:q,prepared:false})}});
 lastCategory.set(c.id,chosen);close();after();if(keep)itemEditor(next,getBag(next,c.id),null,chosen,after);
 }catch(err){errorText(msg,err)}finally{save.disabled=another.disabled=false}});body.append(form);setTimeout(()=>{if(body.isConnected)name.focus()},0)
 })
}
function moveItem(s,c,i,after){
 const choices=s.containers.filter(x=>x.tripId===c.tripId&&x.id!==c.id);
 if(!choices.length){alert('Aggiungi prima un altro bagaglio o un outfit al viaggio.');return}
 dialog('Sposta oggetto',(body,close)=>{const form=el('form',{}),select=el('select',{},choices.map(x=>el('option',{value:x.id},icon(x)+' '+x.name))),msg=el('p',{role:'alert',className:'error'}),save=el('button',{type:'submit',className:'primary'},'Sposta');form.append(el('p',{},i.name),field('Destinazione',select),el('p',{className:'small'},'Categoria, quantità e stato di preparazione resteranno invariati.'),msg,save,button('Annulla',close,'secondary'));form.addEventListener('submit',async e=>{e.preventDefault();save.disabled=true;try{await mutateState(v=>{const source=getBag(v,c.id),target=getBag(v,select.value),live=getItem(v,i.id,c.id);if(source.tripId!==target.tripId||source.id===target.id)throw Error('Destinazione non valida');live.containerId=target.id});close();after()}catch(err){errorText(msg,err)}finally{save.disabled=false}});body.append(form)})
}
function itemRow(s,c,i,after){
 const check=el('input',{type:'checkbox',checked:i.prepared,'aria-label':'Preparato: '+i.name});
 const title=button(i.name,()=>itemEditor(s,c,i,null,after),'item-name'+(i.prepared?' prepared':''));
 const qty=i.quantity===null?null:el('span',{className:'qty-badge'},i.quantity+' pz');
 const menu=el('details',{className:'item-menu'},el('summary',{'aria-label':'Azioni per '+i.name},'⋯'),el('div',{className:'item-actions'},button('Modifica',()=>itemEditor(s,c,i,null,after),'secondary compact'),button('Sposta',()=>moveItem(s,c,i,after),'secondary compact'),button('Elimina',async()=>{if(!confirm('Eliminare “'+i.name+'”?'))return;try{await mutateState(v=>{getItem(v,i.id,c.id);v.items=v.items.filter(x=>x.id!==i.id)});after()}catch(e){alert(e.message)}},'danger-link compact')));
 check.addEventListener('change',async()=>{const value=check.checked;check.disabled=true;try{await mutateState(v=>{const live=getItem(v,i.id,c.id);if(live.name!==i.name||live.quantity!==i.quantity)throw Error('Oggetto modificato: riapri la lista');live.prepared=value});i.prepared=value;title.classList.toggle('prepared',value);after()}catch(e){check.checked=i.prepared;alert(e.message)}finally{check.disabled=false}});
 return el('div',{className:'item-row'},check,el('div',{className:'item-label'},title,qty),menu)
}
export function bagView(root,s,c){
 const t=s.trips.find(x=>x.id===c.tripId);if(!t)throw Error('Viaggio non trovato');
 const all=rows(s,c.id),p=progress(all),after=rerender;
 root.append(button('← '+t.name,()=>location.hash='viaggio/'+t.id,'secondary'));
 const layout=el('div',{className:'bag-layout'}),side=el('aside',{className:'bag-sidebar'}),detail=el('div',{className:'bag-detail'});
 side.append(heading('Bagagli del viaggio'));for(const other of s.containers.filter(x=>x.tripId===t.id).sort((a,b)=>Number(a.type==='outfit')-Number(b.type==='outfit'))){const b=button(icon(other)+' '+other.name,()=>location.hash='bagaglio/'+other.id,other.id===c.id?'selected-bag':'secondary');if(other.id===c.id)b.setAttribute('aria-current','page');side.append(b)}
 const hero=el('article',{className:'hero'+(c.type==='outfit'?' outfit-hero':'')},heading(icon(c)+' '+c.name),el('p',{},t.name),el('p',{},dateRange(t.startDate,t.endDate)),progressBar(p));
 detail.append(hero);
 const summary=panel(heading('Gestione '+(c.type==='outfit'?'outfit':'bagaglio')),c.type==='outfit'?el('p',{},'Contenitore virtuale · nessun peso'):weightSummary(c),el('div',{className:'actions'},button('Modifica '+(c.type==='outfit'?'outfit':'nome e peso'),()=>editBag(c,after),'secondary'),button('Importa da template',()=>importTemplate(s,c,after),'secondary'),button('Salva come template',()=>saveBagTemplate(s,c),'secondary'),button('Elimina '+(c.type==='outfit'?'outfit':'bagaglio'),async()=>{if(!confirm('Eliminare “'+c.name+'” e tutti i suoi oggetti?'))return;try{await mutateState(v=>{getBag(v,c.id);removeContainer(v,c.id)});location.hash='viaggio/'+t.id}catch(e){alert(e.message)}},'danger-link')));detail.append(summary);
 const currentFilter=filters.get(c.id)||'all';const filterBar=el('div',{className:'filter-bar','aria-label':'Filtra oggetti'});for(const [v,label] of [['all','Tutti'],['todo','Da preparare'],['done','Pronti']]){const b=button(label,()=>{filters.set(c.id,v);after()},v===currentFilter?'filter-active':'secondary compact');b.setAttribute('aria-pressed',String(v===currentFilter));filterBar.append(b)}
 detail.append(heading('Oggetti'),filterBar,button('+ Aggiungi oggetto',()=>itemEditor(s,c,null,null,after),'primary'));
 const visible=all.filter(i=>currentFilter==='all'||(currentFilter==='done'?i.prepared:!i.prepared));
 if(!visible.length)detail.append(panel(el('p',{},all.length?'Nessun oggetto con questo filtro.':'Il contenitore è vuoto. Aggiungi il primo oggetto.')));
 const groups=el('div',{className:'category-grid'});
 for(const cat of s.categories){const matched=visible.filter(i=>i.categoryId===cat.id);if(!matched.length)continue;const categoryRows=all.filter(i=>i.categoryId===cat.id),count=progress(categoryRows),key=c.id+'|'+cat.id;const group=el('details',{className:'category-group',open:!collapsed.get(key)},el('summary',{},el('strong',{},cat.name),el('span',{className:'small'},count.done+'/'+count.total)),el('div',{className:'category-content'},matched.map(i=>itemRow(s,c,i,after)),button('+ Aggiungi in '+cat.name,()=>itemEditor(s,c,null,cat.id,after),'secondary compact')));group.addEventListener('toggle',()=>{if(group.isConnected)collapsed.set(key,!group.open)});groups.append(group)}
 detail.append(groups);layout.append(side,detail);root.append(layout)
}
