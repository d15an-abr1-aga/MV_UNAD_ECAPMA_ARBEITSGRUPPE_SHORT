/* =====================================================================
   ajuste-pantalla.js · común a todas las condiciones (C1–C9)
   1) Ajuste automático: escala el contenido de cada slide (CSS zoom) para
      que ocupe el espacio disponible sin desbordarse. En pantallas grandes
      crece; en pantallas pequeñas se reduce (hasta un mínimo legible).
   2) Navegación más tranquila: seleccionar texto, arrastrar con el mouse o
      usar la barra de desplazamiento ya no cambia de slide; y la rueda solo
      cambia de slide después de una pausa al llegar al final del contenido.
   ===================================================================== */
(function () {
    'use strict';
    var MIN = 0.85, MAX = 1.2, FILL = 0.88, ITER = 8;   /* límites de tamaño y % de alto que puede ocupar el contenido */

    /* ── 1. Ajuste automático ─────────────────────────────────────── */
    function boxes() {
        var out = [];
        document.querySelectorAll('.slide .glass-panel').forEach(function (p) {
            if (p.classList.contains("mv-portada") || p.closest("[data-no-fit]")) return;
            for (var i = 0; i < p.children.length; i++) {
                var c = p.children[i];
                if (c.classList.contains('custom-scroll') || /overflow-y-auto/.test(c.className)) { out.push(c); break; }
            }
        });
        return out;
    }
    function fitBox(box) {
        var kids = [].slice.call(box.children).filter(function (k) { return getComputedStyle(k).position !== 'absolute'; });
        if (!kids.length || box.clientHeight < 40) return;
        box.classList.add('fit-box');
        function set(z) { kids.forEach(function (k) { k.style.zoom = z; }); }
        function contentH() {
            var a = kids[0].getBoundingClientRect(), b = kids[kids.length - 1].getBoundingClientRect();
            return b.bottom - a.top;
        }
        function fits() {
            if (box.scrollWidth > box.clientWidth + 16) return false;
            return contentH() <= box.clientHeight * FILL;
        }
        function fitsHard() { return box.scrollHeight <= box.clientHeight + 2 && box.scrollWidth <= box.clientWidth + 16; }
        set(1);
        /* límite propio por slide: <section data-fit-max="1.5"> */
        var sec = box.closest('section'), max = MAX;
        if (sec && sec.dataset.fitMax) { var m = parseFloat(sec.dataset.fitMax); if (m > 0) max = m; }
        var lo, hi;
        if (fits()) { lo = 1; hi = max; }
        else if (fitsHard()) { set(1); box.dataset.fitZoom = '1.00'; return; }   /* cabe sin respiro: se deja a tamaño normal */
        else { lo = MIN; hi = 1; fits = fitsHard; }
        for (var i = 0; i < ITER; i++) {
            var mid = (lo + hi) / 2; set(mid);
            if (fits()) lo = mid; else hi = mid;
        }
        set(+lo.toFixed(3));
        box.dataset.fitZoom = lo.toFixed(2);
    }
    function fitAll() { if (document.documentElement.classList.contains('no-fit')) return; boxes().forEach(fitBox); }
    var tmr = null;
    function later(ms) { clearTimeout(tmr); tmr = setTimeout(fitAll, ms || 150); }

    function boot() {
        fitAll();
        window.addEventListener('resize', function () { later(200); });
        window.addEventListener('load', function () { later(50); });
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { later(50); });
        document.querySelectorAll('.slide img').forEach(function (im) { if (!im.complete) im.addEventListener('load', function () { later(120); }, { once: true }); });
        [800, 2000, 4000].forEach(function (ms) { setTimeout(fitAll, ms); });   /* íconos y animaciones que cargan después */
    }

    /* ── 2. Navegación ────────────────────────────────────────────── */
    /* El mouse (clic, arrastre, selección, barra de desplazamiento) no debe cambiar de slide */
    var slider = document.getElementById('slider') || document.querySelector('.slider-container, main');
    if (slider) {
        ['pointerdown', 'pointermove', 'pointerup'].forEach(function (ev) {
            slider.addEventListener(ev, function (e) { if (e.pointerType === 'mouse' || e.pointerType === 'pen') e.stopPropagation(); });
        });
        ['mousedown', 'mousemove', 'mouseup'].forEach(function (ev) {
            slider.addEventListener(ev, function (e) { e.stopPropagation(); });
        });
    }
    /* Rueda: si el mouse está sobre CUALQUIER caja con desplazamiento (tabla, lista,
       panel…), se mueve esa caja y no se cambia de slide. Al llegar al final de la caja
       hay que hacer una pausa antes de que la rueda pase a la siguiente slide. */
    var last = new WeakMap(), lastWheel = new WeakMap();
    document.addEventListener('scroll', function (e) { if (e.target && e.target.nodeType === 1) last.set(e.target, Date.now()); }, true);
    function scrollables(from) {
        var out = [], el = from;
        while (el && el.nodeType === 1 && !el.classList.contains('slide') && el !== document.body) {
            if (el.scrollHeight > el.clientHeight + 2) {
                var oy = getComputedStyle(el).overflowY;
                if (oy === 'auto' || oy === 'scroll' || oy === 'overlay') out.push(el);
            }
            el = el.parentElement;
        }
        return out;
    }
    function guard(e, dy) {
        var list = scrollables(e.target); if (!list.length) return;
        for (var i = 0; i < list.length; i++) {
            var el = list[i], prev = lastWheel.get(el) || 0; lastWheel.set(el, Date.now());
            var atTop = el.scrollTop <= 0, atBottom = Math.abs(el.scrollHeight - el.scrollTop - el.clientHeight) < 2;
            if ((dy < 0 && !atTop) || (dy > 0 && !atBottom) || Date.now() - (last.get(el) || 0) < 700 || Date.now() - prev < 600) {
                e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); return;
            }
        }
    }
    window.addEventListener('wheel', function (e) { guard(e, e.deltaY); }, { capture: true, passive: true });
    var ty = 0;
    window.addEventListener('touchstart', function (e) { ty = e.touches[0] ? e.touches[0].clientY : 0; }, { capture: true, passive: true });
    window.addEventListener('touchmove', function (e) { var y = e.touches[0] ? e.touches[0].clientY : ty; guard(e, ty - y); }, { capture: true, passive: true });
    function bindAll() {}

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { boot(); bindAll(); });
    else { boot(); bindAll(); }
})();
