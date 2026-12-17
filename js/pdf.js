import {newId,validPdfName,PDF_FILE_LIMIT,PDF_ARCHIVE_LIMIT,PDF_NAME_LIMIT,PDF_MIME} from './model.js';

// Read and validate locally; no server or PDF parsing library. A header/trailer check
// is not a full PDF parser or malware scanner; the platform's PDF viewer renders it.
const decoder=new TextDecoder('ascii');
export function validatePdfBytes(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.length<16||bytes.length>PDF_FILE_LIMIT)throw Error('PDF vuoto o superiore a 15 MiB');
 if(!/^%PDF-[12]\.\d(?:\r|\n)/.test(decoder.decode(bytes.subarray(0,16))))throw Error('Il contenuto non è un PDF riconoscibile');
 if(!/%%EOF[\x00\x09\x0a\x0c\x0d\x20]*$/.test(decoder.decode(bytes.subarray(Math.max(0,bytes.length-4096)))))throw Error('PDF incompleto o non valido');
 return bytes;
}
export async function hashPdf(bytes){const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));return [...digest].map(b=>b.toString(16).padStart(2,'0')).join('')}
function cleanName(value){let name=String(value||'Documento.pdf').replace(/[\x00-\x1f\x7f/\\]/g,'_').trim();if(!/\.pdf$/i.test(name))name+='.pdf';if(name.length>PDF_NAME_LIMIT)name=name.slice(0,PDF_NAME_LIMIT-4)+'.pdf';if(!validPdfName(name))name='Documento.pdf';return name}
export async function preparePdf(file){
 if(!file||file.size<=0||file.size>PDF_FILE_LIMIT)throw Error('Ogni PDF deve pesare al massimo 15 MiB ed essere non vuoto');
 if(!/\.pdf$/i.test(file.name||'')&&file.type!==PDF_MIME)throw Error('Seleziona solo file PDF');
 const bytes=validatePdfBytes(new Uint8Array(await file.arrayBuffer()));
 return {id:newId(),name:cleanName(file.name),size:bytes.length,sha256:await hashPdf(bytes),blob:new Blob([bytes],{type:PDF_MIME})};
}
export async function preparePdfBatch(files){
 if(!files.length)return [];
 if(files.reduce((sum,f)=>sum+f.size,0)>PDF_ARCHIVE_LIMIT)throw Error('La selezione supera il limite di 50 MiB');
 const result=[];
 for(const f of files){try{result.push(await preparePdf(f))}catch(e){throw Error(`${f.name||'File'}: ${e.message}`)}}
 return result;
}
export function humanBytes(n){return n<1024?`${n} B`:n<1024*1024?`${(n/1024).toFixed(1)} KiB`:`${(n/(1024*1024)).toFixed(1)} MiB`}
export function pdfFile(f){return new File([f.blob],f.name,{type:PDF_MIME})}
export function openOrDownloadPdf(f,download=false){
 const url=URL.createObjectURL(f.blob),a=document.createElement('a');a.href=url;
 if(download)a.download=f.name;else{a.target='_blank';a.rel='noopener noreferrer'}
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),120000);
}
export function canSharePdfs(files){try{return !!(navigator.share&&navigator.canShare?.({files:files.map(pdfFile)}))}catch{return false}}
export async function sharePdfs(files){if(!canSharePdfs(files))throw Error('Condivisione nativa non disponibile; puoi salvare i PDF singolarmente.');await navigator.share({files:files.map(pdfFile)})}
