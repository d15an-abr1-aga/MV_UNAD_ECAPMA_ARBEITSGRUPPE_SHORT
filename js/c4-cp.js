/* C4 · Componente práctico v2 · js/c4-cp.js */
(function () {
  function init(root) {
    var slide = root.closest('section') || root;
    // Barra de horas: resaltar segmento del nivel
    var bar = root.querySelector('.cp4-horas .cp4-bar');
    root.querySelectorAll('.cp4-kpi[data-cp4-k]').forEach(function (k) {
      function on() {
        root.querySelectorAll('[data-cp4-k]').forEach(function (e) { e.classList.toggle('is-on', e.dataset.cp4K === k.dataset.cp4K); });
        if (bar) bar.classList.add('has-k');
      }
      function off() {
        root.querySelectorAll('[data-cp4-k]').forEach(function (e) { e.classList.remove('is-on'); });
        if (bar) bar.classList.remove('has-k');
      }
      k.addEventListener('mouseenter', on); k.addEventListener('focus', on);
      k.addEventListener('mouseleave', off); k.addEventListener('blur', off);
    });
    // Rotaciones: recorrido automático + clic
    var box = root.querySelector('[data-cp4-cycle]'), rots = box ? box.querySelectorAll('.cp4-r') : [], i = 0, t = null, stop = false;
    function show(n) { rots.forEach(function (r, j) { r.classList.toggle('is-on', j === n); }); i = n; }
    function play() { if (t || stop || !rots.length) return; show(i); t = setInterval(function () { show((i + 1) % rots.length); }, +box.dataset.cp4Cycle || 2200); }
    function pause() { clearInterval(t); t = null; }
    rots.forEach(function (r, j) { r.addEventListener('click', function () { stop = true; pause(); show(j); }); });
    // Conteo de los números
    function count() {
      root.querySelectorAll('[data-cp4-count]').forEach(function (el) {
        var end = +el.dataset.cp4Count, s = performance.now();
        (function f(n) { var p = Math.min(1, (n - s) / 900); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); })(s);
      });
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && e.intersectionRatio > .3) { if (!root.classList.contains('is-on')) { root.classList.add('is-on'); count(); } play(); }
        else pause();
      });
    }, { threshold: [0, .3, .6] });
    io.observe(slide);
  }
  function go() { document.querySelectorAll('[data-cp4]').forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
