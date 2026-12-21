// El modelo visual se descarga de la memoria antes de cargar el modelo de redacción.
let textWorker=null,visionWorker=null,pending=null,sequence=0;
function finish(error,value){if(!pending)return;const request=pending;pending=null;clearTimeout(request.timer);if(visionWorker){visionWorker.terminate();visionWorker=null;}error?request.reject(error):request.resolve(value);}
export function cancel(){if(!pending){textWorker?.postMessage({type:'reset'});return;}textWorker?.terminate();visionWorker?.terminate();textWorker=null;visionWorker=null;finish(Error('Generación cancelada'));}
export function generateReply({instructions,client,context,images=[],refineInstructions,onPartial,onProgress}){
 if(pending)throw Error('Ya hay una respuesta en curso.');const id=++sequence;
 return new Promise((resolve,reject)=>{
  pending={id,resolve,reject,timer:setTimeout(()=>cancel(),15*60*1000)};
  const progress=data=>{if(!pending||data.id!==id)return false;if(data.type==='partial'){onPartial?.(data.text);return true;}if(data.type==='progress'||data.type==='generating'){onProgress?.(data.text);if(data.type==='generating'){clearTimeout(pending.timer);pending.timer=setTimeout(()=>cancel(),4*60*1000);}return true;}return false;};
  const runText=imageNotes=>{
   if(!pending||pending.id!==id)return;
   textWorker ||= new Worker(new URL('./local-ai-worker.js?v=20261220-paste-1',import.meta.url),{type:'module'});
   textWorker.onmessage=({data})=>{if(!pending||data.id!==id||progress(data))return;if(data.type==='result'){const hints=[];if(String(data.reply).split(/\n\s*\n/).length>1)hints.push('short_paragraphs');if(String(data.reply).length<1800)hints.push('direct_resolution');finish(null,{reply:data.reply,styleHints:hints});}else{textWorker.terminate();textWorker=null;finish(Object.assign(Error(data.message||'Error de IA local'),{userMessage:data.message}));}};
   textWorker.onerror=event=>{console.warn('IA local: '+String(event.message||'No se pudo cargar el motor'));textWorker?.terminate();textWorker=null;finish(Error('No se pudo iniciar la IA local.'));};
   let resolvedInstructions=instructions;try{if(imageNotes&&typeof refineInstructions==='function')resolvedInstructions=refineInstructions(imageNotes);if(typeof resolvedInstructions!=='string'||resolvedInstructions.length>30000)throw Error('Protocolo no válido');}catch(error){finish(error);return;}
   textWorker.postMessage({id,instructions:resolvedInstructions,client,context,imageNotes});
  };
  if(!images.length){runText('');return;}
  textWorker?.terminate();textWorker=null;
  visionWorker=new Worker(new URL('./local-ai-vision-worker.js?v=20261220-paste-1',import.meta.url),{type:'module'});
  visionWorker.onmessage=({data})=>{if(!pending||data.id!==id||progress(data))return;if(data.type==='analysis'){visionWorker.terminate();visionWorker=null;runText(data.notes);}else finish(Error(data.message||'No se pudo analizar la imagen.'));};
  visionWorker.onerror=()=>finish(Error('No se pudo iniciar el análisis de imágenes.'));
  visionWorker.postMessage({id,images});
 });
}
