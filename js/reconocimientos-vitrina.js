/**
 * Sección Reconocimientos del index · "Vitrina".
 *
 * Escritorio: al bajar con el scroll la sección se fija y los premios se deslizan de lado,
 * cada uno flotando sobre su "pedestal", con el año como marca de agua y parallax.
 * El recorrido arranca y termina con una pausa y con aceleración/frenado suaves.
 * Al pasar el cursor sobre un premio el mouse cambia a "Interactuar"; al hacer clic se abre
 * una vista ampliada (con el mismo giro 3D, más grande) para leer los textos del premio.
 *
 * Móvil / movimiento reducido: carrusel horizontal con snap, sin fijar; el toque también amplía.
 * Datos: data/reconocimientos.js · Requiere GSAP + ScrollTrigger.
 */
(function () {
  var raiz = document.getElementById("reconocimientos-vitrina");
  var datos = (window.DATOS_RECONOCIMIENTOS || []).slice().sort(function (a, b) {
    return a.fechaOrden < b.fechaOrden ? 1 : -1;
  });
  if (!raiz || !datos.length) return;

  var punteroFino = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  var total = String(datos.length).padStart(2, "0");

  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var CSS =
    ".rv-ancla{width:100vw;margin-left:calc(50% - 50vw);position:relative}" +
    ".rv-pin{position:relative;padding-top:1.5rem}" +
    // Base = carrusel (móvil / movimiento reducido)
    ".rv-pista{display:flex;gap:1.25rem;overflow-x:auto;scroll-snap-type:x mandatory;padding:1rem 1.25rem 2rem;scrollbar-width:none}" +
    ".rv-pista::-webkit-scrollbar{display:none}" +
    ".rv-panel{position:relative;flex:0 0 86vw;max-width:26rem;scroll-snap-align:center;display:flex;flex-direction:column;align-items:center;gap:1.25rem}" +
    ".rv-anio{position:absolute;top:-.5rem;left:50%;transform:translateX(-50%);font-weight:800;line-height:1;font-size:7rem;" +
    "color:transparent;-webkit-text-stroke:2px rgba(255,255,255,.22);letter-spacing:-.04em;pointer-events:none;user-select:none;z-index:0}" +
    ".rv-escena{position:relative;z-index:1;width:100%;display:flex;justify-content:center;perspective:900px;cursor:zoom-in;outline:none}" +
    ".rv-escena:focus-visible .rv-marco{box-shadow:0 0 0 3px #fff}" +
    ".rv-flota{position:relative;width:min(74vw,17rem)}" +
    ".rv-marco{position:relative;aspect-ratio:4/5;width:100%;transform-style:preserve-3d;will-change:transform}" +
    ".rv-marco.rv-recorte{overflow:hidden;border-radius:1.5rem;background:linear-gradient(160deg,rgba(255,255,255,.95),rgba(186,230,253,.9));box-shadow:0 0 0 3px #0f172a}" +
    ".rv-img{width:100%;height:100%;object-fit:contain;transform:scale(var(--z,1));transform-origin:var(--ox,50%) var(--oy,50%);" +
    "filter:drop-shadow(0 22px 22px rgba(2,28,40,.45));-webkit-user-drag:none;user-select:none}" +
    ".rv-recorte .rv-img{filter:none}" +
    ".rv-suelo{position:absolute;left:8%;right:8%;bottom:-.75rem;height:1.6rem;border-radius:50%;" +
    "background:radial-gradient(ellipse at center,rgba(2,28,40,.55),rgba(2,28,40,0) 70%);filter:blur(4px);z-index:-1}" +
    ".rv-texto{position:relative;z-index:2;width:100%;color:#fff;text-align:left}" +
    ".rv-chip{display:inline-block;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;background:#6FBBE0;color:#0f172a;border-radius:.375rem;padding:.2rem .55rem}" +
    ".rv-prov{position:absolute;top:.6rem;left:.6rem;font-size:10px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;background:rgba(15,23,42,.85);color:#fff;border-radius:.375rem;padding:.2rem .5rem;z-index:3}" +
    ".rv-progreso{display:none}" +
    // Cursor "Interactuar"
    ".rv-cursor{position:fixed;left:0;top:0;width:92px;height:92px;margin:-46px 0 0 -46px;border-radius:50%;background:#96CEEA;color:#0f172a;" +
    "border:2px solid #0f172a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;" +
    "font-size:10px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;pointer-events:none;z-index:9500;opacity:0;transform:scale(0)}" +
    ".rv-cursor svg{width:18px;height:18px}" +
    "@media (hover:hover) and (pointer:fine){.rv-escena{cursor:none}}" +
    // Vista ampliada
    ".rv-lb{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;padding:1rem;" +
    "background:rgba(6,30,44,.93);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);opacity:0;visibility:hidden;overscroll-behavior:contain}" +
    ".rv-lb.abierto{visibility:visible}" +
    ".rv-lb-caja{display:flex;flex-direction:column;align-items:center;gap:1.25rem;max-height:100%;overflow-y:auto;width:100%;max-width:70rem;padding:3rem 0 1rem}" +
    ".rv-lb-escena{perspective:1100px;flex:none;display:flex;justify-content:center}" +
    ".rv-lb-marco{position:relative;aspect-ratio:4/5;height:min(56vh,34rem);transform-style:preserve-3d;will-change:transform}" +
    ".rv-lb-marco.rv-recorte{overflow:hidden;border-radius:1.5rem;background:linear-gradient(160deg,rgba(255,255,255,.95),rgba(186,230,253,.9));box-shadow:0 0 0 3px #0f172a}" +
    ".rv-lb-marco .rv-img{filter:drop-shadow(0 30px 40px rgba(0,0,0,.55))}" +
    ".rv-lb-marco.rv-recorte .rv-img{filter:none}" +
    ".rv-lb-texto{color:#fff;max-width:26rem;width:100%}" +
    ".rv-lb-btn{position:absolute;width:2.75rem;height:2.75rem;border-radius:50%;border:2px solid #fff;background:rgba(255,255,255,.1);color:#fff;" +
    "display:flex;align-items:center;justify-content:center;cursor:pointer;transition:background .2s}" +
    ".rv-lb-btn:hover,.rv-lb-btn:focus-visible{background:#96CEEA;color:#0f172a;outline:none}" +
    ".rv-lb-cerrar{top:1rem;right:1rem}" +
    ".rv-lb-ant,.rv-lb-sig{top:50%;margin-top:-1.375rem}" +
    ".rv-lb-ant{left:1rem}.rv-lb-sig{right:1rem}" +
    "@media (max-width:1023px){.rv-lb-ant,.rv-lb-sig{top:auto;bottom:1rem;margin:0}.rv-lb-ant{left:calc(50% - 3.5rem)}.rv-lb-sig{right:calc(50% - 3.5rem)}.rv-lb-caja{padding-bottom:4.5rem}}" +
    // Escritorio: panel en fila
    "@media (min-width:1024px){" +
    ".rv-panel{flex:0 0 min(980px,78vw);max-width:none;flex-direction:row;align-items:center;gap:3.5rem;scroll-snap-align:none}" +
    ".rv-anio{top:50%;left:0;transform:translateY(-52%);font-size:clamp(11rem,26vw,24rem);-webkit-text-stroke-width:3px}" +
    ".rv-flota{width:auto;height:min(62vh,34rem);aspect-ratio:4/5;flex:none}" +
    ".rv-escena{width:auto;flex:none}" +
    ".rv-texto{max-width:26rem}" +
    ".rv-lb-caja{flex-direction:row;justify-content:center;gap:4rem;padding:2rem 5rem}" +
    ".rv-lb-marco{height:min(82vh,52rem)}}" +
    // Modo fijado (escritorio con movimiento)
    ".rv-modo-pin .rv-pin{height:calc(100vh - 4rem);display:flex;flex-direction:column;justify-content:center;overflow:hidden;padding-top:0}" +
    ".rv-modo-pin .rv-pista{overflow:visible;scroll-snap-type:none;width:max-content;gap:3rem;padding:0 11vw;align-items:center}" +
    ".rv-modo-pin .rv-progreso{display:flex;align-items:center;gap:1rem;position:absolute;left:11vw;right:11vw;bottom:1.25rem;color:#fff;font-weight:700;font-size:.8rem;letter-spacing:.08em}" +
    ".rv-barra-fondo{position:relative;flex:1;height:3px;background:rgba(255,255,255,.25);border-radius:2px;overflow:hidden}" +
    ".rv-barra{position:absolute;inset:0;background:#96CEEA;transform-origin:left center;transform:scaleX(0)}";

  function marcoHtml(r, clase) {
    var e = r.enfoque;
    var estilo = e ? ' style="--z:' + e.zoom + ";--ox:" + e.x + ";--oy:" + e.y + '"' : "";
    return (
      '<div class="' + clase + (e ? " rv-recorte" : "") + '">' +
      '<img class="rv-img" src="' + esc(r.foto) + '" alt="' + esc(r.alt) + '" loading="lazy" draggable="false"' + estilo + ">" +
      (r.provisional ? '<span class="rv-prov">Foto provisional</span>' : "") +
      "</div>"
    );
  }

  function textoHtml(r, grande) {
    return (
      '<span class="rv-chip">' + esc(r.tipo) + "</span>" +
      '<time datetime="' + esc(r.fechaOrden) + '" class="block text-xs font-semibold text-emerald-50 mt-3">' + esc(r.fecha) + "</time>" +
      '<p class="text-xs font-bold uppercase tracking-wider text-amber-300 mt-3">' + esc(r.entidad) + "</p>" +
      '<h3 class="' + (grande ? "text-2xl lg:text-3xl" : "text-2xl lg:text-3xl") + ' font-extrabold text-white mt-1.5 leading-tight">' + esc(r.titulo) + "</h3>" +
      '<p class="text-sm lg:text-base text-emerald-50 mt-3 leading-relaxed">' + esc(r.motivo) + "</p>"
    );
  }

  function panel(r, i) {
    return (
      '<article class="rv-panel" data-i="' + i + '">' +
      '<span class="rv-anio" aria-hidden="true">' + esc(String(r.fechaOrden).slice(0, 4)) + "</span>" +
      '<div class="rv-escena" role="button" tabindex="0" aria-label="Ampliar: ' + esc(r.titulo) + '">' +
      '<div class="rv-flota">' + marcoHtml(r, "rv-marco") + '<span class="rv-suelo"></span></div></div>' +
      '<div class="rv-texto">' + textoHtml(r) + "</div></article>"
    );
  }

  var estilos = document.createElement("style");
  estilos.textContent = CSS;
  document.head.appendChild(estilos);

  raiz.hidden = false;
  raiz.className = "rv-ancla";
  raiz.innerHTML =
    '<div class="rv-pin"><div class="rv-pista">' + datos.map(panel).join("") + "</div>" +
    '<div class="rv-progreso" aria-hidden="true"><span class="rv-cuenta">01 / ' + total + "</span>" +
    '<span class="rv-barra-fondo"><span class="rv-barra"></span></span></div></div>';

  var pin = raiz.querySelector(".rv-pin");
  var pista = raiz.querySelector(".rv-pista");
  var paneles = raiz.querySelectorAll(".rv-panel");
  var hayGsap = typeof gsap !== "undefined";
  if (hayGsap && typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
    // El <html> usa scroll-smooth: durante el cálculo de ScrollTrigger hay que desactivarlo,
    // o las posiciones del pin salen mal y la entrada/salida se vuelve brusca.
    var html = document.documentElement;
    ScrollTrigger.addEventListener("refreshInit", function () { html.style.scrollBehavior = "auto"; });
    ScrollTrigger.addEventListener("refresh", function () { html.style.scrollBehavior = ""; });
  }

  /* ---------- Cursor "Interactuar" ---------- */
  var cursor = null, mover = null;
  if (hayGsap && punteroFino) {
    cursor = document.createElement("div");
    cursor.className = "rv-cursor";
    cursor.setAttribute("aria-hidden", "true");
    cursor.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>Interactuar';
    document.body.appendChild(cursor);
    var qx = gsap.quickTo(cursor, "x", { duration: 0.28, ease: "power3.out" });
    var qy = gsap.quickTo(cursor, "y", { duration: 0.28, ease: "power3.out" });
    mover = function (ev) { qx(ev.clientX); qy(ev.clientY); };
  }
  function cursorMostrar(ev) {
    if (!cursor) return;
    gsap.set(cursor, { x: ev.clientX, y: ev.clientY });
    gsap.to(cursor, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(1.8)", overwrite: "auto" });
  }
  function cursorOcultar() {
    if (cursor) gsap.to(cursor, { opacity: 0, scale: 0, duration: 0.2, ease: "power2.in", overwrite: "auto" });
  }

  /* ---------- Giro 3D (compartido: miniaturas y vista ampliada) ---------- */
  function giro3d(zona, marco, fuerzaY, fuerzaX, escalaHover) {
    if (!hayGsap || !punteroFino) return;
    zona.addEventListener("pointermove", function (ev) {
      var r = zona.getBoundingClientRect();
      var x = (ev.clientX - r.left) / r.width - 0.5;
      var y = (ev.clientY - r.top) / r.height - 0.5;
      gsap.to(marco, { rotationY: x * fuerzaY, rotationX: -y * fuerzaX, scale: escalaHover, duration: 0.5, ease: "power3.out", transformPerspective: 1000, overwrite: "auto" });
    });
    zona.addEventListener("pointerleave", function () {
      gsap.to(marco, { rotationY: 0, rotationX: 0, scale: 1, duration: 0.7, ease: "power3.out", overwrite: "auto" });
    });
  }

  /* ---------- Vista ampliada ---------- */
  var lb = document.createElement("div");
  lb.className = "rv-lb";
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-modal", "true");
  lb.innerHTML =
    '<button type="button" class="rv-lb-btn rv-lb-cerrar" aria-label="Cerrar"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
    '<button type="button" class="rv-lb-btn rv-lb-ant" aria-label="Anterior"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>' +
    '<button type="button" class="rv-lb-btn rv-lb-sig" aria-label="Siguiente"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>' +
    '<div class="rv-lb-caja"><div class="rv-lb-escena"></div><div class="rv-lb-texto"></div></div>';
  document.body.appendChild(lb);
  var lbEscena = lb.querySelector(".rv-lb-escena");
  var lbTexto = lb.querySelector(".rv-lb-texto");
  var lbCaja = lb.querySelector(".rv-lb-caja");
  var indice = 0, abierto = false, ultimoFoco = null;

  function pintar(i) {
    indice = (i + datos.length) % datos.length;
    var r = datos[indice];
    lbEscena.innerHTML = marcoHtml(r, "rv-lb-marco");
    lbTexto.innerHTML = textoHtml(r, true);
    lb.setAttribute("aria-label", r.titulo);
    if (hayGsap) {
      giro3d(lbEscena, lbEscena.firstChild, 26, 20, 1.04);
      gsap.fromTo(lbCaja.children, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.07, ease: "power3.out" });
    }
  }
  function abrir(i) {
    ultimoFoco = document.activeElement;
    abierto = true;
    lb.classList.add("abierto");
    pintar(i);
    cursorOcultar();
    if (hayGsap) {
      gsap.to(lb, { opacity: 1, duration: 0.25, ease: "power2.out" });
      gsap.fromTo(lbEscena, { scale: 0.78, rotationY: -25 }, { scale: 1, rotationY: 0, duration: 0.6, ease: "back.out(1.3)", overwrite: "auto" });
    } else lb.style.opacity = 1;
    lb.querySelector(".rv-lb-cerrar").focus();
  }
  function cerrar() {
    if (!abierto) return;
    abierto = false;
    var fin = function () { lb.classList.remove("abierto"); lb.style.opacity = 0; if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus(); };
    if (hayGsap) gsap.to(lb, { opacity: 0, duration: 0.2, ease: "power2.in", onComplete: fin });
    else fin();
  }
  lb.querySelector(".rv-lb-cerrar").addEventListener("click", cerrar);
  lb.querySelector(".rv-lb-ant").addEventListener("click", function () { pintar(indice - 1); });
  lb.querySelector(".rv-lb-sig").addEventListener("click", function () { pintar(indice + 1); });
  lb.addEventListener("click", function (ev) { if (ev.target === lb || ev.target === lbCaja) cerrar(); });
  // Evita que la página de fondo se desplace mientras la vista está abierta
  lb.addEventListener("wheel", function (ev) { if (!lbCaja.contains(ev.target) || lbCaja.scrollHeight <= lbCaja.clientHeight) ev.preventDefault(); }, { passive: false });
  document.addEventListener("keydown", function (ev) {
    if (!abierto) return;
    if (ev.key === "Escape") cerrar();
    else if (ev.key === "ArrowLeft") pintar(indice - 1);
    else if (ev.key === "ArrowRight") pintar(indice + 1);
  });

  /* ---------- Interacción en cada premio ---------- */
  paneles.forEach(function (p, i) {
    var escena = p.querySelector(".rv-escena");
    escena.addEventListener("click", function () { abrir(i); });
    escena.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); abrir(i); }
    });
    if (cursor) {
      escena.addEventListener("pointerenter", cursorMostrar);
      escena.addEventListener("pointermove", mover);
      escena.addEventListener("pointerleave", cursorOcultar);
    }
    giro3d(escena, p.querySelector(".rv-marco"), 22, 16, 1.06);
  });

  /* ---------- Recorrido fijado (escritorio con movimiento) ---------- */
  if (!hayGsap || typeof ScrollTrigger === "undefined") return;
  var barra = raiz.querySelector(".rv-barra");
  var cuenta = raiz.querySelector(".rv-cuenta");
  var mm = gsap.matchMedia();

  mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", function () {
    raiz.classList.add("rv-modo-pin");
    var recorrido = function () { return Math.max(0, pista.scrollWidth - pin.clientWidth); };
    var HOLD = 0.14; // pausa al inicio y al final, en unidades de la línea de tiempo (el recorrido dura 1)

    var partes = Array.prototype.map.call(paneles, function (p) {
      return {
        panel: p,
        anio: gsap.quickSetter(p.querySelector(".rv-anio"), "x", "px"),
        flota: p.querySelector(".rv-flota"),
        flotaX: gsap.quickSetter(p.querySelector(".rv-flota"), "x", "px"),
        flotaR: gsap.quickSetter(p.querySelector(".rv-flota"), "rotation", "deg")
      };
    });

    // Parallax: el año se mueve más que el premio; ambos según su distancia al centro de la pantalla
    function actualizar() {
      var vw = window.innerWidth;
      partes.forEach(function (o) {
        var r = o.panel.getBoundingClientRect();
        var t = (r.left + r.width / 2 - vw / 2) / (vw / 2 + r.width / 2); // -1 (salió izq.) … 1 (entra der.)
        t = Math.max(-1.2, Math.min(1.2, t));
        o.anio(t * 140);
        o.flotaX(t * 70);
        o.flotaR(t * 3);
      });
      var avance = recorrido() ? Math.min(1, Math.max(0, -gsap.getProperty(pista, "x") / recorrido())) : 0;
      barra.style.transform = "scaleX(" + avance.toFixed(4) + ")";
      cuenta.textContent = String(Math.min(datos.length, Math.floor(avance * datos.length) + 1)).padStart(2, "0") + " / " + total;
    }

    var linea = gsap.timeline({
      scrollTrigger: {
        trigger: pin,
        start: "top 64px",
        end: function () { return "+=" + Math.round(recorrido() * (1 + HOLD * 2)); },
        pin: true,
        scrub: 1.2,
        anticipatePin: 1,
        invalidateOnRefresh: true
      },
      onUpdate: actualizar
    });
    linea.to({}, { duration: HOLD });
    linea.to(pista, { x: function () { return -recorrido(); }, duration: 1, ease: "power1.inOut" });
    linea.to({}, { duration: HOLD });
    actualizar();

    // Flotación suave, desfasada por premio
    partes.forEach(function (o, i) {
      gsap.to(o.flota, { y: -12, duration: 2.6 + (i % 3) * 0.3, ease: "sine.inOut", yoyo: true, repeat: -1, delay: i * 0.2 });
    });

    return function () { raiz.classList.remove("rv-modo-pin"); };
  });

  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
