/**
 * Reconocimientos · variante "Vitrina".
 * Recorrido horizontal tipo galería: al bajar con el scroll la sección se fija y los
 * premios se deslizan de lado, cada uno flotando sobre su "pedestal", con el año como
 * marca de agua, parallax y un leve giro 3D al pasar el cursor.
 * En móvil (o con "reducir movimiento") es un carrusel horizontal con snap, sin fijar.
 * Requiere GSAP + ScrollTrigger (ya cargados en el index).
 */
(function () {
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
    ".rv-escena{position:relative;z-index:1;width:100%;display:flex;justify-content:center;perspective:900px}" +
    ".rv-flota{position:relative;width:min(74vw,17rem)}" +
    ".rv-marco{position:relative;aspect-ratio:4/5;width:100%;transform-style:preserve-3d;will-change:transform}" +
    ".rv-marco.rv-recorte{overflow:hidden;border-radius:1.5rem;background:linear-gradient(160deg,rgba(255,255,255,.95),rgba(186,230,253,.9));box-shadow:0 0 0 3px rgba(15,23,42,1)}" +
    ".rv-img{width:100%;height:100%;object-fit:contain;transform:scale(var(--z,1));transform-origin:var(--ox,50%) var(--oy,50%);" +
    "filter:drop-shadow(0 22px 22px rgba(2,28,40,.45))}" +
    ".rv-recorte .rv-img{filter:none}" +
    ".rv-suelo{position:absolute;left:8%;right:8%;bottom:-.75rem;height:1.6rem;border-radius:50%;" +
    "background:radial-gradient(ellipse at center,rgba(2,28,40,.55),rgba(2,28,40,0) 70%);filter:blur(4px);z-index:-1}" +
    ".rv-texto{position:relative;z-index:2;width:100%;color:#fff;text-align:left}" +
    ".rv-chip{display:inline-block;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;background:#6FBBE0;color:#0f172a;border-radius:.375rem;padding:.2rem .55rem}" +
    ".rv-prov{position:absolute;top:.6rem;left:.6rem;font-size:10px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;background:rgba(15,23,42,.85);color:#fff;border-radius:.375rem;padding:.2rem .5rem;z-index:3}" +
    ".rv-progreso{display:none}" +
    // Escritorio: panel en fila
    "@media (min-width:1024px){" +
    ".rv-panel{flex:0 0 min(980px,78vw);max-width:none;flex-direction:row;align-items:center;gap:3.5rem;scroll-snap-align:none}" +
    ".rv-anio{top:50%;left:0;transform:translateY(-52%);font-size:clamp(11rem,26vw,24rem);-webkit-text-stroke-width:3px}" +
    ".rv-flota{width:auto;height:min(62vh,34rem);aspect-ratio:4/5;flex:none}" +
    ".rv-escena{width:auto;flex:none}" +
    ".rv-texto{max-width:26rem}}" +
    // Modo fijado (escritorio con movimiento): la pista no hace scroll propio
    ".rv-modo-pin .rv-pin{height:calc(100vh - 4rem);display:flex;flex-direction:column;justify-content:center;overflow:hidden;padding-top:0}" +
    ".rv-modo-pin .rv-pista{overflow:visible;scroll-snap-type:none;width:max-content;gap:3rem;padding:0 11vw;align-items:center}" +
    ".rv-modo-pin .rv-progreso{display:flex;align-items:center;gap:1rem;position:absolute;left:11vw;right:11vw;bottom:1.25rem;color:#fff;font-weight:700;font-size:.8rem;letter-spacing:.08em}" +
    ".rv-barra-fondo{position:relative;flex:1;height:3px;background:rgba(255,255,255,.25);border-radius:2px;overflow:hidden}" +
    ".rv-barra{position:absolute;inset:0;background:#96CEEA;transform-origin:left center;transform:scaleX(0)}" +
    "@media (prefers-reduced-motion:reduce){.rv-pista{scroll-behavior:auto}}";

  function panel(r, i, total) {
    var anio = String(r.fechaOrden || "").slice(0, 4);
    var e = r.enfoque;
    var estilo = e ? ' style="--z:' + e.zoom + ";--ox:" + e.x + ";--oy:" + e.y + '"' : "";
    return (
      '<article class="rv-panel" data-i="' + i + '">' +
      '<span class="rv-anio" aria-hidden="true">' + esc(anio) + "</span>" +
      '<div class="rv-escena"><div class="rv-flota"><div class="rv-marco' + (e ? " rv-recorte" : "") + '">' +
      '<img class="rv-img" src="' + esc(r.foto) + '" alt="' + esc(r.alt) + '" loading="lazy"' + estilo + ">" +
      (r.provisional ? '<span class="rv-prov">Foto provisional</span>' : "") +
      '</div><span class="rv-suelo"></span></div></div>' +
      '<div class="rv-texto">' +
      '<span class="rv-chip">' + esc(r.tipo) + "</span>" +
      '<time datetime="' + esc(r.fechaOrden) + '" class="block text-xs font-semibold text-emerald-50 mt-3">' + esc(r.fecha) + "</time>" +
      '<p class="text-xs font-bold uppercase tracking-wider text-amber-300 mt-3">' + esc(r.entidad) + "</p>" +
      '<h3 class="text-2xl lg:text-3xl font-extrabold text-white mt-1.5 leading-tight">' + esc(r.titulo) + "</h3>" +
      '<p class="text-sm lg:text-base text-emerald-50 mt-3 leading-relaxed">' + esc(r.motivo) + "</p>" +
      "</div></article>"
    );
  }

  function iniciar(datos, raiz) {
    if (!raiz) return;
    var estilos = document.createElement("style");
    estilos.textContent = CSS;
    document.head.appendChild(estilos);

    raiz.hidden = false;
    raiz.className = "rv-ancla";
    raiz.innerHTML =
      '<div class="rv-pin"><div class="rv-pista">' +
      datos.map(function (r, i) { return panel(r, i, datos.length); }).join("") +
      '</div><div class="rv-progreso" aria-hidden="true"><span class="rv-cuenta">01 / ' +
      String(datos.length).padStart(2, "0") +
      '</span><span class="rv-barra-fondo"><span class="rv-barra"></span></span></div></div>';

    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    var pin = raiz.querySelector(".rv-pin");
    var pista = raiz.querySelector(".rv-pista");
    var paneles = raiz.querySelectorAll(".rv-panel");
    var barra = raiz.querySelector(".rv-barra");
    var cuenta = raiz.querySelector(".rv-cuenta");
    var total = String(datos.length).padStart(2, "0");

    var mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", function () {
      raiz.classList.add("rv-modo-pin");
      var recorrido = function () { return Math.max(0, pista.scrollWidth - pin.clientWidth); };

      var avance = gsap.to(pista, {
        x: function () { return -recorrido(); },
        ease: "none",
        scrollTrigger: {
          trigger: pin,
          start: "top 64px",
          end: function () { return "+=" + recorrido(); },
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: function (st) {
            barra.style.transform = "scaleX(" + st.progress.toFixed(4) + ")";
            var n = Math.min(datos.length, Math.floor(st.progress * datos.length) + 1);
            cuenta.textContent = String(n).padStart(2, "0") + " / " + total;
          }
        }
      });

      var sueltos = [];
      paneles.forEach(function (p, i) {
        var anio = p.querySelector(".rv-anio");
        var flota = p.querySelector(".rv-flota");
        var marco = p.querySelector(".rv-marco");
        var escena = p.querySelector(".rv-escena");

        // Parallax: el año se mueve más lento que el premio
        gsap.fromTo(anio, { x: 140 }, {
          x: -140, ease: "none",
          scrollTrigger: { trigger: p, containerAnimation: avance, start: "left right", end: "right left", scrub: true }
        });
        gsap.fromTo(flota, { x: 70, rotation: 3 }, {
          x: -70, rotation: -3, ease: "none",
          scrollTrigger: { trigger: p, containerAnimation: avance, start: "left right", end: "right left", scrub: true }
        });
        // Flotación suave, desfasada por premio
        sueltos.push(gsap.to(flota, { y: -12, duration: 2.6 + (i % 3) * 0.3, ease: "sine.inOut", yoyo: true, repeat: -1, delay: i * 0.2 }));

        // Giro 3D al pasar el cursor
        var mover = function (ev) {
          var r = escena.getBoundingClientRect();
          var x = (ev.clientX - r.left) / r.width - 0.5;
          var y = (ev.clientY - r.top) / r.height - 0.5;
          gsap.to(marco, { rotationY: x * 22, rotationX: -y * 16, scale: 1.06, duration: 0.5, ease: "power3.out", transformPerspective: 900, overwrite: "auto" });
        };
        var salir = function () {
          gsap.to(marco, { rotationY: 0, rotationX: 0, scale: 1, duration: 0.7, ease: "power3.out", overwrite: "auto" });
        };
        if (window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
          escena.addEventListener("pointermove", mover);
          escena.addEventListener("pointerleave", salir);
        }
      });

      // matchMedia revierte solos los tweens y ScrollTriggers al salir de este modo
      return function () { raiz.classList.remove("rv-modo-pin"); };
    });

    window.addEventListener("load", function () { ScrollTrigger.refresh(); });
  }

  window.RecVitrina = { iniciar: iniciar };
})();
