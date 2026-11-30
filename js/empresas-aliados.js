/**
 * Página principal: pinta
 *  1. Carrusel de EMPRESAS en 3 filas (izq→der, der→izq, izq→der) desde window.LOGOS_EMPRESAS
 *  2. Lista de ALIADOS con modal desde window.ALIADOS
 * Los datos se editan en data/patrocinadores.js
 */
(function () {
  'use strict';

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // ---------------- EMPRESAS ----------------
  function pintarEmpresas() {
    var cont = document.getElementById('empresas-filas');
    var logos = window.LOGOS_EMPRESAS || [];
    if (!cont || !logos.length) return;

    var velocidades = ['animate-marquee-lento', 'animate-marquee-medio', 'animate-marquee-rapido'];
    var filas = [[], [], []];
    logos.forEach(function (l, i) { filas[i % 3].push(l); });

    function tarjeta(l, oculto) {
      return '<div class="w-44 h-24 sm:w-56 sm:h-28 shrink-0 bg-white rounded-xl border-2 border-slate-900 shadow-[3px_3px_0_0_#0f172a] flex items-center justify-center p-3">' +
        '<img src="img/empresas/' + esc(l.archivo) + '" alt="' + (oculto ? '' : esc(l.nombre)) + '" loading="lazy" decoding="async" class="max-h-full max-w-full object-contain"></div>';
    }
    function grupo(fila, oculto) {
      return '<div class="flex items-center gap-6 shrink-0 pr-6"' + (oculto ? ' aria-hidden="true"' : '') + '>' +
        fila.map(function (l) { return tarjeta(l, oculto); }).join('') + '</div>';
    }

    cont.innerHTML = filas.map(function (fila, i) {
      var reversa = i === 1 ? ' animate-marquee-reverse' : '';
      return '<div class="animate-marquee ' + velocidades[i] + reversa + '">' + grupo(fila, false) + grupo(fila, true) + '</div>';
    }).join('');
  }

  // ---------------- ALIADOS ----------------
  function enlaceWeb(url, texto) {
    if (!/^https?:\/\//i.test(url || '')) return '';
    return '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" class="px-4 py-2 rounded-xl border-2 border-slate-900 bg-amber-300 hover:bg-amber-400 text-xs font-extrabold text-slate-900 transition-colors">' + texto + '</a>';
  }

  // Ficha de data/instituciones.js que usa el mismo logo (si existe)
  function fichaDe(aliado) {
    var ruta = 'img/empresas/' + aliado.archivo;
    return (window.DATOS_INSTITUCIONES || []).filter(function (i) { return i.logo === ruta; })[0] || {};
  }

  function contenidoModal(a) {
    var f = fichaDe(a);
    var datos = [
      [f.cargo || 'Representante', f.representado],
      ['Teléfono', f.contacto],
      ['Correo', f.email],
      ['Dirección', f.direccion]
    ].filter(function (d) { return d[1]; });
    var enlaces = enlaceWeb(f.web, 'Sitio web') + enlaceWeb(f.facebook, 'Facebook') + enlaceWeb(f.instagram, 'Instagram');

    return '<div class="p-5 sm:p-6">' +
      '<div class="flex justify-end">' +
        '<button type="button" data-cerrar class="w-9 h-9 rounded-xl bg-amber-300 hover:bg-amber-400 border-2 border-slate-900 font-extrabold flex items-center justify-center cursor-pointer" aria-label="Cerrar ventana">✕</button>' +
      '</div>' +
      '<div class="h-28 flex items-center justify-center mb-4">' +
        '<img src="img/empresas/' + esc(a.archivo) + '" alt="Logo de ' + esc(a.nombre) + '" class="max-h-full max-w-full object-contain"></div>' +
      '<span class="inline-block text-[11px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-red-50 text-red-700 border-2 border-red-100">' + esc(a.categoria) + '</span>' +
      '<h3 id="aliado-modal-titulo" class="text-xl font-bold text-slate-900 mt-2 leading-snug">' + esc(a.nombre) + '</h3>' +
      '<p class="text-sm text-slate-600 mt-2 leading-relaxed">' + esc(a.descripcion) + '</p>' +
      (datos.length ? '<dl class="mt-4 pt-4 border-t border-slate-200 space-y-2 text-sm">' + datos.map(function (d) {
        return '<div><dt class="text-xs font-bold uppercase tracking-wider text-slate-500">' + esc(d[0]) + '</dt><dd class="text-slate-800 break-words">' + esc(d[1]) + '</dd></div>';
      }).join('') + '</dl>' : '') +
      (enlaces ? '<div class="mt-4 flex flex-wrap gap-2">' + enlaces + '</div>' : '') +
    '</div>';
  }

  function pintarAliados() {
    var lista = document.getElementById('aliados-lista');
    var aliados = window.ALIADOS || [];
    if (!lista || !aliados.length) return;

    lista.innerHTML = aliados.map(function (a, i) {
      return '<li><button type="button" data-aliado="' + i + '" aria-haspopup="dialog" class="w-full h-full text-left bg-white border-2 border-slate-900 rounded-2xl p-4 flex items-center gap-4 shadow-[4px_4px_0_0_#0f172a] hover:-translate-y-1 hover:shadow-[6px_6px_0_0_#0f172a] transition duration-200 cursor-pointer">' +
        '<span class="w-24 h-20 shrink-0 flex items-center justify-center rounded-xl bg-slate-50 border border-slate-200 p-2">' +
          '<img src="img/empresas/' + esc(a.archivo) + '" alt="" loading="lazy" decoding="async" class="max-h-full max-w-full object-contain"></span>' +
        '<span class="min-w-0">' +
          '<span class="block text-[11px] font-extrabold uppercase tracking-wider text-red-700">' + esc(a.categoria) + '</span>' +
          '<span class="block text-base font-bold text-slate-900 leading-snug mt-1">' + esc(a.nombre) + '</span>' +
        '</span></button></li>';
    }).join('');

    // <dialog> nativo: Escape, foco y fondo los maneja el navegador
    var modal = document.createElement('dialog');
    modal.className = 'm-auto w-[calc(100%-2rem)] max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border-2 border-slate-900 bg-white p-0 shadow-[8px_8px_0_0_#0f172a] backdrop:bg-slate-950/70';
    modal.setAttribute('aria-labelledby', 'aliado-modal-titulo');
    document.body.appendChild(modal);

    lista.addEventListener('click', function (ev) {
      var boton = ev.target.closest('[data-aliado]');
      if (!boton) return;
      modal.innerHTML = contenidoModal(aliados[boton.getAttribute('data-aliado')]);
      modal.showModal();
    });
    modal.addEventListener('click', function (ev) {
      if (ev.target === modal || ev.target.closest('[data-cerrar]')) modal.close();
    });
  }

  function iniciar() { pintarEmpresas(); pintarAliados(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
