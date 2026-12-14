/* C4 · Inclusión multidimensional y ECOS: líneas de la política, fuentes y flujo de valor que se recorren solos */
(function () {
    function init(root) {
        var lines = root.querySelectorAll('[data-in4-l]'), dims = root.querySelectorAll('.in4-dims span'),
            logos = root.querySelectorAll('.in4-logo'), flow = root.querySelectorAll('[data-in4-flow] li'),
            li = 0, fi = 0, di = 0, hold = 0;
        function setLine(i) { lines.forEach(function (b, k) { b.classList.toggle('is-on', k === i); }); }
        function tick() {
            if (hold > 0) { hold--; return; }
            li = (li + 1) % lines.length; setLine(li);
        }
        function flowTick() {
            flow.forEach(function (el, k) { el.classList.toggle('is-on', k === fi); el.classList.toggle('is-done', k < fi); });
            logos.forEach(function (el, k) { el.classList.toggle('is-on', k === fi % logos.length); });
            dims.forEach(function (el, k) { el.classList.toggle('is-on', k === di); });
            fi = (fi + 1) % flow.length; di = (di + 1) % dims.length;
        }
        lines.forEach(function (b, k) {
            b.addEventListener('mouseenter', function () { li = k; setLine(k); hold = 3; });
            b.addEventListener('click', function () { li = k; setLine(k); hold = 4; });
        });
        setLine(0); flowTick();
        /* entrada: la base .cp4 (c4-cp.css) muestra los bloques cuando la raíz tiene .is-on */
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) root.classList.add('is-on'); }); }, { threshold: .2 }).observe(root);
        } else root.classList.add('is-on');
        if (!window.matchMedia || !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setInterval(tick, 4000); setInterval(flowTick, 1600);
        }
    }
    function boot() { document.querySelectorAll('[data-in4]').forEach(init); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
