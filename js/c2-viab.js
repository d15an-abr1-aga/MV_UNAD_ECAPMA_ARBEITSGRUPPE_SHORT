/* C2 · Viabilidad financiera: barras de ingresos/egresos por periodo.
   Al pasar el cursor (o tocar) un periodo se ven sus valores; la leyenda
   enciende/apaga cada serie. Sin interacción, el recuadro recorre los periodos. */
(function () {
    function fmt(m) { return '$ ' + String(m).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' M'; }
    function init(root) {
        var cols = [].slice.call(root.querySelectorAll('.v2f-col'));
        var tip = root.querySelector('.v2f-tip');
        var tp = tip.querySelector('.v2f-tip__p'), ti = tip.querySelector('.v2f-tip__r--i em'), te = tip.querySelector('.v2f-tip__r--e em');
        var cur = cols.length - 1, hold = 0;
        function show(k) {
            cur = k; var c = cols[k];
            cols.forEach(function (o, j) { o.classList.toggle('is-on', j === k); });
            tp.textContent = c.dataset.p; ti.textContent = fmt(+c.dataset.i); te.textContent = fmt(+c.dataset.e);
        }
        cols.forEach(function (c, k) {
            function pin() { show(k); hold = Date.now() + 8000; }
            c.addEventListener('mouseenter', pin); c.addEventListener('focus', pin); c.addEventListener('click', pin);
        });
        [].forEach.call(root.querySelectorAll('.v2f-lg__b'), function (b) {
            b.addEventListener('click', function () {
                var off = b.classList.toggle('is-off');
                root.classList.toggle('no-' + b.dataset.k, off);
            });
        });
        show(cur);
        setInterval(function () { if (Date.now() > hold && root.offsetParent !== null) show((cur + 1) % cols.length); }, 2200);
    }
    function boot() { [].forEach.call(document.querySelectorAll('[data-v2f]'), init); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
