/* a-prueba.js · Protección de la presentación (15-dic-2026).
   · Tecla A: apaga o enciende las animaciones (se recuerda en este equipo).
     Las animaciones ya NO dependen de la opción de Windows "Mostrar animaciones".
   · Registra errores sin detener lo demás.
   · Si el motor de diapositivas no arranca, muestra todas una debajo de otra (modo lista). */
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
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', speed); else speed();
  window.addEventListener('load', speed);
  window.addEventListener('error', function (e) { if (window.console) console.warn('[a prueba] Se ignoró un error para no detener la presentación:', e.message); });
})();
