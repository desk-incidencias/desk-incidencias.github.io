# IA local de Desk Incidencias

La generación y el análisis de imágenes se ejecutan en el navegador, en un Web Worker. Las consultas y fotos no se envían a un proveedor de inferencia. Firebase sigue guardando el protocolo y los ajustes de estilo de cada usuario.

La primera ejecución descarga aproximadamente 800 MB para redactar; adjuntar fotos descarga además un modelo visual y los archivos de lectura de texto. El navegador intenta conservar los modelos en caché, según el espacio disponible. No se guardan allí los mensajes ni las fotos de los clientes. Requiere un navegador con WebGPU y aceleración gráfica compatibles. El rendimiento depende del equipo. Limpiar datos o cambiar de sección cancela una tarea en curso; si está inactiva, conserva el modelo cargado y reinicia la conversación.

Componentes externos:
- WebLLM 0.2.89, Apache-2.0: https://github.com/mlc-ai/web-llm
- Qwen3.5-0.8B, Apache-2.0: https://huggingface.co/Qwen/Qwen3.5-0.8B
- Pesos MLC: https://huggingface.co/mlc-ai/Qwen3.5-0.8B-q4f16_1-MLC
- Transformers.js 3.8.1, Apache-2.0: https://github.com/huggingface/transformers.js
- SmolVLM-256M-Instruct, Apache-2.0: https://huggingface.co/HuggingFaceTB/SmolVLM-256M-Instruct
- Tesseract.js 6.0.1, Apache-2.0: https://github.com/naptha/tesseract.js
- ONNX Runtime, MIT: https://github.com/microsoft/onnxruntime

Las observaciones visuales son aproximadas y los borradores deben revisarse antes de copiarlos. No se realizan gestiones en pedidos, pagos ni Gmail. El aprendizaje adapta preferencias de estilo; no entrena los pesos del modelo ni modifica automáticamente condiciones comerciales.
