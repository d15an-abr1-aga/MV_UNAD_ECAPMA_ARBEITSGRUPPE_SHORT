/* C4 · Inclusión y ECOS: líneas de la política y pasos de interconexión que se abren con clic (y se recorren solos),
   dimensiones, fuentes y flujo de valor animados */
(function () {
    function init(root) {
        var lines = root.querySelectorAll('[data-in4-l]'), ld = root.querySelectorAll('[data-in4-ld]'), ldBox = root.querySelector('.in4-ldet'),
            steps = root.querySelectorAll('[data-in4-s]'), sd = root.querySelectorAll('[data-in4-sd]'), sdBox = root.querySelector('.in4-sdet'),
            dims = root.querySelectorAll('.in4-dims span'), logos = root.querySelectorAll('.in4-logo'),
            flow = root.querySelectorAll('[data-in4-flow] li'), hub = root.querySelector('.in4-hub'), core = root.querySelector('.in4-core'),
            li = 0, si = 0, fi = 0, di = 0, holdL = 0, holdS = 0;
        function col(el) { return getComputedStyle(el).getPropertyValue('--c'); }
        function setLine(i) {
            lines.forEach(function (b, k) { b.classList.toggle('is-on', k === i); b.setAttribute('aria-selected', k === i); });
            ld.forEach(function (p, k) { p.hidden = k !== i; });
            if (ldBox) ldBox.style.setProperty('--lc', col(lines[i]));
        }
        function setStep(i) {
            steps.forEach(function (b, k) { b.classList.toggle('is-on', k === i); b.setAttribute('aria-selected', k === i); });
            sd.forEach(function (p, k) { p.hidden = k !== i; });
            if (sdBox) sdBox.style.setProperty('--lc', col(steps[i]));
            if (hub) hub.classList.toggle('is-hl', i === 1 || i === 4);
            if (core) core.classList.toggle('is-hl', i === 3);
        }
        lines.forEach(function (b, k) { b.addEventListener('click', function () { li = k; setLine(k); holdL = 4; }); });
        steps.forEach(function (b, k) { b.addEventListener('click', function () { si = k; setStep(k); holdS = 4; }); });
        function slow() {
            if (holdL > 0) holdL--; else { li = (li + 1) % lines.length; setLine(li); }
            if (holdS > 0) holdS--; else { si = (si + 1) % steps.length; setStep(si); }
        }
        function fast() {
            flow.forEach(function (el, k) { el.classList.toggle('is-on', k === fi); el.classList.toggle('is-done', k < fi); });
            logos.forEach(function (el, k) { el.classList.toggle('is-on', k === fi % logos.length); });
            dims.forEach(function (el, k) { el.classList.toggle('is-on', k === di); });
            fi = (fi + 1) % flow.length; di = (di + 1) % dims.length;
        }
        setLine(0); setStep(0); fast();
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) root.classList.add('is-on'); }); }, { threshold: .2 }).observe(root);
        } else root.classList.add('is-on');
        if (!window.matchMedia || !window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setInterval(slow, 5000); setInterval(fast, 1600); }
    }
    function boot() { document.querySelectorAll('[data-in4]').forEach(init); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
