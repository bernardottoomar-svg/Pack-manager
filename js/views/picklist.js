import {el,button,panel,heading,progressBar,dateRange} from '../ui.js';
import {progress} from '../model.js';
import {mutateState} from '../db.js';
const preferences=new Map();
export function picklistView(root,s,t){
 const bags=s.containers.filter(c=>c.tripId===t.id),bagMap=new Map(bags.map(c=>[c.id,c])),cats=new Map(s.categories.map(c=>[c.id,c.name])),all=s.items.filter(i=>bagMap.has(i.containerId)),p=progress(all),pref=preferences.get(t.id)||{group:'category',bag:'all',status:'todo'};
 if(pref.bag!=='all'&&!bagMap.has(pref.bag))pref.bag='all';preferences.set(t.id,pref);
 const update=()=>dispatchEvent(new Event('pack-render'));
 root.append(button('← '+t.name,()=>location.hash='viaggio/'+t.id,'secondary'),el('article',{className:'hero'},heading(t.name),el('p',{},dateRange(t.startDate,t.endDate)),progressBar(p),p.complete?el('strong',{},'Pronto per partire!'):null));
 const filter=panel(heading('Picklist complessiva')),group=el('select',{},el('option',{value:'category'},'Categoria'),el('option',{value:'bag'},'Bagaglio')),bag=el('select',{},el('option',{value:'all'},'Tutti i bagagli'),bags.map(c=>el('option',{value:c.id},c.name))),status=el('div',{className:'filter-bar'});
 group.value=pref.group;bag.value=pref.bag;group.onchange=()=>{pref.group=group.value;update()};bag.onchange=()=>{pref.bag=bag.value;update()};
 for(const [v,label] of [['all','Tutti'],['todo','Da preparare'],['done','Pronti']]){const b=button(label,()=>{pref.status=v;update()},pref.status===v?'filter-active':'secondary compact');b.setAttribute('aria-pressed',String(pref.status===v));status.append(b)}
 filter.append(el('div',{className:'form-grid'},el('label',{className:'field'},'Raggruppa per',group),el('label',{className:'field'},'Bagaglio',bag)),status);root.append(filter);
 const visible=all.filter(i=>(pref.bag==='all'||i.containerId===pref.bag)&&(pref.status==='all'||(pref.status==='done'?i.prepared:!i.prepared)));
 if(!visible.length){root.append(panel(el('p',{},!all.length?'Non hai ancora oggetti nel viaggio.':p.complete?'Pronto per partire!':'Nessun oggetto con questi filtri.')));return}
 const groups=pref.group==='category'?s.categories.map(c=>[c.id,c.name]):bags.map(c=>[c.id,c.name]);const list=el('div',{className:'category-grid'});
 for(const [key,name] of groups){const matched=visible.filter(i=>(pref.group==='category'?i.categoryId:i.containerId)===key);if(!matched.length)continue;const block=el('section',{className:'category-group'},el('h3',{className:'pick-heading'},name));for(const i of matched){const check=el('input',{type:'checkbox',checked:i.prepared,'aria-label':'Preparato: '+i.name});check.onchange=async()=>{const value=check.checked;check.disabled=true;try{await mutateState(v=>{const live=v.items.find(x=>x.id===i.id),container=v.containers.find(c=>c.id===live?.containerId);if(!live||container?.tripId!==t.id||live.name!==i.name||live.quantity!==i.quantity)throw Error('Oggetto modificato: riapri la lista');live.prepared=value});update()}catch(e){check.checked=i.prepared;alert(e.message)}finally{check.disabled=false}};
 block.append(el('div',{className:'item-row pick-row'},check,el('div',{className:'pick-label'},el('div',{className:'item-label'},el('span',{className:i.prepared?'item-name prepared':'item-name'},i.name),i.quantity===null?null:el('span',{className:'qty-badge'},i.quantity+' pz')),el('p',{className:'small'},pref.group==='category'?bagMap.get(i.containerId).name:cats.get(i.categoryId)))))}
 list.append(block)}root.append(list)
}
