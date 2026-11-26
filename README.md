# Anckermann · sitio público

Página web pública de Anckermann (estudio fotográfico, Guatemala): carnés con foto, servicios, galería, cómo trabajan y contacto.

Es un **sitio estático** (HTML, CSS y JavaScript simples). No tiene dependencias, no se compila y **no comparte nada con el sistema interno de carnetización** (`carnets-saas`): se publica por separado.

## Probar en tu computadora

Abre `index.html` con doble clic, o levanta un servidor local desde esta carpeta:

```
python -m http.server 8080
```

y entra a http://localhost:8080.

## Qué editar

| Qué | Dónde |
|---|---|
| Teléfono, WhatsApp, correo, dirección y horario | `js/config.js` (lo vacío se ve como etiqueta amarilla, como `[TELÉFONO]`) |
| Fotos de la galería | `assets/galeria/01.jpg` a `08.jpg` (se reemplazan solas; sin foto se ve un cuadro de color) |
| Textos y secciones | `index.html` |
| Colores, tipografía y animaciones | `css/styles.css` (los colores están al inicio, en `:root`) |
| Qué hace el formulario | `js/config.js`, campo `formEndpoint` |

Fotos de la galería: JPG, de unos 1600 px de ancho como máximo y menos de 400 KB cada una, para que la página cargue rápido.

## Publicar en Azure Static Web Apps

1. Sube esta carpeta a un repositorio de GitHub (puede ser privado).
2. En el portal de Azure: **Crear recurso → Static Web App** (plan Free sirve).
3. Origen: GitHub, tu repositorio y la rama `main`.
4. Detalles de compilación: **Preset: Custom**. **App location:** `/`. **Api location:** vacío. **Output location:** vacío. No hay paso de build.
5. Azure crea el flujo de GitHub Actions y publica cada vez que haces `push`.
6. Dominio propio: en el recurso, **Custom domains → Add**. El HTTPS es gratuito y se renueva solo.

También se puede publicar desde la terminal con la CLI de Static Web Apps: `swa deploy . --env production` (requiere instalar la CLI).

`staticwebapp.config.json` ya incluye las cabeceras de seguridad (CSP, HSTS, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`).

## El formulario

Un sitio estático no puede recibir mensajes por sí solo. Mientras `formEndpoint` esté vacío, el formulario **avisa que aún no está conectado y no simula el envío**.

Cuando exista el endpoint del sistema de Anckermann (módulo 3.9, «el formulario entra directo al sistema»):

1. Pon su URL en `formEndpoint` (`js/config.js`).
2. Agrega ese origen a `connect-src` en `staticwebapp.config.json`.
3. El servidor debe aceptar solo ese origen (CORS), limitar peticiones por IP, validar y recortar los campos, y no confiar en lo que mande el navegador. El campo oculto `website` es una trampa para robots: si llega con texto, se descarta.

El formulario envía un JSON con `nombre`, `organizacion`, `tipo`, `cantidad`, `contacto` y `mensaje`.

## Privacidad

Las tipografías (Bricolage Grotesque y DM Sans) se cargan desde Google Fonts. Si prefieres no depender de un tercero, descarga los archivos `woff2`, ponlos en `assets/fonts/` y reemplaza el `<link>` por reglas `@font-face` (y quita `fonts.googleapis.com` y `fonts.gstatic.com` de la CSP).

## Pendientes antes de publicar

- Datos de contacto reales (`js/config.js`).
- Fotos reales de la galería.
- Logo oficial de Anckermann, si existe (hoy se usa una marca dibujada: un carné con foto).
- Confirmar los números de la sección «30+ años, 200+ clientes, 100+ carnés por semana».
- Aviso de privacidad, si se va a recibir datos por el formulario.
