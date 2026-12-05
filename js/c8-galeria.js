/* C8 · Galería de simuladores: carrusel que cambia cada 4 s (data-v8g-ms).
   Para agregar fotos basta con añadir otro <figure class="v8g-f"> en el HTML. */
(function () {
    function init(slide) {
        var pop = slide.querySelector('[data-v8g]'), btn = slide.querySelector('[data-v8g-open]');
        if (!pop || !btn) return;
        var fs = [].slice.call(pop.querySelectorAll('.v8g-f')), n = fs.length, ms = +pop.dataset.v8gMs || 4000;
        var cap = pop.querySelector('.v8g-cap'), idx = pop.querySelector('[data-v8g-i]'), bar = pop.querySelector('.v8g-prog i');
        var thumbs = pop.querySelector('[data-v8g-thumbs]'), i = 0, t = null, paused = false;
        slide.querySelectorAll('[data-v8g-count]').forEach(function (e) { e.textContent = n; });
        pop.style.setProperty('--ms', ms + 'ms');
        var ths = fs.map(function (f, k) {
            var b = document.createElement('button'); b.type = 'button'; b.className = 'v8g-th';
            b.setAttribute('aria-label', 'Foto ' + (k + 1) + ': ' + (f.dataset.cap || ''));
            var im = document.createElement('img'); im.src = f.querySelector('img').getAttribute('src'); im.alt = ''; im.loading = 'lazy';
            b.appendChild(im); b.addEventListener('click', function () { show(k); restart(); }); thumbs.appendChild(b); return b;
        });
        function show(k) {
            i = (k + n) % n;
            fs.forEach(function (f, j) { f.classList.toggle('is-on', j === i); });
            ths.forEach(function (b, j) { b.classList.toggle('is-on', j === i); });
            if (ths[i]) ths[i].scrollIntoView({ block: 'nearest', inline: 'nearest' });
            cap.textContent = fs[i].dataset.cap || ''; idx.textContent = i + 1;
            bar.classList.remove('is-run'); void bar.offsetWidth; if (!paused) bar.classList.add('is-run');
        }
        function restart() { clearInterval(t); if (!paused) t = setInterval(tick, ms); }
        function tick() { if (getComputedStyle(slide).visibility === 'hidden') { close(); return; } show(i + 1); }
        function open() { pop.hidden = false; requestAnimationFrame(function () { pop.classList.add('is-open'); }); show(0); restart(); pop.querySelector('.v8g-x').focus({ preventScroll: true }); }
        function close() { clearInterval(t); pop.classList.remove('is-open'); setTimeout(function () { pop.hidden = true; }, 300); }
        function setPause(p) { paused = p; pop.classList.toggle('is-paused', p); if (p) { clearInterval(t); bar.classList.remove('is-run'); } else { show(i); restart(); } }
        btn.addEventListener('click', open);
        pop.querySelector('[data-v8g-close]').addEventListener('click', close);
        pop.querySelector('[data-v8g-prev]').addEventListener('click', function () { show(i - 1); restart(); });
        pop.querySelector('[data-v8g-next]').addEventListener('click', function () { show(i + 1); restart(); });
        pop.querySelector('[data-v8g-play]').addEventListener('click', function () { setPause(!paused); });
        document.addEventListener('keydown', function (e) {
            if (pop.hidden) return;
            if (e.key === 'Escape') { e.stopPropagation(); close(); }
            else if (e.key === 'ArrowRight') { e.stopPropagation(); e.preventDefault(); show(i + 1); restart(); }
            else if (e.key === 'ArrowLeft') { e.stopPropagation(); e.preventDefault(); show(i - 1); restart(); }
            else if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', ' '].indexOf(e.key) > -1) { e.stopPropagation(); e.preventDefault(); }
        }, true);
        ['wheel', 'touchmove', 'pointerdown'].forEach(function (ev) { pop.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true }); });
    }
    function boot() { [].forEach.call(document.querySelectorAll('section.slide'), function (s) { if (s.querySelector('[data-v8g]')) init(s); }); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
