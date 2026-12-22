/* site.js: a rolagem conduz a partida, e cada projeto tem algo para mexer. */
(function () {
  'use strict';
  var d = document, raiz = d.documentElement, T = window.Tabuleiro;
  function $(s) { return d.querySelector(s); }
  function no(t, a, p, txt) { var e = d.createElementNS('http://www.w3.org/2000/svg', t); for (var k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; p.appendChild(e); return e; }
  function br(n, c) { return n.toFixed(c).replace('.', ','); }
  var calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (!T) raiz.classList.add('sem3d');

  /* ---------- partida ---------- */
  var secs = [].slice.call(d.querySelectorAll('[data-meio]')).map(function (e) { return { el: e, meio: +e.dataset.meio, cam: JSON.parse(e.dataset.cam) }; }), atual = -1;
  var barra = $('#material i'), saldo = $('#saldo'), sumula = $('#sumula'), ultimo = -1;
  function estreita() { return innerWidth <= 820; }
  function rolar() {
    if (!T) return; var meia = estreita() ? innerHeight * 0.74 : innerHeight * 0.5, i = 0, r = secs.map(function (s) { return s.el.getBoundingClientRect(); });
    for (var k = 0; k < secs.length; k++) if (r[k].top <= meia) i = k;
    var a = secs[i], b = secs[i + 1], u = 0;
    // os lances entre dois projetos acontecem no fim de cada seção
    if (b) { var falta = r[i + 1].top - meia, janela = Math.min(r[i].height * 0.42, innerHeight * 0.6); u = Math.max(0, Math.min(1, 1 - falta / janela)); }
    T.ir(a.meio + (b ? (b.meio - a.meio) * u : 0));
    if (i !== atual) { atual = i; aplicar(); }
  }
  function aplicar() {
    var c = Object.assign({}, secs[atual].cam); if (estreita()) { c.dx = 0; c.dy = 0.02; c.dist *= 0.78; c.altura = Math.max(c.altura, 0.42); }
    T.camera(c); var id = secs[atual].el.id; T.vez(id === 'final' || id === 'contato', fala);
  }
  if (T) {
    T.aoMudar(function (t) {
      var n = Math.round(t); if (n === ultimo) return; ultimo = n; var m = PARTIDA.material[n], fim = n === PARTIDA.lances.length;
      barra.style.height = fim ? '100%' : Math.max(4, Math.min(96, 50 + m * 3)) + '%'; saldo.textContent = fim ? 'Mate' : 'Material ' + (m > 0 ? '+' + m : m < 0 ? '−' + -m : '0');
      sumula.textContent = ''; var de = Math.max(0, n - 4);
      for (var i = de; i < n; i++) { var li = d.createElement('li'); li.textContent = (i % 2 ? '' : (i / 2 + 1) + '. ') + PARTIDA.lances[i][2]; if (i === n - 1) li.className = 'agora'; sumula.appendChild(li); }
    });
    addEventListener('scroll', rolar, { passive: true }); addEventListener('resize', function () { atual = -1; rolar(); }); rolar();
  }
  var diz = $('#m-diz'), ver = $('#ver'), NOMES = { K: 'o rei', P: 'um peão', B: 'um bispo', N: 'um cavalo' };
  function fala(o, t) {
    if (o === 'pegou') diz.textContent = 'Torre na mão. Para onde ela vai?';
    if (o === 'soltou') diz.textContent = 'Toque na peça e depois na casa.';
    if (o === 'outra') diz.textContent = 'Com ' + (NOMES[t] || 'essa peça') + ' não dá mate. Procure a peça mais forte.';
    if (o === 'errou') diz.textContent = 'Aí não é mate. O rei preto está em e8, sem casa para fugir.';
    if (o === 'mate') { diz.textContent = '17. Td8#. Sobraram uma torre e um bispo, e foi o bastante.'; $('#c-titulo').textContent = 'Xeque-mate'; raiz.classList.add('mate'); ver.textContent = 'Ir para o contato'; }
  }
  ver.addEventListener('click', function () { if (raiz.classList.contains('mate') || !T) $('#contato').scrollIntoView({ behavior: calmo ? 'auto' : 'smooth' }); else T.mate(); });

  /* ---------- parábola ---------- */
  (function () {
    var s = $('#parabola svg'), e = $('#p-a'), X = 200, Y = 125, u = 26;
    for (var i = -7; i <= 7; i++) no('path', { d: 'M' + (X + i * u) + ' 0V250', 'class': 'eixo', 'stroke-opacity': i ? .12 : .6 }, s);
    for (i = -4; i <= 4; i++) no('path', { d: 'M0 ' + (Y + i * u) + 'H400', 'class': 'eixo', 'stroke-opacity': i ? .12 : .6 }, s);
    var c = no('path', { 'class': 'curva' }, s); no('rect', { x: X - 6, y: Y - 6, width: 12, height: 12, 'class': 'vert' }, s);
    function des() {
      var a = +e.value, p = ''; for (var x = -7.7; x <= 7.7; x += .15) { var y = Y - a * x * x * u; if (y > -400 && y < 650) p += (p ? 'L' : 'M') + (X + x * u).toFixed(1) + ' ' + y.toFixed(1); }
      c.setAttribute('d', p); $('#p-eq').textContent = br(a, 1).replace('-', '−'); $('#p-diz').textContent = a === 0 ? 'Com a igual a zero, deixa de ser parábola e vira uma reta.' : a > 0 ? 'Positivo, abre para cima. O vértice é o ponto mais baixo.' : 'Negativo, abre para baixo. O vértice é o ponto mais alto.';
    }
    e.addEventListener('input', des); des();
  })();

  /* ---------- jogos do São Paulo ---------- */
  (function () {
    var s = $('#jogos svg'), J = window.JOGOS || [], fala = $('#j-diz'), P = {}, NOME = { V: 'Vitória', E: 'Empate', D: 'Derrota' }, sel = null;
    function px(v) { return 34 + (v - 22) / 60 * 474; } function py(v) { return 288 - v / 5 * 270; }
    [30, 40, 50, 60, 70, 80].forEach(function (v) { no('path', { d: 'M' + px(v) + ' 14V288', 'class': 'eixo', 'stroke-opacity': .14 }, s); no('text', { x: px(v), y: 306, 'text-anchor': 'middle' }, s, v + '%'); });
    [0, 1, 2, 3, 4].forEach(function (v) { no('path', { d: 'M34 ' + py(v) + 'H508', 'class': 'eixo', 'stroke-opacity': v ? .14 : .6 }, s); no('text', { x: 24, y: py(v) + 5, 'text-anchor': 'end' }, s, v); });
    no('text', { x: 508, y: 326, 'text-anchor': 'end' }, s, 'Posse de bola'); no('text', { x: 40, y: 12 }, s, 'Gols esperados (xG)');
    var med = no('path', { 'class': 'med', d: '' }, s);
    var pts = J.map(function (j, i) {
      var c = no('circle', { cx: px(j[6]), cy: py(j[7]), r: 6.5, 'class': j[5] }, s); (P[j[5]] = P[j[5]] || []).push(j);
      function mostra() { if (sel) sel.classList.remove('sel'); sel = c; c.classList.add('sel'); fala.textContent = NOME[j[5]] + ' contra ' + j[1] + ', ' + j[3] + ' a ' + j[4] + (j[2] ? ', em casa' : ', fora') + ', em ' + j[0] + '. Posse de ' + j[6] + '%, xG de ' + br(j[7], 2) + '.'; }
      c.addEventListener('mouseenter', mostra); c.addEventListener('click', mostra); return c;
    });
    function mediana(l, k) { var v = l.map(function (j) { return j[k]; }).sort(function (a, b) { return a - b; }), m = v.length >> 1; return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; }
    function filtra(r) {
      pts.forEach(function (c, i) { c.classList.toggle('off', !!r && J[i][5] !== r); }); if (sel) sel.classList.remove('sel');
      [].forEach.call(d.querySelectorAll('.filtro button'), function (b) { b.setAttribute('aria-pressed', b.dataset.r === r); });
      if (!r) { med.setAttribute('d', ''); fala.textContent = 'Branco é vitória, vermelho é derrota, contorno é empate. Toque num jogo.'; return; }
      var x = mediana(P[r], 6), y = mediana(P[r], 7); med.setAttribute('d', 'M' + px(x) + ' 14V288M34 ' + py(y) + 'H508');
      fala.textContent = P[r].length + { V: ' vitórias', E: ' empates', D: ' derrotas' }[r] + '. No meio do grupo, posse de ' + br(x, x % 1 ? 1 : 0) + '% e xG de ' + br(y, 2) + '.';
    }
    $('.filtro').addEventListener('click', function (e) { if (e.target.dataset.r !== undefined) filtra(e.target.dataset.r); }); filtra('');
  })();

  /* ---------- encostar a chave ---------- */
  (function () {
    var b = $('#encostar'), cx = $('#chave'), anel = $('.anel'), t0 = 0, id = 0, u = 0, seg = false, ok = false, f = $('#c-diz');
    function passo(t) { var dt = t && t0 ? Math.min(.2, (t - t0) / 1000) : .016; t0 = t || 0; u = Math.max(0, Math.min(1, u + dt * (seg ? 1.2 : -3))); anel.style.strokeDashoffset = 339.3 * (1 - u); if (u >= 1 && !ok) { ok = true; seg = false; cx.classList.add('ok'); b.lastElementChild.textContent = 'Encostar de novo'; f.textContent = 'Acesso liberado. Simulação, nada foi enviado.'; return; } if (seg || u > 0) id = requestAnimationFrame(passo); }
    function ini() { if (ok) { ok = false; u = 0; cx.classList.remove('ok'); b.lastElementChild.textContent = 'Segure para encostar a chave'; f.textContent = 'Acesso bloqueado. Simulação, nada é enviado.'; } seg = true; cancelAnimationFrame(id); passo(); }
    function fim() { seg = false; }
    b.addEventListener('pointerdown', ini); ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach(function (n) { b.addEventListener(n, fim); });
    b.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); ini(); } }); b.addEventListener('keyup', fim); b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  })();
})();
