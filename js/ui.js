export function el(tag,props={},...children){const node=document.createElement(tag);for(const [k,v] of Object.entries(props)){if(k==='className')node.className=v;else if(k.startsWith('on'))node.addEventListener(k.slice(2).toLowerCase(),v);else if(k==='text')node.textContent=v;else if(k in node)node[k]=v;else node.setAttribute(k,v)}for(const c of children.flat(Infinity)){if(c!=null)node.append(c instanceof Node?c:document.createTextNode(String(c)))}return node}
export const button=(label,fn,cls='primary')=>el('button',{type:'button',className:cls,onClick:fn},label);
export const panel=(...children)=>el('article',{className:'panel'},children);
export const heading=t=>el('h2',{},t);
export function progressBar(p){return el('div',{className:'progress-block'},el('p',{},p.done+'/'+p.total+' oggetti pronti · '+p.percent+'%'),el('progress',{value:p.percent,max:100,'aria-label':'Avanzamento preparazione'}))}
export function localDate(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
export const formatDate=d=>new Date(d+'T12:00:00').toLocaleDateString('it-IT',{day:'numeric',month:'short',year:'numeric'});
export const duration=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/86400000)+1;
export const dateRange=(a,b)=>formatDate(a)+' – '+formatDate(b)+' · '+duration(a,b)+' giorni';
