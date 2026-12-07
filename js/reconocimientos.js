/**
 * Sección Reconocimientos del index.
 * Lista de distinciones (data/reconocimientos.js) + escenario con la foto ampliada.
 * Al pasar el cursor (o enfocar con teclado / tocar) un reconocimiento, su foto se
 * amplía en el escenario. En móvil cada tarjeta muestra su foto debajo del texto.
 */
(function () {
  var lista = document.getElementById("reconocimientos-lista");
  var escenario = document.getElementById("reconocimientos-escenario");
  if (!lista || !escenario) return;

  // Variante de presentación: "lista" (por defecto) o "vitrina".
  // Para previsualizar: index.html?rec=vitrina#reconocimientos
  var variante = new URLSearchParams(location.search).get("rec") || window.RECONOCIMIENTOS_VARIANTE || "lista";

  var datos = (window.DATOS_RECONOCIMIENTOS || []).slice().sort(function (a, b) {
    return a.fechaOrden < b.fechaOrden ? 1 : -1;
  });
  if (!datos.length) return;
  var conjunto = window.FOTO_CONJUNTO_RECONOCIMIENTOS;

  if (variante === "vitrina" && window.RecVitrina) {
    document.getElementById("reconocimientos-zona").style.display = "none";
    window.RecVitrina.iniciar(datos, document.getElementById("reconocimientos-vitrina"));
    return;
  }

  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // Estilos propios de la sección
  var css = document.createElement("style");
  css.textContent =
    ".rec-capa{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:0;" +
    "transform:scale(.9);transition:opacity .35s ease,transform .45s cubic-bezier(.2,.8,.2,1);pointer-events:none}" +
    ".rec-capa.activa{opacity:1;transform:scale(1)}" +
    "#reconocimientos-escenario:hover .rec-capa.activa{transform:scale(1.06)}" +
    ".rec-img{width:100%;height:100%;object-fit:contain;transform:scale(var(--z,1));transform-origin:var(--ox,50%) var(--oy,50%)}" +
    ".rec-item{transition:background-color .2s ease,border-color .2s ease,transform .25s cubic-bezier(.2,.8,.2,1)}" +
    ".rec-item.activo{background-color:rgba(255,255,255,.16);border-color:#fff}" +
    "@media (hover:hover) and (pointer:fine){.rec-item:hover{transform:translateX(6px)}}" +
    "@media (prefers-reduced-motion:reduce){.rec-capa,.rec-item{transition:none}" +
    "#reconocimientos-escenario:hover .rec-capa.activa{transform:none}.rec-item:hover{transform:none}}";
  document.head.appendChild(css);

  function estiloImg(r) {
    var e = r.enfoque;
    return e ? ' style="--z:' + e.zoom + ";--ox:" + e.x + ";--oy:" + e.y + '"' : "";
  }

  // Lista (texto)
  lista.innerHTML = datos
    .map(function (r, i) {
      var foto =
        '<div class="lg:hidden mt-4 bg-white rounded-xl border-2 border-slate-900 overflow-hidden aspect-[4/5] max-h-80 mx-auto">' +
        '<img src="' + esc(r.foto) + '" alt="' + esc(r.alt) + '" loading="lazy" class="rec-img"' + estiloImg(r) + ">" +
        "</div>";
      return (
        '<li><article tabindex="0" data-id="' + esc(r.id) + '" data-indice="' + i + '" ' +
        'class="rec-item border-l-4 border-amber-400 pl-5 pr-3 py-3 rounded-r-lg cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-white">' +
        '<div class="flex flex-wrap items-center gap-x-3 gap-y-1">' +
        '<span class="text-[11px] font-bold uppercase tracking-wider bg-amber-400 text-slate-900 rounded px-2 py-0.5">' + esc(r.tipo) + "</span>" +
        '<time datetime="' + esc(r.fechaOrden) + '" class="text-xs font-semibold text-emerald-50">' + esc(r.fecha) + "</time>" +
        "</div>" +
        '<p class="text-xs font-bold uppercase tracking-wider text-amber-300 mt-2">' + esc(r.entidad) + "</p>" +
        '<h3 class="text-lg font-bold text-white mt-1">' + esc(r.titulo) + "</h3>" +
        '<p class="text-sm text-emerald-50 mt-1.5 leading-relaxed">' + esc(r.motivo) + "</p>" +
        foto +
        "</article></li>"
      );
    })
    .join("");

  // Escenario (foto ampliada), solo escritorio
  var capas = "";
  if (conjunto) {
    capas += '<div class="rec-capa activa" data-capa="conjunto"><img src="' + esc(conjunto.src) + '" alt="' + esc(conjunto.alt) + '" class="rec-img"></div>';
  }
  datos.forEach(function (r) {
    capas += '<div class="rec-capa" data-capa="' + esc(r.id) + '"><img src="' + esc(r.foto) + '" alt="' + esc(r.alt) + '" loading="lazy" class="rec-img"' + estiloImg(r) + ">" +
      (r.provisional ? '<span class="absolute top-2 left-2 text-[10px] font-bold uppercase tracking-wider bg-slate-900/80 text-white rounded px-2 py-1">Foto provisional</span>' : "") +
      "</div>";
  });
  escenario.innerHTML =
    '<div class="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-gradient-to-b from-white to-sky-100">' + capas + "</div>";

  var items = lista.querySelectorAll(".rec-item");
  var capasEl = escenario.querySelectorAll(".rec-capa");
  var temporizador = null;

  function mostrar(id) {
    clearTimeout(temporizador);
    capasEl.forEach(function (c) {
      c.classList.toggle("activa", c.getAttribute("data-capa") === (id || "conjunto"));
    });
    items.forEach(function (it) {
      it.classList.toggle("activo", it.getAttribute("data-id") === id);
    });
  }

  items.forEach(function (it) {
    var id = it.getAttribute("data-id");
    it.addEventListener("mouseenter", function () { mostrar(id); });
    it.addEventListener("focus", function () { mostrar(id); });
    it.addEventListener("click", function () { mostrar(id); });
  });

  // Al salir de toda la zona, vuelve la foto de conjunto
  var zona = document.getElementById("reconocimientos-zona");
  if (zona) {
    zona.addEventListener("mouseleave", function () {
      clearTimeout(temporizador);
      temporizador = setTimeout(function () { mostrar(null); }, 400);
    });
    zona.addEventListener("mouseenter", function () { clearTimeout(temporizador); });
  }
})();
