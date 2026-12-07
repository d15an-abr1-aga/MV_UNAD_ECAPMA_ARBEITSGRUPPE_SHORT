/* C2 · Articulación con políticas: resalta PND → MNC → Plan Decenal en ciclo; cursor o clic fija uno. */
(function () {
    function init(root) {
        var slide = root.closest('section') || root, ms = +root.dataset.pl2Ms || 5000;
        var n = root.querySelectorAll('.pl2-c').length, cur = 0, hold = 0, t = null;
        function set(k) { cur = k; root.querySelectorAll('[data-pl2-i]').forEach(function (e) { e.classList.toggle('is-on', +e.dataset.pl2I === k); }); }
        root.querySelectorAll('.pl2-c').forEach(function (c) {
            var k = +c.dataset.pl2I;
            ['mouseenter', 'focus', 'click'].forEach(function (ev) { c.addEventListener(ev, function () { set(k); hold = Date.now() + 12000; }); });
        });
        function play() { if (!t) t = setInterval(function () { if (Date.now() >= hold) set((cur + 1) % n); }, ms); }
        function stop() { clearInterval(t); t = null; }
        set(0);
        new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && e.intersectionRatio > .3) play(); else stop(); }); }, { threshold: [0, .3, .6] }).observe(slide);
    }
    function boot() { document.querySelectorAll('[data-pl2]').forEach(init); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
