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
        function pick(k) { set(k); hold = root.classList.contains('rp1--cursos') ? Infinity : Date.now() + 15000; }
        root.querySelectorAll('.rp1-rb, .rp1-dots i').forEach(function (b) {
            var k = +b.dataset.rp1I;
            b.addEventListener('click', function () { pick(k); });
            b.addEventListener('focus', function () { pick(k); });
        });
        root.querySelectorAll('.rp1-rb').forEach(function (b) { b.addEventListener('mouseenter', function () { pick(+b.dataset.rp1I); }); });
        root.querySelector('.rp1-panes').addEventListener('mouseenter', function () { if (hold !== Infinity) hold = Date.now() + 15000; });
        function play() { if (t) return; t = setInterval(function () { if (Date.now() >= hold) set((cur + 1) % n); }, ms); }
        function stop() { clearInterval(t); t = null; }
        // v2 · cursos de cada RAP plegados en un botón de respaldo (se abren/cierran con clic)
        root.querySelectorAll('.rp1-net__k').forEach(function (k) {
            k.setAttribute('role', 'button'); k.setAttribute('tabindex', '0'); k.setAttribute('aria-expanded', 'false');
            k.title = 'Ver / ocultar los cursos de la red curricular';
            var ch = document.createElement('span'); ch.className = 'rp1-net__chev'; ch.setAttribute('aria-hidden', 'true'); k.appendChild(ch);
            function tog(e) {
                if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();
                var on = root.classList.toggle('rp1--cursos');
                root.querySelectorAll('.rp1-net__k').forEach(function (x) { x.setAttribute('aria-expanded', on); });
                hold = on ? Infinity : Date.now() + 15000;
            }
            k.addEventListener('click', tog); k.addEventListener('keydown', tog);
        });
        set(0);
        new IntersectionObserver(function (es) {
            es.forEach(function (e) { if (e.isIntersecting && e.intersectionRatio > .3) play(); else stop(); });
        }, { threshold: [0, .3, .6] }).observe(slide);
    }
    function boot() { document.querySelectorAll('[data-rp1]').forEach(init); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
