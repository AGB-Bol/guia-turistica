/**
 * Cargador con el logo - Guía Internacional de Turismo
 * Se ve al abrir una página, al pasar a otra, al cambiar de idioma y al preparar un PDF.
 * Incluir en el <head>, antes de los demás scripts:  <script src="js/cargador.js"></script>
 *
 * Desde otro script:  Cargador.mostrar('Texto opcional');  Cargador.ocultar();
 */
(function () {
  'use strict';

  var MINIMO = 350;  // ms visible como mínimo, para que no sea un parpadeo
  var MAXIMO = 6000; // ms: nunca se queda tapando la página si algo falla

  var ingles = /[?&]lang=en\b/.test(location.search);
  if (!/[?&]lang=(es|en)\b/.test(location.search)) {
    try { ingles = localStorage.getItem('guia-idioma') === 'en'; } catch (e) { /* sin almacenamiento */ }
  }

  var st = document.createElement('style');
  st.textContent = [
    '#cargador{position:fixed;inset:0;z-index:2000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;background:#fff;transition:opacity .25s,visibility .25s;font-family:"Nunito",system-ui,sans-serif}',
    '#cargador.cg-oculto{opacity:0;visibility:hidden;pointer-events:none}',
    '#cargador .cg-marca{position:relative;width:8rem;height:8rem;display:flex;align-items:center;justify-content:center}',
    '#cargador .cg-aro{position:absolute;inset:0;border-radius:50%;border:4px solid #e2e8f0;border-top-color:#dc2626;border-right-color:#fbbf24;border-bottom-color:#059669;animation:cg-giro 1s linear infinite}',
    '#cargador img{width:4.6rem;height:auto;animation:cg-latido 1.2s ease-in-out infinite}',
    '#cargador p{margin:0;font-size:.8rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#0f172a}',
    '@keyframes cg-giro{to{transform:rotate(360deg)}}',
    '@keyframes cg-latido{50%{transform:scale(1.1)}}',
    '@media (prefers-reduced-motion:reduce){#cargador .cg-aro,#cargador img{animation:none}}',
    '@media print{#cargador{display:none}}'
  ].join('\n');
  document.head.appendChild(st);

  var TEXTO = ingles ? 'Loading…' : 'Cargando…';
  var caja = document.createElement('div');
  caja.id = 'cargador';
  caja.setAttribute('role', 'status');
  caja.setAttribute('translate', 'no');
  caja.innerHTML = '<div class="cg-marca"><span class="cg-aro"></span><img src="img/logo.png" alt=""></div><p></p>';
  var rotulo = caja.querySelector('p');
  rotulo.textContent = TEXTO;
  // Se agrega ya, antes de que exista <body>, para tapar la página mientras se arma
  document.documentElement.appendChild(caja);

  var desde = Date.now();
  var espera = null;
  var tope = setTimeout(ocultarYa, MAXIMO);

  function ocultarYa() {
    clearTimeout(espera);
    clearTimeout(tope);
    caja.classList.add('cg-oculto');
  }

  function ocultar() {
    clearTimeout(espera);
    espera = setTimeout(ocultarYa, Math.max(0, MINIMO - (Date.now() - desde)));
  }

  function mostrar(texto) {
    clearTimeout(espera);
    clearTimeout(tope);
    rotulo.textContent = texto || TEXTO;
    desde = Date.now();
    caja.classList.remove('cg-oculto');
    tope = setTimeout(ocultarYa, MAXIMO);
  }

  window.Cargador = { mostrar: mostrar, ocultar: ocultar };

  // Página lista (ya armada y traducida); no se espera a que bajen todas las fotos
  document.addEventListener('DOMContentLoaded', ocultar);
  // Al volver con «Atrás» el navegador restaura la página tal como quedó
  window.addEventListener('pageshow', function (ev) { if (ev.persisted) ocultarYa(); });

  // Al pasar a otra página del sitio
  window.addEventListener('click', function (ev) {
    if (ev.defaultPrevented || ev.button !== 0 || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
    var a = ev.target.closest && ev.target.closest('a[href]');
    if (!a || a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
    var mismaPagina = a.pathname === location.pathname && a.search === location.search;
    if (a.protocol !== location.protocol || a.host !== location.host || mismaPagina) return;
    if (!/(\.html|\/)$/.test(a.pathname)) return;
    mostrar();
  });
})();
