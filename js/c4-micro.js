/* C4 · Microcertificaciones: al pasar o hacer clic en un aliado se resaltan sus certificaciones. */
(function () {
    function init(root) {
        var slide = root.closest('section') || root, pinned = null;
        function show(a) {
            root.classList.toggle('has-a', !!a);
            root.querySelectorAll('[data-mc4-a]').forEach(function (e) { e.classList.toggle('is-on', !!a && e.dataset.mc4A === a); });
        }
        root.querySelectorAll('.mc4-al').forEach(function (b) {
            var a = b.dataset.mc4A;
            b.addEventListener('mouseenter', function () { show(a); });
            b.addEventListener('focus', function () { show(a); });
            b.addEventListener('mouseleave', function () { show(pinned); });
            b.addEventListener('blur', function () { show(pinned); });
            b.addEventListener('click', function () { pinned = pinned === a ? null : a; show(pinned); });
        });
        var io = new IntersectionObserver(function (es) {
            es.forEach(function (e) { if (e.isIntersecting && e.intersectionRatio > .3) root.classList.add('is-in'); });
        }, { threshold: [0, .3] });
        io.observe(slide);
    }
    function boot() { document.querySelectorAll('[data-mc4]').forEach(init); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
