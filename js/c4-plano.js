/* C4 · Plano interactivo de la clínica veterinaria docente (js/c4-plano.js)
   Pasa el cursor (o toca) un área para ver su especificación. */
(function () {
    function init(root) {
        var map = root.querySelector('.c4p__map');
        var tip = root.querySelector('.c4p__tip');
        var zones = [].slice.call(root.querySelectorAll('.c4p__a'));
        var lgs = [].slice.call(root.querySelectorAll('.c4p__lg'));
        var pinned = null;

        function show(z) {
            zones.forEach(function (o) { o.classList.toggle('is-on', o === z); });
            root.classList.add('has-on');
            var d = z.dataset;
            tip.style.setProperty('--c', getComputedStyle(z).getPropertyValue('--c'));
            tip.querySelector('.c4p__tip-k').textContent = d.cat || 'Área';
            tip.querySelector('.c4p__tip-t').textContent = d.name;
            tip.querySelector('[data-f="dim"]').textContent = d.dim;
            tip.querySelector('[data-f="area"]').textContent = d.area;
            tip.querySelector('[data-f="dim"]').parentNode.style.display = d.dim ? '' : 'none';
            tip.querySelector('[data-f="area"]').parentNode.style.display = d.area ? '' : 'none';
            tip.querySelector('.c4p__tip-n').textContent = d.note || '';
            // posición: centrada sobre el área, dentro del plano
            var mw = map.clientWidth, mh = map.clientHeight;
            var l = z.offsetLeft + z.offsetWidth / 2, t = z.offsetTop;
            var below = t < mh * 0.28;
            tip.classList.toggle('is-below', below);
            var y = below ? t + z.offsetHeight : t;
            var half = Math.min(tip.offsetWidth || 220, mw) / 2;
            l = Math.max(half + 4, Math.min(mw - half - 4, l));
            tip.style.left = l + 'px';
            tip.style.top = y + 'px';
            tip.classList.add('is-on');
        }
        function hide() {
            if (pinned) { show(pinned); return; }
            zones.forEach(function (o) { o.classList.remove('is-on'); });
            root.classList.remove('has-on');
            tip.classList.remove('is-on');
        }
        zones.forEach(function (z) {
            z.addEventListener('mouseenter', function () { show(z); });
            z.addEventListener('focus', function () { show(z); });
            z.addEventListener('mouseleave', hide);
            z.addEventListener('blur', hide);
            z.addEventListener('click', function (e) {
                e.stopPropagation();
                pinned = (pinned === z) ? null : z;
                if (pinned) show(z); else hide();
            });
        });
        document.addEventListener('click', function (e) {
            if (pinned && !root.contains(e.target)) { pinned = null; hide(); }
        });
        // leyenda: resalta las áreas de cada tipo
        lgs.forEach(function (b) {
            function on() {
                root.classList.add('is-cat');
                lgs.forEach(function (o) { o.classList.toggle('is-on', o === b); });
                zones.forEach(function (z) { z.classList.toggle('is-cat', z.dataset.cat === b.dataset.cat); });
            }
            function off() {
                root.classList.remove('is-cat');
                lgs.forEach(function (o) { o.classList.remove('is-on'); });
                zones.forEach(function (z) { z.classList.remove('is-cat'); });
            }
            b.addEventListener('mouseenter', on); b.addEventListener('focus', on);
            b.addEventListener('mouseleave', off); b.addEventListener('blur', off);
        });
    }
    function boot() { [].forEach.call(document.querySelectorAll('[data-c4-plano]'), init); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
