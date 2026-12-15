/* gsap-respaldo.js · Respaldo mínimo de GSAP y Observer (15-dic-2026).
   Solo actúa si js/vendor/gsap.min.js no cargó (archivo bloqueado o dañado).
   Aplica el estado final de cada animación de inmediato, para que la navegación
   entre diapositivas, los botones y los contadores sigan funcionando. */
(function () {
  'use strict';
  if (window.gsap && window.Observer) return;
  var SKIP = /^(duration|delay|ease|stagger|overwrite|onComplete|onCompleteParams|onStart|onUpdate|onReverseComplete|repeat|repeatDelay|yoyo|paused|immediateRender|defaults|id|data|callbackScope|clearProps|lazy|inherit)$/;
  var PX = /^(width|height|top|left|right|bottom|margin.*|padding.*|fontSize|borderRadius|letterSpacing|gap)$/;
  function list(t) {
    if (!t) return [];
    if (typeof t === 'string') { try { return [].slice.call(document.querySelectorAll(t)); } catch (e) { return []; } }
    if (t.nodeType || t === window) return [t];
    if (typeof t.length === 'number') { var out = []; for (var i = 0; i < t.length; i++) out = out.concat(list(t[i])); return out; }
    return [t];
  }
  function unit(v, u) { return typeof v === 'number' ? v + u : String(v); }
  function apply(targets, vars) {
    vars = vars || {};
    list(targets).forEach(function (el) {
      if (!el || !el.style) { if (el && typeof el === 'object') for (var k0 in vars) if (!SKIP.test(k0)) el[k0] = vars[k0]; return; }
      var tf = el._gsr || (el._gsr = {}), touched = false;
      if (vars.clearProps) {
        String(vars.clearProps).split(',').forEach(function (p) {
          p = p.trim(); if (p === 'all') { el.removeAttribute('style'); el._gsr = {}; tf = el._gsr; } else if (p === 'transform') { el.style.transform = ''; el._gsr = {}; tf = el._gsr; } else el.style[p] = '';
        });
      }
      for (var k in vars) {
        if (SKIP.test(k)) continue;
        var v = vars[k];
        if (typeof v === 'function') { try { v = v(0, el, [el]); } catch (e) { continue; } }
        switch (k) {
          case 'autoAlpha': el.style.opacity = v; el.style.visibility = (+v === 0 ? 'hidden' : 'inherit'); break;
          case 'opacity': el.style.opacity = v; break;
          case 'x': case 'y': case 'xPercent': case 'yPercent': case 'scale': case 'scaleX': case 'scaleY': case 'rotation': case 'rotate': case 'skewX': case 'skewY':
            tf[k] = v; touched = true; break;
          default:
            if (typeof v === 'object') break;
            if (k in el.style || /^--/.test(k)) {
              var val = (typeof v === 'number' && PX.test(k)) ? v + 'px' : v;
              if (/^--/.test(k)) el.style.setProperty(k, val); else el.style[k] = val;
            } else if (el.setAttribute && k === 'attr') { /* objeto: ignorado arriba */ }
        }
      }
      if (vars.attr && typeof vars.attr === 'object') for (var a in vars.attr) el.setAttribute(a, vars.attr[a]);
      if (touched) {
        var s = '';
        if (tf.xPercent) s += 'translateX(' + tf.xPercent + '%) ';
        if (tf.yPercent) s += 'translateY(' + tf.yPercent + '%) ';
        if (tf.x) s += 'translateX(' + unit(tf.x, 'px') + ') ';
        if (tf.y) s += 'translateY(' + unit(tf.y, 'px') + ') ';
        if (tf.rotation || tf.rotate) s += 'rotate(' + unit(tf.rotation || tf.rotate, 'deg') + ') ';
        if (tf.skewX) s += 'skewX(' + unit(tf.skewX, 'deg') + ') ';
        if (tf.skewY) s += 'skewY(' + unit(tf.skewY, 'deg') + ') ';
        if (tf.scale !== undefined && tf.scale !== 1) s += 'scale(' + tf.scale + ') ';
        if (tf.scaleX !== undefined && tf.scaleX !== 1) s += 'scaleX(' + tf.scaleX + ') ';
        if (tf.scaleY !== undefined && tf.scaleY !== 1) s += 'scaleY(' + tf.scaleY + ') ';
        el.style.transform = s.trim();
      }
    });
  }
  function done(vars) {
    if (!vars) return;
    var fns = ['onStart', 'onUpdate', 'onComplete'];
    setTimeout(function () {
      fns.forEach(function (f) { if (typeof vars[f] === 'function') { try { vars[f].apply(vars.callbackScope || null, vars[f + 'Params'] || []); } catch (e) { if (window.console) console.warn('[respaldo GSAP]', e); } } });
    }, 0);
  }
  function tween() { var t = { kill: function () { return t; }, play: function () { return t; }, pause: function () { return t; }, restart: function () { return t; }, reverse: function () { return t; }, progress: function () { return t; }, then: function (f) { setTimeout(f, 0); return t; }, isActive: function () { return false; } }; return t; }
  var gsap = {
    version: 'respaldo',
    set: function (t, v) { apply(t, v); return tween(); },
    to: function (t, v) { apply(t, v); done(v); return tween(); },
    from: function (t, v) { done(v); return tween(); },
    fromTo: function (t, a, b) { apply(t, b); done(b); return tween(); },
    timeline: function (opts) {
      opts = opts || {};
      var tl = tween(), pending = 0, fired = false;
      function finish() { if (fired) return; fired = true; done(opts); }
      function step(fn) { pending++; setTimeout(function () { try { fn(); } catch (e) { if (window.console) console.warn('[respaldo GSAP]', e); } if (--pending === 0) setTimeout(finish, 0); }, 0); return tl; }
      tl.set = function (t, v) { return step(function () { apply(t, v); }); };
      tl.to = function (t, v) { return step(function () { apply(t, v); done(v); }); };
      tl.from = function (t, v) { return step(function () { done(v); }); };
      tl.fromTo = function (t, a, b) { return step(function () { apply(t, b); done(b); }); };
      tl.call = function (f, p) { return step(function () { f.apply(null, p || []); }); };
      tl.add = function (x) { if (typeof x === 'function') return tl.call(x); return tl; };
      tl.addLabel = function () { return tl; };
      tl.eventCallback = function (n, f) { opts[n] = f; return tl; };
      setTimeout(function () { if (pending === 0) finish(); }, 0);
      return tl;
    },
    registerPlugin: function () {},
    killTweensOf: function () {},
    getProperty: function (el, p) { el = list(el)[0]; return el ? getComputedStyle(el)[p] : null; },
    delayedCall: function (s, f, p) { var id = setTimeout(function () { f.apply(null, p || []); }, (s || 0) * 1000); return { kill: function () { clearTimeout(id); } }; },
    globalTimeline: { timeScale: function () { return 1; } },
    defaults: function () {},
    config: function () {},
    utils: { toArray: list, clamp: function (a, b, v) { return Math.min(b, Math.max(a, v)); } },
    matchMedia: function () { return { add: function (q, f) { if (typeof f === 'function') f({ conditions: {} }); return this; }, revert: function () {} }; }
  };
  if (!window.gsap) { window.gsap = gsap; if (window.console) console.warn('[respaldo] GSAP no cargó: se usa el respaldo sin animaciones.'); }
  if (!window.Observer) {
    window.Observer = {
      create: function (o) {
        o = o || {};
        var target = o.target ? list(o.target)[0] : window, last = 0, sy = null;
        var dirSign = (o.wheelSpeed || 1) < 0 ? -1 : 1, tol = o.tolerance || 10;
        function fire(delta) {
          var now = Date.now(); if (now - last < 500) return; last = now;
          var d = delta * dirSign;
          if (d > 0 && o.onDown) o.onDown(); else if (d < 0 && o.onUp) o.onUp();
        }
        var types = String(o.type || 'wheel,touch,pointer');
        if (types.indexOf('wheel') >= 0) target.addEventListener('wheel', function (e) { if (Math.abs(e.deltaY) >= tol / 4) fire(e.deltaY); }, { passive: true });
        if (types.indexOf('touch') >= 0) {
          target.addEventListener('touchstart', function (e) { sy = e.touches[0].clientY; }, { passive: true });
          target.addEventListener('touchend', function (e) { if (sy === null) return; var dy = sy - e.changedTouches[0].clientY; sy = null; if (Math.abs(dy) >= tol) fire(-dy * dirSign); }, { passive: true });
        }
        return { kill: function () {}, enable: function () {}, disable: function () {} };
      }
    };
  }
})();
