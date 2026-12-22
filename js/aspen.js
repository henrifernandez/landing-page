/* aspen.js: o palco 3D do Aspen Core. Três vistas: usar a chave (assinatura ECDSA P-256 feita aqui), a animação e as peças. */
(function () {
  'use strict';
  var d = document; function $(s) { return d.querySelector(s); }
  var abrir = {};
  function perto(el, fn) { if (!('IntersectionObserver' in window)) return fn(); var o = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { o.disconnect(); fn(); } }, { rootMargin: '700px 0px' }); o.observe(el); }
  function hex(b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }

  /* ---------- a prova ---------- */
  (function () {
    var sub = window.crypto && crypto.subtle, ALG = { name: 'ECDSA', namedCurve: 'P-256' }, ASS = { name: 'ECDSA', hash: 'SHA-256' }, SITE = 'site-de-teste', FALSO = 'site-de-teste.promo';
    var nulo = { conectar: function () { return Promise.resolve(); }, estado: function () {}, tocar: function () {}, dados: function () { return Promise.resolve(); } }, C = nulo;
    var ir = $('#pv-ir'), tit = $('#pv-titulo'), diz = $('#pv-diz'), falso = $('#pv-falso'), minha = null, desafio = null, fase = 0, ocupado = false;
    if (!sub) { ir.disabled = true; diz.textContent = 'Seu navegador não libera a criptografia nesta página. O caminho é desafio, toque, assinatura e conferência.'; }
    perto($('#cena-chave'), function () { import('./aspen3d.js').then(function (m) { try { C = m.chave($('#cena-chave'), toque); C.conectar(fase > 0); if (fase === 1) C.estado('espera'); } catch (e) { C = nulo; } }).catch(function () {}); });
    function par() { return sub.generateKey(ALG, false, ['sign', 'verify']); }
    function dados(des, origem) { var o = new TextEncoder().encode(origem), b = new Uint8Array(32 + o.length); b.set(des); b.set(o, 32); return b; }
    function linha(id, txt, cl) { var l = $(id); l.className = cl || ''; l.lastElementChild.textContent = txt; }
    function curta(h) { return h.length > 72 ? h.slice(0, 40) + '…' + h.slice(-20) : h; }
    function novo() { desafio = crypto.getRandomValues(new Uint8Array(32)); linha('#tr-desafio', hex(desafio), 'cheia'); linha('#tr-assina', 'aguardando o toque'); linha('#tr-confere', 'aguardando'); }
    function conferir(assin, origem, pub) { var t = performance.now(); return sub.verify(ASS, pub || minha.publicKey, assin, dados(desafio, origem)).then(function (v) { return { v: v, ms: performance.now() - t }; }); }
    function livre(v) { ocupado = !v; ir.disabled = falso.disabled = !v; }

    function conectar() {
      livre(false); diz.textContent = 'Conectando.';
      (minha ? Promise.resolve(minha) : par()).then(function (k) { minha = k; return C.conectar(true); }).then(function () { C.estado('espera'); novo(); return C.dados(false); }).then(function () {
        fase = 1; tit.textContent = 'Toque na chave'; diz.textContent = 'O site mandou um número sorteado agora. Só quem tem a chave consegue assinar.'; ir.textContent = 'Tocar na chave'; livre(true);
      });
    }
    function assinar() {
      livre(false); C.tocar(); C.estado('pronta'); var s;
      sub.sign(ASS, minha.privateKey, dados(desafio, SITE)).then(function (x) { s = x; linha('#tr-assina', curta(hex(x)), 'cheia'); return C.dados(true); }).then(function () { return conferir(s, SITE); }).then(function (r) {
        C.estado('ok'); linha('#tr-confere', 'Válida, conferida em ' + r.ms.toFixed(1).replace('.', ',') + ' ms', 'certa'); tit.textContent = 'Acesso liberado'; diz.textContent = 'O site conferiu a assinatura sem nunca ver a parte secreta da chave.';
        fase = 2; ir.textContent = 'Entrar de novo'; ir.classList.remove('cheio'); falso.hidden = false; livre(true);
      });
    }
    function golpe() {
      if (ocupado) return; livre(false); C.estado('pronta'); novo(); tit.textContent = 'Tentando enganar'; diz.textContent = 'O pedido veio de ' + FALSO + ', um endereço parecido com o verdadeiro.'; var s;
      sub.sign(ASS, minha.privateKey, dados(desafio, FALSO)).then(function (x) { s = x; linha('#tr-assina', curta(hex(x)), 'cheia'); return C.dados(true); }).then(function () { return conferir(s, SITE); }).then(function (r) {
        C.estado('nao'); linha('#tr-confere', r.v ? 'Válida' : 'Recusada', r.v ? 'certa' : 'errada'); tit.textContent = 'Não entrou'; diz.textContent = 'O endereço faz parte da assinatura. Como não é o do site, ela não vale.'; livre(true); setTimeout(function () { if (!ocupado) C.estado('pronta'); }, 2200);
      });
    }
    function toque() { if (ocupado || !sub) return; if (fase === 0) conectar(); else if (fase === 1) assinar(); else { ir.click(); } }
    ir.addEventListener('click', function () { if (ocupado) return; if (fase === 2) { falso.hidden = true; ir.classList.add('cheio'); } if (fase === 1) assinar(); else conectar(); });
    falso.addEventListener('click', golpe);
  })();

  /* ---------- a animação ---------- */
  (function () {
    var tit = $('#dm-titulo'), diz = $('#dm-diz'), ol = $('#dm-caps'), pa = $('#dm-pausa');
    function rot(D) { pa.textContent = D.rodando() ? 'Pausar' : 'Tocar'; }
    abrir.demo = function () { import('./aspen3d.js').then(function (m) {
      var bs = [], D = m.demonstracao($('#cena-demo'), function (l, k) { tit.textContent = l.titulo; diz.textContent = l.texto; bs.forEach(function (b, i) { if (i === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); });
      D.nomes.forEach(function (n, i) { var li = d.createElement('li'), b = d.createElement('button'), x = d.createElement('b'); b.type = 'button'; x.textContent = i + 1; b.appendChild(x); b.appendChild(d.createTextNode(n)); b.addEventListener('click', function () { D.ir(i); }); li.appendChild(b); ol.appendChild(li); bs.push(b); }); bs[0].setAttribute('aria-current', 'step');
      rot(D); pa.addEventListener('click', function () { D.tocar(!D.rodando()); rot(D); });
    }).catch(function () { diz.textContent = 'A animação não abriu neste navegador. Ela também está no site do Aspen.'; pa.hidden = true; }); };
  })();

  /* ---------- abas ---------- */
  $('.abas').addEventListener('click', function (e) {
    var v = e.target.dataset.aba; if (!v) return; d.querySelectorAll('.abas button').forEach(function (b) { b.setAttribute('aria-pressed', b === e.target); }); d.querySelectorAll('.vista').forEach(function (x) { x.hidden = x.dataset.vista !== v; });
    if (abrir[v]) { var f = abrir[v]; abrir[v] = null; f(); }
  });

  /* ---------- a bancada ---------- */
  (function () {
    var PE = [['esp32', 'Placa de controle', 'ESP32-S3. Recebe o pedido, confere o PIN, espera o toque e passa o desafio para o chip.'], ['chip-seguranca', 'Chip de segurança', 'ATECC608B. A chave privada nasce dentro dele e não sai. Entra o desafio, volta só a assinatura.'], ['esp32-botoes', 'Botão de toque', 'O botão BOOT da placa. Sem alguém apertar, a chave não assina.'], ['esp32-usb', 'USB-C', 'É por aqui que a chave fala com o computador hoje.'], ['nfc', 'Leitor NFC', 'Vai permitir encostar no celular. Está ligado na bancada, mas ainda fora do fluxo da chave.']];
    var caixa = $('#pecas'), diz = $('#peca-diz'), foto = $('#foto-bancada'), bf = $('#ver-foto'), V = null, atual = null;
    PE.forEach(function (p) { var b = d.createElement('button'); b.type = 'button'; b.textContent = p[1]; b.dataset.id = p[0]; b.setAttribute('aria-pressed', 'false'); caixa.appendChild(b); });
    function ver(id) { var p = PE.filter(function (x) { return x[0] === id; })[0]; atual = p ? id : null; caixa.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.id === atual); }); diz.textContent = p ? p[2] : 'Gire a bancada ou escolha uma peça.'; if (V) V.escolher(atual); }
    function mostrar(f) { foto.hidden = !f; bf.setAttribute('aria-pressed', f); bf.textContent = f ? 'Ver o modelo em 3D' : 'Ver a foto real'; }
    caixa.addEventListener('click', function (e) { var id = e.target.dataset.id; if (!id) return; if (V) mostrar(false); ver(id === atual ? null : id); });
    bf.addEventListener('click', function () { mostrar(foto.hidden); });
    abrir.pecas = function () { import('./aspen3d.js').then(function (m) { V = m.bancada($('#cena-bancada'), ver); if (atual) V.escolher(atual); }).catch(function () { mostrar(true); bf.hidden = true; }); };
  })();
})();
