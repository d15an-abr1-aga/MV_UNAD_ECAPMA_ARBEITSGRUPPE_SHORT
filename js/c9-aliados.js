/* C9 · Red de aliados: filtros combinados por uso en el plan de estudios y por centro de oferta */
(function () {
    function init(root) {
        var fg = '*', fc = '*', rows = root.querySelectorAll('.al9-t tbody tr'), empty = root.querySelector('.al9-empty');
        function apply() {
            var n = 0;
            rows.forEach(function (r) {
                var ok = (fg === '*' || r.dataset.g === fg) && (fc === '*' || r.dataset.c === fc);
                r.hidden = !ok; if (ok) n++;
            });
            if (empty) empty.hidden = n > 0;
        }
        root.querySelectorAll('[data-fg]').forEach(function (b) {
            b.addEventListener('click', function () { fg = b.dataset.fg; root.querySelectorAll('[data-fg]').forEach(function (x) { x.classList.toggle('is-on', x === b); }); apply(); });
        });
        root.querySelectorAll('[data-fc]').forEach(function (b) {
            b.addEventListener('click', function () { fc = b.dataset.fc; root.querySelectorAll('[data-fc]').forEach(function (x) { x.classList.toggle('is-on', x === b); }); apply(); });
        });
    }
    function boot() { document.querySelectorAll('[data-al9]').forEach(init); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
