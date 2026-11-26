/* Anckermann · sitio público. JavaScript simple, sin dependencias ni compilación. */
(function () {
  'use strict';

  var C = window.ANKERMAN_CONFIG || {};
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* Año del pie */
  var year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* Datos de contacto: lo que esté en config.js reemplaza la etiqueta y vuelve la fila un enlace */
  var enlaces = {
    telefono: function (v) { return 'tel:' + v.replace(/[^\d+]/g, ''); },
    whatsapp: function (v) { return 'https://wa.me/' + v.replace(/\D/g, ''); },
    correo: function (v) { return 'mailto:' + v; }
  };
  $$('[data-contact]').forEach(function (el) {
    var clave = el.getAttribute('data-contact');
    var valor = String(C[clave] || '').trim();
    if (!valor) return;
    el.textContent = valor;
    el.classList.remove('ph-tag');
    var fila = el.closest('.row, .fab-row');
    if (fila && enlaces[clave] && fila.tagName === 'A') {
      fila.setAttribute('href', enlaces[clave](valor));
      if (clave === 'whatsapp') { fila.setAttribute('target', '_blank'); fila.setAttribute('rel', 'noopener'); }
    }
  });

  /* Menú en celular */
  var btn = $('#menu-btn'), menu = $('#menu');
  function cerrarMenu() {
    if (!btn) return;
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Abrir menú');
    menu.classList.remove('open');
  }
  if (btn && menu) {
    btn.addEventListener('click', function () {
      var abre = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(abre));
      btn.setAttribute('aria-label', abre ? 'Cerrar menú' : 'Abrir menú');
      menu.classList.toggle('open', abre);
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', cerrarMenu); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrarMenu(); });
  }

  /* Carnés 3D que siguen al mouse (en pantallas táctiles se mecen solos con CSS) */
  var scene = $('#scene'), rig = $('#rig');
  if (scene && rig && !reduce) {
    scene.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = scene.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      rig.style.transform = 'rotateX(' + (-y * 16).toFixed(2) + 'deg) rotateY(' + (x * 22).toFixed(2) + 'deg)';
      rig.style.setProperty('--sx', (30 + x * 66).toFixed(1) + '%');
    });
    scene.addEventListener('pointerleave', function () {
      rig.style.transform = '';
      rig.style.removeProperty('--sx');
    });
  }

  /* Tarjetas que giran */
  $$('.flipbtn').forEach(function (b) {
    b.addEventListener('click', function () {
      var on = b.getAttribute('aria-pressed') === 'true';
      b.setAttribute('aria-pressed', String(!on));
    });
  });

  /* Flujo en 6 pasos: el carné se arma mientras avanzas */
  var pasos = $$('.step'), card = $('#flowcard'), etiqueta = $('#flowlabel'), num = $('#stepnum'), play = $('#play');
  var actual = 1, reproduciendo = !reduce, visible = false, timer = null;
  function ir(n) {
    actual = n;
    pasos.forEach(function (p, i) {
      var activo = i + 1 === n;
      p.classList.toggle('act', activo);
      p.setAttribute('aria-current', activo ? 'step' : 'false');
    });
    for (var k = 2; k <= 6; k++) card.classList.toggle('has-' + k, k <= n);
    etiqueta.textContent = pasos[n - 1].getAttribute('data-label');
    num.textContent = String(n);
  }
  function actualizarAutoplay() {
    clearInterval(timer);
    timer = null;
    if (reproduciendo && visible) timer = setInterval(function () { ir(actual % 6 + 1); }, 4200);
    play.textContent = reproduciendo ? 'Pausar' : 'Reproducir';
  }
  if (pasos.length && card) {
    pasos.forEach(function (p, i) {
      p.addEventListener('click', function () { reproduciendo = false; ir(i + 1); actualizarAutoplay(); });
    });
    play.addEventListener('click', function () { reproduciendo = !reproduciendo; actualizarAutoplay(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; actualizarAutoplay(); }, { threshold: 0.25 }).observe(card);
    } else { visible = true; }
    actualizarAutoplay();
  }

  /* Galería: si existe assets/galeria/NN.jpg, reemplaza el cuadro de color por la foto */
  $$('.tile[data-img]').forEach(function (t) {
    var img = new Image();
    img.alt = '';
    img.onload = function () { img.className = 'tile-img'; t.insertBefore(img, t.firstChild); t.classList.add('has-img'); };
    img.src = t.getAttribute('data-img');
  });

  /* Formulario de cotización */
  var form = $('#form'), msg = $('#msg');
  function aviso(clase, texto) {
    msg.className = 'msg ' + clase;
    msg.textContent = texto;
    msg.hidden = false;
  }
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.website && form.website.value) return; // trampa para robots
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      if (!C.formEndpoint) {
        aviso('warn', 'El formulario todavía no está conectado, así que tu solicitud no se envió. Escríbenos por teléfono, WhatsApp o correo.');
        return;
      }
      var datos = {
        nombre: form.nombre.value.trim(),
        organizacion: form.organizacion.value.trim(),
        tipo: form.tipo.value,
        cantidad: form.cantidad.value ? Number(form.cantidad.value) : null,
        contacto: form.contacto.value.trim(),
        mensaje: form.mensaje.value.trim()
      };
      var enviar = $('button[type="submit"]', form);
      enviar.disabled = true;
      fetch(C.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) })
        .then(function (r) {
          if (!r.ok) throw new Error('http ' + r.status);
          form.reset();
          aviso('ok', 'Listo, recibimos tu solicitud. Te escribimos pronto para confirmar los detalles.');
        })
        .catch(function () {
          aviso('err', 'No pudimos enviar tu solicitud. Revisa tu conexión e inténtalo de nuevo, o escríbenos por teléfono.');
        })
        .then(function () { enviar.disabled = false; });
    });
  }
})();

/* Botón flotante 'Contáctanos': abre y cierra el panel con WhatsApp, correo y teléfono */
(function () {
  'use strict';
  var fab = document.getElementById('fab'), btn = document.getElementById('fab-btn'), panel = document.getElementById('fab-panel');
  if (!fab || !btn || !panel) return;
  var lbl = btn.querySelector('.fab-lbl');
  function poner(abrir) {
    fab.classList.toggle('open', abrir);
    panel.hidden = !abrir;
    btn.setAttribute('aria-expanded', String(abrir));
    if (lbl) lbl.textContent = abrir ? 'Cerrar' : 'Contáctanos';
  }
  btn.addEventListener('click', function () { poner(panel.hidden); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { poner(false); btn.focus(); } });
  document.addEventListener('click', function (e) { if (!panel.hidden && !fab.contains(e.target)) poner(false); });
  /* Sin dato todavía: la fila lleva al formulario de contacto */
  Array.prototype.forEach.call(panel.querySelectorAll('a.fab-row'), function (a) {
    if (!a.getAttribute('href')) a.setAttribute('href', '#contacto');
    a.addEventListener('click', function () { poner(false); });
  });
})();
