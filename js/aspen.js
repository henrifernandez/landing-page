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
    abrir.usar = function () { import('./aspen3d.js').then(function (m) { try { C = m.chave($('#cena-chave'), toque); C.conectar(fase > 0); if (fase === 1) C.estado('espera'); } catch (e) { C = nulo; } }).catch(function () {}); };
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
  var sub = 'pecas', abas = $('#abas-hoje');
  function vista(v) { d.querySelectorAll('.vista').forEach(function (x) { x.hidden = x.dataset.vista !== v; }); if (abrir[v]) { var f = abrir[v]; abrir[v] = null; f(); } }
  function marca(lista, b) { d.querySelectorAll(lista).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }
  abas.addEventListener('click', function (e) { var v = e.target.dataset.aba; if (v) { sub = v; abas.classList.toggle('dois', v === 'demo'); marca('#abas-hoje button', e.target); vista(v); } });
  $('.versoes').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var h = b.dataset.fase === 'hoje'; marca('.versoes button', b); b.parentNode.classList.toggle('dois', !h); abas.hidden = !h; vista(h ? sub : 'usar'); });
  perto($('#palco3d'), function () { if (sub === 'pecas') vista('pecas'); });

  /* ---------- a bancada ---------- */
  (function () {
    var PE = [
      ['esp32', 'Placa de controle', 'ESP32-S3', 'É quem comanda. Recebe o pedido do site, confere o PIN e chama o chip.', 'Vira uma placa própria, bem menor, dentro do bastão.'],
      ['chip-seguranca', 'Chip de segurança', 'ATECC608B', 'Guarda a parte secreta e faz a assinatura. O segredo nunca sai dele.', 'Vai para dentro do bastão, junto da placa.'],
      ['esp32-botoes', 'Botão de toque', 'BOOT', 'Prova que tem uma pessoa ali. Sem o toque, nada é assinado.', 'O toque continua, direto no bastão.'],
      ['esp32-usb', 'Conector', 'USB-C', 'Liga o protótipo ao computador, por um cabo.', 'Vira a ponta de metal do bastão, sem cabo.'],
      ['nfc', 'Leitor NFC', 'PN532', 'Serve para usar encostando no celular. Está montado, mas ainda não entrou em uso.', 'Permite usar a chave no celular, por aproximação.'],
      ['protoboard', 'Base de testes', 'Protoboard', 'A placa branca com furos. Segura tudo e deixa trocar uma peça sem soldar.', 'Some. Ela só existe para testar.']];
    var caixa = $('#pecas'), nome = $('#peca-nome'), chip = $('#peca-chip'), padrao = $('#peca-diz').textContent, titulo = nome.textContent, diz = $('#peca-diz'), foto = $('#foto-bancada'), bf = $('#ver-foto'), pinos = $('#pinos'), V = null, atual = null;
    PE.forEach(function (p, i) {
      var b = d.createElement('button'), n = d.createElement('b'), s = d.createElement('span'), k = d.createElement('i'), f = d.createElement('i'); b.type = 'button'; n.textContent = i + 1; s.textContent = p[1]; f.className = 'foto-p'; f.style.backgroundPosition = i * 20 + '% 0'; b.appendChild(n); b.appendChild(f); b.appendChild(s); b.dataset.id = p[0]; b.setAttribute('aria-pressed', 'false'); caixa.appendChild(b);
      k.textContent = i + 1; k.dataset.id = p[0]; k.addEventListener('click', function () { ver(p[0] === atual ? null : p[0]); }); pinos.appendChild(k);
    });
    function ver(id) {
      var p = PE.filter(function (x) { return x[0] === id; })[0]; atual = p ? id : null; [caixa, pinos].forEach(function (c) { [].forEach.call(c.children, function (b) { if (c === caixa) b.setAttribute('aria-pressed', b.dataset.id === atual); b.classList.toggle('on', b.dataset.id === atual); }); });
      nome.textContent = p ? p[1] : titulo; chip.textContent = p ? p[2] : '6 peças'; diz.textContent = p ? p[3] : padrao; if (p) { var f = d.createElement('span'), t = d.createElement('b'); t.textContent = 'Na chave de bolso'; f.className = 'vira'; f.appendChild(t); f.appendChild(d.createTextNode(p[4])); diz.appendChild(f); } if (V) V.escolher(atual);
    }
    function pinar(l) { l.forEach(function (p, i) { pinos.children[i].style.transform = 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px)'; }); }
    function mostrar(f) { foto.hidden = !f; pinos.hidden = f; bf.setAttribute('aria-pressed', f); bf.textContent = f ? 'Voltar ao 3D' : 'Ver a foto real'; }
    caixa.addEventListener('click', function (e) { var x = e.target.closest('button'), id = x && x.dataset.id; if (!id) return; if (V) mostrar(false); ver(id === atual ? null : id); });
    bf.addEventListener('click', function () { mostrar(foto.hidden); });
    abrir.pecas = function () { import('./aspen3d.js').then(function (m) { V = m.bancada($('#cena-bancada'), ver, PE.map(function (p) { return p[0]; }), pinar); if (atual) V.escolher(atual); }).catch(function () { mostrar(true); bf.hidden = true; }); };
  })();
})();
