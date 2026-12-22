/* site.js: terminal, valores vivos do código e a partida de xadrez (carregada só quando a pessoa chega perto). */
(function () {
  'use strict';
  var d = document, calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function $(s) { return d.querySelector(s); }
  function no(t, a, p, txt) { var e = d.createElementNS('http://www.w3.org/2000/svg', t); for (var k in a) e.setAttribute(k, a[k]); if (txt !== undefined) e.textContent = txt; p.appendChild(e); return e; }
  function vai(s) { $(s).scrollIntoView({ behavior: calmo ? 'auto' : 'smooth' }); }

  /* ---------- menu ---------- */
  var links = [].slice.call(d.querySelectorAll('.topo nav a')), alvos = links.map(function (a) { return $(a.getAttribute('href')); });
  function marcar() { var i = -1; alvos.forEach(function (e, k) { if (e.getBoundingClientRect().top < innerHeight * .4) i = k; }); links.forEach(function (a, k) { a.classList.toggle('aqui', k === i); if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }
  addEventListener('scroll', marcar, { passive: true }); marcar();

  /* ---------- direction.ts: digita linha por linha e troca o próximo objetivo ---------- */
  (function () {
    if (calmo) return;
    var caixa = $('.linhas'), nos = [], w = d.createTreeWalker(caixa, 4), n, cur = $('.cursor'), t0 = null;
    while ((n = w.nextNode())) if (n.parentNode.parentNode !== d && !cur.contains(n) && n.parentNode !== caixa) nos.push([n, n.data]);
    var tot = nos.reduce(function (s, x) { return s + x[1].length; }, 0);
    caixa.setAttribute('role', 'img'); caixa.setAttribute('aria-label', 'Código direction.ts, com foco em IA e automação, build and learn, Guarulhos, SP');
    nos.forEach(function (x) { x[0].data = ''; });
    requestAnimationFrame(function passo(t) {
      t0 = t0 || t; var q = Math.max(0, Math.min(tot, Math.floor((t - t0 - 250) / 22))), r = q, ult = null;
      nos.forEach(function (x) { var k = Math.max(0, Math.min(x[1].length, r)); x[0].data = x[1].slice(0, k); if (k) ult = x[0]; r -= x[1].length; });
      if (ult) { var l = ult.parentNode; while (l.parentNode !== caixa) l = l.parentNode; if (cur.parentNode !== l || cur.nextSibling) l.appendChild(cur); }
      if (q < tot) requestAnimationFrame(passo);
    });
    var F = ['Transformar dados em soluções', 'Automatizar processos repetitivos', 'Aprender um pouco mais todo dia'], i = 0, e = $('#ciclo');
    setInterval(function () { e.style.opacity = 0; setTimeout(function () { i = (i + 1) % F.length; e.textContent = F[i]; e.style.opacity = 1; }, 320); }, 3800);
  })();

  /* ---------- parábola ---------- */
  (function () {
    var s = $('#g-par'), t = $('#t-a'), diz = $('#t-a-diz'), a = .5, X = 260, Y = 120, u = 26, i;
    for (i = -10; i <= 10; i++) no('path', { d: 'M' + (X + i * u) + ' 0V240', 'class': 'eixo' + (i ? '' : ' z') }, s); for (i = -4; i <= 4; i++) no('path', { d: 'M0 ' + (Y + i * u) + 'H520', 'class': 'eixo' + (i ? '' : ' z') }, s);
    var c = no('path', { 'class': 'curva' }, s); no('circle', { cx: X, cy: Y, r: 5, 'class': 'vert' }, s);
    function por(v) {
      a = Math.round(Math.max(-2, Math.min(2, v)) * 10) / 10 || 0; var p = ''; for (var x = -10; x <= 10; x += .1) { var y = Y - a * x * x * u; if (y > -300 && y < 540) p += (p ? 'L' : 'M') + (X + x * u).toFixed(1) + ' ' + y.toFixed(1); }
      c.setAttribute('d', p); t.textContent = a.toFixed(1); t.setAttribute('aria-valuenow', a); diz.textContent = a === 0 ? '// vira uma reta' : a > 0 ? '// abre para cima' : '// abre para baixo';
    }
    var ini = null; t.addEventListener('pointerdown', function (e) { ini = [e.clientX, a]; t.setPointerCapture(e.pointerId); }); t.addEventListener('pointermove', function (e) { if (ini) por(ini[1] + (e.clientX - ini[0]) / 55); });
    ['pointerup', 'pointercancel'].forEach(function (k) { t.addEventListener(k, function (e) { if (ini && k === 'pointerup' && Math.abs(e.clientX - ini[0]) < 4) por(a >= 2 ? -2 : a + .5); ini = null; }); });
    t.addEventListener('keydown', function (e) { var k = { ArrowRight: .1, ArrowUp: .1, ArrowLeft: -.1, ArrowDown: -.1 }[e.key]; if (k) { e.preventDefault(); por(a + k); } }); por(.5);
  })();

  /* ---------- São Paulo ---------- */
  (function () {
    var s = $('#g-sp'), J = window.JOGOS || [], t = $('#t-r'), o = $('#t-r-diz'), l = $('#sp-diz'), ord = ['V', 'E', 'D'], k = 0, sel = null, NOME = { V: 'Vitória', E: 'Empate', D: 'Derrota' }, PL = { V: 'vitórias', E: 'empates', D: 'derrotas' };
    function px(v) { return 40 + (v - 22) / 60 * 466; } function py(v) { return 254 - v / 5 * 232; }
    [30, 40, 50, 60, 70, 80].forEach(function (v) { no('path', { d: 'M' + px(v) + ' 22V254', 'class': 'eixo' }, s); no('text', { x: px(v), y: 274, 'text-anchor': 'middle' }, s, v + '%'); }); [0, 1, 2, 3, 4].forEach(function (v) { no('path', { d: 'M40 ' + py(v) + 'H506', 'class': 'eixo' + (v ? '' : ' z') }, s); no('text', { x: 30, y: py(v) + 5, 'text-anchor': 'end' }, s, v); });
    no('text', { x: 506, y: 295, 'text-anchor': 'end' }, s, 'posse de bola'); no('text', { x: 40, y: 13 }, s, 'xG, gols esperados'); var med = no('path', { 'class': 'med' }, s);
    var pts = J.map(function (j) { var c = no('circle', { cx: px(j[6]), cy: py(j[7]), r: 6.5 }, s); function m() { if (sel) sel.classList.remove('sel'); sel = c; c.classList.add('sel'); l.textContent = NOME[j[5]] + ' contra ' + j[1] + ', ' + j[3] + ' a ' + j[4] + ', em ' + j[0] + '. Posse de ' + j[6] + '%, xG de ' + j[7].toFixed(2).replace('.', ',') + '.'; } c.addEventListener('mouseenter', m); c.addEventListener('click', m); return c; });
    function mediana(v) { v.sort(function (a, b) { return a - b; }); var m = v.length >> 1; return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; }
    function por() {
      var r = ord[k], g = J.filter(function (j) { return j[5] === r; }), x = mediana(g.map(function (j) { return j[6]; })), y = mediana(g.map(function (j) { return j[7]; })); t.textContent = '"' + r + '"';
      pts.forEach(function (c, i) { var fora = J[i][5] !== r; c.classList.toggle('off', fora); if (!fora) s.appendChild(c); }); s.appendChild(med); med.setAttribute('d', 'M' + px(x) + ' 22V254M40 ' + py(y) + 'H506'); if (sel) sel.classList.remove('sel');
      o.textContent = 'posse    ' + x.toFixed(1) + '\nxg       ' + y.toFixed(2); l.textContent = g.length + ' ' + PL[r] + ' em destaque. As linhas marcam as medianas. Toque num ponto para ver o jogo.';
    }
    t.addEventListener('click', function () { k = (k + 1) % 3; por(); }); por();
  })();

  /* ---------- fila de revisão, com dados de exemplo ---------- */
  (function () {
    var A = [['Funções', 4], ['Genética', 3], ['Termologia', 2], ['Crase', 2], ['Óptica', 1]], t = $('#t-m'), m = 2, ul = $('#fila');
    function por() { t.textContent = m; ul.textContent = ''; var n = 0; A.forEach(function (a) { var li = d.createElement('li'), s = a[1] >= m; if (s) { n++; li.className = 'sim'; } li.appendChild(d.createTextNode(a[0])); var q = d.createElement('span'); q.textContent = a[1] + (a[1] > 1 ? ' erros' : ' erro'); li.appendChild(q); var e = d.createElement('em'); e.textContent = s ? 'na fila' : 'fora'; li.appendChild(e); ul.appendChild(li); }); $('#m-diz').textContent = n + ' de 5 assuntos para revisar. Dados de exemplo.'; }
    t.addEventListener('click', function () { m = m % 4 + 1; por(); }); por();
  })();

  /* ---------- móveis ---------- */
  (function () {
    var M = [['aparador', 'nogueira', 190, 85, 'Aparador'], ['mesa', 'freijó', 220, 75, 'Mesa de jantar'], ['estante', 'nogueira', 180, 210, 'Estante'], ['escrivaninha', 'carvalho', 140, 75, 'Escrivaninha'], ['cama', 'nogueira', 160, 105, 'Cama'], ['centro', 'carvalho', 110, 35, 'Mesa de centro']], i = 0, img = $('#movel');
    $('#t-t').addEventListener('click', function () { i = (i + 1) % M.length; var m = M[i]; this.textContent = '"' + m[0] + '"'; $('#t-w').textContent = '"' + m[1] + '"'; $('#t-c').textContent = m[2]; $('#t-h').textContent = m[3]; img.src = 'midia/' + m[0] + '.webp'; img.alt = m[4] + ' em 3D'; new Image().src = 'midia/' + M[(i + 1) % M.length][0] + '.webp'; });
  })();
})();
