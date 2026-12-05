/* C6 · Universidades internacionales y gremios: dos pestañas; el nombre completo
   aparece bajo los logos y rota solo cada 3 s (al terminar un grupo pasa al otro).
   Al pasar el cursor o tocar un logo/pestaña se fija 8 s. */
(function () {
    function init(root) {
        var tabs = [].slice.call(root.querySelectorAll('.v6-uni__tab'));
        var all = [].slice.call(root.querySelectorAll('.v6-uni__c'));
        var cap = root.querySelector('.v6-uni__cap');
        var tit = root.querySelector('.v6-uni__t');
        var g = 'u', i = 0, hold = 0;
        function group() { return all.filter(function (c) { return c.dataset.g === g; }); }
        function show(k) {
            var cs = group(); i = k;
            cs.forEach(function (c, j) { c.classList.toggle('is-on', j === k); });
            cap.textContent = cs[k].dataset.name;
        }
        function setGroup(ng) {
            g = ng;
            tabs.forEach(function (t) { var on = t.dataset.g === g; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', on); if (on) tit.textContent = t.dataset.t; });
            all.forEach(function (c) { c.hidden = c.dataset.g !== g; c.classList.remove('is-on'); });
            root.classList.toggle('is-g', g === 'g');
            show(0);
        }
        tabs.forEach(function (t) { t.addEventListener('click', function () { setGroup(t.dataset.g); hold = Date.now() + 8000; }); });
        all.forEach(function (c) {
            function pin() { var k = group().indexOf(c); if (k > -1) { show(k); hold = Date.now() + 8000; } }
            c.addEventListener('mouseenter', pin); c.addEventListener('focus', pin); c.addEventListener('click', pin);
        });
        setGroup('u');
        setInterval(function () {
            if (Date.now() < hold || root.offsetParent === null) return;
            var n = group().length;
            if (i + 1 < n) show(i + 1); else setGroup(g === 'u' ? 'g' : 'u');
        }, 3000);
    }
    function boot() { [].forEach.call(document.querySelectorAll('[data-v6-uni]'), init); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
