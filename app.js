(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var cl = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  var burger = $('.burger'), menu = $('#menu');
  if (burger) burger.addEventListener('click', function () {
    var a = burger.getAttribute('aria-expanded') === 'true';
    burger.setAttribute('aria-expanded', String(!a)); menu.classList.toggle('abierto', !a);
  });
  var cab = $('.cab');
  function onCab() { cab.classList.toggle('sol', scrollY > 30); }
  addEventListener('scroll', onCab, { passive: true }); onCab();

  function prog(el) { var r = el.getBoundingClientRect(); return cl(-r.top / ((el.offsetHeight - innerHeight) || 1), 0, 1); }
  var tareas = [];

  // hero: la foto se abre hasta ocupar la pantalla
  var ab = $('[data-abre]');
  if (ab && !reduce) {
    var marco = $('.ab-marco', ab), t = $$('.ab-t span', ab), c = $('.ab-c', ab), vel = $('.ab-vel', ab);
    var movil = function () { return innerWidth < 760; };
    tareas.push(function () {
      var p = prog(ab), e = cl(p / .62, 0, 1), k = 1 - Math.pow(1 - e, 2);
      var cx0 = movil() ? 10 : 32, ci0 = movil() ? 30 : (innerHeight < 760 ? 33 : 31);
      marco.style.setProperty('--cx', (cx0 * (1 - k)).toFixed(2) + '%');
      marco.style.setProperty('--ci', (ci0 * (1 - k)).toFixed(2) + '%');
      marco.style.setProperty('--cr', (28 * (1 - k)).toFixed(1) + 'px');
      marco.style.setProperty('--isc', (1.25 - .25 * k).toFixed(3));
      t[0].style.setProperty('--sx', (-k * 30) + 'vw'); t[1].style.setProperty('--sx', (k * 30) + 'vw');
      t.forEach(function (s) { s.style.setProperty('--so', (1 - k).toFixed(2)); });
      var q = cl((p - .55) / .3, 0, 1);
      vel.style.setProperty('--vo', q.toFixed(2));
      c.style.setProperty('--co', q.toFixed(2)); c.style.setProperty('--cy', (30 * (1 - q)).toFixed(1) + 'px');
      c.style.setProperty('--pe', q > .5 ? 'auto' : 'none');
    });
  } else if (ab) { $('.ab-c', ab).style.setProperty('--co', 1); }

  // pista horizontal fijada
  $$('[data-hz]').forEach(function (hz) {
    if (reduce) return;
    var pista = $('[data-hz-pista]', hz), barra = $('[data-hz-barra]', hz);
    function alto() { var d = Math.max(0, pista.scrollWidth - innerWidth); hz.style.height = (innerHeight + d) + 'px'; hz._d = d; }
    alto(); addEventListener('resize', alto); addEventListener('load', alto);
    tareas.push(function () { var p = prog(hz); pista.style.setProperty('--hx', (-p * hz._d).toFixed(1) + 'px'); barra.style.setProperty('--hb', p.toFixed(3)); });
  });

  // parallax de cabecera
  $$('[data-parallax]').forEach(function (el) {
    if (reduce) return;
    tareas.push(function () { var r = el.parentNode.getBoundingClientRect(); if (r.bottom < 0) return; el.style.transform = 'translate3d(0,' + (-r.top * .18).toFixed(1) + 'px,0)'; });
  });

  var pend = false;
  function tick() { pend = false; tareas.forEach(function (f) { f(); }); }
  function pedir() { if (!pend) { pend = true; requestAnimationFrame(tick); } }
  addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); tick();

  // horario
  var H = {}; try { H = JSON.parse($('#hor-datos').textContent); } catch (e) {}
  var ahora = new Date(), dia = ahora.getDay(), min = ahora.getHours() * 60 + ahora.getMinutes();
  $$('.hor li').forEach(function (li) { if (+li.dataset.dia === dia) li.classList.add('hoy'); });
  function hhmm(m) { return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); }
  $$('[data-estado]').forEach(function (e) {
    var tr = H[dia] || [], abierto = tr.filter(function (x) { return min >= x[0] && min < x[1]; })[0], b = $('b', e), txt;
    if (abierto) { e.classList.add('abierto'); txt = 'Abierto ahora · hasta las ' + hhmm(abierto[1]); }
    else {
      e.classList.add('cerrado');
      var luego = tr.filter(function (x) { return x[0] > min; })[0];
      if (luego) txt = 'Cerrado · abrimos hoy a las ' + hhmm(luego[0]);
      else { var nom = ['el domingo', 'el lunes', 'el martes', 'el miércoles', 'el jueves', 'el viernes', 'el sábado'];
        for (var k = 1; k <= 7; k++) { var dd = (dia + k) % 7; if ((H[dd] || []).length) { txt = 'Cerrado · abrimos ' + (k === 1 ? 'mañana' : nom[dd]) + ' a las ' + hhmm(H[dd][0][0]); break; } } }
    }
    if (b && txt) b.textContent = txt;
  });

  // encargo
  var form = $('[data-form]');
  if (form) {
    var q = new URLSearchParams(location.search), mapa = { boda: 'Boda o evento (presupuesto)', centro: 'Centro de flores', planta: 'Planta', corona: 'Corona o despedida' };
    if (mapa[q.get('tipo')]) { var r0 = form.querySelector('input[name=tipo][value="' + mapa[q.get('tipo')] + '"]'); if (r0) r0.checked = true; }
    var inDia = $('[data-dia]', form);
    function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    var hoy = new Date(); inDia.min = iso(hoy);
    var fmt = new Intl.DateTimeFormat('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
    $('[data-r=ahora]').textContent = new Intl.DateTimeFormat('es-ES', { day: '2-digit', month: '2-digit', year: '2-digit' }).format(hoy) + ' ' + ('0' + hoy.getHours()).slice(-2) + ':' + ('0' + hoy.getMinutes()).slice(-2);
    function val(n) { var c = form.querySelector('input[type=radio][name=' + n + ']:checked'); if (c) return c.value; var el = form.elements[n]; return el && el.value ? el.value.trim() : ''; }
    function fecha() { if (!inDia.value) return null; var p = inDia.value.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
    function pinta() {
      ['tipo', 'tono', 'tam', 'franja', 'nombre', 'tel', 'ocasion', 'presu'].forEach(function (n) {
        var e = $('[data-r=' + n + ']'); if (!e) return; var v = val(n);
        if (n === 'presu' && v && !/€/.test(v)) v += ' €';
        e.textContent = v || (n === 'nombre' || n === 'tel' ? '—' : '');
      });
      var f = fecha(); $('[data-r=dia]').textContent = f ? fmt.format(f) : 'Elige día';
      ['ocasion', 'tarjeta', 'presu'].forEach(function (n) { var fl = $('[data-r-fila=' + n + ']'); if (fl) fl.hidden = !val(n); });
      var sel = form.querySelector('select[name=franja]');
      if (f) { sel.options[1].disabled = f.getDay() === 6; if (f.getDay() === 6) sel.value = 'Por la mañana'; }
    }
    form.addEventListener('input', pinta); form.addEventListener('change', pinta); pinta();
    var err = $('[data-error]', form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = fecha(), m = '';
      if (!f) m = 'Elige el día de recogida.';
      else if (inDia.value < inDia.min) m = 'Elige un día a partir de hoy.';
      else if (f.getDay() === 0) m = 'Los domingos está cerrado. Elige otro día.';
      if (!m && !val('nombre')) m = 'Escribe tu nombre.';
      if (!m && val('tel').replace(/\D/g, '').length < 9) m = 'Escribe un teléfono para poder llamarte.';
      if (m) { err.textContent = m; err.hidden = false; err.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); return; }
      err.hidden = true;
      var L = ['Hola, quiero hacer un encargo:',
        '• ' + val('tipo') + ' · colores: ' + val('tono') + ' · tamaño: ' + val('tam'),
        '• Recogida en la tienda: ' + fmt.format(f) + ', ' + val('franja').toLowerCase()];
      if (val('ocasion')) L.push('• Ocasión: ' + val('ocasion'));
      if (val('tarjeta')) L.push('• Tarjeta: «' + val('tarjeta') + '»');
      if (val('presu')) L.push('• Presupuesto aprox.: ' + val('presu'));
      L.push('• Nombre: ' + val('nombre') + ' · Tel.: ' + val('tel'));
      window.open('https://wa.me/34672192958?text=' + encodeURIComponent(L.join('\n')), '_blank', 'noopener');
    });
  }
})();
