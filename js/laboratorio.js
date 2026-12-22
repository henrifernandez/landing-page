/* laboratorio.js: quatro experimentos do Laboratório Vestibular. As contas vêm do projeto (js/lab-contas.js); aqui fica só o desenho. */
(function () {
  'use strict';
  var d = document, L = window.LAB, cv = d.getElementById('lab-tela'); if (!cv || !L) return;
  var c = cv.getContext('2d'), palco = cv.parentNode, abas = d.getElementById('lab-abas'), ctl = d.getElementById('lab-ctl'), tit = d.getElementById('lab-tit'), diz = d.getElementById('lab-diz');
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, W = 0, H = 0, atual = null, mexeu = false, vendo = false, rodando = false, antes = 0, T = 0, TAU = Math.PI * 2;
  var FONTE = '"Schibsted Grotesk",system-ui,sans-serif';
  function lim(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) { return a + (b - a) * t; }
  function num(v, n) { return v.toFixed(n).replace('.', ','); }
  function fala(a, b) { if (tit.textContent !== a) tit.textContent = a; if (diz.textContent !== b) diz.textContent = b; }
  function el(t, cl, txt) { var e = d.createElement(t); if (cl) e.className = cl; if (txt) e.textContent = txt; return e; }
  function faixa(nome, min, max, passo, v, fn) {
    var l = el('label', 'lab-faixa'), s = el('span', '', nome), o = el('output'), r = el('input'); r.type = 'range'; r.min = min; r.max = max; r.step = passo; s.appendChild(o); l.appendChild(s); l.appendChild(r); ctl.appendChild(l);
    function por(x, txt) { r.value = x; o.textContent = txt; r.setAttribute('aria-valuetext', txt); r.style.setProperty('--p', (x - min) / (max - min) * 100 + '%'); }
    r.addEventListener('input', function () { mexeu = true; fn(+r.value); acorda(); }); return por;
  }
  function chips(lista, fn, marca) {
    var g = el('div', 'lab-chips'), bs = lista.map(function (t, i) { var b = el('button', '', t); b.type = 'button'; b.addEventListener('click', function () { mexeu = true; if (marca) liga(i); fn(i); acorda(); }); g.appendChild(b); return b; }); ctl.appendChild(g);
    function liga(i) { bs.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i); }); } return liga;
  }
  function texto(t, x, y, cor, tam, al, peso) { c.font = (peso || 500) + ' ' + (tam || 14) + 'px ' + FONTE; c.fillStyle = cor; c.textAlign = al || 'left'; c.fillText(t, x, y); }
  function grad(y0, y1, cores) { var g = c.createLinearGradient(0, y0, 0, y1); cores.forEach(function (k) { g.addColorStop(k[0], k[1]); }); return g; }
  function sorteio(n) { var s = Math.sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); }
  function ceu(ate) { c.fillStyle = grad(0, ate, [[0, '#070C18'], [1, '#1B2E57']]); c.fillRect(0, 0, W, H); for (var i = 0; i < 46; i++) { c.globalAlpha = .15 + .5 * sorteio(i + 9) * (.7 + .3 * Math.sin(T * 1.3 + i)); c.fillStyle = '#DCE8FF'; c.beginPath(); c.arc(sorteio(i) * W, sorteio(i + 60) * ate * .8, .5 + sorteio(i + 20) * .8, 0, TAU); c.fill(); } c.globalAlpha = 1; }

  /* ---------- geografia: placas ---------- */
  var geo = (function () {
    var TIPO = [['colisao', 'Montanha'], ['subducao-continental', 'Vulcão'], ['rifte', 'Novo oceano']], k = 0, p = 0, alvo = 1, volta = 0, por, liga, fumo = [];
    var F = {
      colisao: ['Dois continentes batem de frente', ['Eles são leves demais para afundar. A crosta começa a dobrar.', 'A crosta sobe e também cresce para baixo, como uma raiz.', 'Assim nasceram montanhas como o Himalaia, quase sem vulcões.']],
      'subducao-continental': ['A placa do mar afunda sob o continente', ['Ela é mais densa, então começa a descer.', 'Os pontos claros são terremotos, cada vez mais fundos.', 'Lá embaixo a rocha derrete e sobe. É assim nos Andes.']],
      rifte: ['O continente está se abrindo', ['As duas metades se afastam e a crosta afina.', 'O meio afunda e vira um vale, com vulcões nas bordas.', 'O mar entra pela fenda. O leste da África está nesse caminho.']]
    };
    var COR = { lito: ['#33415F', '#28344F'], continental: ['#A9B6D3', '#5D6C90'], oceanica: ['#5A70A6', '#33456F'], nova: ['#7C9BE0', '#4A66A6'], magma: ['#FFB067', '#F0673A'], sedimento: ['#C6B691', '#A59470'] };
    function poli(pts) { c.beginPath(); pts.forEach(function (q, i) { if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); }
    return {
      abre: function () { liga = chips(TIPO.map(function (t) { return t[1]; }), function (i) { k = i; p = 0; alvo = 1; volta = 0; fumo = []; }, true); liga(k); por = faixa('Tempo', 0, 100, 1, 0, function (v) { p = v / 100; alvo = p; }); },
      passo: function (dt) {
        if (calmo && !mexeu) p = alvo; if (p < alvo) p = Math.min(alvo, p + dt / 6.5); if (!mexeu && p >= 1 && (volta += dt) > 3.2) { k = (k + 1) % 3; liga(k); p = 0; volta = 0; fumo = []; }
        por(Math.round(p * 100), p < .02 ? 'início' : 'milhões de anos'); var f = F[TIPO[k][0]]; fala(f[0], f[1][p < .34 ? 0 : p < .78 ? 1 : 2]);
        var C = L.cenaDoLimite(TIPO[k][0], .02 + p * .98), s = Math.max(W / 640, H * .8 / 300), topo = H - 300 * s, treme = k < 2 && p < alvo ? Math.sin(T * 47) * .7 : 0;
        ceu(topo + 110 * s);
        c.save(); c.translate(W / 2 - (k === 1 ? 336 : 320) * s + treme, topo); c.scale(s, s);
        c.fillStyle = grad(100, 300, [[0, '#2A1B2E'], [.55, '#5B2A2C'], [1, '#A84A2E']]); c.fillRect(-60, 100, 760, 220);
        for (var i = 0; i < 7; i++) { var bx = 40 + i * 95 + Math.sin(T * .3 + i * 2) * 22, by = 286 + Math.sin(T * .4 + i) * 8, g = c.createRadialGradient(bx, by, 0, bx, by, 62); g.addColorStop(0, 'rgba(255,146,84,.28)'); g.addColorStop(1, 'rgba(255,146,84,0)'); c.fillStyle = g; c.fillRect(bx - 62, by - 62, 124, 124); }
        C.formas.filter(function (f) { return f.cor !== 'agua'; }).forEach(function (f) { var k2 = COR[f.cor], ys = f.pontos.map(function (q) { return q[1]; }); poli(f.pontos); c.closePath(); c.fillStyle = grad(Math.min.apply(0, ys), Math.max.apply(0, ys), [[0, k2[0]], [1, k2[1]]]); if (f.cor === 'magma') { c.shadowColor = '#FF8A4C'; c.shadowBlur = 18; } c.fill(); c.shadowBlur = 0; });
        // neve no alto da cordilheira
        if (k === 0) { var m = C.formas.filter(function (f) { return f.id === 'montanha'; })[0], cr = m.pontos.slice(0, 49), n = lim((p - .35) * 1.9, 0, 1); if (n > 0) { c.save(); poli(m.pontos); c.closePath(); c.clip(); c.beginPath(); cr.forEach(function (q, i) { var y = q[1] - 2; if (i) c.lineTo(q[0], y); else c.moveTo(q[0], y); }); for (i = 48; i >= 0; i--) { var q = cr[i], fr = lim((52 - q[1]) / 34, 0, 1) * n; c.lineTo(q[0], q[1] + fr * (9 + 6 * Math.sin(i * 2.3))); } c.closePath(); c.fillStyle = '#F1F6FF'; c.fill(); c.restore(); } }
        c.lineJoin = c.lineCap = 'round'; C.linhas.forEach(function (l) { poli(l.pontos); c.strokeStyle = l.tipo === 'dobra' ? 'rgba(20,30,58,.42)' : 'rgba(12,20,42,.75)'; c.lineWidth = l.tipo === 'dobra' ? 1.6 : 1.9; c.stroke(); });
        C.formas.filter(function (f) { return f.cor === 'agua'; }).forEach(function (f) { poli(f.pontos); c.closePath(); c.fillStyle = 'rgba(74,142,255,.42)'; c.fill(); });
        C.vulcoes.forEach(function (v) { c.beginPath(); c.moveTo(v.x, v.base + 2); c.quadraticCurveTo(v.x + v.w * .34, v.base - v.h * .5, v.x + v.w * .42, v.base - v.h); c.lineTo(v.x + v.w * .58, v.base - v.h); c.quadraticCurveTo(v.x + v.w * .66, v.base - v.h * .5, v.x + v.w, v.base + 2); c.closePath(); c.fillStyle = grad(v.base - v.h, v.base, [[0, '#6D7DA3'], [1, '#A2B0CE']]); c.fill(); if (!calmo && fumo.length < 46 && Math.random() < .5) fumo.push({ x: v.x + v.w / 2, y: v.base - v.h, t: 0, a: Math.random() }); });
        c.shadowColor = '#FF8A4C'; c.shadowBlur = 12; C.camaras.forEach(function (m) { c.beginPath(); c.ellipse(m.x, m.y, m.rx, m.ry, 0, 0, TAU); c.fillStyle = '#FF9A57'; c.fill(); }); C.condutos.forEach(function (l) { poli(l); c.strokeStyle = '#FF9A57'; c.lineWidth = 3; c.stroke(); });
        C.gotas.forEach(function (q, i) { c.beginPath(); c.arc(q[0], q[1] - (T * 9 + i * 3) % 9, 2.6, 0, TAU); c.fillStyle = '#FFA868'; c.fill(); }); c.shadowBlur = 0;
        C.sismos.forEach(function (q, i) { var f = (T * .7 + i * .29) % 1; c.beginPath(); c.arc(q[0], q[1], 2, 0, TAU); c.fillStyle = '#FFF1D6'; c.fill(); if (calmo) return; c.beginPath(); c.arc(q[0], q[1], 2 + f * 12, 0, TAU); c.strokeStyle = 'rgba(255,241,214,' + (1 - f) * .75 + ')'; c.lineWidth = 1.2; c.stroke(); });
        fumo = fumo.filter(function (f) { f.t += dt / 2.6; f.y -= dt * 17; f.x += dt * (5 + f.a * 9); c.beginPath(); c.arc(f.x, f.y, 2 + f.t * 10, 0, TAU); c.fillStyle = 'rgba(196,208,232,' + (1 - f.t) * .2 + ')'; if (f.t < 1) c.fill(); return f.t < 1; });
        // setas das placas
        var ay = 62, da = (T * 14) % 14 * (calmo ? 0 : 1), sent = k === 2 ? -1 : 1, me = Math.min(270, W / s / 2 - 26); c.strokeStyle = '#DCE8FF'; c.lineWidth = 3.2; if (p < .97) [-1, 1].forEach(function (l) { var x = (k === 1 ? 336 : 320) + l * me - l * sent * da * .5; if (k === 1 && l < 0) x += 0; for (i = 0; i < 2; i++) { var xx = x - l * sent * i * 10; c.globalAlpha = .9 - i * .4; c.beginPath(); c.moveTo(xx + l * sent * 5, ay - 7); c.lineTo(xx - l * sent * 2, ay); c.lineTo(xx + l * sent * 5, ay + 7); c.stroke(); } }); c.globalAlpha = 1;
        c.restore(); return !calmo || p < alvo;
      }
    };
  })();

  /* ---------- física: lançamento com alvo ---------- */
  var fis = (function () {
    var ang = 38, v0 = 17, alvo = { x: 34, h: 5 }, bola = null, rast = [], velhos = [], faisca = [], espera = 1.2, msg = null, acertos = 0, por1, por2, mira = null, tiros = 0;
    var MUNDO = 46;
    function esc() { return (W - 40) / MUNDO; } function chao() { return H - Math.max(38, H * .13); } function px(x) { return 30 + x * esc(); } function py(y) { return chao() - y * esc(); }
    function rot() { por1(Math.round(ang), Math.round(ang) + '°'); por2(v0, num(v0, 1) + ' m/s'); }
    function lanca() { if (bola) return; if (rast.length) { velhos.push(rast); if (velhos.length > 3) velhos.shift(); } rast = []; tiros++; var r = L.pousoEm(v0, ang, alvo.h), s = L.pousoEm(v0, ang, 0), hit = !!r && Math.abs(r.x - alvo.x) < 1.9; bola = { t: 0, fim: hit ? r.t : s.t, hit: hit, x: hit ? r.x : s.x, r: r }; msg = null; }
    function novo() { var a; do { a = { x: 17 + Math.random() * 23, h: Math.round(1 + Math.random() * 7) }; } while (Math.abs(a.x - alvo.x) < 5); alvo = a; velhos = []; rast = []; msg = null; }
    function mirar(e) { var b = cv.getBoundingClientRect(), dx = e.clientX - b.left - px(0), dy = py(1.2) - (e.clientY - b.top); ang = lim(Math.atan2(dy, Math.max(4, dx)) * 180 / Math.PI, 5, 85); v0 = lim(Math.round(Math.hypot(dx, dy) / (W * .3) * 21 * 2) / 2, 8, 22); rot(); }
    function perto(e) { var b = cv.getBoundingClientRect(); return e.clientX - b.left < W * .42 && e.clientY - b.top > H * .3; }
    return {
      abre: function () { por1 = faixa('Ângulo', 5, 85, 1, ang, function (v) { ang = v; rot(); }); por2 = faixa('Velocidade', 8, 22, .5, v0, function (v) { v0 = v; rot(); }); var b = el('button', 'botao cheio lab-ir', 'Lançar'); b.type = 'button'; b.addEventListener('click', function () { if (!mexeu) { mexeu = true; } if (msg && msg.hit) novo(); lanca(); acorda(); }); ctl.appendChild(b); rot(); },
      aperta: function (e) { if (bola || !perto(e)) return false; mexeu = true; if (msg && msg.hit) novo(); mira = 1; mirar(e); return true; }, move: function (e) { if (mira) mirar(e); }, solta: function () { if (mira) { mira = null; lanca(); } },
      passo: function (dt) {
        var e = esc(), g = chao(), a = ang * Math.PI / 180;
        if (!mexeu && !bola && !calmo) { espera -= dt; if (espera < 0) { if (msg && msg.hit) { novo(); ang = 30 + Math.random() * 30; v0 = 15 + Math.round(Math.random() * 8) / 2; rot(); espera = 1; } else if (tiros % 3 === 2) { var melhor = 9; for (var q = 8; q <= 22; q += .5) for (var w = 35; w <= 70; w++) { var z = L.pousoEm(q, w, alvo.h); if (z && Math.abs(z.x - alvo.x) < melhor) { melhor = Math.abs(z.x - alvo.x); ang = w; v0 = q; } } rot(); lanca(); espera = 3; } else { ang = lim(ang + 6 - Math.random() * 3, 25, 62); v0 = lim(v0 + 1, 12, 21); rot(); lanca(); espera = 1.3; } } }
        ceu(g); c.fillStyle = grad(g, H, [[0, '#22365F'], [1, '#0E1830']]); c.fillRect(0, g, W, H - g);
        for (var m = 0; m <= 40; m += 10) { c.fillStyle = '#4C6595'; c.fillRect(px(m) - .75, g, 1.5, 7); texto(m + ' m', px(m), g + 22, '#9DB0D3', 13, 'center'); }
        // alvo na plataforma
        var ax = px(alvo.x), ay = py(alvo.h); c.fillStyle = grad(ay, g, [[0, '#4A6197'], [1, '#22365F']]); c.fillRect(ax - 1.9 * e, ay, 3.8 * e, g - ay); c.fillStyle = msg && msg.hit ? '#7CC8A6' : '#6FA3FF'; c.fillRect(ax - 1.9 * e, ay - 4, 3.8 * e, 5);
        var pul = calmo ? 0 : Math.sin(T * 3) * 2; c.strokeStyle = c.fillStyle; c.lineWidth = 2.5; c.beginPath(); c.moveTo(ax - 7, ay - 24 + pul); c.lineTo(ax, ay - 15 + pul); c.lineTo(ax + 7, ay - 24 + pul); c.stroke();
        velhos.forEach(function (r, i) { c.fillStyle = 'rgba(151,175,222,' + (.14 + .1 * i) + ')'; r.forEach(function (q, j) { if (j % 2) return; c.beginPath(); c.arc(px(q[0]), py(q[1]), 1.6, 0, TAU); c.fill(); }); });
        if (bola) {
          bola.t = Math.min(bola.fim, bola.t + dt * 1.15); var t = bola.t, vx = v0 * Math.cos(a), vy = v0 * Math.sin(a) - 10 * t, x = vx * t, y = v0 * Math.sin(a) * t - 5 * t * t; rast.push([x, Math.max(0, y)]);
          fala('Só a velocidade vertical muda', 'A seta amarela encolhe até o topo e depois vira para baixo. A azul fica igual o voo todo.');
          if (bola.t >= bola.fim) { if (bola.hit) { acertos++; for (var i = 0; i < 34; i++) faisca.push({ x: px(x), y: py(y), a: Math.random() * TAU, v: 40 + Math.random() * 130, t: 0 }); msg = { hit: true }; espera = 2.6; } else msg = { hit: false, d: bola.x - alvo.x, alto: bola.r === null }; bola = null; }
        }
        rast.forEach(function (q, i) { c.beginPath(); c.arc(px(q[0]), py(q[1]), 2.4, 0, TAU); c.fillStyle = 'rgba(169,198,255,' + (.25 + .75 * i / rast.length) + ')'; if (i % 2 === 0) c.fill(); });
        var fim = rast[rast.length - 1]; if (fim) { var X = px(fim[0]), Y = py(fim[1]); if (bola) { seta(X, Y, vx * e * .22, 0, '#6FA3FF'); seta(X, Y, 0, -vy * e * .22, '#F0CB62'); } c.beginPath(); c.arc(X, Y, 7.5, 0, TAU); var gb = c.createRadialGradient(X - 2, Y - 3, 1, X, Y, 8); gb.addColorStop(0, '#fff'); gb.addColorStop(1, '#8FB0EE'); c.fillStyle = gb; c.fill(); }
        // lançador
        var lx = px(0), ly = py(1.2) + 4; c.save(); c.translate(lx, ly); c.rotate(-a); c.fillStyle = '#C9D7F2'; c.beginPath(); c.roundRect(-6, -9, 40, 18, 6); c.fill(); c.fillStyle = '#6FA3FF'; c.fillRect(27, -9, 4, 18); c.restore(); c.beginPath(); c.arc(lx, ly + 3, 14, 0, TAU); c.fillStyle = '#31497D'; c.fill(); c.beginPath(); c.arc(lx, ly + 3, 5, 0, TAU); c.fillStyle = '#A9C6FF'; c.fill();
        if (!bola) { c.setLineDash([3, 7]); c.strokeStyle = '#A9C6FF'; c.lineWidth = 2; var r = 38 + v0 * 3.4; c.beginPath(); c.moveTo(lx + Math.cos(a) * 40, ly - Math.sin(a) * 40); c.lineTo(lx + Math.cos(a) * r, ly - Math.sin(a) * r); c.stroke(); c.setLineDash([]); }
        faisca = faisca.filter(function (f) { f.t += dt; var k = f.t / .9; c.beginPath(); c.arc(f.x + Math.cos(f.a) * f.v * f.t, f.y + Math.sin(f.a) * f.v * f.t + 90 * f.t * f.t, Math.max(0, 2.8 * (1 - k)), 0, TAU); c.fillStyle = f.a > 3 ? '#7CC8A6' : '#A9C6FF'; if (k < 1) c.fill(); return k < 1; });
        if (!bola) { if (!msg) fala('Acerte a plataforma', 'Mude o ângulo e a velocidade e lance. No computador dá para puxar a mira com o mouse.'); else if (msg.hit) fala('Acertou!', 'Com ' + Math.round(ang) + '° e ' + num(v0, 1) + ' m/s. Lance de novo para um alvo novo.'); else fala(Math.abs(msg.d) < 1.9 ? 'Bateu na base' : msg.d < 0 ? 'Faltou ' + num(-msg.d, 1) + ' m' : 'Passou do alvo', msg.alto ? 'A bola nem chegou na altura da plataforma. Tente mais velocidade ou mais ângulo.' : msg.d < 0 ? 'Mais velocidade ajuda. Perto de 45° ela vai mais longe.' : 'Tire um pouco de velocidade ou mude o ângulo.'); }
        return !calmo || !!bola || faisca.length > 0;
      }
    };
    function seta(x, y, dx, dy, cor) { var n = Math.hypot(dx, dy); if (n < 6) return; var a = Math.atan2(dy, dx); c.strokeStyle = c.fillStyle = cor; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + dx, y + dy); c.stroke(); c.beginPath(); c.moveTo(x + dx + Math.cos(a) * 8, y + dy + Math.sin(a) * 8); c.lineTo(x + dx + Math.cos(a + 2.3) * 7, y + dy + Math.sin(a + 2.3) * 7); c.lineTo(x + dx + Math.cos(a - 2.3) * 7, y + dy + Math.sin(a - 2.3) * 7); c.fill(); }
  })();

  /* ---------- química: titulação ---------- */
  var qui = (function () {
    var TI = { ca: .1, va: 25, ka: null, cb: .1 }, vb = 0, mostra = 0, por, gotas = [], onda = 0, cor = [0, 0, 0], para = 0, PAR = [[0, [214, 57, 47]], [3, [232, 131, 58]], [5, [232, 200, 64]], [7, [76, 175, 80]], [9, [59, 143, 212]], [11, [74, 95, 212]], [14, [122, 76, 199]]], curva = null;
    function ph(v) { return L.phTitulacao(TI, v); }
    function corPh(p) { for (var i = 0; i < PAR.length - 1; i++) if (p <= PAR[i + 1][0]) { var t = (p - PAR[i][0]) / (PAR[i + 1][0] - PAR[i][0]); return PAR[i][1].map(function (x, k) { return Math.round(mix(x, PAR[i + 1][1][k], t)); }); } return PAR[PAR.length - 1][1]; }
    function rgb(k, a) { return 'rgba(' + k.map(Math.round).join(',') + ',' + (a == null ? 1 : a) + ')'; }
    return {
      abre: function () { por = faixa('Base pingada', 0, 50, .1, vb, function (v) { vb = Math.round(v * 10) / 10; }); },
      passo: function (dt) {
        if (!mexeu) { if (calmo) vb = 25; else if (vb < 50) vb = Math.min(50, vb + dt * (Math.abs(vb - 25) < 1.6 ? .7 : 5)); else if ((para += dt) > 2.5) { vb = 0; para = 0; } }
        if (!curva) { curva = []; for (var v = 0; v <= 50; v += .1) curva.push([v, ph(v)]); }
        var dif = vb - mostra, junto = Math.abs(dif) < .02; if (!junto && gotas.length < 5 && dif > 0 && Math.random() < .3) gotas.push({ t: 0 }); mostra += dif * (calmo ? 1 : 1 - Math.exp(-dt * 6)); if (junto) mostra = vb;
        var P = ph(Math.max(0, mostra)), alvo = corPh(P); cor = cor[0] + cor[1] + cor[2] ? cor.map(function (x, i) { return mix(x, alvo[i], calmo ? 1 : 1 - Math.exp(-dt * 10)); }) : alvo; por(vb, num(vb, 1) + ' mL');
        fala('pH ' + num(P, 1) + ', ' + (P < 6.5 ? 'ainda ácida' : P > 7.5 ? 'virou básica' : 'neutra'), Math.abs(mostra - 25) < 1 ? 'É aqui que tudo acontece. Uma gota a mais faz o pH pular.' : mostra < 24 ? 'A base vai anulando o ácido, mas o pH quase não sai do lugar.' : 'Passou do ponto. Agora sobra base no frasco.');
        c.fillStyle = grad(0, H, [[0, '#0B1326'], [1, '#101D38']]); c.fillRect(0, 0, W, H);
        var est = W < 460, fx = est ? W * .25 : W * .25, base = H - (est ? 30 : 36), h = Math.min(H * .52, est ? 150 : 210), l = Math.min(h * .46, W * .2), g = c.createRadialGradient(fx, base - h * .3, 0, fx, base - h * .3, h * 1.15); g.addColorStop(0, rgb(cor, .34)); g.addColorStop(1, rgb(cor, 0)); c.fillStyle = g; c.fillRect(0, 0, W, H);
        c.fillStyle = 'rgba(111,163,255,.16)'; c.fillRect(0, base + 1, W, 1.5);
        // frasco
        function vidro() { c.beginPath(); c.moveTo(fx - l * .27, base - h); c.lineTo(fx - l * .27, base - h * .68); c.lineTo(fx - l * .96, base - h * .1); c.quadraticCurveTo(fx - l * 1.05, base, fx - l * .86, base); c.lineTo(fx + l * .86, base); c.quadraticCurveTo(fx + l * 1.05, base, fx + l * .96, base - h * .1); c.lineTo(fx + l * .27, base - h * .68); c.lineTo(fx + l * .27, base - h); }
        var nv = base - h * (.3 + .2 * mostra / 50); onda = Math.max(0, onda - dt * 1.4); c.save(); vidro(); c.clip(); c.beginPath(); c.moveTo(fx - l * 1.2, base + 4); for (var x = -1.2; x <= 1.21; x += .1) c.lineTo(fx + l * x, nv + (calmo ? 0 : Math.sin(x * 7 + T * 4) * (1 + 2.6 * onda))); c.lineTo(fx + l * 1.2, base + 4); c.closePath(); c.fillStyle = grad(nv, base, [[0, rgb(cor, .95)], [1, rgb(cor.map(function (x) { return x * .62; }), .98)]]); c.fill(); for (var i = 0; i < 7; i++) { var f = (T * .22 + sorteio(i)) % 1; c.beginPath(); c.arc(fx + (sorteio(i + 5) - .5) * l * 1.2, mix(base - 6, nv + 6, f), 1.6 + sorteio(i + 8) * 2, 0, TAU); c.fillStyle = 'rgba(255,255,255,' + .28 * (1 - f) + ')'; c.fill(); } c.restore();
        vidro(); c.strokeStyle = 'rgba(214,228,255,.78)'; c.lineWidth = 2.4; c.lineJoin = 'round'; c.stroke(); c.beginPath(); c.moveTo(fx - l * .35, base - h); c.lineTo(fx + l * .35, base - h); c.stroke(); c.beginPath(); c.moveTo(fx - l * .18, base - h * .6); c.lineTo(fx - l * .74, base - h * .14); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 4; c.lineCap = 'round'; c.stroke();
        // bureta
        var bb = base - h - H * .07, bt = 0; c.fillStyle = 'rgba(169,198,255,.13)'; c.fillRect(fx - 9, bt, 18, bb - 14); var bn = mix(8, bb - 30, mostra / 50); c.fillStyle = 'rgba(169,198,255,.5)'; c.fillRect(fx - 7, bn, 14, bb - 16 - bn); c.strokeStyle = 'rgba(214,228,255,.7)'; c.lineWidth = 2; c.strokeRect(fx - 9, -4, 18, bb - 10); for (i = 1; i < 9; i++) c.fillRect(fx + 2, i * (bb - 14) / 9, 6, 1.4); c.fillStyle = '#6FA3FF'; c.fillRect(fx - 14, bb - 14, 28, 5); c.fillStyle = 'rgba(214,228,255,.8)'; c.fillRect(fx - 2, bb - 9, 4, 11);
        gotas = gotas.filter(function (q) { q.t += dt * 2.3; var y = mix(bb + 4, nv, q.t * q.t); c.beginPath(); c.arc(fx, y, 3.6, 0, TAU); c.moveTo(fx - 2.6, y - 2); c.lineTo(fx, y - 9); c.lineTo(fx + 2.6, y - 2); c.fillStyle = '#C9DBFF'; if (q.t < 1) c.fill(); else onda = 1; return q.t < 1; });
        // curva
        var x0 = est ? W * .57 : W * .53, x1 = W - (est ? 14 : 28), y0 = H - (est ? 44 : 52), y1 = est ? 30 : 40; function qx(v) { return mix(x0, x1, v / 50); } function qy(p) { return mix(y0, y1, p / 14); }
        [0, 7, 14].forEach(function (p) { c.strokeStyle = p === 7 ? 'rgba(111,163,255,.4)' : 'rgba(111,163,255,.2)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x0, qy(p)); c.lineTo(x1, qy(p)); c.stroke(); texto(p, x0 - 8, qy(p) + 5, '#9DB0D3', 13, 'right'); }); texto('pH', x0, y1 - 12, '#C3D1EA', 14); texto(est ? 'mL' : 'mL de base', x1, y0 + 24, '#9DB0D3', 13, 'right'); [0, 25].forEach(function (v) { texto(v, qx(v), y0 + 24, '#9DB0D3', 13, 'center'); });
        c.beginPath(); curva.forEach(function (q, i) { if (i) c.lineTo(qx(q[0]), qy(q[1])); else c.moveTo(qx(q[0]), qy(q[1])); }); c.strokeStyle = 'rgba(151,175,222,.28)'; c.lineWidth = 2; c.stroke();
        c.lineWidth = 4; c.lineCap = 'round'; for (i = 1; i < curva.length && curva[i][0] <= mostra + .05; i++) { c.beginPath(); c.moveTo(qx(curva[i - 1][0]), qy(curva[i - 1][1])); c.lineTo(qx(curva[i][0]), qy(curva[i][1])); c.strokeStyle = rgb(corPh(curva[i][1])); c.stroke(); }
        c.beginPath(); c.arc(qx(mostra), qy(P), 8, 0, TAU); c.fillStyle = rgb(cor); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke();
        return !calmo || !junto || gotas.length > 0;
      }
    };
  })();

  /* ---------- biologia: presa e predador ---------- */
  var bio = (function () {
    var x = 40, y = 6, hist = [], tempo = 0, B = [], R = [], rec = 0, liga;
    function bicho(i, r) { return { x: Math.random(), y: Math.random(), vx: 0, vy: 0, f: Math.random() * 9, lado: Math.random() < .5 ? 1 : -1, s: 0, r: r }; }
    function ajusta(l, n, r) { while (l.length < n) l.push(bicho(l.length, r)); l.forEach(function (b, i) { b.viva = i < n; }); }
    function coelho(b, k) { c.fillStyle = b.cor; c.beginPath(); c.ellipse(0, -5 * k, 6.4 * k, 4.8 * k, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(5.8 * k, -8.6 * k, 3.3 * k, 0, TAU); c.fill(); [4.4, 7].forEach(function (q, i) { c.beginPath(); c.ellipse(q * k, -14 * k, 1.25 * k, 4.2 * k, -.22 + i * .2, 0, TAU); c.fill(); }); c.fillStyle = '#fff'; c.beginPath(); c.arc(-6.4 * k, -5.6 * k, 2 * k, 0, TAU); c.fill(); c.fillStyle = '#14213D'; c.beginPath(); c.arc(7 * k, -9 * k, .8 * k, 0, TAU); c.fill(); }
    function raposa(b, k) { c.fillStyle = b.cor; c.beginPath(); c.ellipse(0, -8 * k, 10 * k, 4.6 * k, 0, 0, TAU); c.fill(); [-6, -3, 4, 7].forEach(function (q, i) { c.fillRect(q * k, -6 * k, 1.9 * k, (6 + (i % 2 ? Math.sin(b.f) : -Math.sin(b.f))) * k); }); c.beginPath(); c.moveTo(-8 * k, -10 * k); c.quadraticCurveTo(-18 * k, -17 * k, -21 * k, -7 * k); c.quadraticCurveTo(-15 * k, -4 * k, -8 * k, -6 * k); c.fill(); c.beginPath(); c.moveTo(7 * k, -12 * k); c.lineTo(8 * k, -19 * k); c.lineTo(11 * k, -15 * k); c.lineTo(14 * k, -18.5 * k); c.lineTo(14.5 * k, -13 * k); c.lineTo(19.5 * k, -10 * k); c.lineTo(12 * k, -7.5 * k); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-19.5 * k, -8 * k, 2.4 * k, 0, TAU); c.fill(); c.fillStyle = '#14213D'; c.beginPath(); c.arc(13 * k, -12.6 * k, .9 * k, 0, TAU); c.fill(); }
    return {
      abre: function () { chips(['Soltar 5 raposas', 'Tirar as raposas', 'Recomeçar'], function (i) { if (i === 0) y += 5; else if (i === 1) y = 0; else { x = 40; y = 6; hist = []; } if (calmo) hist = []; rec = 0; }); },
      passo: function (dt) {
        var v = calmo ? 0 : dt * .62; if (calmo && !hist.length) for (var j = 0; j < 220; j++) { var q = L.passoLV(x, y, L.PARAMETROS_LV, .05); x = q[0]; y = q[1]; hist.push([x, y]); }
        for (var n = Math.ceil(v / .01), i = 0; i < n; i++) { q = L.passoLV(x, y, L.PARAMETROS_LV, v / n); x = Math.min(170, q[0]); y = q[1]; } tempo += v; if ((rec += v) > .06) { rec = 0; hist.push([x, y]); if (hist.length > 260) hist.shift(); }
        var nx = Math.round(x), ny = y < .5 ? (y > .02 ? 1 : 0) : Math.round(y); ajusta(B, Math.min(nx, 110), 0); ajusta(R, Math.min(ny, 40), 1);
        var a = hist[Math.max(0, hist.length - 8)] || [x, y], sobeX = x > a[0] + .2, sobeY = y > a[1] + .05;
        fala(nx + (nx === 1 ? ' coelho e ' : ' coelhos e ') + ny + (ny === 1 ? ' raposa' : ' raposas'), ny === 0 ? 'Sem raposas, nada segura os coelhos. Solte algumas e veja o que muda.' : sobeX && sobeY ? 'Tem coelho de sobra, então as raposas também aumentam.' : sobeY ? 'Raposa demais. Os coelhos estão sumindo.' : sobeX ? 'As raposas diminuíram, então os coelhos voltam a crescer.' : 'Acabou a comida, e agora são as raposas que diminuem.');
        var est = W < 460, hz = H * .2, ch = H * (est ? .66 : .68); ceu(hz + 20); c.fillStyle = '#C9D9F5'; c.beginPath(); c.arc(W * .84, H * .1, H * .035, 0, TAU); c.fill();
        c.fillStyle = '#1B3158'; c.beginPath(); c.moveTo(0, hz + 16); for (i = 0; i <= 20; i++) c.lineTo(W * i / 20, hz - 6 + Math.sin(i * .9) * 9 + Math.sin(i * 2.1) * 4); c.lineTo(W, ch); c.lineTo(0, ch); c.fill(); c.fillStyle = grad(hz, ch, [[0, '#1F4256'], [1, '#2F6660']]); c.beginPath(); c.moveTo(0, hz + 12); c.quadraticCurveTo(W * .5, hz - 6, W, hz + 14); c.lineTo(W, ch); c.lineTo(0, ch); c.fill();
        for (i = 0; i < 70; i++) { var gx = sorteio(i + 200) * W, gy = mix(hz + 16, ch - 2, sorteio(i + 300)), gk = mix(.5, 1.2, (gy - hz) / (ch - hz)); c.strokeStyle = 'rgba(150,214,190,.28)'; c.lineWidth = 1.3; c.beginPath(); for (j = -1; j < 2; j++) { c.moveTo(gx, gy); c.lineTo(gx + (j * 3 + (calmo ? 0 : Math.sin(T * 1.4 + i))) * gk, gy - 6 * gk); } c.stroke(); }
        var todos = []; [B, R].forEach(function (l) { for (var i = l.length - 1; i >= 0; i--) { var b = l[i]; b.s += ((b.viva ? 1 : 0) - b.s) * Math.min(1, dt * 5 + (calmo ? 1 : 0)); if (!b.viva && b.s < .03) { l.splice(i, 1); continue; } todos.push(b); } });
        todos.forEach(function (b) { if (calmo) return; b.f += dt * (b.r ? 9 : 7); if (Math.random() < dt * .8) { var a = Math.random() * TAU, k = b.r ? .1 : .055; b.vx = Math.cos(a) * k; b.vy = Math.sin(a) * k * .8; if (!b.r && Math.random() < .45) b.vx = b.vy = 0; if (b.r && B.length) { var p = B[Math.floor(Math.random() * B.length)], m = Math.hypot(p.x - b.x, p.y - b.y) || 1; b.vx = (p.x - b.x) / m * .11; b.vy = (p.y - b.y) / m * .11; } } b.x += b.vx * dt; b.y += b.vy * dt; if (b.x < .03 || b.x > .97) { b.vx *= -1; b.x = lim(b.x, .03, .97); } if (b.y < 0 || b.y > 1) { b.vy *= -1; b.y = lim(b.y, 0, 1); } if (Math.abs(b.vx) > .01) b.lado = b.vx > 0 ? 1 : -1; });
        todos.sort(function (a, b) { return a.y - b.y; }).forEach(function (b) { var k = mix(.72, 1.32, b.y) * b.s * (est ? .84 : 1.12), py = mix(hz + 26, ch - 8, b.y), pulo = !b.r && (b.vx || b.vy) && !calmo ? Math.abs(Math.sin(b.f)) * 5 * k : 0; c.fillStyle = 'rgba(6,16,30,.32)'; c.beginPath(); c.ellipse(b.x * W, py, (b.r ? 11 : 7) * k, 2.4 * k, 0, 0, TAU); c.fill(); c.save(); c.translate(b.x * W, py - pulo); c.scale(b.lado, 1); b.cor = b.r ? '#F08A4B' : '#D5E1F7'; (b.r ? raposa : coelho)(b, k); c.restore(); });
        // gráfico
        c.fillStyle = '#0A1224'; c.fillRect(0, ch, W, H - ch); var gy0 = H - 14, gy1 = ch + 32, mx = 30; hist.forEach(function (q) { mx = Math.max(mx, q[0]); }); c.strokeStyle = 'rgba(111,163,255,.2)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(16, gy0); c.lineTo(W - 16, gy0); c.stroke();
        [[0, '#D5E1F7'], [1, '#F08A4B']].forEach(function (s) { c.beginPath(); hist.forEach(function (q, i) { var X = mix(16, W - 24, i / 259), Y = mix(gy0, gy1, q[s[0]] / mx); if (i) c.lineTo(X, Y); else c.moveTo(X, Y); }); c.strokeStyle = s[1]; c.lineWidth = 2.6; c.lineJoin = 'round'; c.stroke(); if (hist.length) { c.beginPath(); c.arc(mix(16, W - 24, (hist.length - 1) / 259), mix(gy0, gy1, hist[hist.length - 1][s[0]] / mx), 4.5, 0, TAU); c.fillStyle = s[1]; c.fill(); } });
        c.fillStyle = '#D5E1F7'; c.fillRect(16, ch + 13, 12, 4); texto('coelhos', 34, ch + 20, '#C3D1EA', 13.5); c.fillStyle = '#F08A4B'; c.fillRect(100, ch + 13, 12, 4); texto('raposas', 118, ch + 20, '#C3D1EA', 13.5); return !calmo;
      }
    };
  })();

  /* ---------- palco ---------- */
  var EXP = { geo: geo, fis: fis, qui: qui, bio: bio };
  function mede() { var r = Math.min(window.devicePixelRatio || 1, 2.5); W = palco.clientWidth; H = palco.clientHeight; cv.width = Math.round(W * r); cv.height = Math.round(H * r); c.setTransform(r, 0, 0, r, 0, 0); }
  function quadro(t) { if (!vendo || d.hidden) { rodando = false; return; } var dt = Math.min(.05, (t - antes) / 1000 || 0); antes = t; T += dt; c.lineCap = 'butt'; if (atual.passo(dt)) requestAnimationFrame(quadro); else rodando = false; }
  function acorda() { if (rodando || !vendo || !W) return; rodando = true; antes = performance.now(); requestAnimationFrame(quadro); }
  function abre(id, foco) { var b = abas.querySelector('[data-exp=' + id + ']'); [].forEach.call(abas.children, function (x) { x.setAttribute('aria-pressed', x === b); }); ctl.textContent = ''; ctl.className = 'lab-ctl ' + id; atual = EXP[id]; atual.abre(); cv.style.cursor = id === 'fis' ? 'crosshair' : 'default'; if (foco && !calmo) palco.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' }); acorda(); }
  abas.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { mexeu = false; abre(b.dataset.exp, true); } });
  var toque = false; cv.addEventListener('touchstart', function (e) { if (toque) e.preventDefault(); }, { passive: false });
  cv.addEventListener('pointerdown', function (e) { toque = false; if (atual.aperta && e.pointerType === 'mouse' && atual.aperta(e)) { cv.setPointerCapture(e.pointerId); acorda(); } });
  cv.addEventListener('pointermove', function (e) { if (atual.move) atual.move(e); }); ['pointerup', 'pointercancel'].forEach(function (k) { cv.addEventListener(k, function (e) { if (atual.solta) { atual.solta(e); acorda(); } }); });
  if (window.ResizeObserver) new ResizeObserver(function () { mede(); acorda(); if (!rodando && atual && W && vendo) atual.passo(0); }).observe(palco); else mede();
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { vendo = e[e.length - 1].isIntersecting; acorda(); }, { rootMargin: '80px 0px' }).observe(palco); else vendo = true;
  d.addEventListener('visibilitychange', acorda);
  mede(); abre('geo');
})();
