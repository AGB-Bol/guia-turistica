/**
 * Accesos fijos (izquierda) - Guía Internacional de Turismo
 * Cuatro círculos con logo: Policía Turística, Red de Información Turística,
 * Secretaría Municipal (GAMLP) y Think Tank. Cada uno abre una ventana con detalles
 * al acercar el cursor (hover); en táctil o con teclado, al tocar / Enter.
 * En celular se ubican abajo a la izquierda.
 *
 * Sustituye a js/mascota.js (que se conserva en el repo pero ya no se carga).
 * Incluir en cada página:  <script src="js/panel-lateral.js"></script>
 *
 * Para editar contenido, modifica solo el arreglo ENTIDADES.
 * `icono` es la imagen del círculo y `logo` la de la ventana.
 */
(function () {
  'use strict';

  // ---- Contenido -----------------------------------------------------------
  var ENTIDADES = [
    {
      id: 'policia',
      etiqueta: 'Policía Turística',
      resumen: 'Atención y orientación al visitante.',
      logo: 'img/panel/policia-escudo.webp',
      icono: 'img/panel/policia-escudo.webp',
      fondoLogo: '#ffffff',
      titulo: 'Policía Turística',
      subtitulo: 'Seguridad y orientación para el visitante',
      parrafos: [
        'La Policía Turística acompaña al turista durante su visita: orienta, atiende consultas y brinda apoyo ante cualquier inconveniente.',
        'Escanea el código QR con la cámara de tu celular para acceder a sus canales de contacto.'
      ],
      qr: 'img/panel/policia-qr.webp',
      qrTexto: 'Escanea para contactar a la Policía Turística',
      qrAncho: 'normal'
    },
    {
      id: 'red-info',
      etiqueta: 'Red de Información Turística',
      resumen: 'Información compartida entre el sector público y privado.',
      logo: 'img/panel/red-informacion-turistica.webp',
      icono: 'img/panel/red-informacion-icono.webp',
      fondoLogo: '#ffffff',
      titulo: 'Red de Información Turística',
      subtitulo: 'Dirección de Turismo · La Paz',
      parrafos: [
        'Al escanear el código QR, el turista accede a una plataforma de WhatsApp desde la cual puede comunicarse con operadores turísticos y recibir asistencia por chat, llamada o videollamada, de 06:00 a 00:00 horas. También hay asistencia en inglés.',
        'La red impulsa un intercambio permanente de información entre el sector público y privado: los establecimientos y empresas que participan comparten con la Dirección de Turismo sus nuevos servicios, experiencias, actividades, promociones y ofertas.',
        'La finalidad es que La Paz cuente con un sistema de información turística más accesible, dinámico y articulado, en beneficio del destino y de sus visitantes.'
      ],
      enlaceA: { texto: 'Ver el QR de atención', destino: 'gamlp' }
    },
    {
      id: 'gamlp',
      etiqueta: 'Secretaría Municipal de Turismo',
      resumen: 'Ciudad Cultural, Turismo de Altura y Economía Naranja.',
      logo: 'img/empresas/marca-ciudad-letra-negra.webp',
      icono: 'img/empresas/marca-ciudad-letra-negra.webp',
      fondoLogo: '#ffffff',
      titulo: 'Secretaría Municipal de Ciudad Cultural, Turismo de Altura y Economía Naranja',
      subtitulo: 'Gobierno Autónomo Municipal de La Paz · Dirección de Turismo',
      parrafos: [
        'Es el QR de información y asistencia turística de la Dirección de Turismo del GAMLP, creado para que los visitantes accedan a información oficial, actualizada y oportuna sobre la oferta turística del municipio de La Paz.',
        'El material se distribuye entre los actores de la cadena de valor del turismo, como hoteles, restaurantes, agencias de viajes, museos y otros establecimientos, para que lo coloquen en sus espacios y lo pongan a disposición de los visitantes.',
        'Chat, llamada o videollamada. Asistencia en inglés disponible.'
      ],
      qr: 'img/panel/gamlp-welcome-center.webp',
      qrTexto: 'Welcome Center · Información turística',
      qrAncho: 'cartel',
      // Misma dirección que codifica el QR; si cambia la imagen, actualizar aquí.
      enlaceWeb: { texto: 'Ir al Welcome Center', url: 'https://lapaz.bo/welcome-center/' }
    },
    {
      // PROVISIONAL: logo y texto tomados como referencia del aliado «Tourism and Society Think Tank»
      // (data/patrocinadores.js): logo img/empresas/8-tstt-1.webp y la descripción de una línea ya cargados
      // en el proyecto. Reemplazar cuando se reciba el material oficial.
      id: 'think-tank',
      etiqueta: 'Tourism and Society Think Tank',
      resumen: 'Pensamiento y debate sobre turismo y sociedad.',
      logo: 'img/empresas/8-tstt-1.webp',
      icono: 'img/empresas/8-tstt-1.webp',
      fondoLogo: '#ffffff',
      titulo: 'Tourism and Society Think Tank',
      subtitulo: 'Aliado estratégico · Think tank',
      parrafos: [
        'Plataforma de pensamiento y debate sobre turismo y sociedad.'
      ]
    }
  ];

  // ---- Estilos -------------------------------------------------------------
  var CSS = [
    '#plg-panel{position:fixed;left:1.5rem;top:50%;transform:translateY(-50%);z-index:40;display:flex;flex-direction:column;gap:.75rem;font-family:"Nunito",system-ui,sans-serif}',
    '.plg-circulo{all:unset;box-sizing:border-box;position:relative;cursor:pointer;width:4rem;height:4rem;border-radius:50%;background:#fff;border:2px solid #0f172a;box-shadow:3px 3px 0 0 #0f172a;display:flex;align-items:center;justify-content:center;transition:transform .15s}',
    '.plg-circulo:hover{transform:scale(1.1)}',
    '.plg-circulo:active{transform:scale(.95)}',
    '.plg-circulo:focus-visible{outline:3px solid #2E5C7C;outline-offset:2px}',
    '.plg-circulo img{width:70%;height:70%;object-fit:contain}',
    '.plg-nombre{position:absolute;left:calc(100% + .6rem);white-space:nowrap;padding:.3rem .6rem;border-radius:8px;background:#0f172a;color:#fff;font-size:.7rem;font-weight:700;opacity:0;pointer-events:none;transition:opacity .15s}',
    '.plg-circulo:hover .plg-nombre,.plg-circulo:focus-visible .plg-nombre{opacity:1}',
    '@media (max-width:639px){#plg-panel{left:.75rem;top:auto;bottom:1.25rem;transform:none;flex-direction:row;gap:.5rem}.plg-circulo{width:3rem;height:3rem}.plg-nombre{display:none}}',
    /* modal */
    '#plg-overlay{position:fixed;inset:0;z-index:1100;display:flex;align-items:center;justify-content:center;padding:1rem;background:rgba(2,6,23,.72);backdrop-filter:blur(4px);opacity:0;pointer-events:none;transition:opacity .2s}',
    '#plg-overlay.plg-visible{opacity:1;pointer-events:auto}',
    '#plg-modal{background:#fff;border:2px solid #0f172a;border-radius:18px;box-shadow:8px 8px 0 0 #0f172a;width:100%;max-width:34rem;max-height:90vh;overflow-y:auto;padding:1.4rem;transform:translateY(12px) scale(.97);transition:transform .25s cubic-bezier(.22,1,.36,1);font-family:"Nunito",system-ui,sans-serif;color:#0f172a}',
    '#plg-overlay.plg-visible #plg-modal{transform:none}',
    '#plg-modal .plg-m-cab{display:flex;gap:.9rem;align-items:center;padding-bottom:1rem;border-bottom:2px solid #0f172a}',
    '#plg-modal .plg-m-logo{flex:none;width:4.2rem;height:4.2rem;border:2px solid #0f172a;border-radius:12px;background:#fff;padding:.3rem;display:flex;align-items:center;justify-content:center;overflow:hidden}',
    '#plg-modal .plg-m-logo img{max-width:100%;max-height:100%;object-fit:contain}',
    '#plg-modal h2{font-family:"Bricolage Grotesque","Nunito",sans-serif;font-size:1.2rem;line-height:1.2;font-weight:800;margin:0}',
    '#plg-modal .plg-m-sub{font-size:.75rem;color:#64748b;margin:.25rem 0 0;font-weight:600}',
    '#plg-modal .plg-m-cerrar{all:unset;cursor:pointer;margin-left:auto;flex:none;width:2.25rem;height:2.25rem;border-radius:10px;background:#96CEEA;border:2px solid #0f172a;display:flex;align-items:center;justify-content:center;align-self:flex-start}',
    '#plg-modal .plg-m-cerrar:hover{background:#BDE0F2}',
    '#plg-modal .plg-m-cerrar:focus-visible{outline:3px solid #2E5C7C;outline-offset:2px}',
    '#plg-modal .plg-m-txt{margin:1rem 0 0;font-size:.9rem;line-height:1.6;color:#334155}',
    '#plg-modal .plg-m-txt p{margin:0 0 .7rem}',
    '#plg-modal .plg-m-qr{margin:.6rem auto 0;text-align:center}',
    '#plg-modal .plg-m-qr img{display:block;margin:0 auto;border:2px solid #0f172a;border-radius:14px;background:#fff;width:100%;max-width:17rem}',
    '#plg-modal .plg-m-qr.plg-cartel img{max-width:15rem}',
    '#plg-modal .plg-m-qr figcaption{font-size:.75rem;font-weight:700;color:#475569;margin-top:.55rem}',
    '#plg-modal .plg-m-enlace{all:unset;cursor:pointer;box-sizing:border-box;display:inline-flex;align-items:center;gap:.4rem;margin-top:.4rem;padding:.55rem .9rem;border:2px solid #0f172a;border-radius:12px;background:#96CEEA;font-size:.8rem;font-weight:800}',
    '#plg-modal .plg-m-enlace:hover{background:#6FBBE0}',
    '#plg-modal .plg-m-enlace:focus-visible{outline:3px solid #2E5C7C;outline-offset:2px}',
    '#plg-modal .plg-m-web{text-align:center;margin-top:.5rem}',
    '@media (prefers-reduced-motion:reduce){.plg-circulo,#plg-overlay,#plg-modal{transition:none}}'
  ].join('\n');

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function buscar(id) {
    for (var i = 0; i < ENTIDADES.length; i++) if (ENTIDADES[i].id === id) return ENTIDADES[i];
    return null;
  }

  // ---- Construcción --------------------------------------------------------
  var RETRASO_HOVER = 180; // ms de pausa del cursor sobre el círculo antes de abrir
  var panel, overlay, modal, ultimoFoco = null, temporizador = null, bloqueado = false;

  function construir() {
    if (document.getElementById('plg-panel')) return;

    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);

    panel = document.createElement('aside');
    panel.id = 'plg-panel';
    panel.setAttribute('aria-label', 'Información y asistencia turística');
    panel.innerHTML = ENTIDADES.map(function (e) {
      return '<button type="button" class="plg-circulo" data-id="' + esc(e.id) + '" aria-haspopup="dialog" aria-label="' + esc(e.etiqueta) + '">' +
        '<img src="' + esc(e.icono) + '" alt="">' +
        '<span class="plg-nombre" aria-hidden="true">' + esc(e.etiqueta) + '</span>' +
      '</button>';
    }).join('');
    document.body.appendChild(panel);

    // Clic / Enter (teclado y pantallas táctiles)
    panel.addEventListener('click', function (ev) {
      var t = ev.target.closest('.plg-circulo');
      if (t) { clearTimeout(temporizador); abrirModal(t.getAttribute('data-id')); }
    });

    // Hover (ratón): al acercar el cursor al círculo se abre la ventana tras una pausa
    // corta (evita aperturas por pasar de largo). Tras cerrar, no se reabre hasta que el
    // cursor salga del panel.
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      panel.addEventListener('mouseover', function (ev) {
        var t = ev.target.closest('.plg-circulo');
        if (!t || bloqueado || overlay.classList.contains('plg-visible')) return;
        if (ev.relatedTarget && t.contains(ev.relatedTarget)) return;
        clearTimeout(temporizador);
        temporizador = setTimeout(function () { abrirModal(t.getAttribute('data-id')); }, RETRASO_HOVER);
      });
      panel.addEventListener('mouseout', function (ev) {
        var t = ev.target.closest('.plg-circulo');
        if (t && !(ev.relatedTarget && t.contains(ev.relatedTarget))) clearTimeout(temporizador);
      });
      document.addEventListener('mousemove', function (ev) {
        if (bloqueado && !ev.target.closest('#plg-panel')) bloqueado = false;
      }, { passive: true });
    }

    overlay = document.createElement('div');
    overlay.id = 'plg-overlay';
    overlay.innerHTML = '<div id="plg-modal" role="dialog" aria-modal="true" aria-labelledby="plg-m-titulo" tabindex="-1"></div>';
    document.body.appendChild(overlay);
    modal = overlay.querySelector('#plg-modal');
    overlay.addEventListener('click', function (ev) { if (ev.target === overlay) cerrarModal(); });
    modal.addEventListener('click', function (ev) {
      if (ev.target.closest('.plg-m-cerrar')) return cerrarModal();
      var a = ev.target.closest('.plg-m-enlace[data-destino]');
      if (a) abrirModal(a.getAttribute('data-destino'), true);
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && overlay.classList.contains('plg-visible')) cerrarModal();
    });
  }

  function abrirModal(id, desdeModal) {
    var e = buscar(id);
    if (!e) return;
    if (!desdeModal) ultimoFoco = document.activeElement;

    var html =
      '<div class="plg-m-cab">' +
        '<div class="plg-m-logo" style="background:' + esc(e.fondoLogo) + '"><img src="' + esc(e.logo) + '" alt="Logo de ' + esc(e.etiqueta) + '"></div>' +
        '<div><h2 id="plg-m-titulo">' + esc(e.titulo) + '</h2><p class="plg-m-sub">' + esc(e.subtitulo) + '</p></div>' +
        '<button type="button" class="plg-m-cerrar" aria-label="Cerrar ventana">' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0f172a" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 18L18 6M6 6l12 12"/></svg>' +
        '</button>' +
      '</div>' +
      '<div class="plg-m-txt">' + e.parrafos.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>' +
      (e.qr
        ? '<figure class="plg-m-qr' + (e.qrAncho === 'cartel' ? ' plg-cartel' : '') + '"><img src="' + esc(e.qr) + '" alt="Código QR: ' + esc(e.etiqueta) + '"><figcaption>' + esc(e.qrTexto || '') + '</figcaption></figure>'
        : '') +
      (e.enlaceWeb
        ? '<div class="plg-m-web"><a class="plg-m-enlace" href="' + esc(e.enlaceWeb.url) + '" target="_blank" rel="noopener noreferrer">' + esc(e.enlaceWeb.texto) +
          ' <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0f172a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg></a></div>'
        : '') +
      (e.enlaceA
        ? '<button type="button" class="plg-m-enlace" data-destino="' + esc(e.enlaceA.destino) + '">' + esc(e.enlaceA.texto) +
          ' <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0f172a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>'
        : '');

    modal.innerHTML = html;
    modal.scrollTop = 0;
    overlay.classList.add('plg-visible');
    document.body.style.overflow = 'hidden';
    modal.focus();
  }

  function cerrarModal() {
    bloqueado = true; // no reabrir por hover hasta que el cursor salga del panel
    overlay.classList.remove('plg-visible');
    document.body.style.overflow = '';
    if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', construir);
  else construir();
})();
