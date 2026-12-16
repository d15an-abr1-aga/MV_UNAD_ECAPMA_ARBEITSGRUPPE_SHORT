/* =====================================================================
   c5-visual.js · Condición 5
   ---------------------------------------------------------------------
   · .v5-on en la slide visible (animaciones de entrada).
   · Selector NP1 / NP2 (slide «Articulación con NP»).
   · Fases de la agenda a 7 años (resaltar al pasar o hacer clic).
   · Aro de semilleros: gira solo, un semillero a la vez, mostrando su
     descripción al frente; clic / flechas / pausa.
   · Puente «investigación → impacto territorial» (tramos interactivos).
   ===================================================================== */
(function () {
    'use strict';

    /* ── Animación de entrada ──────────────────────────────────────── */
    var slides = document.querySelectorAll('.slide');
    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting && en.intersectionRatio > 0.5) en.target.classList.add('v5-on');
                else if (!en.isIntersecting) en.target.classList.remove('v5-on');
            });
        }, { threshold: [0, 0.5, 0.9] });
        slides.forEach(function (s) { if (s.querySelector('.v5')) io.observe(s); });
    } else {
        slides.forEach(function (s) { s.classList.add('v5-on'); });
    }

    /* ── Selector de núcleos problémicos ───────────────────────────── */
    document.querySelectorAll('[data-v5-npwrap]').forEach(function (wrap) {
        var slide = wrap.closest('.slide') || document;
        var btns = wrap.querySelectorAll('[data-v5-np]');
        var panels = wrap.querySelectorAll('[data-v5-panel]');
        var evs = slide.querySelectorAll('[data-v5-ev]');
        function show(k) {
            btns.forEach(function (b) { var on = b.getAttribute('data-v5-np') === k; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on); });
            panels.forEach(function (p) { p.hidden = p.getAttribute('data-v5-panel') !== k; });
            evs.forEach(function (e) { e.hidden = e.getAttribute('data-v5-ev') !== k; });
        }
        btns.forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-v5-np')); }); });
        show('np1');
    });

    /* ── Fases de la agenda ────────────────────────────────────────── */
    document.querySelectorAll('.v5-phases').forEach(function (box) {
        var ph = box.querySelectorAll('.v5-phase'), pinned = null;
        function set(el) {
            ph.forEach(function (p) { p.classList.toggle('is-active', p === el); });
            box.classList.toggle('has-active', !!el);
        }
        ph.forEach(function (p) {
            p.addEventListener('mouseenter', function () { if (!pinned) set(p); });
            p.addEventListener('click', function () { pinned = pinned === p ? null : p; set(pinned || p); });
        });
        box.addEventListener('mouseleave', function () { if (!pinned) set(null); });
    });

    /* ── Semilleros: esferas con logos + fichas que se pasan ────────── */
    /* Una sola posición (pos) mueve ambas columnas: las esferas orbitan
       hasta dejar al frente el semillero activo (su logo pasa al núcleo)
       y las fichas ruedan para mostrar su nombre y descripción. Avanza
       solo cada DWELL ms; clic en una esfera, ficha o flecha lo trae al
       frente; el botón central pausa / reanuda; el cursor encima detiene.
       Sin JS la ficha queda como lista simple (no hay clase .is-live). */
    document.querySelectorAll('[data-v5-ring]').forEach(function (root) {
        var tagBox = root.querySelector('.v5-ring');
        var seeds = Array.prototype.slice.call(root.querySelectorAll('.v5-seed'));
        var orb = root.querySelector('[data-v5-orb]');
        var otrack = orb ? orb.querySelector('.v5-orb__track') : null;
        var coreImg = orb ? orb.querySelector('.v5-orb__img') : null;
        var coreAc = orb ? orb.querySelector('.v5-orb__ac') : null;
        var idxEl = root.querySelector('[data-v5-card="idx"]');
        var prog = root.querySelector('[data-v5-ring-prog]');
        var playBtn = root.querySelector('[data-v5-ring-play]');
        var n = seeds.length, step = (Math.PI * 2) / n;
        if (!n) return;
        var DWELL = 3200, RESUME = 6000, TILT = -10 * Math.PI / 180;
        var pos = 0, target = 0, cur = 0, hover = false, paused = false;
        var dwellStart = Date.now(), holdUntil = 0;
        var RX = 220, RY = 120, ROW = 52, FRONT = 125, orbOn = false;
        var reduce = document.documentElement.classList.contains('anim-off');
        var slide = root.closest('.slide');

        var spheres = seeds.map(function (s, i) {
            if (!otrack) return null;
            var b = document.createElement('span');
            var logo = s.getAttribute('data-logo'), name = s.getAttribute('aria-label') || '';
            b.className = 'v5-orb__s';
            if (logo) b.style.backgroundImage = 'url("' + logo + '")';
            else { b.classList.add('is-txt'); b.textContent = name; }
            b.title = name;
            b.addEventListener('click', function (e) { e.stopPropagation(); goTo(i, true); });
            otrack.appendChild(b);
            return b;
        });
        root.classList.add('is-live');

        function measure() {
            if (orb) {
                var w = orb.clientWidth || 440, h = orb.clientHeight || 340;
                orbOn = w > 0 && h > 0;
                RX = Math.max(120, w * 0.44); RY = Math.max(80, h * 0.37);
            }
            var rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
            ROW = 3.55 * rem; FRONT = 7.8 * rem;
        }
        function setFront(i) {
            seeds.forEach(function (x, j) {
                var on = j === i;
                x.setAttribute('aria-current', on ? 'true' : 'false');
                if (spheres[j]) spheres[j].classList.toggle('is-on', on);
            });
            if (idxEl) idxEl.textContent = (i + 1) + ' / ' + n;
            if (coreImg) {
                var logo = seeds[i].getAttribute('data-logo'), name = seeds[i].getAttribute('aria-label') || '';
                coreImg.classList.toggle('is-txt', !logo);
                coreImg.style.backgroundImage = logo ? 'url("' + logo + '")' : '';
                coreImg.textContent = logo ? '' : name;
                coreImg.classList.remove('is-pop'); void coreImg.offsetWidth; coreImg.classList.add('is-pop');
            }
            if (coreAc) coreAc.textContent = seeds[i].getAttribute('aria-label') || '';
        }
        var shown = -1;
        function layout(t) {
            var ct = Math.cos(TILT), st = Math.sin(TILT);
            /* la ficha se amplía cuando llega al centro de la rueda */
            var near = ((Math.round(pos) % n) + n) % n;
            if (near !== shown) {
                shown = near;
                seeds.forEach(function (x, j) { x.classList.toggle('is-front', j === near); });
            }
            seeds.forEach(function (s, i) {
                /* esfera en órbita: el frente es la parte baja de la elipse */
                var b = spheres[i];
                if (b && orbOn) {
                    var a = Math.PI / 2 + (i - pos) * step;
                    var x = RX * Math.cos(a), y = RY * Math.sin(a), d = (Math.sin(a) + 1) / 2;
                    var bob = reduce ? 0 : 3 * Math.sin(t / 650 + i * 1.7);
                    var X = x * ct - y * st, Y = x * st + y * ct + bob;
                    var sc = 0.46 + 0.52 * Math.pow(d, 1.6) + (i === cur ? 0.16 : 0);
                    b.style.transform = 'translate(' + X.toFixed(1) + 'px,' + Y.toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')';
                    b.style.opacity = (0.42 + 0.58 * d).toFixed(3);
                    b.style.zIndex = String(d > 0.5 ? 60 + Math.round(d * 40) : Math.round(d * 40));
                }
                /* ficha en rueda vertical */
                var k = ((i - pos) % n + n * 1.5) % n - n / 2, ak = Math.abs(k);
                var yk = k * ROW + (k === 0 ? 0 : (k > 0 ? 1 : -1) * Math.min(1, ak) * (FRONT - ROW) / 2);
                s.style.transform = 'translateY(' + yk.toFixed(1) + 'px) rotateX(' + (-k * 9).toFixed(1) + 'deg) scale(' + Math.max(0.78, 1 - 0.055 * ak).toFixed(3) + ')';
                s.style.opacity = Math.max(0, 1 - 0.27 * ak).toFixed(3);
                s.style.visibility = ak > 3.6 ? 'hidden' : 'visible';
                s.style.zIndex = String(100 - Math.round(ak * 10));
                s.style.pointerEvents = ak < 3 ? 'auto' : 'none';
            });
        }
        function goTo(i, manual) {
            i = ((i % n) + n) % n;
            var diff = ((i - target) % n + n * 1.5) % n - n / 2;
            target = target + diff; cur = i;
            setFront(i);
            dwellStart = Date.now();
            if (manual) holdUntil = Date.now() + RESUME;
        }
        function setPaused(v) {
            paused = v;
            if (playBtn) {
                playBtn.classList.toggle('is-paused', v);
                playBtn.setAttribute('aria-label', v ? 'Reanudar giro' : 'Pausar giro');
            }
            dwellStart = Date.now();
        }
        function visible() { return !slide || slide.classList.contains('v5-on'); }
        var wasVis = false;
        function tick() {
            var now = Date.now(), vis = visible();
            if (vis && !wasVis) measure();
            wasVis = vis;
            pos += (target - pos) * (reduce ? 1 : 0.08);
            if (Math.abs(target - pos) < 0.0005) pos = target;
            var running = !reduce && !paused && !hover && now > holdUntil && vis;
            if (!running) dwellStart = now;
            var t = Math.min(1, (now - dwellStart) / DWELL);
            if (prog) prog.style.transform = 'scaleX(' + (running ? t : 0).toFixed(3) + ')';
            if (running && t >= 1) goTo(cur + 1, false);
            if (vis) layout(now);
            requestAnimationFrame(tick);
        }
        seeds.forEach(function (s, i) {
            s.setAttribute('type', 'button');
            s.addEventListener('click', function (e) { e.stopPropagation(); goTo(i, true); });
        });
        [tagBox, orb].forEach(function (el) {
            if (!el) return;
            el.addEventListener('mouseenter', function () { hover = true; });
            el.addEventListener('mouseleave', function () { hover = false; });
        });
        var prev = root.querySelector('[data-v5-ring-prev]'), next = root.querySelector('[data-v5-ring-next]');
        if (prev) prev.addEventListener('click', function () { goTo(cur - 1, true); });
        if (next) next.addEventListener('click', function () { goTo(cur + 1, true); });
        if (playBtn) playBtn.addEventListener('click', function () { setPaused(!paused); holdUntil = 0; });
        window.addEventListener('resize', function () { measure(); layout(Date.now()); });
        measure(); goTo(0, false); pos = target; layout(Date.now()); requestAnimationFrame(tick);
        setTimeout(function () { measure(); layout(Date.now()); }, 600);
    });

    /* ── Carrusel de acompañamiento ──────────────────────────────── */
    /* Pasa solo cada STEP ms; el cursor encima lo detiene; las rayitas
       inferiores permiten ir a una foto. Con la tecla A no avanza solo. */
    document.querySelectorAll('[data-v5-car]').forEach(function (root) {
        var sl = Array.prototype.slice.call(root.querySelectorAll('.v5-car__s'));
        var dotsBox = root.querySelector('.v5-car__dots');
        if (!sl.length) return;
        var cur = 0, STEP = 2200, hover = false, slide = root.closest('.slide');
        var reduce = document.documentElement.classList.contains('anim-off');
        var dots = sl.map(function (x, i) {
            var d = document.createElement('button');
            d.type = 'button'; d.setAttribute('aria-label', 'Foto ' + (i + 1));
            d.addEventListener('click', function () { go(i); });
            if (dotsBox) dotsBox.appendChild(d);
            return d;
        });
        function go(i) {
            var n = sl.length;
            cur = (i + n) % n;
            sl.forEach(function (x, j) {
                x.classList.toggle('is-on', j === cur);
                x.classList.toggle('is-prev', n > 2 && j === (cur - 1 + n) % n);
                x.classList.toggle('is-next', n > 1 && j === (cur + 1) % n);
            });
            dots.forEach(function (x, j) { x.classList.toggle('is-on', j === cur); });
        }
        sl.forEach(function (x) {
            x.addEventListener('click', function () {
                if (x.classList.contains('is-prev')) go(cur - 1);
                else if (x.classList.contains('is-next')) go(cur + 1);
            });
        });
        var bp = root.querySelector('[data-v5-car-prev]'), bn = root.querySelector('[data-v5-car-next]');
        if (bp) bp.addEventListener('click', function (e) { e.stopPropagation(); go(cur - 1); });
        if (bn) bn.addEventListener('click', function (e) { e.stopPropagation(); go(cur + 1); });
        root.classList.add('is-live');
        root.addEventListener('mouseenter', function () { hover = true; });
        root.addEventListener('mouseleave', function () { hover = false; });
        go(0);
        if (reduce) return;
        setInterval(function () {
            if (hover || (slide && !slide.classList.contains('v5-on'))) return;
            go(cur + 1);
        }, STEP);
    });

    /* ── Puente «De la investigación al impacto territorial» ────────── */
    /* Recorre solo: Necesidad → Proyecto → Producto → Transferencia →
       Resultado → Impacto. Clic en un tramo, etiqueta o extremo lo fija
       y pausa el recorrido unos segundos. */
    document.querySelectorAll('[data-v5-bridge]').forEach(function (root) {
        var car = root.querySelector('.v5-br__car');
        var spans = root.querySelectorAll('.v5-br__span');
        var labs = root.querySelectorAll('.v5-br__lab');
        var ends = root.querySelectorAll('.v5-br__end');
        var X = { '-1': 46, '0': 185, '1': 395, '2': 605, '3': 815, '4': 954 };
        var slide = root.closest('.slide');
        var cur = -1, holdUntil = 0, timer = null;
        var reduce = document.documentElement.classList.contains('anim-off');
        function set(k) {
            cur = k;
            root.classList.toggle('has-step', k >= 0 && k <= 3);
            spans.forEach(function (s) {
                var i = +s.getAttribute('data-v5-br-step');
                s.classList.toggle('is-on', i === k);
                s.classList.toggle('is-done', i < k);
            });
            labs.forEach(function (l) { l.classList.toggle('is-on', +l.getAttribute('data-v5-br-step') === k); });
            ends.forEach(function (e) { e.classList.toggle('is-on', +e.getAttribute('data-v5-br-step') === k); });
            if (car) car.style.transform = 'translate(' + X[String(k)] + 'px,154px)';
        }
        function loop() {
            var visible = !slide || slide.classList.contains('v5-on');
            if (!reduce && visible && Date.now() > holdUntil) set(cur >= 4 ? -1 : cur + 1);
        }
        root.querySelectorAll('[data-v5-br-step]').forEach(function (el) {
            function go() { set(+el.getAttribute('data-v5-br-step')); holdUntil = Date.now() + 9000; }
            el.addEventListener('click', go);
            el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
        });
        set(-1);
        timer = setInterval(loop, 3200);
    });

})();
