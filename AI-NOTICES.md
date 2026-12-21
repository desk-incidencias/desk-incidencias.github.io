# IA en servidor de Desk Incidencias

La nueva conexión utiliza la API de Groq para texto e imágenes. La aplicación permanece alojada en GitHub Pages y conserva el acceso con Google/Firebase.

- No descarga modelos ni utiliza WebGPU para generar respuestas.
- Mensajes, contexto, protocolo e imágenes se envían a Groq solo al solicitar una respuesta con la conexión activada.
- La app y su servidor no guardan mensajes, fotos ni borradores. Se aplican las políticas propias de Groq: https://console.groq.com/docs/your-data
- Cada usuario configura su propia cuenta Groq en el plan Free. La app no activa facturación. Las cuentas con un plan de pago pueden generar cargos conforme a su configuración externa; utiliza una cuenta Free para mantener la gratuidad.
- La clave se guarda cifrada en el servidor, asociada al UID de Firebase. No se publica en GitHub ni se devuelve al cliente.
- Las rutas privadas exigen un ID token de Firebase válido y aplican límites de uso. El servidor devuelve únicamente el texto de la respuesta, con un límite de espera.
- La cuota gratuita, la red y la disponibilidad afectan a la latencia. No se garantiza un máximo de 3 segundos ni disponibilidad ininterrumpida.
- Se conservan el pegado con Ctrl+V, los adjuntos y la edición/copia de borradores.

Modelo: qwen/qwen3.8-27b, sin razonamiento adicional y con salida breve.
Documentación: https://console.groq.com/docs/vision y https://console.groq.com/docs/rate-limits

La carpeta de servidor se mantiene separada del repositorio público de GitHub. Los archivos antiguos de IA local no se cargan en el modo de servidor.

La conexión es compartida para toda la aplicación. Solo la cuenta administradora verificada puede configurar o revocar la clave cifrada. Los demás usuarios no necesitan una cuenta ni una clave de Groq. La app no impone un cupo diario propio; aplica límites de solicitudes por minuto, además de los límites del plan del proveedor. La cuota gratuita no garantiza disponibilidad durante una jornada completa.
