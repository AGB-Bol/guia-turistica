/**
 * Idioma ES | EN - Guía Internacional de Turismo
 * El sitio se escribe en español; en inglés este script reemplaza los textos en pantalla
 * usando el diccionario de js/idioma-en.js (cargarlo antes que este archivo).
 *
 * - Selector: cualquier botón con data-idioma="es|en" (ver js/header.js).
 * - La elección se guarda en localStorage; también se puede forzar con ?lang=en.
 * - Para no traducir un bloque (nombre de marca): translate="no".
 * - Texto nuevo o modificado en español: agregar su traducción en js/idioma-en.js.
 *   En inglés, Idioma.faltan lista lo que no tiene traducción.
 */
(function () {
  'use strict';

  var CLAVE = 'guia-idioma';
  var pedido = (/[?&]lang=(es|en)\b/.exec(location.search) || [])[1];
  var guardado = null;
  try {
    if (pedido) localStorage.setItem(CLAVE, pedido);
    guardado = localStorage.getItem(CLAVE);
  } catch (e) { /* almacenamiento bloqueado: se usa solo ?lang */ }
  var idioma = (pedido || guardado) === 'en' ? 'en' : 'es';

  var ATRIBUTOS = ['placeholder', 'title', 'aria-label', 'alt'];
  var dic = window.IDIOMA_EN || {};
  var faltan = new Set();
  if (idioma === 'en') agregarPaises(dic);
  var inglesas = new Set(Object.keys(dic).map(function (k) { return dic[k]; }));

  // Los nombres de país del mapa salen de la lista del propio navegador
  function agregarPaises(destino) {
    if (!window.Intl || !Intl.DisplayNames) return;
    var es = new Intl.DisplayNames(['es'], { type: 'region', fallback: 'none' });
    var en = new Intl.DisplayNames(['en'], { type: 'region', fallback: 'none' });
    var letras = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (var i = 0; i < 26; i++) {
      for (var j = 0; j < 26; j++) {
        var codigo = letras[i] + letras[j];
        var nombre = es.of(codigo);
        if (nombre && !Object.prototype.hasOwnProperty.call(destino, nombre)) destino[nombre] = en.of(codigo);
      }
    }
  }

  // Textos armados con partes variables
  var PATRONES = [
    [/^Enlace: (.+)$/, function (m) { return 'Link: ' + m[1]; }],
    [/^\(de (\d+)\)$/, function (m) { return '(of ' + m[1] + ')'; }],
    [/^Explorando "(.*)"$/, function (m) { return 'Exploring "' + m[1] + '"'; }],
    [/^Directorio: (.+)$/, function (m) { return 'Directory: ' + t(m[1]); }],
    [/^Filtrando por (.+)$/, function (m) { return 'Filtering by ' + t(m[1]); }],
    [/^Filtrar por (.+)$/, function (m) { return 'Filter by ' + t(m[1]); }],
    [/^(\d+) opciones sugeridas$/, function (m) { return m[1] + ' suggested options'; }],
    [/^Abrir todo (.+)$/, function (m) { return 'Open all ' + t(m[1]); }],
    [/^(.+): ver servicios turísticos$/, function (m) { return t(m[1]) + ': see tourism services'; }],
    [/^(.+): próximamente$/, function (m) { return t(m[1]) + ': coming soon'; }],
    [/^Próximamente en (.+)$/, function (m) { return 'Coming soon to ' + t(m[1]); }],
    [/^(\d+) servicios turísticos en (\d+) departamentos\.$/, function (m) { return m[1] + ' tourism services in ' + m[2] + ' departments.'; }],
    [/^(\d+) de (\d+) servicios$/, function (m) { return m[1] + ' of ' + m[2] + ' services'; }],
    [/^Explorar (.+) en el mapa$/, function (m) { return 'Explore ' + t(m[1]) + ' on the map'; }],
    [/^Ver (.+)$/, function (m) { return 'View ' + t(m[1]); }],
    [/^Logo de (.+)$/, function (m) { return t(m[1]) + ' logo'; }],
    [/^Código QR: (.+)$/, function (m) { return 'QR code: ' + t(m[1]); }],
    [/^Ampliar: (.+)$/, function (m) { return 'Enlarge: ' + t(m[1]); }],
    [/^Actualizado al año (\d+)$/, function (m) { return 'Updated ' + m[1]; }],
    [/^(\d+) registros · ordenados alfabéticamente$/, function (m) { return m[1] + ' records · in alphabetical order'; }],
    [/^(.+) - Información general y contactos$/, function (m) { return t(m[1]) + ' - General information and contacts'; }],
    [/^(.+) - Guía Internacional de Turismo$/, function (m) { return t(m[1]) + ' - International Tourism Guide'; }],
    [/^Hola, me comunico a través de la Guía Internacional de Turismo para consultar información sobre (.+)$/,
      function (m) { return 'Hello, I am contacting you through the International Tourism Guide to ask about ' + m[1]; }]
  ];

  function traducir(limpio) {
    if (Object.prototype.hasOwnProperty.call(dic, limpio)) return dic[limpio];
    // «Nombre (Cargo)» y «Nombre — Cargo» de los documentos PDF
    var c = /^(.+?)( \(| — )(.+?)(\)?)$/.exec(limpio);
    if (c && Object.prototype.hasOwnProperty.call(dic, c[3])) return c[1] + c[2] + dic[c[3]] + c[4];
    for (var i = 0; i < PATRONES.length; i++) {
      var m = PATRONES[i][0].exec(limpio);
      if (m) return PATRONES[i][1](m);
    }
    // Descripción recortada con «…»
    if (limpio.length > 100 && limpio.slice(-1) === '…') {
      var inicio = limpio.slice(0, -1);
      var clave = Object.keys(dic).filter(function (k) { return k.indexOf(inicio) === 0; })[0];
      if (clave) return dic[clave].slice(0, 257) + '…';
    }
    // Ubicaciones y etiquetas unidas («Puno, Perú», «Hotel · La Paz»)
    if (limpio.length < 90 && /, | · /.test(limpio)) {
      return limpio.split(/(, | · )/).map(function (p) {
        return Object.prototype.hasOwnProperty.call(dic, p) ? dic[p] : p;
      }).join('');
    }
    return null;
  }

  function t(texto) {
    if (idioma !== 'en' || texto == null) return texto;
    var limpio = String(texto).replace(/\s+/g, ' ').trim();
    if (!limpio) return texto;
    var nuevo = traducir(limpio);
    if (nuevo === null) {
      if (/[a-záéíóúñ]{3}/i.test(limpio) && !inglesas.has(limpio)) faltan.add(limpio);
      return texto;
    }
    if (nuevo === limpio) return texto;
    var s = String(texto);
    return s.match(/^\s*/)[0] + nuevo + s.match(/\s*$/)[0];
  }

  function excluido(el) {
    return !el || !!el.closest('script,style,noscript,[translate="no"]');
  }

  function texto(nodo) {
    if (excluido(nodo.parentElement)) return;
    var nuevo = t(nodo.nodeValue);
    if (nuevo !== nodo.nodeValue) nodo.nodeValue = nuevo;
  }

  function atributos(el) {
    if (excluido(el)) return;
    // Sin value, el navegador usa el texto de la opción: fijarlo antes de traducirlo
    if (el.tagName === 'OPTION' && !el.hasAttribute('value')) el.setAttribute('value', el.value);
    ATRIBUTOS.forEach(function (a) {
      var v = el.getAttribute(a);
      if (v === null) return;
      var nuevo = t(v);
      if (nuevo !== v) el.setAttribute(a, nuevo);
    });
    var href = el.tagName === 'A' && el.getAttribute('href');
    var wa = href && /^(https:\/\/wa\.me\/[^?]*\?text=)(.+)$/.exec(href);
    if (wa) {
      var mensaje;
      try { mensaje = decodeURIComponent(wa[2]); } catch (e) { return; }
      var traducido = t(mensaje);
      if (traducido !== mensaje) el.setAttribute('href', wa[1] + encodeURIComponent(traducido));
    }
  }

  function aplicar(raiz) {
    if (idioma !== 'en' || !raiz) return;
    if (raiz.nodeType === 3) return texto(raiz);
    if (raiz.nodeType !== 1) return;
    atributos(raiz);
    var w = raiz.ownerDocument.createTreeWalker(raiz, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    var n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) texto(n); else atributos(n);
    }
  }

  function marcarSelector(raiz) {
    Array.prototype.forEach.call(raiz.querySelectorAll('button[data-idioma]'), function (b) {
      var activo = b.getAttribute('data-idioma') === idioma;
      b.setAttribute('aria-pressed', String(activo));
      b.classList.toggle('bg-slate-900', activo);
      b.classList.toggle('text-white', activo);
    });
  }

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('button[data-idioma]');
    if (!b || b.getAttribute('data-idioma') === idioma) return;
    var nuevo = b.getAttribute('data-idioma');
    try { localStorage.setItem(CLAVE, nuevo); } catch (e) { /* se usa ?lang */ }
    // Recargar es lo más simple: el original en español siempre está en el HTML y los datos
    var url = new URL(location.href);
    url.searchParams.set('lang', nuevo);
    if (window.Cargador) window.Cargador.mostrar(nuevo === 'en' ? 'Changing language…' : 'Cambiando idioma…');
    // Pequeña pausa para que el cargador alcance a pintarse antes de recargar
    setTimeout(function () { location.replace(url.href); }, 250);
  });

  function iniciar() {
    document.documentElement.lang = idioma;
    marcarSelector(document);
    if (idioma === 'en') {
      document.title = t(document.title);
      aplicar(document.body);
    }
    new MutationObserver(function (cambios) {
      cambios.forEach(function (c) {
        if (c.type === 'childList') {
          Array.prototype.forEach.call(c.addedNodes, function (n) {
            aplicar(n);
            if (n.nodeType === 1) marcarSelector(n.parentElement || n);
          });
        } else if (idioma === 'en') {
          if (c.type === 'characterData') texto(c.target); else atributos(c.target);
        }
      });
    }).observe(document.body, {
      childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ATRIBUTOS.concat('href')
    });
  }

  window.Idioma = { actual: idioma, t: t, aplicar: aplicar, faltan: faltan };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
