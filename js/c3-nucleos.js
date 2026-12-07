/* C3 · Núcleos Problémicos: carrusel de imágenes por núcleo (data-np3-ms), con puntos para elegir
   y pausa al pasar el mouse; conteo animado de cursos. */
(function () {
    function initPh(ph) {
        var fs = [].slice.call(ph.querySelectorAll('.np3-f')), dots = ph.querySelector('.np3-dots'), ms = +ph.dataset.np3Ms || 4200, i = 0, t = null, over = false;
        var bs = fs.map(function (f, k) {
            var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Imagen ' + (k + 1) + ': ' + (f.querySelector('figcaption') || {}).textContent);
            b.addEventListener('click', function () { show(k); }); dots.appendChild(b); return b;
        });
        function show(k) { i = (k + fs.length) % fs.length; fs.forEach(function (f, j) { f.classList.toggle('is-on', j === i); }); bs.forEach(function (b, j) { b.classList.toggle('is-on', j === i); }); }
        ph.closest('.np3-np').addEventListener('mouseenter', function () { over = true; });
        ph.closest('.np3-np').addEventListener('mouseleave', function () { over = false; });
        show(0);
        return { play: function () { if (!t) t = setInterval(function () { if (!over) show(i + 1); }, ms); }, stop: function () { clearInterval(t); t = null; } };
    }
    function init(root) {
        var slide = root.closest('section') || root, phs = [].slice.call(root.querySelectorAll('.np3-ph')).map(initPh), counted = false;
        /* desfase: el segundo carrusel arranca medio ciclo después */
        function count() {
            if (counted) return; counted = true;
            root.querySelectorAll('[data-np3-count]').forEach(function (el) {
                var end = +el.dataset.np3Count, s = performance.now();
                (function f(n) { var p = Math.min(1, (n - s) / 1000); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); })(s);
            });
        }
        new IntersectionObserver(function (es) {
            es.forEach(function (e) {
                if (e.isIntersecting && e.intersectionRatio > .3) { count(); phs.forEach(function (p, k) { setTimeout(p.play, k * 2100); }); }
                else phs.forEach(function (p) { p.stop(); });
            });
        }, { threshold: [0, .3, .6] }).observe(slide);
    }
    function boot() { document.querySelectorAll('[data-np3]').forEach(init); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
