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

  /* Galería: al tocar un carné se abre en grande; anterior / siguiente con botones, flechas del teclado o deslizando */
  var items = $$('.carne-item');
  var visor = $('#visor');
  if (items.length && visor && typeof visor.showModal === 'function') {
    var vImg = $('#visor-img'), vCap = $('#visor-cap'), vCont = $('#visor-cont');
    var actual = 0, inicioX = null, deslizo = false, origen = null;
    var mostrar = function (i) {
      actual = (i + items.length) % items.length;
      var it = items[actual], img = $('img', it);
      vImg.classList.toggle('v', it.classList.contains('v'));
      vImg.src = img.getAttribute('src');
      vImg.alt = img.alt;
      vCap.textContent = '';
      var b = document.createElement('b');
      b.textContent = it.getAttribute('data-tipo') || '';
      vCap.appendChild(b);
      vCap.appendChild(document.createTextNode(it.classList.contains('v') ? 'Carné vertical' : 'Carné horizontal'));
      vCont.textContent = (actual + 1) + ' de ' + items.length;
      // Deja lista la imagen de al lado para que el cambio sea inmediato
      [actual + 1, actual - 1].forEach(function (j) { new Image().src = $('img', items[(j + items.length) % items.length]).getAttribute('src'); });
      if (!reduce) { vImg.style.animation = 'none'; void vImg.offsetWidth; vImg.style.animation = ''; }
    };
    var cerrar = function () { visor.close(); };
    items.forEach(function (it, i) {
      it.addEventListener('click', function () {
        origen = it;
        mostrar(i);
        document.documentElement.classList.add('visor-abierto');
        visor.showModal();
      });
    });
    visor.addEventListener('close', function () {
      document.documentElement.classList.remove('visor-abierto');
      if (origen) origen.focus();
    });
    $('.visor-cerrar', visor).addEventListener('click', cerrar);
    $('.visor-prev', visor).addEventListener('click', function () { mostrar(actual - 1); });
    $('.visor-sig', visor).addEventListener('click', function () { mostrar(actual + 1); });
    // Tocar fuera del carné (en el fondo oscuro) cierra; si fue un deslizamiento, no
    visor.addEventListener('click', function (e) {
      if (deslizo) { deslizo = false; return; }
      if (e.target === visor || e.target.classList.contains('visor-fig')) cerrar();
    });
    visor.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); mostrar(actual + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); mostrar(actual - 1); }
    });
    visor.addEventListener('pointerdown', function (e) { inicioX = e.clientX; deslizo = false; });
    visor.addEventListener('pointerup', function (e) {
      if (inicioX === null) return;
      var dx = e.clientX - inicioX;
      inicioX = null;
      if (Math.abs(dx) > 50) { deslizo = true; mostrar(actual + (dx < 0 ? 1 : -1)); }
    });
  }

  /* Botones que llevan al formulario con el tipo de solicitud ya elegido */
  $$('[data-tipo-solicitud]').forEach(function (a) {
    a.addEventListener('click', function () {
      var sel = $('#f-tipo'), v = a.getAttribute('data-tipo-solicitud');
      if (sel && Array.prototype.some.call(sel.options, function (o) { return o.value === v; })) sel.value = v;
    });
  });

  /* Formulario de cotización: se envía como JSON a la API del sistema (formEndpoint), sin cookies.
     La API vuelve a validar todo; aquí solo se ayuda a la persona a corregir antes de enviar. */
  var form = $('#form'), msg = $('#msg');
  var abierto = Date.now(); /* para que la API reconozca a los robots, que envían al instante */
  function aviso(clase, texto) {
    msg.className = 'msg ' + clase;
    msg.textContent = texto;
    msg.hidden = false;
  }
  function contactoValido(v) {
    if (/^[^\s@<>()]+@[^\s@<>()]+\.[a-z]{2,}$/i.test(v)) return true;
    var digitos = v.replace(/\D/g, '').length;
    return /^[0-9+()\-\s.]{8,30}$/.test(v) && digitos >= 8 && digitos <= 15;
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
      var contacto = form.contacto.value.trim();
      if (!contactoValido(contacto)) {
        aviso('warn', 'Escribe un teléfono de 8 dígitos o más, o un correo válido, para poder responderte.');
        form.contacto.focus();
        return;
      }
      var datos = {
        nombre: form.nombre.value.trim(),
        organizacion: form.organizacion.value.trim(),
        tipo: form.tipo.value,
        cantidad: form.cantidad.value ? Number(form.cantidad.value) : null,
        contacto: contacto,
        mensaje: form.mensaje.value.trim(),
        website: form.website ? form.website.value : '',
        tiempo: Date.now() - abierto
      };
      var enviar = $('button[type="submit"]', form);
      enviar.disabled = true;
      fetch(C.formEndpoint, { method: 'POST', mode: 'cors', credentials: 'omit', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) })
        .then(function (r) {
          if (r.status === 429) {
            aviso('warn', 'Recibimos varias solicitudes desde tu conexión. Inténtalo más tarde o escríbenos por teléfono o WhatsApp.');
            return;
          }
          if (r.status === 400) {
            aviso('warn', 'Revisa tu nombre y tu teléfono o correo, y vuelve a enviarla.');
            return;
          }
          if (!r.ok) throw new Error('http ' + r.status);
          form.reset();
          abierto = Date.now();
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
