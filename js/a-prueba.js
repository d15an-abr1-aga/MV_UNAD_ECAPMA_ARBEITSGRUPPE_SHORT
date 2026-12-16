/* a-prueba.js · Protección de la presentación (15-dic-2026).
   · Tecla A: apaga o enciende las animaciones (se recuerda en este equipo).
     Las animaciones ya NO dependen de la opción de Windows "Mostrar animaciones".
   · Registra errores sin detener lo demás.
   · Si el motor de diapositivas no arranca, muestra todas una debajo de otra (modo lista).
   · Tecla F o botón inferior izquierdo: pantalla completa (16-dic-2026). Esc la cierra. */
(function () {
  'use strict';
  var html = document.documentElement, KEY = 'mv-anim-off';
  function store(v) { try { if (v) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch (e) {} }
  function speed() { try { if (window.gsap && gsap.globalTimeline && gsap.globalTimeline.timeScale) gsap.globalTimeline.timeScale(html.classList.contains('anim-off') ? 1000 : 1); } catch (e) {} }
  var toastEl = null, toastT = null;
  function toast(msg) {
    try {
      if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'a-prueba-toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
      toastEl.textContent = msg; toastEl.classList.add('is-on');
      clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 1600);
    } catch (e) {}
  }
  window.mvAnimOff = function () { return html.classList.contains('anim-off'); };
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (e.key !== 'a' && e.key !== 'A') return;
    var t = e.target || {}, tag = (t.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || t.isContentEditable) return;
    var off = !html.classList.contains('anim-off');
    html.classList.toggle('anim-off', off); store(off); speed();
    toast(off ? 'Animaciones apagadas (tecla A para encender)' : 'Animaciones encendidas');
  });
  /* ── Pantalla completa (tecla F o botón) ── */
  function fsEl() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function fsToggle() {
    try {
      if (fsEl()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); }
      else {
        var r = html.requestFullscreen || html.webkitRequestFullscreen;
        if (!r) { toast('Este navegador no permite pantalla completa (pruebe F11)'); return; }
        var pr = r.call(html); if (pr && pr.catch) pr.catch(function () { toast('Pantalla completa no disponible (pruebe F11)'); });
      }
    } catch (e) { toast('Pantalla completa no disponible (pruebe F11)'); }
  }
  window.mvFullscreen = fsToggle;
  var ICON_ON = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>';
  var ICON_OFF = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>';
  var fsBtn = null;
  function fsSync() {
    if (!fsBtn) return;
    var on = !!fsEl();
    fsBtn.innerHTML = on ? ICON_OFF : ICON_ON;
    fsBtn.setAttribute('aria-label', on ? 'Salir de pantalla completa (F)' : 'Pantalla completa (F)');
    fsBtn.title = on ? 'Salir de pantalla completa (F o Esc)' : 'Pantalla completa (F)';
    html.classList.toggle('is-fs', on);
  }
  function fsMount() {
    try {
      if (html.classList.contains('is-embed') || window.self !== window.top) return;
      fsBtn = document.createElement('button');
      fsBtn.type = 'button'; fsBtn.className = 'a-prueba-fs';
      fsBtn.addEventListener('click', function (e) { e.stopPropagation(); fsToggle(); });
      document.body.appendChild(fsBtn); fsSync();
    } catch (e) {}
  }
  document.addEventListener('fullscreenchange', fsSync);
  document.addEventListener('webkitfullscreenchange', fsSync);
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (e.key !== 'f' && e.key !== 'F') return;
    var t = e.target || {}, tag = (t.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || t.isContentEditable) return;
    e.preventDefault(); fsToggle();
  }, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fsMount); else fsMount();

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', speed); else speed();
  window.addEventListener('load', speed);
  window.addEventListener('error', function (e) { if (window.console) console.warn('[a prueba] Se ignoró un error para no detener la presentación:', e.message); });
})();
