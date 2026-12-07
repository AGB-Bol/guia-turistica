/**
 * Animación de los iconos de las tarjetas de Rubros (index.html)
 * Cada icono tiene su propio "gesto" al pasar el cursor o enfocar la tarjeta,
 * más un anillo que se expande. Usa GSAP (ya cargado) y respeta
 * prefers-reduced-motion (Motion.reducido).
 *
 * Uso en el HTML: <span class="icono-rubro" data-gesto="giro"><img ...></span>
 * Gestos: giro | vaiven | salto | deslizar | ondear | rebote | brindis | pulso
 */
(function () {
  'use strict';

  function iniciar() {
    if (typeof gsap === 'undefined') return;
    var reducido = window.Motion && window.Motion.reducido ? window.Motion.reducido() : false;

    document.querySelectorAll('.icono-rubro').forEach(function (caja) {
      var img = caja.querySelector('img');
      var anillo = caja.querySelector('.icono-rubro-anillo');
      var tarjeta = caja.closest('a');
      if (!img || !tarjeta) return;

      var gestos = {
        giro:     function (tl) { tl.to(img, { rotation: 360, scale: 1.12, duration: 0.7, ease: 'power3.inOut' }); },
        vaiven:   function (tl) { tl.to(img, { rotation: -10, scale: 1.1, duration: 0.14 }).to(img, { rotation: 10, duration: 0.2 }).to(img, { rotation: -6, duration: 0.18 }).to(img, { rotation: 0, duration: 0.2 }); },
        salto:    function (tl) { tl.to(img, { y: -10, scale: 1.08, duration: 0.2, ease: 'power2.out' }).to(img, { y: 0, duration: 0.5, ease: 'bounce.out' }); },
        deslizar: function (tl) { tl.to(img, { x: 10, skewX: -8, scale: 1.08, duration: 0.2, ease: 'power2.out' }).to(img, { x: 0, skewX: 0, duration: 0.5, ease: 'elastic.out(1, 0.5)' }); },
        ondear:   function (tl) { tl.to(img, { rotation: 6, scale: 1.12, duration: 0.15 }).to(img, { rotation: -6, duration: 0.2 }).to(img, { rotation: 3, duration: 0.2 }).to(img, { rotation: 0, duration: 0.25 }); },
        rebote:   function (tl) { tl.to(img, { scaleY: 0.85, scaleX: 1.12, duration: 0.12 }).to(img, { scaleY: 1.15, scaleX: 0.92, y: -8, duration: 0.18, ease: 'power2.out' }).to(img, { scaleX: 1, scaleY: 1, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.4)' }); },
        brindis:  function (tl) { tl.to(img, { rotation: -14, scale: 1.1, duration: 0.18 }).to(img, { rotation: 14, duration: 0.24 }).to(img, { rotation: 0, duration: 0.4, ease: 'elastic.out(1, 0.4)' }); },
        pulso:    function (tl) { tl.to(img, { scale: 1.2, duration: 0.2, ease: 'power2.out' }).to(img, { scale: 1.05, duration: 0.5, ease: 'elastic.out(1, 0.4)' }); }
      };

      var tl = null;

      function entrar() {
        if (reducido) { gsap.to(img, { scale: 1.08, duration: 0.15 }); return; }
        if (tl) tl.kill();
        gsap.set(img, { clearProps: 'all' });
        tl = gsap.timeline();
        (gestos[caja.dataset.gesto] || gestos.pulso)(tl);
        if (anillo) {
          gsap.fromTo(anillo, { scale: 0.85, opacity: 0.55 }, { scale: 1.55, opacity: 0, duration: 0.7, ease: 'power2.out' });
        }
      }

      function salir() {
        if (tl) tl.kill();
        gsap.to(img, { rotation: 0, x: 0, y: 0, scale: 1, scaleX: 1, scaleY: 1, skewX: 0, duration: 0.25, ease: 'power2.out' });
      }

      tarjeta.addEventListener('mouseenter', entrar);
      tarjeta.addEventListener('mouseleave', salir);
      tarjeta.addEventListener('focus', entrar);
      tarjeta.addEventListener('blur', salir);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
