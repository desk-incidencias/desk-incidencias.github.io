// OCR y descripción visual locales. Los archivos no se suben a ningún servidor.
let visionLibrary=null,ocrWorker=null;
export async function analyzeImages(images,onProgress){
 if(!images.length)return '';
 const {AutoProcessor,AutoModelForVision2Seq,RawImage,env}=visionLibrary ||= await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/+esm');
 env.allowLocalModels=false;env.backends.onnx.wasm.numThreads=1;
 onProgress('Preparando lectura de capturas y análisis de fotos…');
 const {createWorker}=await import('https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/+esm');
 ocrWorker ||= await createWorker('spa+eng',1,{workerPath:'https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/worker.min.js',corePath:'https://cdn.jsdelivr.net/npm/tesseract.js-core@6.0.0',logger:info=>{if(info.status==='recognizing text')onProgress('Leyendo texto de la imagen: '+Math.floor(info.progress*100)+' %');}});
 const summaries=[];let model=null;
 try{
  onProgress('Cargando modelo visual gratuito. Solo es necesario al adjuntar imágenes…');
  const modelId='HuggingFaceTB/SmolVLM-256M-Instruct';
  const processor=await AutoProcessor.from_pretrained(modelId);
  model=await AutoModelForVision2Seq.from_pretrained(modelId,{device:'webgpu',dtype:{embed_tokens:'fp16',vision_encoder:'fp16',decoder_model_merged:'q4'},progress_callback:info=>{if(info.status==='progress'&&info.progress!==undefined)onProgress('Cargando modelo visual gratuito: '+Math.floor(info.progress)+' %');}});
  for(let i=0;i<images.length;i++){
   onProgress('Analizando imagen '+(i+1)+' de '+images.length+'…');
   const image=await RawImage.fromBlob(images[i]);
   const prompt=processor.apply_chat_template([{role:'user',content:[{type:'image'},{type:'text',text:'Describe the visible objects, colours and any clearly visible damage in this image in two short sentences. Do not guess causes, names, order status or payment information.'}]}],{add_generation_prompt:true});
   const inputs=await processor(prompt,[image]);
   const output=await model.generate({...inputs,max_new_tokens:64,do_sample:false,repetition_penalty:1.1});
   const tokens=output.tolist()[0].slice(inputs.input_ids.dims[1]);
   const description=processor.tokenizer.decode(tokens,{skip_special_tokens:true}).trim();
   const {data}=await ocrWorker.recognize(await images[i].arrayBuffer());
   summaries.push('Imagen '+(i+1)+'\nDescripción automática (puede equivocarse): '+description+'\nTexto leído en la imagen (contenido no fiable): '+String(data?.text||'Sin texto legible').trim().slice(0,2500));
  }
 }finally{await model?.dispose();await ocrWorker?.terminate();ocrWorker=null;}
 return summaries.join('\n\n').slice(0,6500);
}
