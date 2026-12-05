/* C1 · Alineación curricular: recorre los 5 RAP (data-rp1-ms) y permite elegir uno con clic, cursor o teclado. */
(function () {
    function init(root) {
        var slide = root.closest('section') || root, ms = +root.dataset.rp1Ms || 7000;
        var n = root.querySelectorAll('.rp1-p').length, cur = 0, hold = 0, t = null;
        function set(k) {
            cur = k;
            root.querySelectorAll('[data-rp1-i]').forEach(function (e) { e.classList.toggle('is-on', +e.dataset.rp1I === k); });
            root.querySelectorAll('[data-rp1-c]').forEach(function (c) { c.classList.toggle('is-on', !!c.querySelector('.rp1-rb.is-on')); });
        }
        function pick(k) { set(k); hold = Date.now() + 15000; }
        root.querySelectorAll('.rp1-rb, .rp1-dots i').forEach(function (b) {
            var k = +b.dataset.rp1I;
            b.addEventListener('click', function () { pick(k); });
            b.addEventListener('focus', function () { pick(k); });
        });
        root.querySelectorAll('.rp1-rb').forEach(function (b) { b.addEventListener('mouseenter', function () { pick(+b.dataset.rp1I); }); });
        root.querySelector('.rp1-panes').addEventListener('mouseenter', function () { hold = Date.now() + 15000; });
        function play() { if (t) return; t = setInterval(function () { if (Date.now() >= hold) set((cur + 1) % n); }, ms); }
        function stop() { clearInterval(t); t = null; }
        set(0);
        new IntersectionObserver(function (es) {
            es.forEach(function (e) { if (e.isIntersecting && e.intersectionRatio > .3) play(); else stop(); });
        }, { threshold: [0, .3, .6] }).observe(slide);
    }
    function boot() { document.querySelectorAll('[data-rp1]').forEach(init); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
