/* C4 · Finca Integral ECAPMA · js/c4-finca.js
   · Áreas de la finca: pestañas + puntos sobre la vista; recorrido automático (data-cf4-ms).
   · Mapa de Colombia (geometría de js/c6-colombia.js) con el Meta y Acacías resaltados,
     incluido el recuadro de San Andrés, Providencia y Santa Catalina. */
(function () {
    var NS = 'http://www.w3.org/2000/svg';
    /* Coordenadas en el mismo sistema del mapa de C2/C6 (ajuste afín con capitales conocidas) */
    var ACACIAS = [326.8, 356.8], VILLAVO = [332.3, 350.4];

    function el(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }

    function drawMap(box) {
        var G = window.C6_COLOMBIA;
        if (!G) { box.innerHTML = '<p class="cf4-map__miss">Falta js/c6-colombia.js</p>'; return; }
        var svg = el('svg', { viewBox: '95 30 520 664', 'aria-hidden': 'true' });
        var gB = el('g', {}, svg), gM = el('g', {}, svg), meta = null, sap = null;
        [['Mar Caribe', 262, 64], ['Océano', 100, 352], ['Pacífico', 100, 372], ['Venezuela', 505, 200], ['Ecuador', 150, 585], ['Perú', 345, 672], ['Brasil', 560, 610]].forEach(function (l) {
            el('text', { x: l[1], y: l[2], class: 'cf4-sea' }, svg).textContent = l[0];
        });
        G.deps.forEach(function (d) {
            if (d[0] === 'sap') { sap = d; return; }
            var p = el('path', { d: d[2], class: 'cf4-dep' + (d[0] === 'met' ? ' is-meta' : '') }, d[0] === 'met' ? gM : gB);
            el('title', {}, p).textContent = d[1];
            if (d[0] === 'met') meta = p;
        });
        if (sap) {
            var gi = el('g', {}, svg);
            gi.innerHTML = '<rect class="cf4-inbox" x="100" y="38" width="100" height="116" rx="8"/>' +
                '<path class="cf4-dep" transform="translate(126,52) scale(11)" d="' + sap[2] + '"/>' +
                '<path class="cf4-dep" d="M170 52 l4 -4 l4 1 l1.5 5 l-2.5 5 l-5 1 l-2.5 -4 z"/>' +
                '<circle class="cf4-dep" cx="174" cy="45" r="2.2"/>' +
                '<text class="cf4-intx" x="150" y="122">San Andrés,</text><text class="cf4-intx" x="150" y="133">Providencia y</text><text class="cf4-intx" x="150" y="144">Santa Catalina</text>';
            el('title', {}, gi).textContent = 'San Andrés, Providencia y Santa Catalina';
        }
        var n = el('g', { class: 'cf4-north' }, svg); n.innerHTML = '<path d="M585 60 l7 18 h-14 z"/><text x="585" y="96">N</text>';
        var gc = el('g', {}, svg);
        var v = el('g', { class: 'cf4-city cf4-city--ref', transform: 'translate(' + VILLAVO + ')' }, gc);
        el('circle', { class: 'cf4-city__dot', r: 4 }, v);
        el('text', { class: 'cf4-city__t', x: 8, y: -6 }, v).textContent = 'Villavicencio';
        var a = el('g', { class: 'cf4-city', transform: 'translate(' + ACACIAS + ')' }, gc);
        el('circle', { class: 'cf4-city__halo', r: 10 }, a);
        el('circle', { class: 'cf4-city__dot', r: 7.5 }, a);
        el('text', { class: 'cf4-city__t', x: -12, y: 10, 'text-anchor': 'end' }, a).textContent = 'Acacías';
        box.appendChild(svg);
        if (meta) requestAnimationFrame(function () {
            try { var b = meta.getBBox(); el('text', { class: 'cf4-lbl', x: b.x + b.width * .55, y: b.y + b.height * .62 }, gM).textContent = 'META'; } catch (e) {}
        });
    }

    function init(root) {
        var slide = root.closest('section') || root, ms = +root.dataset.cf4Ms || 5000;
        root.style.setProperty('--ms', ms + 'ms');
        var map = root.querySelector('[data-cf4-map]'); if (map) drawMap(map);
        var n = root.querySelectorAll('.cf4-tab').length, cur = 0, hold = 0, t = null;
        function set(k) {
            cur = k;
            root.querySelectorAll('[data-cf4-i]').forEach(function (e) { e.classList.toggle('is-on', +e.dataset.cf4I === k); });
            root.querySelectorAll('.cf4-tab').forEach(function (e) { if (+e.dataset.cf4I === k) { e.classList.remove('is-on'); void e.offsetWidth; e.classList.add('is-on'); } });
        }
        function pick(k) { set(k); hold = Date.now() + 10000; root.classList.add('is-held'); }
        root.querySelectorAll('.cf4-tab,.cf4-pin').forEach(function (b) {
            var k = +b.dataset.cf4I;
            b.addEventListener('click', function () { pick(k); });
            b.addEventListener('mouseenter', function () { pick(k); });
            b.addEventListener('focus', function () { pick(k); });
        });
        function play() {
            if (t) return;
            t = setInterval(function () {
                if (Date.now() < hold) return;
                if (root.classList.contains('is-held')) { root.classList.remove('is-held'); set(cur); return; }
                set((cur + 1) % n);
            }, ms);
        }
        function stop() { clearInterval(t); t = null; }
        set(0);
        var io = new IntersectionObserver(function (es) {
            es.forEach(function (e) {
                if (e.isIntersecting && e.intersectionRatio > .3) { root.classList.add('is-in'); set(cur); play(); } else stop();
            });
        }, { threshold: [0, .3, .6] });
        io.observe(slide);
    }
    function boot() { document.querySelectorAll('[data-cf4]').forEach(init); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
