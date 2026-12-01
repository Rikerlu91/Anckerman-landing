// Datos de contacto del sitio. Llena solo lo que ya tengas: lo que quede vacío
// se muestra como una etiqueta amarilla (como [TELÉFONO]) y no rompe la página.
window.ANKERMAN_CONFIG = {
  telefono: '',   // con código de país, se muestra tal cual
  whatsapp: '',   // solo números, con código de país
  correo: '',     // correo de contacto
  direccion: '',  // calle, zona y ciudad
  horario: '',    // días y horas de atención

  // Dirección a la que el formulario envía la solicitud (POST con JSON).
  // Mientras esté vacía, el formulario avisa que aún no está conectado y NO simula el envío.
  // Si la pones, agrega ese mismo origen a "connect-src" en staticwebapp.config.json.
  formEndpoint: 'https://ankerman-api-ank01.azurewebsites.net/publico/solicitudes'
};
