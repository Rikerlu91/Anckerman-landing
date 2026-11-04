// Datos de contacto del sitio. Llena solo lo que ya tengas: lo que quede vacío
// se muestra como una etiqueta amarilla (por ejemplo [TELÉFONO]) y no rompe la página.
window.ANKERMAN_CONFIG = {
  telefono: '',   // ej. '+502 2222 2222'
  whatsapp: '',   // solo con código de país, ej. '50255556666'
  correo: '',     // ej. 'info@ankerman.com'
  direccion: '',  // ej. '5a avenida 10-20, zona 1, Ciudad de Guatemala'
  horario: '',    // ej. 'Lunes a viernes, 8:00 a 17:00'

  // Dirección a la que el formulario envía la solicitud (POST con JSON).
  // Mientras esté vacía, el formulario avisa que aún no está conectado y NO simula el envío.
  // Si la pones, agrega ese mismo origen a "connect-src" en staticwebapp.config.json.
  formEndpoint: ''
};
