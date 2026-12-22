/* movimento.js: menu que acompanha, botões que chegam perto do mouse, entradas ao rolar e vitrine. */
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

  /* ---------- vitrine: um site por vez. Ele passa pelas quatro telas, volta ao começo e só então chama o outro ---------- */
  (function () {
    var V = $('.vitrine'), S = todos('.site'), vez = 0, q = 0, id = 0, vis = false, preso = false, lado = function () { return innerWidth > 900; };
    S.forEach(function (s) { var p = d.createElement('span'); p.className = 'passos'; p.setAttribute('aria-hidden', 'true'); for (var i = 0; i < 4; i++) p.appendChild(d.createElement('i')); s.querySelector('.nav-janela').appendChild(p); });
    if (calmo) return; V.classList.add('viva');
    function pinta() { S.forEach(function (s, i) { var eu = i === vez; s.classList.toggle('vez', eu); s.style.setProperty('--q', eu ? q : 0); todos('.passos i', s).forEach(function (t, k) { t.className = eu && k < q ? 'foi' : ''; if (eu && k === q && vis) { t.offsetWidth; t.className = 'vai'; } }); }); }
    function anda() { if (q < 3) q++; else { q = 0; if (!preso && lado()) vez = 1 - vez; } pinta(); } function liga() { clearInterval(id); if (vis) id = setInterval(anda, 2800); }
    function troca(i, p) { preso = p; if (i !== vez) { vez = i; q = 0; pinta(); liga(); } } pinta();
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; pinta(); liga(); }, { threshold: .15 }).observe(V);
    S.forEach(function (s, i) { if (fino) { s.addEventListener('mouseenter', function () { troca(i, true); }); s.addEventListener('mouseleave', function () { preso = false; }); } s.addEventListener('focus', function () { troca(i, true); }); s.addEventListener('blur', function () { preso = false; });
      if (fino) { var j = s.querySelector('.nav-janela'); s.addEventListener('mousemove', function (e) { var b = j.getBoundingClientRect(); j.style.setProperty('--ry', ((e.clientX - b.left) / b.width - .5) * 7 + 'deg'); j.style.setProperty('--rx', (.5 - (e.clientY - b.top) / b.height) * 5 + 'deg'); }); s.addEventListener('mouseleave', function () { j.style.removeProperty('--rx'); j.style.removeProperty('--ry'); }); } });
    // no celular eles ficam um embaixo do outro: quem está mais perto do meio da tela é o da vez
    addEventListener('scroll', function () { if (!vis || lado()) return; var m = S.map(function (s) { var b = s.getBoundingClientRect(); return Math.abs((b.top + b.bottom) / 2 - innerHeight / 2); }); troca(m[0] <= m[1] ? 0 : 1, false); }, { passive: true });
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
  marca('.sobre-abre h2, .cab h2, .contato h2, .neg-abre h3', 'sobe'); marca('.sobre-abre div>p, .cab p, .neg-abre p', 'sobe', [2, 90]); marca('.sobre .duas h3', 'sobe', [2, 80]);
  todos('.tabela').forEach(function (t) { todos(':scope>div', t).forEach(function (x, i) { x.dataset.e = 'sobe'; x._d = i * 70; x.classList.add('tr'); }); }); todos('.tem>div').forEach(function (x, i) { x.dataset.e = 'sobe'; x._d = i * 80; x.classList.add('tr'); }); todos('.contato li').forEach(function (x, i) { x.dataset.e = 'esq'; x._d = i * 90; x.classList.add('tr'); });
  marca('.asp-abre .texto', 'esq'); marca('.palco3d', 'zoom'); marca('.proj .texto>*', 'esq', [5, 60]); marca('.proj>.janela', 'dir'); marca('.site', 'zoom', [2, 130]); marca('.moldura', 'esq'); marca('.mesa-x>.janela', 'dir');
  var CH = {
    'g-par': function (s) { var c = s.querySelector('.curva'), l = c.getTotalLength(); c.animate([{ strokeDasharray: l + ' ' + l, strokeDashoffset: l }, { strokeDasharray: l + ' ' + l, strokeDashoffset: 0 }], { duration: 1500, delay: 350, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'backwards' }); },
    'g-sp': function (s) { todos('circle', s).forEach(function (c) { c.animate([{ transform: 'translateY(26px)', opacity: 0 }, { transform: 'none' }], { duration: 650, delay: 300 + (+c.getAttribute('cx')) * 1.5, easing: MOLA, fill: 'backwards' }); }); },
    fila: function (s) { todos('li', s).forEach(function (c, i) { c.animate([{ transform: 'translateX(26px)', opacity: 0 }, { transform: 'none' }], { duration: 600, delay: 350 + i * 85, easing: MOLA, fill: 'backwards' }); }); },
    tab: function (s) { todos('.pc:not([hidden])', s).forEach(function (c, i) { c.animate([{ transform: 'translateY(-70%)', opacity: 0 }, { transform: 'translateY(4%)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 620, delay: 250 + (i % 8) * 45 + (i >> 3) * 90, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'backwards' }); }); }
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
