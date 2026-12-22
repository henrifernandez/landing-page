/* movimento.js: menu que acompanha, botões que chegam perto do mouse, entradas ao rolar, vitrine e teclado. */
(function () {
  'use strict';
  window.MOVIMENTO = true;
  var d = document, H = d.documentElement, calmo = !H.classList.contains('anima'), fino = matchMedia('(hover:hover) and (pointer:fine)').matches, MOLA = 'cubic-bezier(.16,1,.3,1)';
  function $(s) { return d.querySelector(s); } function todos(s, b) { return [].slice.call((b || d).querySelectorAll(s)); }

  /* ---------- menu: a pílula desliza até o item, a linha mostra quanto já foi lido, e ele sai da frente ao descer ---------- */
  (function () {
    var topo = $('#topo'), nav = $('.menu nav'), pil = $('.pilula'), lido = $('.lido'), ls = todos('a', nav), al = ls.map(function (a) { return $(a.getAttribute('href')); }), at = -1, y0 = scrollY, cima = 0;
    function para(a) { if (!a) { pil.style.opacity = 0; return; } pil.style.opacity = 1; pil.style.width = a.offsetWidth + 'px'; pil.style.transform = 'translateX(' + a.offsetLeft + 'px)'; }
    function ver() {
      var i = -1, y = scrollY, t = H.scrollHeight - innerHeight; al.forEach(function (e, k) { if (e.getBoundingClientRect().top < innerHeight * .4) i = k; }); if (y >= t - 4) i = ls.length - 1;
      lido.style.transform = 'scaleX(' + (t > 0 ? Math.min(1, y / t) : 0) + ')'; if (y > y0 + 1) cima = Math.max(0, cima) + (y - y0); else if (y < y0 - 1) cima = Math.min(0, cima) + (y - y0);
      if (cima > 140 && y > 500 && y < t - 40) topo.classList.add('some'); if (cima < -30 || y < 300 || y >= t - 40) topo.classList.remove('some'); y0 = y;
      if (i !== at) { at = i; ls.forEach(function (a, k) { a.classList.toggle('aqui', k === i); if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); para(ls[i]); }
    }
    addEventListener('scroll', ver, { passive: true }); addEventListener('resize', function () { para(ls[at]); }); ver(); if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { para(ls[at]); });
    if (fino) { ls.forEach(function (a) { a.addEventListener('mouseenter', function () { para(a); }); }); nav.addEventListener('mouseleave', function () { para(ls[at]); }); }
  })();

  /* ---------- teclado com o nome: aperta com o mouse, com o dedo ou com o teclado de verdade ---------- */
  (function () {
    var cx = $('#teclado'), T = 'HENRIQUE'.split('').map(function (l, i) { var b = d.createElement('button'); b.type = 'button'; b.className = 'tecla'; b.textContent = l; b.style.setProperty('--h', 196 + i * 8); cx.appendChild(b); return b; });
    function aperta(i) { T[i].classList.add('baixa'); if (!calmo) T.forEach(function (b, k) { if (k === i) return; setTimeout(function () { b.classList.add('onda'); setTimeout(function () { b.classList.remove('onda'); }, 170); }, Math.abs(k - i) * 55); }); } function solta(i) { T[i].classList.remove('baixa'); }
    T.forEach(function (b, i) { b.addEventListener('pointerdown', function () { aperta(i); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { b.addEventListener(n, function () { solta(i); }); }); b.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) aperta(i); }); b.addEventListener('keyup', function () { solta(i); }); });
    var us = {}; addEventListener('keydown', function (e) { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; var l = e.key.toUpperCase(), n = 'HENRIQUE'.indexOf(l); if (l.length !== 1 || n < 0) return; if (l === 'E' && us.e) n = 7; if (l === 'E') us.e = !us.e; us[l] = n; aperta(n); }); addEventListener('keyup', function (e) { var l = e.key.toUpperCase(); if (us[l] !== undefined && l.length === 1 && 'HENRIQUE'.indexOf(l) >= 0) solta(us[l]); });
    cx.escrever = function () { T.forEach(function (b, i) { setTimeout(function () { aperta(i); setTimeout(function () { solta(i); }, 120); }, 250 + i * 130); }); };
  })();

  /* ---------- vitrine: cada site rola sozinho, uma tela por vez ---------- */
  (function () {
    todos('.site').forEach(function (s, i) {
      var q = 0, vis = false, id = 0; function anda() { q = (q + 1) % 4; s.style.setProperty('--q', q); }
      if (calmo) return; new IntersectionObserver(function (e) { vis = e[0].isIntersecting; clearInterval(id); if (vis) id = setTimeout(function () { anda(); id = setInterval(anda, 3200); }, 1500 + i * 900); }, { threshold: .45 }).observe(s);
      if (fino) { var j = s.querySelector('.nav-janela'); s.addEventListener('mousemove', function (e) { var b = j.getBoundingClientRect(); j.style.setProperty('--ry', ((e.clientX - b.left) / b.width - .5) * 7 + 'deg'); j.style.setProperty('--rx', (.5 - (e.clientY - b.top) / b.height) * 5 + 'deg'); }); s.addEventListener('mouseleave', function () { j.style.removeProperty('--rx'); j.style.removeProperty('--ry'); }); }
    });
  })();
  if (calmo) return;

  /* ---------- botões que chegam perto do mouse ---------- */
  if (fino) {
    var bots = todos('.botao, .marca'), mx = 0, my = 0, ped = false;
    addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; if (!ped) { ped = true; requestAnimationFrame(function () { ped = false; bots.forEach(function (b) { if (!b.offsetWidth) return; var r = b.getBoundingClientRect(), tx = b._x || 0, ty = b._y || 0, x = mx - (r.left - tx + r.width / 2), y = my - (r.top - ty + r.height / 2), perto = Math.abs(x) < r.width / 2 + 34 && Math.abs(y) < r.height / 2 + 34; if (perto) { b._x = x * .22; b._y = y * .3; b.style.transform = 'translate(' + b._x + 'px,' + b._y + 'px)'; } else if (b._x || b._y) { b._x = b._y = 0; b.style.transform = ''; } }); }); } }, { passive: true });
    d.addEventListener('mousemove', function (e) { var j = e.target.closest && e.target.closest('.janela'); if (!j) return; var r = j.getBoundingClientRect(); j.style.setProperty('--mx', e.clientX - r.left + 'px'); j.style.setProperty('--my', e.clientY - r.top + 'px'); }, { passive: true });
  }

  /* ---------- terminal acompanha a rolagem de leve ---------- */
  (function () { var t = $('.terminal'), p = false; setTimeout(function () { t.style.animation = 'none'; addEventListener('scroll', function () { if (p || scrollY > innerHeight || innerWidth < 900) return; p = true; requestAnimationFrame(function () { p = false; t.style.transform = 'translateY(' + scrollY * .09 + 'px)'; }); }, { passive: true }); }, 1400); })();

  /* ---------- entradas ao rolar ---------- */
  var DE = { sobe: ['translateY(34px)', 750], esq: ['translateX(-44px)', 850], dir: ['translateX(56px)', 900], zoom: ['translateY(30px) scale(.965)', 950] };
  function marca(sel, tipo, passo) { todos(sel).forEach(function (e, i) { if (e.dataset.e) return; e.dataset.e = tipo; e._d = passo ? i % passo[0] * passo[1] : 0; }); }
  marca('.sobre-abre h2, .cab h2, .contato h2, .neg-abre h3, .fases-cab h4', 'sobe'); marca('.sobre-abre div>p, .cab p, .neg-abre p, .fases-cab p', 'sobe', [2, 90]); marca('.teclado', 'esq'); marca('.teclado-caixa p', 'sobe'); marca('.sobre .duas h3', 'sobe', [2, 80]);
  todos('.tabela').forEach(function (t) { todos(':scope>div', t).forEach(function (x, i) { x.dataset.e = 'sobe'; x._d = i * 70; x.classList.add('tr'); }); }); todos('.tem>div').forEach(function (x, i) { x.dataset.e = 'sobe'; x._d = i * 80; x.classList.add('tr'); }); todos('.contato li').forEach(function (x, i) { x.dataset.e = 'esq'; x._d = i * 90; x.classList.add('tr'); });
  marca('.asp-abre .texto', 'esq'); marca('.fases button', 'sobe', [2, 110]); marca('.palco3d', 'zoom'); marca('.proj .texto>*', 'esq', [5, 60]); marca('.proj>.janela', 'dir'); marca('.site', 'zoom', [2, 130]); marca('.moldura', 'esq'); marca('.mesa-x>.janela', 'dir');
  var CH = {
    'g-par': function (s) { var c = s.querySelector('.curva'), l = c.getTotalLength(); c.animate([{ strokeDasharray: l + ' ' + l, strokeDashoffset: l }, { strokeDasharray: l + ' ' + l, strokeDashoffset: 0 }], { duration: 1500, delay: 350, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'backwards' }); },
    'g-sp': function (s) { todos('circle', s).forEach(function (c) { c.animate([{ transform: 'translateY(26px)', opacity: 0 }, { transform: 'none' }], { duration: 650, delay: 300 + (+c.getAttribute('cx')) * 1.5, easing: MOLA, fill: 'backwards' }); }); },
    fila: function (s) { todos('li', s).forEach(function (c, i) { c.animate([{ transform: 'translateX(26px)', opacity: 0 }, { transform: 'none' }], { duration: 600, delay: 350 + i * 85, easing: MOLA, fill: 'backwards' }); }); },
    tab: function (s) { todos('.pc:not([hidden])', s).forEach(function (c, i) { c.animate([{ transform: 'translateY(-70%)', opacity: 0 }, { transform: 'translateY(4%)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 620, delay: 250 + (i % 8) * 45 + (i >> 3) * 90, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'backwards' }); }); },
    teclado: function (s) { s.escrever(); }
  };
  var ob = new IntersectionObserver(function (es) {
    es.forEach(function (x) {
      if (!x.isIntersecting && x.boundingClientRect.top > 0) return; var e = x.target, passou = x.boundingClientRect.bottom < 0; ob.unobserve(e); var t = e.dataset.e; if (t) {
        e.removeAttribute('data-e'); if (!passou) { var k = DE[t]; e.animate([{ opacity: 0, transform: k[0] }, { opacity: 1, transform: 'none' }], { duration: k[1], delay: e._d || 0, easing: MOLA, fill: 'backwards' }); if (e.classList.contains('tr')) e.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 1000, delay: e._d || 0, easing: MOLA, fill: 'backwards', pseudoElement: '::before' }); }
      } if (CH[e.id] && !passou) CH[e.id](e);
    });
  }, { rootMargin: '0px 0px -9% 0px', threshold: .01 });
  todos('[data-e]').forEach(function (e) { ob.observe(e); }); Object.keys(CH).forEach(function (i) { var e = d.getElementById(i); if (e && !e.dataset.e) ob.observe(e); });

  /* ---------- trocar de aba também desliza ---------- */
  d.addEventListener('click', function (e) { var b = e.target.closest('[data-aba],[data-fase]'); if (!b) return; var v = $('.vista:not([hidden])'); if (v) v.lastElementChild.animate([{ opacity: 0, transform: 'translateX(26px)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: MOLA }); });
})();
