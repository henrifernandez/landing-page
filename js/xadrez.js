/* xadrez.js: o tabuleiro. As regras vêm do motor.js, que também joga de pretas dentro de um Worker. */
(function () {
  'use strict';
  var d = document, M = window.Motor, tab = d.getElementById('tab'), diz = d.getElementById('x-diz'), log = d.getElementById('x-log'), dica = d.getElementById('x-dica'), PROF = 4, DAMA = 9;
  var L = ['', '', 'C', 'B', 'T', 'D', 'R'], ORD = [0, 0, 1, 2, 3, 4, 5], NOME = ['', 'peão', 'cavalo', 'bispo', 'torre', 'dama', 'rei'], fens = [M.INI], casas = {}, sel = null, ult = null, heat = null, pv = [], pensando = false, id = 0, fim = false;
  for (var r = 7; r >= 0; r--) for (var c = 0; c < 8; c++) (function (q) { var b = d.createElement('button'); b.type = 'button'; if ((q >> 4) + (q & 7) & 1) b.className = 'c'; b.dataset.b = b.className; b.appendChild(d.createElement('i')); b.appendChild(d.createElement('em')); b.addEventListener('click', function () { toque(q); }); tab.appendChild(b); casas[q] = b; })(r * 16 + c);
  var setas = d.createElementNS('http://www.w3.org/2000/svg', 'svg'); setas.setAttribute('viewBox', '0 0 80 80'); setas.setAttribute('class', 'setas'); setas.setAttribute('aria-hidden', 'true'); tab.appendChild(setas);
  function atual() { return fens[fens.length - 1]; }
  function san(m) {
    var de = m & 127, pa = m >> 7 & 127, t = Math.abs(M.em(de)), cap = M.em(pa) || m >> 17 === 1, s;
    if (m >> 17 === 2) s = pa > de ? 'O-O' : 'O-O-O'; else { s = L[t]; if (t > 1) { var o = M.legais().filter(function (x) { return x !== m && (x >> 7 & 127) === pa && Math.abs(M.em(x & 127)) === t; }); if (o.length) s += o.every(function (x) { return (x & 7) !== (de & 7); }) ? M.nome(de)[0] : M.nome(de)[1]; } else if (cap) s = M.nome(de)[0]; s += (cap ? 'x' : '') + M.nome(pa) + (m >> 14 & 7 ? '=' + L[m >> 14 & 7] : ''); }
    M.fazer(m); if (M.xeque()) s += M.legais().length ? '+' : '#'; M.voltar(); return s;
  }
  function pintar() {
    M.fen(atual()); var leg = sel === null ? [] : M.legais().filter(function (m) { return (m & 127) === sel; }), mx = heat ? Math.max.apply(null, heat) : 0, xq = M.xeque();
    Object.keys(casas).forEach(function (k) {
      var q = +k, b = casas[q], p = M.em(q), t = Math.abs(p), v = M.peca(q, DAMA * 100) / 100, sv = b.querySelector('.pc'), pode = leg.some(function (m) { return (m >> 7 & 127) === q; });
      b.className = b.dataset.b + (p > 0 ? ' br' : p < 0 ? ' pr' : '') + (ult && ult.indexOf(q) >= 0 ? ' ult' : '') + (sel === q ? ' pega' : '') + (pode ? ' pode' + (p ? ' tem' : '') : '') + (xq && t === 6 && (p > 0) === (M.vez() > 0) ? ' xq' : '');
      if (!sv) { sv = d.createElement('span'); sv.className = 'pc'; sv.setAttribute('aria-hidden', 'true'); b.insertBefore(sv, b.firstChild); } sv.hidden = !p; if (p) sv.style.backgroundPosition = (ORD[t] * 20) + '% ' + (p > 0 ? 0 : 100) + '%'; b.dataset.p = p;
      b.querySelector('em').textContent = !p ? '' : t === 6 ? 'rei' : v.toFixed(1).replace('.', ',').replace('-', '−'); b.querySelector('i').style.opacity = heat && mx ? (Math.pow(heat[q] / mx, .6) * .62).toFixed(2) : 0;
      b.setAttribute('aria-label', M.nome(q) + (p ? ', ' + NOME[t] + (p > 0 ? ' branco' : ' preto') : ', vazia') + (pode ? ', pode ir' : ''));
    });
    setas.innerHTML = pv.slice(0, 1).map(function (m) { var a = m & 127, z = m >> 7 & 127, x1 = (a & 7) * 10 + 5, y1 = 75 - (a >> 4) * 10, x2 = (z & 7) * 10 + 5, y2 = 75 - (z >> 4) * 10, h = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / h, uy = (y2 - y1) / h, ex = x2 - ux * 3.6, ey = y2 - uy * 3.6; return '<path d="M' + (x1 + ux * 3.6) + ' ' + (y1 + uy * 3.6) + 'L' + ex + ' ' + ey + '"/><polygon points="' + (x2 - ux) + ',' + (y2 - uy) + ' ' + (ex - uy * 1.8) + ',' + (ey + ux * 1.8) + ' ' + (ex + uy * 1.8) + ',' + (ey - ux * 1.8) + '"/>'; }).join('');
  }
  // a peça desliza da origem até o destino; no roque, a torre vai junto
  function deslizar(de, pa) {
    if (!casas[pa].animate || matchMedia('(prefers-reduced-motion:reduce)').matches) return; var sv = casas[pa].querySelector('.pc'), l = casas[pa].offsetWidth, x = ((de & 7) - (pa & 7)) * l, y = ((pa >> 4) - (de >> 4)) * l, b = casas[pa]; b.style.zIndex = 5;
    sv.animate([{ transform: 'translate(' + x + 'px,' + y + 'px)' }, { transform: 'translate(' + x / 2 + 'px,' + (y / 2 - l * .16) + 'px)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.3,0,.2,1)' }).onfinish = function () { b.style.zIndex = ''; };
  }
  function animar() { var de = ult[0], pa = ult[1]; deslizar(de, pa); M.fen(atual()); if (Math.abs(M.em(pa)) === 6 && Math.abs(pa - de) === 2) deslizar(pa > de ? pa + 1 : pa - 2, pa > de ? pa - 1 : pa + 1); }
  function acabou() {
    M.fen(atual()); if (!M.legais().length) { diz.textContent = M.xeque() ? (M.vez() < 0 ? 'Xeque-mate. Você ganhou do código.' : 'Xeque-mate. Desta vez o código ganhou.') : 'Empate por afogamento.'; return true; }
    var pos = atual().split(' ').slice(0, 4).join(' '); if (M.parado() || fens.filter(function (f) { return f.split(' ').slice(0, 4).join(' ') === pos; }).length > 2) { diz.textContent = 'Empate.'; return true; } return false;
  }
  function jogar(m) { M.fen(atual()); var s = san(m); M.fazer(m); fens.push(M.escrever()); ult = [m & 127, m >> 7 & 127]; sel = null; fim = acabou(); return s; }
  function toque(q) {
    if (pensando || fim) return; M.fen(atual()); if (sel !== null) { var m = M.legais().filter(function (x) { return (x & 127) === sel && (x >> 7 & 127) === q; })[0]; if (m) { pv = []; var s = jogar(m); pintar(); animar(); if (!fim) responder(s); return; } }
    if (M.em(q) > 0) { sel = sel === q ? null : q; if (!M.legais().some(function (x) { return (x & 127) === sel; }) && sel !== null) diz.textContent = 'Essa peça não tem para onde ir agora.'; else diz.textContent = sel === null ? 'Sua vez.' : 'Agora escolha a casa.'; } else { sel = null; diz.textContent = 'Você joga de brancas. Toque numa peça branca.'; } pintar();
  }

  /* o motor num Worker; se o navegador não deixar, pensa aqui mesmo */
  var W = null, espera = {}; try { W = new Worker('js/motor.js'); W.onmessage = function (e) { var f = espera[e.data.id]; delete espera[e.data.id]; if (f) f(e.data.r); }; W.onerror = function () { W = null; Object.keys(espera).forEach(function (k) { var f = espera[k]; delete espera[k]; aqui(f); }); }; } catch (e) { W = null; }
  function aqui(f) { setTimeout(function () { f(M.pensar(atual(), PROF, DAMA * 100)); }, 60); }
  function responder(seu) {
    pensando = true; diz.textContent = 'Você jogou ' + seu + '. Pensando.'; var meu = ++id, t0 = performance.now();
    function chegou(r) {
      var falta = 450 - (performance.now() - t0); if (falta > 0) return setTimeout(function () { chegou(r); }, falta); if (meu !== id) return; pensando = false; heat = r.calor; var s = jogar(r.lance), n = Math.abs(r.nota) < 5 ? 0 : r.nota / 100, esp = '';
      pv = r.pv.slice(1, 2); M.fen(atual()); if (pv.length) esp = san(pv[0]); if (!fim) diz.textContent = 'Ele jogou ' + s + (M.xeque() ? ', xeque' : '') + '. Sua vez.';
      var p = d.createElement('p'); function parte(t, x) { var e = d.createElement(t); e.textContent = x; p.appendChild(e); } parte('b', Math.floor(fens.length / 2) + '. ' + seu + ' ' + s); parte('span', '\n' + r.nos.toLocaleString('pt-BR') + ' posições em ' + r.ms + ' ms. ' + (Math.abs(r.nota) > 29000 ? 'Viu um mate.' : 'Conta ' + (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(1).replace('.', ',') + (n > .4 ? ', acha que você está melhor.' : n < -.4 ? ', acha que está ganhando.' : ', acha que está igual.')) + (esp ? ' Espera ' + esp + '.' : '')); p.style.whiteSpace = 'pre-wrap'; log.insertBefore(p, log.firstChild); log.scrollTop = 0; pintar(); animar();
    }
    if (W) { espera[meu] = chegou; W.postMessage({ id: meu, fen: atual(), prof: PROF, dama: DAMA * 100 }); } else aqui(chegou);
  }
  function abertura() { log.textContent = ''; var p = d.createElement('p'), s = d.createElement('span'); s.textContent = 'O que ele pensar aparece aqui.'; p.appendChild(s); log.appendChild(p); }
  d.getElementById('x-prof').addEventListener('click', function () { PROF = PROF % 5 + 1; this.textContent = PROF; dica.textContent = PROF === 1 ? 'Olha só o próprio lance. Vai cair em armadilha.' : 'Olha ' + PROF + ' lances à frente, contando os seus e os dele.'; });
  d.getElementById('x-dama').addEventListener('click', function () { DAMA = DAMA === 9 ? 1 : 9; this.textContent = DAMA; dica.textContent = DAMA === 1 ? 'Agora ele acha que a dama vale um peão. Veja o que ele faz com ela.' : 'A dama voltou a valer nove peões.'; pintar(); });
  d.getElementById('x-olho').addEventListener('click', function () { var v = tab.classList.toggle('olho'); this.setAttribute('aria-pressed', v); this.textContent = v ? 'Ver as peças' : 'Ver como o código vê'; dica.textContent = v ? 'Cada peça vira quanto ela vale naquela casa. Quanto mais azul a casa, mais ele pensou nela.' + (pv.length ? ' A seta é o lance que ele espera de você.' : '') : 'Mude um valor e ele passa a jogar diferente.'; });
  d.getElementById('x-desfaz').addEventListener('click', function () { if (fens.length < 2) return; id++; var par = fens.length % 2; pensando = false; fens.length -= par ? 2 : 1; if (par && log.firstChild) log.firstChild.remove(); if (!log.firstChild || fens.length < 2) abertura(); sel = ult = heat = null; pv = []; fim = false; diz.textContent = 'Voltou um lance. Sua vez.'; pintar(); });
  d.getElementById('x-nova').addEventListener('click', function () { id++; pensando = fim = false; fens = [M.INI]; sel = ult = heat = null; pv = []; abertura(); diz.textContent = 'Partida nova. Você joga de brancas.'; pintar(); });
  abertura(); pintar();
})();
