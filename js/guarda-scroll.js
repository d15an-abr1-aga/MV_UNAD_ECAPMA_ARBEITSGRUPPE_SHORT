/* =====================================================================
   guarda-scroll.js · común a C1–C9 · CARGAR PRIMERO en el <head> (sin defer)
   Si el mouse (o el dedo) está sobre una caja con desplazamiento propio
   (tabla, lista, panel…) la rueda mueve SOLO esa caja y nunca cambia de slide.
   Al llegar al final de la caja hay que hacer una pausa (~0,6 s) y volver a
   girar la rueda para pasar de slide.
   Funciona sin importar el orden ni la forma en que la página escuche la rueda.
   ===================================================================== */
(function () {
    'use strict';
    var last = new WeakMap(), lastWheel = new WeakMap(), ty = 0;
    function scrollables(from) {
        var out = [], el = from && from.nodeType === 1 ? from : (from && from.parentElement);
        while (el && el.nodeType === 1 && el !== document.body && el !== document.documentElement) {
            if (el.classList && el.classList.contains('slide')) break;
            if (el.scrollHeight > el.clientHeight + 2) {
                var oy = getComputedStyle(el).overflowY;
                if (oy === 'auto' || oy === 'scroll' || oy === 'overlay') out.push(el);
            }
            el = el.parentElement;
        }
        return out;
    }
    function dyOf(e) {
        if (e.type === 'touchmove') { var y = e.touches && e.touches[0] ? e.touches[0].clientY : ty; return ty - y; }
        return e.deltaY || -e.wheelDelta || e.detail || 0;
    }
    /* true = este evento pertenece a una caja interna y NO debe cambiar de slide */
    function blocked(e) {
        if (e.__mvChecked !== undefined) return e.__mvChecked;
        var res = false, dy = dyOf(e), list = scrollables(e.target);
        for (var i = 0; i < list.length; i++) {
            var el = list[i], prev = lastWheel.get(el) || 0; lastWheel.set(el, Date.now());
            var atTop = el.scrollTop <= 0, atBottom = Math.abs(el.scrollHeight - el.scrollTop - el.clientHeight) < 2;
            if ((dy < 0 && !atTop) || (dy > 0 && !atBottom) || Date.now() - (last.get(el) || 0) < 700 || Date.now() - prev < 600) { res = true; break; }
        }
        try { e.__mvChecked = res; } catch (x) {}
        return res;
    }
    document.addEventListener('scroll', function (e) { if (e.target && e.target.nodeType === 1) last.set(e.target, Date.now()); }, true);
    window.addEventListener('touchstart', function (e) { ty = e.touches && e.touches[0] ? e.touches[0].clientY : 0; }, { capture: true, passive: true });

    /* Envuelve los oyentes de rueda/táctil que la navegación registra en
       window, document, body o el contenedor de slides */
    var EV = { wheel: 1, mousewheel: 1, DOMMouseScroll: 1, touchmove: 1 };
    function isNavTarget(t) {
        return t === window || t === document || t === document.documentElement || t === document.body ||
            (t && t.nodeType === 1 && (t.id === 'slider' || (t.classList && (t.classList.contains('slider-container') || t.tagName === 'MAIN'))));
    }
    var add = EventTarget.prototype.addEventListener, rem = EventTarget.prototype.removeEventListener, map = new WeakMap();
    EventTarget.prototype.addEventListener = function (type, fn, opts) {
        if (EV[type] && fn && isNavTarget(this)) {
            var w = map.get(fn);
            if (!w) {
                w = function (e) { if (blocked(e)) return; return typeof fn === 'function' ? fn.call(this, e) : fn.handleEvent(e); };
                map.set(fn, w);
            }
            return add.call(this, type, w, opts);
        }
        return add.call(this, type, fn, opts);
    };
    EventTarget.prototype.removeEventListener = function (type, fn, opts) {
        return rem.call(this, type, (EV[type] && fn && map.get(fn)) || fn, opts);
    };
})();
