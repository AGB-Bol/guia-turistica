/**
 * ============================================================================
 * GUÍA INTERNACIONAL DE TURISMO - DESCARGA / IMPRESIÓN EN PDF
 * ============================================================================
 * Genera documentos listos para imprimir sin librerías externas: arma una hoja
 * HTML con estilos de impresión en un iframe oculto y abre el diálogo de
 * impresión del navegador (ahí se elige "Guardar como PDF" o la impresora).
 *
 * API:
 *   PdfGuia.registro(item, tituloSeccion)   -> ficha de UN registro
 *   PdfGuia.seccion(items, tituloSeccion)   -> informe general y contactos de TODA la sección
 */
(function () {
  'use strict';

  var LOGO_GUIA = 'img/logo.png';
  var LOGO_FALLBACK = 'img/logo-cuadrado.svg';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function abs(url) {
    try { return new URL(url, document.baseURI).href; } catch (e) { return url; }
  }

  function textoLink(url) {
    return String(url || '').replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
  }

  function fecha() {
    return new Date().toLocaleDateString(window.Idioma && Idioma.actual === 'en' ? 'en-US' : 'es-BO', { day: '2-digit', month: 'long', year: 'numeric' });
  }

  function ubicacion(it) {
    return [it.ciudad, it.pais].filter(Boolean).join(', ');
  }

  // Enlaces (web y redes) del registro
  function enlaces(it) {
    var defs = [['Web', it.web], ['Facebook', it.facebook], ['Instagram', it.instagram], ['TikTok', it.tiktok]];
    return defs.filter(function (d) { return d[1]; }).map(function (d) {
      var url = /^https?:\/\//i.test(d[1]) ? d[1] : 'https://' + d[1];
      return { etiqueta: d[0], url: url };
    });
  }

  var CSS = [
    '@page { size: A4; margin: 14mm; }',
    '* { box-sizing: border-box; }',
    'body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; font-size: 11pt; line-height: 1.45; margin: 0; }',
    '.franja { display: flex; height: 6px; margin-bottom: 10px; } .franja span { flex: 1; } .f1 { background: #dc2626; } .f2 { background: #fbbf24; } .f3 { background: #059669; }',
    '.cab { display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 14px; }',
    '.cab img { height: 38px; } .cab .meta { text-align: right; font-size: 9pt; color: #475569; }',
    'h1 { font-size: 20pt; margin: 0 0 4px; } h2 { font-size: 16pt; margin: 0; }',
    '.badge { display: inline-block; font-size: 8.5pt; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; border: 1.5px solid #0f172a; border-radius: 5px; padding: 1px 7px; background: #fef3c7; margin-right: 6px; }',
    '.ficha-top { display: flex; gap: 14px; align-items: center; margin: 10px 0 12px; }',
    '.logo { width: 70px; height: 70px; border: 2px solid #0f172a; border-radius: 10px; padding: 5px; object-fit: contain; flex-shrink: 0; }',
    '.desc { background: #fffbeb; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 10px 12px; margin: 10px 0 14px; }',
    '.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 14px; }',
    '.caja { border: 1.5px solid #0f172a; border-radius: 8px; padding: 7px 10px; break-inside: avoid; } .caja.ancho { grid-column: 1 / -1; }',
    '.et { display: block; font-size: 8pt; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; color: #64748b; margin-bottom: 1px; }',
    '.val { font-weight: 700; word-break: break-word; }',
    '.links a { color: #b91c1c; text-decoration: none; word-break: break-all; }',
    '.pie { margin-top: 18px; border-top: 1px solid #cbd5e1; padding-top: 6px; font-size: 8.5pt; color: #64748b; text-align: center; }',
    '.reg { border: 1.5px solid #0f172a; border-radius: 8px; padding: 8px 11px; margin-bottom: 9px; break-inside: avoid; }',
    '.reg h3 { font-size: 12pt; margin: 0 0 3px; } .reg .fila { font-size: 9.5pt; margin: 1px 0; } .reg .fila b { color: #475569; }',
    '.reg .d { font-size: 9pt; color: #334155; margin: 3px 0 4px; }',
    '.resumen { font-size: 10pt; color: #475569; margin-bottom: 12px; }'
  ].join('\n');

  function cabecera(sub) {
    return '<div class="franja"><span class="f1"></span><span class="f2"></span><span class="f3"></span></div>' +
      '<div class="cab"><img src="' + esc(abs(LOGO_GUIA)) + '" alt="Guía Internacional de Turismo" onerror="this.style.display=\'none\'">' +
      '<div class="meta"><strong>Guía Internacional de Turismo</strong><br>' + esc(sub) + '<br>' + esc(fecha()) + '</div></div>';
  }

  function pie() {
    return '<div class="pie">Información proporcionada por cada institución o empresa · Guía Internacional de Turismo · Generado el ' + esc(fecha()) + '</div>';
  }

  function caja(et, val, ancho) {
    if (!val) return '';
    return '<div class="caja' + (ancho ? ' ancho' : '') + '"><span class="et">' + esc(et) + '</span><span class="val">' + esc(val) + '</span></div>';
  }

  function htmlRegistro(it, seccion) {
    var desc = it.descripcionDetallada || it.descripcion;
    var rep = it.representado ? it.representado + (it.cargo ? ' — ' + it.cargo : '') : '';
    var links = enlaces(it).map(function (l) {
      return '<div><b>' + esc(l.etiqueta) + ':</b> <a href="' + esc(l.url) + '">' + esc(textoLink(l.url)) + '</a></div>';
    }).join('');
    return cabecera(seccion) +
      '<div class="ficha-top"><img class="logo" src="' + esc(abs(it.logo || LOGO_FALLBACK)) + '" alt="" onerror="this.onerror=null;this.src=\'' + esc(abs(LOGO_FALLBACK)) + '\'">' +
      '<div><div>' + (it.categoria ? '<span class="badge">' + esc(it.categoria) + '</span>' : '') + '<span style="font-size:9.5pt;color:#64748b">' + esc(ubicacion(it)) + '</span></div>' +
      '<h2>' + esc(it.nombre) + '</h2></div></div>' +
      (desc ? '<div class="desc">' + esc(desc) + '</div>' : '') +
      '<div class="grid">' +
      caja('Representante', rep, true) +
      caja('Teléfono', it.contacto) + caja('Correo', it.email) +
      caja('Dirección', it.direccion || ubicacion(it), true) +
      '</div>' +
      (links ? '<div class="caja links" style="margin-bottom:10px"><span class="et">Sitio web y redes</span>' + links + '</div>' : '') +
      pie();
  }

  function htmlSeccion(items, seccion) {
    var ordenados = items.slice().sort(function (a, b) { return String(a.nombre).localeCompare(String(b.nombre), 'es'); });
    var regs = ordenados.map(function (it) {
      var rep = it.representado ? it.representado + (it.cargo ? ' (' + it.cargo + ')' : '') : '';
      var web = enlaces(it).filter(function (l) { return l.etiqueta === 'Web'; })[0];
      return '<div class="reg"><h3>' + esc(it.nombre) + '</h3>' +
        (it.categoria || ubicacion(it) ? '<div class="fila" style="color:#64748b">' + esc([it.categoria, ubicacion(it)].filter(Boolean).join(' · ')) + '</div>' : '') +
        (it.descripcion ? '<div class="d">' + esc(it.descripcion.length > 260 ? it.descripcion.slice(0, 257) + '…' : it.descripcion) + '</div>' : '') +
        (rep ? '<div class="fila"><b>Representante:</b> ' + esc(rep) + '</div>' : '') +
        (it.contacto ? '<div class="fila"><b>Teléfono:</b> ' + esc(it.contacto) + '</div>' : '') +
        (it.email ? '<div class="fila"><b>Correo:</b> ' + esc(it.email) + '</div>' : '') +
        (it.direccion ? '<div class="fila"><b>Dirección:</b> ' + esc(it.direccion) + '</div>' : '') +
        (web ? '<div class="fila"><b>Web:</b> ' + esc(textoLink(web.url)) + '</div>' : '') +
        '</div>';
    }).join('');
    return cabecera('Información general y contactos') +
      '<h1>' + esc(seccion) + '</h1><div class="resumen">' + ordenados.length + ' registros · ordenados alfabéticamente</div>' + regs + pie();
  }

  // Imprime un documento HTML usando un iframe oculto
  function imprimir(titulo, cuerpo) {
    if (window.Cargador) window.Cargador.mostrar(window.Idioma && Idioma.actual === 'en' ? 'Preparing PDF…' : 'Preparando PDF…');
    var viejo = document.getElementById('pdf-guia-frame');
    if (viejo) viejo.remove();
    var f = document.createElement('iframe');
    f.id = 'pdf-guia-frame';
    f.setAttribute('aria-hidden', 'true');
    f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
    document.body.appendChild(f);
    var doc = f.contentDocument;
    doc.open();
    doc.write('<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>' + esc(titulo) + '</title><style>' + CSS + '</style></head><body>' + cuerpo + '</body></html>');
    doc.close();
    if (window.Idioma) { doc.title = Idioma.t(titulo); Idioma.aplicar(doc.body); }

    var lanzado = false;
    function lanzar() {
      if (lanzado) return;
      lanzado = true;
      if (window.Cargador) window.Cargador.ocultar();
      try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { window.print(); }
    }
    // Esperar a que carguen los logos (máx. 2,5 s)
    var imgs = Array.prototype.slice.call(doc.images);
    var pendientes = imgs.filter(function (i) { return !i.complete; }).length;
    if (!pendientes) { setTimeout(lanzar, 100); return; }
    imgs.forEach(function (i) {
      if (i.complete) return;
      var fin = function () { if (--pendientes <= 0) setTimeout(lanzar, 50); };
      i.addEventListener('load', fin); i.addEventListener('error', fin);
    });
    setTimeout(lanzar, 2500);
  }

  window.PdfGuia = {
    registro: function (item, seccion) {
      if (!item) return;
      imprimir(item.nombre + ' - Guía Internacional de Turismo', htmlRegistro(item, seccion || 'Directorio'));
    },
    seccion: function (items, seccion) {
      if (!items || !items.length) return;
      imprimir(seccion + ' - Información general y contactos', htmlSeccion(items, seccion || 'Directorio'));
    }
  };
})();
