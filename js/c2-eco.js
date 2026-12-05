/* C2 · Ecosistema UNAD 360°: la tarjeta abre el panel con los aplicativos.
   Los aplicativos se iluminan uno a uno; al pasar el cursor o tocar uno se fija.
   Se cierra con la X, con Esc o al cambiar de slide. */
(function () {
    function init(slide) {
        var btn = slide.querySelector('[data-v2e-open]'), pop = slide.querySelector('[data-v2e]');
        if (!btn || !pop) return;
        var ns = [].slice.call(pop.querySelectorAll('.v2e-n')).sort(function (a, b) { return a.dataset.v2eI - b.dataset.v2eI; });
        var db = pop.querySelector('.v2e-detail b'), ds = pop.querySelector('.v2e-detail span');
        var i = 0, hold = 0, timer = null;
        ns.forEach(function (n, k) { n.style.setProperty('--k', k); });
        function on(k) { i = k; ns.forEach(function (n, j) { n.classList.toggle('is-on', j === k); }); db.textContent = ns[k].dataset.t; ds.textContent = ns[k].dataset.d; }
        function open() {
            pop.hidden = false; requestAnimationFrame(function () { pop.classList.add('is-open'); });
            on(0); hold = 0; clearInterval(timer);
            timer = setInterval(function () {
                if (Date.now() < hold) return;
                if (getComputedStyle(slide).visibility === 'hidden') { close(); return; }
                on((i + 1) % ns.length);
            }, 2200);
            pop.querySelector('.v2e-x').focus({ preventScroll: true });
        }
        function close() { clearInterval(timer); pop.classList.remove('is-open'); setTimeout(function () { pop.hidden = true; }, 300); }
        btn.addEventListener('click', open);
        pop.querySelector('[data-v2e-close]').addEventListener('click', close);
        ns.forEach(function (n, k) {
            function pin() { on(k); hold = Date.now() + 8000; }
            n.addEventListener('mouseenter', pin); n.addEventListener('focus', pin); n.addEventListener('click', pin);
        });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) { e.stopPropagation(); close(); } }, true);
        // que la rueda / flechas dentro del panel no cambien de slide
        ['wheel', 'touchmove'].forEach(function (ev) { pop.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true }); });
    }
    function boot() { [].forEach.call(document.querySelectorAll('section.slide'), function (s) { if (s.querySelector('[data-v2e]')) init(s); }); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
