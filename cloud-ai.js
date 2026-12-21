// IA en servidor. No descarga modelos ni utiliza WebGPU.
let generation=null;
const endpoint=()=>String(window.DESK_AI_CONFIG?.endpoint||'').replace(/\/$/,'');
function failure(message,code){return Object.assign(Error(message),{userMessage:message,code});}
async function responseError(response){let body;try{body=await response.json()}catch{}return failure(body?.error?.message||'No se pudo conectar con el servicio de IA. Se conserva tu consulta.',body?.error?.code||'CONNECTION');}
export function cancel(){generation?.abort();generation=null;}
async function jsonRequest(path,{getToken,method='GET',body}={}){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
 try{const token=await getToken();const response=await fetch(endpoint()+path,{method,mode:'cors',credentials:'omit',cache:'no-store',signal:controller.signal,headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});if(!response.ok)throw await responseError(response);return await response.json();}
 catch(error){if(error.userMessage)throw error;throw failure('No se pudo comprobar la conexión con el servidor. Inténtalo de nuevo.','CONNECTION');}finally{clearTimeout(timer);}
}
export const getConnection=({getToken})=>jsonRequest('/v1/config',{getToken});
export const configureConnection=({getToken,apiKey,freeTierConfirmed})=>jsonRequest('/v1/credentials',{getToken,method:'PUT',body:{apiKey,freeTierConfirmed,consentVersion:'groq-2026-12'}});
export const disconnect=({getToken})=>jsonRequest('/v1/credentials',{getToken,method:'DELETE'});
async function encodeImage(image){if(!(image instanceof Blob)||image.size>1500000)throw failure('La imagen ocupa demasiado. Pega una captura más pequeña.','IMAGE_SIZE');const bytes=new Uint8Array(await image.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=16384)binary+=String.fromCharCode(...bytes.subarray(i,i+16384));return 'data:'+image.type+';base64,'+btoa(binary);}
export async function generateReply({getToken,instructions,client,context,images=[],onPartial,onProgress}){
 if(generation)throw failure('Ya hay una respuesta en curso.','BUSY');const controller=new AbortController();generation=controller;const timer=setTimeout(()=>controller.abort(),22000);let reply='';
 try{
  onProgress?.('Conectando con la IA en servidor…');const encoded=await Promise.all(images.map(encodeImage));const token=await getToken();if(controller.signal.aborted)throw failure('Generación detenida. Se conserva tu consulta.','CANCELLED');
  const response=await fetch(endpoint()+'/v1/reply',{method:'POST',mode:'cors',credentials:'omit',cache:'no-store',signal:controller.signal,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({instructions,client,context,images:encoded})});if(!response.ok)throw await responseError(response);if(!response.body)throw failure('La IA no devolvió una respuesta.','EMPTY');
  const reader=response.body.getReader(),decoder=new TextDecoder();let buffer='';onProgress?.('Redactando la respuesta…');
  while(true){const {done,value}=await reader.read();if(done)break;buffer+=decoder.decode(value,{stream:true});if(buffer.length>1000000)throw failure('La respuesta no tiene el formato esperado.','FORMAT');let end;
   while((end=buffer.indexOf('\n'))>=0){const line=buffer.slice(0,end).trim();buffer=buffer.slice(end+1);if(!line.startsWith('data:'))continue;const data=JSON.parse(line.slice(5).trim());if(data.error)throw failure(data.error,'STREAM');if(typeof data.text==='string'){reply+=data.text;onPartial?.(reply);}}
  }
  if(!reply.trim())throw failure('La IA no devolvió texto. Vuelve a intentarlo.','EMPTY');return {reply,styleHints:['short_paragraphs','direct_resolution']};
 }catch(error){if(error.userMessage)throw error;if(controller.signal.aborted)throw failure(reply?'La respuesta se interrumpió. Se conserva el borrador para que puedas revisarlo.':'La IA no respondió a tiempo. Se conserva tu consulta; vuelve a intentarlo.','TIMEOUT');throw failure('No se pudo conectar con la IA. Se conservan tu consulta y las imágenes.','CONNECTION');}
 finally{clearTimeout(timer);if(generation===controller)generation=null;}
}
