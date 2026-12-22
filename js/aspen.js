/* aspen.js: a prova com a chave (assinatura ECDSA P-256 feita aqui no navegador), a bancada e a distância pelo sinal. */
(function () {
  'use strict';
  var d = document, NS = 'http://www.w3.org/2000/svg'; function $(s) { return d.querySelector(s); }
  function no(t, a, p) { var e = d.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; }
  function perto(el, fn) { if (!('IntersectionObserver' in window)) return fn(); var o = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { o.disconnect(); fn(); } }, { rootMargin: '700px 0px' }); o.observe(el); }
  function hex(b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }

  /* ---------- a prova ---------- */
  (function () {
    var sub = window.crypto && crypto.subtle, ALG = { name: 'ECDSA', namedCurve: 'P-256' }, ASS = { name: 'ECDSA', hash: 'SHA-256' }, SITE = 'site-de-teste', FALSO = 'site-de-teste.promo';
    var nulo = { conectar: function () { return Promise.resolve(); }, estado: function () {}, tocar: function () {}, dados: function () { return Promise.resolve(); } }, C = nulo;
    var ir = $('#pv-ir'), tit = $('#pv-titulo'), diz = $('#pv-diz'), golpes = $('#golpes'), minha = null, outra = null, desafio = null, velha = null, fase = 0, ocupado = false;
    if (!sub) { $('#prova').classList.add('sem'); ir.disabled = true; diz.textContent = 'Seu navegador não libera a criptografia nesta página. O caminho é desafio, toque, assinatura e conferência.'; }
    perto($('#cena-chave'), function () { import('./aspen3d.js').then(function (m) { try { C = m.chave($('#cena-chave'), toque); C.conectar(fase > 0); if (fase === 1) C.estado('espera'); } catch (e) { C = nulo; } }).catch(function () {}); });
    function par() { return sub.generateKey(ALG, false, ['sign', 'verify']); }
    function dados(des, origem) { var o = new TextEncoder().encode(origem), b = new Uint8Array(32 + o.length); b.set(des); b.set(o, 32); return b; }
    function linha(id, txt, cl) { var l = $(id); l.className = cl || ''; l.lastElementChild.textContent = txt; }
    function curta(h) { return h.length > 72 ? h.slice(0, 40) + '…' + h.slice(-20) : h; }
    function novo() { desafio = crypto.getRandomValues(new Uint8Array(32)); linha('#tr-desafio', hex(desafio), 'cheia'); linha('#tr-assina', 'aguardando o toque'); linha('#tr-confere', 'aguardando'); }
    function conferir(assin, origem, pub) { var t = performance.now(); return sub.verify(ASS, pub || minha.publicKey, assin, dados(desafio, origem)).then(function (v) { return { v: v, ms: performance.now() - t }; }); }
    function livre(v) { ocupado = !v; ir.disabled = !v; golpes.querySelectorAll('button').forEach(function (b) { b.disabled = !v; }); }

    function conectar() {
      livre(false); diz.textContent = 'Conectando.';
      (minha ? Promise.resolve(minha) : par()).then(function (k) { minha = k; return C.conectar(true); }).then(function () { C.estado('espera'); novo(); return C.dados(false); }).then(function () {
        fase = 1; tit.textContent = 'Toque na chave'; diz.textContent = 'O site mandou um número sorteado agora. Só quem tem a chave consegue assinar.'; ir.textContent = 'Tocar na chave'; livre(true);
      });
    }
    function assinar() {
      livre(false); C.tocar(); C.estado('pronta'); var s;
      sub.sign(ASS, minha.privateKey, dados(desafio, SITE)).then(function (x) { s = velha = x; linha('#tr-assina', curta(hex(x)), 'cheia'); return C.dados(true); }).then(function () { return conferir(s, SITE); }).then(function (r) {
        C.estado('ok'); linha('#tr-confere', 'Válida, conferida em ' + r.ms.toFixed(1).replace('.', ',') + ' ms', 'certa'); tit.textContent = 'Acesso liberado'; diz.textContent = 'O site conferiu a assinatura sem nunca ver a parte secreta da chave.';
        fase = 2; ir.textContent = 'Entrar de novo'; ir.classList.remove('cheio'); golpes.hidden = false; livre(true);
      });
    }
    function golpe(g) {
      if (ocupado) return; livre(false); C.estado('pronta'); novo(); tit.textContent = 'Tentando enganar'; var origem = g === 'falso' ? FALSO : SITE;
      diz.textContent = { repetir: 'Alguém copiou a assinatura anterior e está mandando de novo.', falso: 'O pedido veio de ' + FALSO + ', um endereço parecido.', outra: 'Outra chave, com outra parte secreta, assinou o desafio.' }[g];
      var p = g === 'repetir' ? Promise.resolve(velha) : g === 'falso' ? sub.sign(ASS, minha.privateKey, dados(desafio, FALSO)) : (outra ? Promise.resolve(outra) : par()).then(function (k) { outra = k; return sub.sign(ASS, k.privateKey, dados(desafio, SITE)); }), s;
      p.then(function (x) { s = x; linha('#tr-assina', curta(hex(x)), 'cheia'); return C.dados(true); }).then(function () { return conferir(s, SITE); }).then(function (r) {
        C.estado('nao'); linha('#tr-confere', r.v ? 'Válida' : 'Recusada', r.v ? 'certa' : 'errada'); tit.textContent = 'Não entrou';
        diz.textContent = { repetir: 'O desafio mudou, e a assinatura antiga só servia para o anterior.', falso: 'O endereço entra na assinatura. Como não é o do site, ela não vale.', outra: 'A assinatura está bem feita, mas não é da chave cadastrada nesta conta.' }[g]; livre(true); setTimeout(function () { if (!ocupado) C.estado('pronta'); }, 2200);
      });
    }
    function toque() { if (ocupado || !sub) return; if (fase === 0) conectar(); else if (fase === 1) assinar(); else { ir.click(); } }
    ir.addEventListener('click', function () { if (ocupado) return; if (fase === 2) { golpes.hidden = true; ir.classList.add('cheio'); } if (fase === 1) assinar(); else conectar(); });
    golpes.addEventListener('click', function (e) { var g = e.target.dataset.g; if (g) golpe(g); });
  })();

  /* ---------- a bancada ---------- */
  (function () {
    var PE = [['esp32', 'Placa de controle', 'ESP32-S3. Recebe o pedido, confere o PIN, espera o toque e passa o desafio para o chip.'], ['chip-seguranca', 'Chip de segurança', 'ATECC608B. A chave privada nasce dentro dele e não sai. Entra o desafio, volta só a assinatura.'], ['esp32-botoes', 'Botão de toque', 'O botão BOOT da placa. Sem alguém apertar, a chave não assina.'], ['esp32-usb', 'USB-C', 'É por aqui que a chave fala com o computador hoje.'], ['nfc', 'Leitor NFC', 'Vai permitir encostar no celular. Está ligado na bancada, mas ainda fora do fluxo da chave.']];
    var caixa = $('#pecas'), diz = $('#peca-diz'), foto = $('#foto-bancada'), bf = $('#ver-foto'), V = null, atual = null;
    PE.forEach(function (p) { var b = d.createElement('button'); b.type = 'button'; b.textContent = p[1]; b.dataset.id = p[0]; b.setAttribute('aria-pressed', 'false'); caixa.appendChild(b); });
    function ver(id) { var p = PE.filter(function (x) { return x[0] === id; })[0]; atual = p ? id : null; caixa.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.id === atual); }); diz.textContent = p ? p[2] : 'Gire a bancada ou escolha uma peça.'; if (V) V.escolher(atual); }
    function mostrar(f) { foto.hidden = !f; bf.setAttribute('aria-pressed', f); bf.textContent = f ? 'Ver o modelo em 3D' : 'Ver a foto real'; }
    caixa.addEventListener('click', function (e) { var id = e.target.dataset.id; if (!id) return; if (V) mostrar(false); ver(id === atual ? null : id); });
    bf.addEventListener('click', function () { mostrar(foto.hidden); });
    perto($('#cena-bancada'), function () { import('./aspen3d.js').then(function (m) { V = m.bancada($('#cena-bancada'), ver); if (atual) V.escolher(atual); }).catch(function () { mostrar(true); bf.hidden = true; }); });
  })();

  /* ---------- distância pelo sinal, com as constantes do app ---------- */
  (function () {
    var s = $('#g-radar'), t = $('#t-rssi'), diz = $('#rssi-diz'), X = 260, Y = 150, rssi = -76, ang = -.5;
    function dist(r) { return Math.min(50, Math.max(1, Math.pow(10, (-59 - r) / 25))); } function raio(m) { return 34 + Math.log(m) / Math.log(50) * 206; } function tx(x, y, v) { var e = no('text', { x: x, y: y, 'text-anchor': 'middle' }, s); e.textContent = v; return e; }
    [1, 2, 5, 10, 20, 50].forEach(function (m) { no('circle', { cx: X, cy: Y, r: raio(m), 'class': 'aneis' }, s); if (m > 1) tx(X - raio(m) * Math.cos(.32), Y + raio(m) * Math.sin(.32) + 4, m + ' m'); });
    var area = no('circle', { cx: X, cy: Y, 'class': 'raio' }, s); no('rect', { x: X - 9, y: Y - 17, width: 18, height: 34, rx: 4, 'class': 'eu' }, s);
    var ch = no('g', { 'class': 'ch' }, s); no('circle', { r: 28, fill: 'transparent' }, ch); no('rect', { x: -17, y: -7, width: 34, height: 14, rx: 2.5 }, ch); no('rect', { x: 6, y: -7, width: 3, height: 14, 'class': 'led' }, ch); no('rect', { x: -23, y: -3.5, width: 6, height: 7, rx: 1 }, ch);
    function por(r) { rssi = Math.max(-101, Math.min(-59, Math.round(r))); var m = dist(rssi), R = raio(m); t.textContent = rssi; t.setAttribute('aria-valuenow', rssi); diz.textContent = '// d é cerca de ' + (m < 10 ? m.toFixed(1).replace('.', ',') : Math.round(m)) + ' m, ' + (m < 3 ? 'está aqui do lado' : m < 12 ? 'está por perto' : 'está longe'); area.setAttribute('r', R); var y = Math.max(-132, Math.min(132, Math.sin(ang) * R)), x = (Math.cos(ang) < 0 ? -1 : 1) * Math.sqrt(Math.max(0, R * R - y * y)); ch.setAttribute('transform', 'translate(' + (X + x) + ' ' + (Y + y) + ')'); }
    function mover(e) { var b = s.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 520 - X, y = (e.clientY - b.top) / b.height * 300 - Y, R = Math.max(34, Math.min(240, Math.hypot(x, y))); ang = Math.atan2(y, x); por(-59 - 25 * Math.log10(Math.pow(50, (R - 34) / 206))); }
    var g = false; ch.addEventListener('pointerdown', function (e) { g = true; ch.setPointerCapture(e.pointerId); e.preventDefault(); }); ch.addEventListener('pointermove', function (e) { if (g) mover(e); }); ['pointerup', 'pointercancel'].forEach(function (k) { ch.addEventListener(k, function () { g = false; }); });
    var i = null; t.addEventListener('pointerdown', function (e) { i = [e.clientX, rssi]; t.setPointerCapture(e.pointerId); }); t.addEventListener('pointermove', function (e) { if (i) por(i[1] + (e.clientX - i[0]) / 5); }); ['pointerup', 'pointercancel'].forEach(function (k) { t.addEventListener(k, function (e) { if (i && k === 'pointerup' && Math.abs(e.clientX - i[0]) < 4) por(rssi <= -101 ? -59 : rssi - 6); i = null; }); });
    t.addEventListener('keydown', function (e) { var k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (k) { e.preventDefault(); por(rssi + k); } }); por(rssi);
  })();
})();
