/**
 * ============================================================================
 * GUÍA INTERNACIONAL DE TURISMO - MAPA INTERACTIVO DEL MUNDO (SVG)
 * ============================================================================
 * Sin librerías externas (solo JS nativo + CSS en css/mapa-interactivo.css).
 *
 * Flujo:
 *  1) Vista mundial: todos los países; al pasar el cursor se ve el nombre.
 *     El panel derecho muestra el resumen de Bolivia.
 *  2) Clic en un país: zoom animado hacia él.
 *       - Bolivia: 9 departamentos, puntos de servicios, filtros y lista.
 *         Clic en un departamento = filtrar; clic en un punto = ficha en el panel.
 *       - Resto de países: se muestra la insignia "Próximamente".
 *  3) "Volver al mapa" / Esc: regresa a la vista mundial.
 *
 * Datos: data/mapa-datos.js (países con ficha, banderas, servicios) y
 * data/mapa-geo.js (contornos). Globales: enfocarBolivia, volverAlMundo.
 */

(function () {
  "use strict";

  var GEO = window.MAPA_GEO;
  var INFO = window.MAPA_PAISES || [];
  var PAISES = [];
  var BANDERAS = window.MAPA_BANDERAS || {};
  var LUGARES = window.MARCADORES_TURISMO || [];

  var escena = document.getElementById("mapa-escena");
  var svg = document.getElementById("mapa-svg");
  var panel = document.getElementById("mapa-panel");
  var lienzo = document.getElementById("mapa-lienzo");
  var capaPuntos = document.getElementById("mapa-puntos");
  var aviso = document.getElementById("mapa-aviso");
  var btnVolver = document.getElementById("btn-volver-mundo");

  var NS = "http://www.w3.org/2000/svg";
  var reducido = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var puedeAnimar = !reducido && typeof Element.prototype.animate === "function";

  // ==========================================================================
  // UTILIDADES
  // ==========================================================================
  function el(tag, attrs, padre) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (padre) padre.appendChild(n);
    return n;
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function bandera(id) {
    return '<svg class="gm-bandera" viewBox="0 0 30 20" aria-hidden="true">' + (BANDERAS[id] || "") + "</svg>";
  }

  // Animación WAAPI segura: si no hay soporte / movimiento reducido, no hace nada
  function animar(nodo, keyframes, opciones) {
    if (!puedeAnimar || !nodo) return null;
    return nodo.animate(keyframes, opciones);
  }

  function lugaresDe(p) {
    return LUGARES.filter(function (l) {
      return String(l.pais || "").toLowerCase() === p.slug;
    });
  }

  // ==========================================================================
  // 1. CONSTRUCCIÓN DEL SVG
  // ==========================================================================
  var gDeps = null;

  function construir() {
    svg.setAttribute("viewBox", "0 0 " + GEO.W + " " + GEO.H);

    var defs = el("defs", {}, svg);
    // Bandera de Bolivia como relleno: coordenadas del mapa, para que sea
    // continua a través de los 9 departamentos
    var bo = porId.bo.bb;
    var grad = el("linearGradient", { id: "gm-bandera", gradientUnits: "userSpaceOnUse", x1: 0, y1: bo[1], x2: 0, y2: bo[1] + bo[3] }, defs);
    [["0", "#D52B1E"], ["0.3333", "#D52B1E"], ["0.3333", "#F9E300"], ["0.6666", "#F9E300"], ["0.6666", "#007934"], ["1", "#007934"]].forEach(function (x) {
      el("stop", { offset: x[0], "stop-color": x[1] }, grad);
    });

    var gPaises = el("g", { "class": "gm-paises" }, svg);
    el("path", { d: porId.bo.d, "class": "gm-halo" }, gPaises);

    // Bolivia al final para que quede por encima de sus vecinos
    PAISES.slice().sort(function (a, b) { return (a.id === "bo") - (b.id === "bo"); }).forEach(function (p) {
      var attrs = { d: p.d, "class": p.id === "bo" ? "gm-pais gm-pais--bo" : "gm-pais" };
      // Con teclado solo se recorren los países que tienen ficha propia
      if (p.conFicha) {
        attrs.role = "button";
        attrs.tabindex = 0;
        attrs["aria-label"] = p.nombre + (p.activo ? ": ver servicios turísticos" : ": próximamente");
      }
      p.path = el("path", attrs, gPaises);
      el("title", {}, p.path).textContent = p.nombre;
    });

    gDeps = el("g", { "class": "gm-deps" }, svg);
    GEO.departamentos.forEach(function (d) {
      var path = el("path", { d: d.d, "class": "gm-dep", role: "button", tabindex: -1, "data-dep": d.n, "aria-label": "Filtrar por " + d.n }, gDeps);
      el("title", {}, path).textContent = d.n;
    });
  }

  // ==========================================================================
  // 2. VISTA (viewBox) Y ZOOM ANIMADO
  // ==========================================================================
  var vb = [0, 0, GEO.W, GEO.H];
  var raf = 0;

  function aplicarVista(v) {
    vb = v;
    svg.setAttribute("viewBox", v[0].toFixed(2) + " " + v[1].toFixed(2) + " " + v[2].toFixed(2) + " " + v[3].toFixed(2));
  }

  // Calcula un viewBox que contiene el rectángulo y respeta el aspecto del lienzo
  function vistaPara(x, y, w, h, relleno, altoMin) {
    var r = (svg.clientWidth / svg.clientHeight) || 1.2;
    var H = Math.max(h * (1 + relleno), (w * (1 + relleno)) / r, altoMin || 0);
    var W = H * r;
    return [x + w / 2 - W / 2, y + h / 2 - H / 2, W, H];
  }

  function vistaMundo() {
    return vistaPara(0, 0, GEO.W, GEO.H, 0.02, 0);
  }

  // Interpola centro (lineal) y tamaño (exponencial) → zoom uniforme y natural
  function irA(destino, duracion, alFinal) {
    cancelAnimationFrame(raf);
    if (!duracion || !puedeAnimar) {
      aplicarVista(destino);
      if (alFinal) alFinal();
      return;
    }
    var ini = vb.slice();
    var t0 = performance.now();
    var cx0 = ini[0] + ini[2] / 2, cy0 = ini[1] + ini[3] / 2;
    var cx1 = destino[0] + destino[2] / 2, cy1 = destino[1] + destino[3] / 2;
    function paso(t) {
      var k = Math.min(1, (t - t0) / duracion);
      var e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      var W = ini[2] * Math.pow(destino[2] / ini[2], e);
      var H = ini[3] * Math.pow(destino[3] / ini[3], e);
      var cx = cx0 + (cx1 - cx0) * e, cy = cy0 + (cy1 - cy0) * e;
      aplicarVista([cx - W / 2, cy - H / 2, W, H]);
      if (k < 1) raf = requestAnimationFrame(paso);
      else if (alFinal) alFinal();
    }
    raf = requestAnimationFrame(paso);
  }

  // ==========================================================================
  // 3. ESTADO: país mostrado en el panel y país enfocado (zoom)
  // ==========================================================================
  var porId = {};
  var activoId = null;
  var zoomId = null;

  function activar(id) {
    if (id === activoId) return;
    activoId = id;
    pintarPanel(porId[id]);
  }

  // ---- Panel de información ----
  // Tres vistas: resumen (mapa general), lista con filtros (zoom) y ficha de un lugar.
  var filtro = { departamento: "", tipo: "" };
  var lugarId = null;
  var pagina = 0;
  var POR_PAGINA = 5; // la lista nunca necesita barra de desplazamiento

  function reiniciarSeleccion() {
    filtro = { departamento: "", tipo: "" };
    lugarId = null;
    pagina = 0;
  }

  function departamentosDe(l) {
    return String(l.departamento || "").split("/").map(function (d) { return d.trim(); }).filter(Boolean);
  }

  function unicos(valores) {
    return valores.filter(function (v, i) { return v && valores.indexOf(v) === i; }).sort(function (a, b) { return a.localeCompare(b, "es"); });
  }

  function cumpleFiltro(l) {
    return (!filtro.departamento || departamentosDe(l).indexOf(filtro.departamento) >= 0) &&
      (!filtro.tipo || l.tipo === filtro.tipo);
  }

  function vistaResumen(p, lugares) {
    var deps = unicos([].concat.apply([], lugares.map(departamentosDe)));
    var tipos = unicos(lugares.map(function (l) { return l.tipo; }));
    var html = '<p class="gm-texto">' + lugares.length + " servicios turísticos en " + deps.length + " departamentos.</p>" +
      '<div class="gm-tags">' + tipos.map(function (t) {
        var n = lugares.filter(function (l) { return l.tipo === t; }).length;
        return "<span>" + esc(t) + " · " + n + "</span>";
      }).join("") + "</div>";
    return html + '<button type="button" class="gm-cta">Explorar ' + esc(p.nombre) + " en el mapa</button>";
  }

  function selector(campo, titulo, opciones) {
    return '<label class="gm-filtro"><span>' + titulo + '</span><select data-filtro="' + campo + '">' +
      '<option value="">Todos</option>' +
      opciones.map(function (o) {
        return '<option value="' + esc(o) + '"' + (filtro[campo] === o ? " selected" : "") + ">" + esc(o) + "</option>";
      }).join("") + "</select></label>";
  }

  function vistaLista(lugares) {
    var visibles = lugares.filter(cumpleFiltro);
    var paginas = Math.max(1, Math.ceil(visibles.length / POR_PAGINA));
    pagina = Math.min(pagina, paginas - 1);
    var tanda = visibles.slice(pagina * POR_PAGINA, (pagina + 1) * POR_PAGINA);

    return '<div class="gm-filtros">' +
      selector("departamento", "Departamento", unicos(GEO.departamentos.map(function (d) { return d.n; }))) +
      selector("tipo", "Tipo", unicos(lugares.map(function (l) { return l.tipo; }))) +
      "</div>" +
      '<span class="gm-sub">' + visibles.length + " de " + lugares.length + " servicios</span>" +
      (tanda.length
        ? '<ul class="gm-lugares">' + tanda.map(function (l) {
          return '<li><button type="button" class="gm-lugar" data-id="' + esc(l.id) + '" title="' + esc(l.nombre) + '">' +
            '<span class="gm-lugar-dot"></span>' +
            '<span class="gm-lugar-txt"><strong>' + esc(l.nombre) + "</strong><small>" + esc(l.tipo) + " · " + esc(l.departamento) + "</small></span>" +
            '<span class="gm-lugar-flecha" aria-hidden="true">→</span></button></li>';
        }).join("") + "</ul>"
        : '<p class="gm-texto">No hay servicios con esos filtros.</p>') +
      (paginas > 1
        ? '<div class="gm-paginas">' +
          '<button type="button" data-pagina="-1" aria-label="Página anterior"' + (pagina === 0 ? " disabled" : "") + ">←</button>" +
          "<span>" + (pagina + 1) + " / " + paginas + "</span>" +
          '<button type="button" data-pagina="1" aria-label="Página siguiente"' + (pagina === paginas - 1 ? " disabled" : "") + ">→</button></div>"
        : "");
  }

  function vistaFicha(l) {
    var tel = String(l.contacto || "").replace(/\s+/g, "");
    return '<button type="button" class="gm-atras">← Volver a la lista</button>' +
      (l.imagen ? '<img class="gm-ficha-img" src="' + esc(l.imagen) + '" alt="' + esc(l.nombre) + '">' : "") +
      '<span class="gm-sub">' + esc(l.categoria) + " · " + esc(l.departamento) + "</span>" +
      '<h4 class="gm-ficha-nombre" tabindex="-1">' + esc(l.nombre) + "</h4>" +
      '<p class="gm-texto gm-resumen">' + esc(l.resumen) + "</p>" +
      '<div class="gm-tags">' + (l.servicios || []).slice(0, 3).map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") + "</div>" +
      (l.precioReferencial ? '<strong class="gm-precio">' + esc(l.precioReferencial) + "</strong>" : "") +
      '<div class="gm-acciones">' +
      (tel ? '<a class="gm-accion" href="tel:' + esc(tel) + '">' + esc(l.contacto) + "</a>" : "") +
      '<a class="gm-accion gm-accion--fuerte" href="' + esc(l.enlace || "hoteles.html") + '">Ver catálogo →</a>' +
      "</div>";
  }

  function cadaUno(selectorCss, fn) {
    Array.prototype.forEach.call(panel.querySelectorAll(selectorCss), fn);
  }

  function pintarPanel(p, sinAnimar) {
    var lugares = lugaresDe(p);
    var lugar = zoomId ? lugares.filter(function (l) { return l.id === lugarId; })[0] : null;
    var html =
      '<div class="gm-panel-cab">' + (BANDERAS[p.id] ? bandera(p.id) : "") +
      "<div><h3>" + esc(p.nombre) + "</h3><small>" + esc(p.oficial) + "</small></div></div>";

    if (p.activo) {
      html += lugar ? vistaFicha(lugar) : zoomId ? vistaLista(lugares) : vistaResumen(p, lugares);
    } else {
      html += '<span class="gm-badge gm-badge--pronto"><i></i>Próximamente</span>';
      html += '<p class="gm-texto">Estamos preparando la guía de servicios turísticos de ' + esc(p.nombre) + ". Muy pronto podrás encontrar aquí hoteles, agencias y más.</p>";
      if (p.destinos) {
        html += '<span class="gm-sub">Destinos que vendrán</span><div class="gm-tags">' +
          p.destinos.map(function (d) { return "<span>" + esc(d) + "</span>"; }).join("") + "</div>";
      }
    }

    panel.setAttribute("data-pais", p.id);
    panel.innerHTML = html;

    cadaUno("[data-pagina]", function (b) {
      b.addEventListener("click", function () {
        var paso = Number(b.getAttribute("data-pagina"));
        pagina += paso;
        pintarPanel(p, true);
        var foco = panel.querySelector('[data-pagina="' + paso + '"]:not(:disabled)') || panel.querySelector("[data-pagina]:not(:disabled)");
        if (foco) foco.focus();
      });
    });

    cadaUno(".gm-cta", function (b) { b.addEventListener("click", function () { enfocar(p.id); }); });
    cadaUno(".gm-atras", function (b) { b.addEventListener("click", function () { elegirLugar(null); }); });
    cadaUno("[data-filtro]", function (sel) {
      sel.addEventListener("change", function () {
        var campo = sel.getAttribute("data-filtro");
        filtro[campo] = sel.value;
        pagina = 0;
        pintarPanel(p, true);
        filtrarPuntos();
        marcarDepartamento();
        panel.querySelector('[data-filtro="' + campo + '"]').focus();
      });
    });
    cadaUno(".gm-lugar", function (b) {
      var id = b.getAttribute("data-id");
      b.addEventListener("click", function () { elegirLugar(id); });
      b.addEventListener("mouseenter", function () { resaltarPunto(id, true); });
      b.addEventListener("mouseleave", function () { resaltarPunto(id, false); });
    });

    if (puedeAnimar && !sinAnimar) {
      Array.prototype.forEach.call(panel.children, function (n, i) {
        animar(n, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }],
          { duration: 300, delay: i * 40, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
      });
    }
  }

  // Muestra la ficha de un lugar en el panel (null = volver a la lista)
  function elegirLugar(id) {
    var anterior = lugarId;
    lugarId = id;
    pintarPanel(porId[zoomId]);
    marcarPunto();

    var foco = panel.querySelector(id ? ".gm-ficha-nombre" : '.gm-lugar[data-id="' + anterior + '"]');
    if (foco) foco.focus({ preventScroll: true });
    // En pantallas angostas el panel queda debajo del mapa
    if (id && window.matchMedia("(max-width: 1023px)").matches) {
      panel.scrollIntoView({ behavior: reducido ? "auto" : "smooth", block: "nearest" });
    }
  }

  // ==========================================================================
  // 4. ENFOCAR (zoom) / VOLVER
  // ==========================================================================
  // Cilíndrica de Miller: la misma que usa data/mapa-geo.js
  function proyectar(lat, lng) {
    function miller(v) { return 1.25 * Math.log(Math.tan(Math.PI / 4 + (0.4 * v * Math.PI) / 180)); }
    return [(lng + 180) * GEO.W / 360, (miller(GEO.latMax) - miller(lat)) * GEO.W / (2 * Math.PI)];
  }

  function vistaPais(p) {
    return vistaPara(p.bb[0], p.bb[1], p.bb[2], p.bb[3], 0.3, 18);
  }

  function enfocar(id) {
    var p = porId[id];
    if (!p || zoomId === id) return;
    zoomId = id;
    reiniciarSeleccion();

    quitarPuntos(true);
    ocultarAviso(true);

    activoId = null;
    activar(id);
    escena.classList.add("gm-zoom");
    escena.classList.toggle("gm-zoom-bo", id === "bo");
    p.path.classList.add("is-enfocado");
    marcarDepartamento();
    if (btnVolver) btnVolver.hidden = false;

    irA(vistaPais(p), 650, function () {
      if (zoomId !== id) return;
      if (p.activo) mostrarPuntos(p); else mostrarAviso(p);
    });
  }

  function volver() {
    if (!zoomId) return;
    porId[zoomId].path.classList.remove("is-enfocado");
    zoomId = null;
    reiniciarSeleccion();
    quitarPuntos(false);
    ocultarAviso(false);
    escena.classList.remove("gm-zoom", "gm-zoom-bo");
    marcarDepartamento();
    if (btnVolver) btnVolver.hidden = true;
    activoId = null;
    activar("bo");
    irA(vistaMundo(), 600);
  }

  // ---- Departamentos ----
  function marcarDepartamento() {
    Array.prototype.forEach.call(gDeps.children, function (d) {
      d.classList.toggle("is-elegido", d.getAttribute("data-dep") === filtro.departamento);
      d.setAttribute("tabindex", zoomId === "bo" ? "0" : "-1");
    });
  }

  function elegirDepartamento(nombre) {
    filtro.departamento = filtro.departamento === nombre ? "" : nombre;
    lugarId = null;
    pagina = 0;
    pintarPanel(porId[zoomId], true);
    filtrarPuntos();
    marcarPunto();
    marcarDepartamento();
  }

  // ---- Puntos de servicios (Bolivia) ----
  function posicionEnPantalla(x, y) {
    var m = svg.getScreenCTM();
    var pt = svg.createSVGPoint();
    pt.x = x; pt.y = y;
    var s = pt.matrixTransform(m);
    var r = capaPuntos.getBoundingClientRect();
    return [s.x - r.left, s.y - r.top];
  }

  function mostrarPuntos(p) {
    capaPuntos.innerHTML = "";
    lugaresDe(p).forEach(function (l, i) {
      var xy = proyectar(l.lat, l.lng);
      var b = document.createElement("button");
      b.type = "button";
      b.className = "gm-punto";
      b.setAttribute("data-id", l.id);
      b.setAttribute("aria-label", "Ver " + l.nombre);
      b.title = l.nombre;
      b._xy = xy;
      b.style.setProperty("--i", i);
      b.innerHTML =
        '<span class="gm-punto-in"><span class="gm-punto-ping"></span>' +
        '<span class="gm-punto-core"><i></i></span></span>';
      b.addEventListener("click", function (ev) { ev.stopPropagation(); elegirLugar(l.id); });
      capaPuntos.appendChild(b);
    });
    ubicarPuntos();
    filtrarPuntos();
    marcarPunto();
  }

  function ubicarPuntos() {
    Array.prototype.forEach.call(capaPuntos.children, function (b) {
      var s = posicionEnPantalla(b._xy[0], b._xy[1]);
      b.style.left = s[0].toFixed(1) + "px";
      b.style.top = s[1].toFixed(1) + "px";
    });
  }

  function quitarPuntos(ya) {
    var viejos = Array.prototype.slice.call(capaPuntos.children);
    if (!viejos.length) return;
    if (ya || !puedeAnimar) { capaPuntos.innerHTML = ""; return; }
    viejos.forEach(function (b) { b.classList.add("gm-saliendo"); });
    setTimeout(function () {
      viejos.forEach(function (b) { if (b.parentNode) b.parentNode.removeChild(b); });
    }, 260);
  }

  function resaltarPunto(id, on) {
    var b = capaPuntos.querySelector('[data-id="' + id + '"]');
    if (b) b.classList.toggle("is-resaltado", on);
  }

  function filtrarPuntos() {
    Array.prototype.forEach.call(capaPuntos.children, function (b) {
      var l = LUGARES.filter(function (x) { return x.id === b.getAttribute("data-id"); })[0];
      b.hidden = !cumpleFiltro(l);
    });
  }

  function marcarPunto() {
    Array.prototype.forEach.call(capaPuntos.children, function (b) {
      var on = b.getAttribute("data-id") === lugarId;
      b.classList.toggle("is-elegido", on);
      b.setAttribute("aria-pressed", String(on));
    });
  }

  // ---- Insignia "Próximamente" ----
  function mostrarAviso(p) {
    if (!aviso) return;
    document.getElementById("mapa-aviso-titulo").textContent = "Próximamente en " + p.nombre;
    document.getElementById("mapa-aviso-texto").textContent = "Estamos sumando hoteles, agencias y servicios. Por ahora, explora Bolivia.";
    aviso.hidden = false;
    aviso.classList.remove("gm-aviso--sale");
    animar(aviso, [{ opacity: 0, transform: "translate(-50%, 16px) scale(.96)" }, { opacity: 1, transform: "translate(-50%, 0) scale(1)" }],
      { duration: 450, easing: "cubic-bezier(.2,.8,.2,1)" });
  }

  function ocultarAviso(ya) {
    if (!aviso || aviso.hidden) return;
    if (ya || !puedeAnimar) { aviso.hidden = true; return; }
    var a = animar(aviso, [{ opacity: 1 }, { opacity: 0 }], { duration: 200 });
    if (a) a.onfinish = function () { if (!zoomId) aviso.hidden = true; };
  }

  // ==========================================================================
  // 5. ANIMACIÓN DE ENTRADA
  // ==========================================================================
  function entrada() {
    escena.classList.remove("gm-pre");
    animar(escena, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: "ease-out" });
  }

  // ==========================================================================
  // 6. EVENTOS
  // ==========================================================================
  function enlazar() {
    PAISES.forEach(function (p) {
      p.path.addEventListener("click", function () { enfocar(p.id); });
      p.path.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); enfocar(p.id); }
      });
    });

    Array.prototype.forEach.call(gDeps.children, function (d) {
      var nombre = d.getAttribute("data-dep");
      d.addEventListener("click", function () { elegirDepartamento(nombre); });
      d.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); elegirDepartamento(nombre); }
      });
    });

    if (btnVolver) btnVolver.addEventListener("click", volver);

    // Adaptación al tamaño del lienzo
    var pendiente = 0, tam = "";
    function reajustar() {
      var nuevo = lienzo.clientWidth + "x" + lienzo.clientHeight;
      if (nuevo === tam) return; // sin cambio real: no cortar el zoom en curso
      tam = nuevo;
      cancelAnimationFrame(pendiente);
      pendiente = requestAnimationFrame(function () {
        cancelAnimationFrame(raf);
        if (!zoomId) return aplicarVista(vistaMundo());
        var p = porId[zoomId];
        aplicarVista(vistaPais(p));
        if (p.activo) (capaPuntos.children.length ? ubicarPuntos : mostrarPuntos)(p);
        else mostrarAviso(p);
      });
    }
    tam = lienzo.clientWidth + "x" + lienzo.clientHeight;
    if ("ResizeObserver" in window) new ResizeObserver(reajustar).observe(lienzo);
    else window.addEventListener("resize", reajustar);

    // Esc: cierra la ficha y, si no hay ficha abierta, vuelve al mapa
    window.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      if (lugarId) elegirLugar(null);
      else volver();
    });
  }

  // ==========================================================================
  // 7. INICIO
  // ==========================================================================
  function iniciar() {
    if (escena.getAttribute("data-listo")) return;
    escena.setAttribute("data-listo", "1");

    // Contornos de todos los países + la ficha propia de los que la tienen
    var fichas = {};
    INFO.forEach(function (x) { fichas[x.id] = x; });
    PAISES = GEO.paises.map(function (g) {
      var x = fichas[g.id] || {};
      return {
        id: g.id, d: g.d, bb: g.bb, conFicha: !!fichas[g.id],
        nombre: x.nombre || g.n, oficial: x.oficial || "", slug: x.slug || g.id,
        destinos: x.destinos, activo: x.estado === "activo"
      };
    });
    PAISES.forEach(function (p) { porId[p.id] = p; });

    construir();
    aplicarVista(vistaMundo());
    enlazar();
    activar("bo");

    window.enfocarBolivia = function () { enfocar("bo"); };
    window.volverAlMundo = volver;

    if (puedeAnimar) {
      escena.classList.add("gm-pre"); // estado inicial oculto; se revela al entrar en pantalla
      if ("IntersectionObserver" in window) {
        var obs = new IntersectionObserver(function (es) {
          if (es[0].isIntersecting) { obs.disconnect(); entrada(); }
        }, { threshold: 0.25 });
        obs.observe(escena);
      } else {
        entrada();
      }
    }
  }

  // Arranque (si faltan datos o el contenedor, no hace nada)
  if (escena && svg && GEO) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
    else iniciar();
  }
})();
