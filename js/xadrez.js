/* xadrez.js: tabuleiro e análise. As regras vêm do motor.js, que roda em dois Workers: um joga de pretas, o outro julga cada lance. */
(function () {
  'use strict';
  var d = document, M = window.Motor; function $(i) { return d.getElementById(i); }
  var tab = $('tab'), diz = $('x-diz'), tit = $('v-tit'), ved = $('veredito'), log = $('x-log'), dica = $('x-dica'), graf = $('x-graf'), regua = $('regua'), PROF = 4, DAMA = 9;
  var L = ['', '', 'C', 'B', 'T', 'D', 'R'], ORD = [0, 0, 1, 2, 3, 4, 5], NOME = ['', 'peão', 'cavalo', 'bispo', 'torre', 'dama', 'rei'], ART = ['', 'um peão', 'o cavalo', 'o bispo', 'a torre', 'a dama', 'o rei'];
  var TIPO = { brilhante: ['!!', 'Brilhante'], otimo: ['!', 'Ótimo lance'], melhor: ['★', 'Melhor lance'], bom: ['✓', 'Bom lance'], unico: ['→', 'Único lance'], imprecisao: ['?!', 'Imprecisão'], erro: ['?', 'Erro'], capivarada: ['??', 'Capivarada'] };
  var fens = [M.INI], jog = [], casas = {}, sel = null, heat = null, seta = null, pensando = false, vez = 0, fim = false;
  // jog: um item por lance, { m, san, r }, em que r é o julgamento (chega um pouco depois)
  for (var r = 7; r >= 0; r--) for (var c = 0; c < 8; c++) (function (q) { var b = d.createElement('button'); b.type = 'button'; if ((q >> 4) + (q & 7) & 1) b.className = 'c'; b.dataset.b = b.className; b.appendChild(d.createElement('i')); b.appendChild(d.createElement('em')); b.addEventListener('click', function () { toque(q); }); tab.appendChild(b); casas[q] = b; })(r * 16 + c);
  var setas = d.createElementNS('http://www.w3.org/2000/svg', 'svg'); setas.setAttribute('viewBox', '0 0 80 80'); setas.setAttribute('class', 'setas'); setas.setAttribute('aria-hidden', 'true'); tab.appendChild(setas);
  function atual() { return fens[fens.length - 1]; } function virg(n) { return Math.abs(n).toFixed(1).replace('.', ','); }
  function san(m) {
    var de = m & 127, pa = m >> 7 & 127, t = Math.abs(M.em(de)), cap = M.em(pa) || m >> 17 === 1, s;
    if (m >> 17 === 2) s = pa > de ? 'O-O' : 'O-O-O'; else { s = L[t]; if (t > 1) { var o = M.legais().filter(function (x) { return x !== m && (x >> 7 & 127) === pa && Math.abs(M.em(x & 127)) === t; }); if (o.length) s += o.every(function (x) { return (x & 7) !== (de & 7); }) ? M.nome(de)[0] : M.nome(de)[1]; } else if (cap) s = M.nome(de)[0]; s += (cap ? 'x' : '') + M.nome(pa) + (m >> 14 & 7 ? '=' + L[m >> 14 & 7] : ''); }
    M.fazer(m); if (M.xeque()) s += M.legais().length ? '+' : '#'; M.voltar(); return s;
  }

  /* ---------- tabuleiro ---------- */
  function pintar() {
    M.fen(atual()); var leg = sel === null ? [] : M.legais().filter(function (m) { return (m & 127) === sel; }), mx = heat ? Math.max.apply(null, heat) : 0, xq = M.xeque(), u = jog[jog.length - 1], a = u && [u.m & 127, u.m >> 7 & 127];
    // o selo fica nos dois últimos lances: o seu e a resposta
    var selos = {}; jog.slice(-2).forEach(function (x) { var pa = x.m >> 7 & 127; if (x.r) selos[pa] = x.r.tipo; else delete selos[pa]; });
    Object.keys(casas).forEach(function (k) {
      var q = +k, b = casas[q], p = M.em(q), t = Math.abs(p), v = M.peca(q, DAMA * 100) / 100, sv = b.querySelector('.pc'), pode = leg.some(function (m) { return (m >> 7 & 127) === q; }), s = p && selos[q], e = b.querySelector('u');
      b.className = b.dataset.b + (p > 0 ? ' br' : p < 0 ? ' pr' : '') + (a && a.indexOf(q) >= 0 ? ' ult' : '') + (sel === q ? ' pega' : '') + (pode ? ' pode' + (p ? ' tem' : '') : '') + (xq && t === 6 && (p > 0) === (M.vez() > 0) ? ' xq' : '') + (s ? ' jul q-' + s : '');
      if (!sv) { sv = d.createElement('span'); sv.className = 'pc'; sv.setAttribute('aria-hidden', 'true'); b.insertBefore(sv, b.firstChild); } sv.hidden = !p; if (p) sv.style.backgroundPosition = ORD[t] * 20 + '% ' + (p > 0 ? 0 : 100) + '%';
      if (!s && e) e.remove(); else if (s && (!e || e.dataset.t !== s + jog.length)) { if (e) { if (e.dataset.t.indexOf(s) === 0) { e.dataset.t = s + jog.length; e = null; } else e.remove(); } if (!b.querySelector('u')) { e = d.createElement('u'); e.textContent = TIPO[s][0]; e.dataset.t = s + jog.length; b.appendChild(e); } }
      b.querySelector('em').textContent = !p ? '' : t === 6 ? 'rei' : (v < 0 ? '−' : '') + virg(v); b.querySelector('i').style.opacity = tab.classList.contains('olho') && heat && mx ? (Math.pow(heat[q] / mx, .6) * .62).toFixed(2) : 0;
      b.setAttribute('aria-label', M.nome(q) + (p ? ', ' + NOME[t] + (p > 0 ? ' branco' : ' preto') : ', vazia') + (pode ? ', pode ir' : ''));
    });
    setas.innerHTML = seta === null ? '' : (function (m) { var a = m & 127, z = m >> 7 & 127, x1 = (a & 7) * 10 + 5, y1 = 75 - (a >> 4) * 10, x2 = (z & 7) * 10 + 5, y2 = 75 - (z >> 4) * 10, h = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / h, uy = (y2 - y1) / h, ex = x2 - ux * 3.6, ey = y2 - uy * 3.6; return '<path d="M' + (x1 + ux * 2.6) + ' ' + (y1 + uy * 2.6) + 'L' + ex + ' ' + ey + '"/><polygon points="' + (x2 - ux) + ',' + (y2 - uy) + ' ' + (ex - uy * 1.8) + ',' + (ey + ux * 1.8) + ' ' + (ex + uy * 1.8) + ',' + (ey - ux * 1.8) + '"/>'; })(seta);
  }
  function deslizar(de, pa) {
    if (!casas[pa].animate || matchMedia('(prefers-reduced-motion:reduce)').matches) return; var sv = casas[pa].querySelector('.pc'), l = casas[pa].offsetWidth, x = ((de & 7) - (pa & 7)) * l, y = ((pa >> 4) - (de >> 4)) * l, b = casas[pa]; b.style.zIndex = 5;
    sv.animate([{ transform: 'translate(' + x + 'px,' + y + 'px)' }, { transform: 'translate(' + x / 2 + 'px,' + (y / 2 - l * .16) + 'px)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.3,0,.2,1)' }).onfinish = function () { b.style.zIndex = ''; };
  }
  function animar(m) { var de = m & 127, pa = m >> 7 & 127; deslizar(de, pa); M.fen(atual()); if (Math.abs(M.em(pa)) === 6 && Math.abs(pa - de) === 2) deslizar(pa > de ? pa + 1 : pa - 2, pa > de ? pa - 1 : pa + 1); }

  /* ---------- o que dizer de cada lance ---------- */
  function mateEm(n) { return Math.ceil((30000 - Math.abs(n)) / 2); }
  function explica(i) {
    var x = jog[i], r = x.r, meu = i % 2 === 0, f = fens[i], suj = meu ? 'Você' : 'Ele', best, resp = '', cai = 0; M.fen(f); best = san(r.melhor); var roque = x.m >> 17 === 2, comeu = Math.abs(M.em(x.m >> 7 & 127));
    M.fazer(x.m); var acabou = !M.legais().length; if (r.pv[1]) { cai = Math.abs(M.em(r.pv[1] >> 7 & 127)); resp = san(r.pv[1]); } M.voltar(); var alt = r.melhor === x.m ? '' : ' Melhor era ' + best + '.';
    if (acabou && r.nota > 29000) return 'Xeque-mate.' + (r.tipo === 'brilhante' ? ' E entregando material.' : '');
    if (r.tipo === 'brilhante') return suj + (cai && cai > 1 ? ' entregou ' + ART[cai] : ' entregou material') + (r.nota > 29000 ? ' e o mate é forçado, em ' + mateEm(r.nota) + '.' : ' e mesmo assim a posição é boa.');
    if (r.tipo === 'unico') return 'Não havia outra jogada possível.';
    if (r.nota > 29000) return 'Mate forçado em ' + mateEm(r.nota) + '.';
    if (r.tipo === 'otimo') return comeu ? 'Era a captura certa. Qualquer outra jogada deixava a posição bem pior.' : 'Só esse lance resolvia. O segundo melhor já era bem pior.';
    if (r.tipo === 'melhor') return roque ? 'Rei protegido e torre em jogo.' : comeu && r.dado < -90 ? suj + (comeu === 1 ? ' ganhou um peão.' : ' ganhou material.') : x.r.melhor === x.m ? 'É a primeira escolha da análise.' : 'Vale o mesmo que ' + best + ', a primeira escolha da análise.';
    if (r.tipo === 'bom') return 'Joga bem, mas ' + best + ' era um pouco mais forte.';
    if (r.nota < -29000) return 'Deixa mate em ' + mateEm(r.nota) + (resp ? ', começando por ' + resp : '') + '.' + alt;
    if (r.notaMelhor > 29000) return 'Tinha mate em ' + mateEm(r.notaMelhor) + ' com ' + best + '.';
    if (r.dado >= 90 && resp && cai) return 'Depois de ' + resp + ', ' + suj.toLowerCase() + ' perde ' + ART[cai] + '.' + alt;
    return (r.tipo === 'imprecisao' ? 'Entrega um pouco da vantagem.' : 'A posição piora bastante.') + alt;
  }
  function mostra(tipo, t, texto) { ved.className = 'veredito' + (tipo ? ' q-' + tipo : ''); ved.firstElementChild.textContent = tipo ? TIPO[tipo][0] : ''; tit.textContent = t; diz.textContent = texto; if (tipo) { ved.offsetWidth; ved.classList.add('novo'); } }
  // o destaque é o seu lance; a resposta do código entra numa frase curta
  function veredito() {
    var n = jog.length, i = n - 1 - (n % 2 ? 0 : 1), x = jog[i], o = jog[i + 1]; if (!x) return; if (fim) return resumo(); if (!x.r) return;
    var t = x.san + ', ' + TIPO[x.r.tipo][1].toLowerCase(), txt = explica(i); if (o) txt += ' Ele respondeu ' + o.san + (o.r ? ', ' + TIPO[o.r.tipo][1].toLowerCase() : '') + '.'; else if (pensando) txt += ' Ele está pensando.';
    var novo = tit.textContent !== t; if (novo) mostra(x.r.tipo, t, txt); else diz.textContent = txt;
  }
  function conta(lado) { var o = {}; jog.forEach(function (x, i) { if (i % 2 === lado && x.r) o[x.r.tipo] = (o[x.r.tipo] || 0) + 1; }); return o; }
  function plural(n, s, p) { return n + ' ' + (n > 1 ? p : s); }
  function resumo() {
    var o = conta(0), l = []; if (o.brilhante) l.push(plural(o.brilhante, 'brilhante', 'brilhantes')); if (o.otimo) l.push(plural(o.otimo, 'ótimo', 'ótimos')); if (o.melhor) l.push(plural(o.melhor, 'melhor lance', 'melhores lances')); if (o.imprecisao) l.push(plural(o.imprecisao, 'imprecisão', 'imprecisões')); if (o.erro) l.push(plural(o.erro, 'erro', 'erros')); if (o.capivarada) l.push(plural(o.capivarada, 'capivarada', 'capivaradas'));
    var falta = jog.some(function (x) { return !x.r; }), p = media(0); mostra('', fim, falta ? 'Fechando a análise da partida.' : 'Sua precisão foi de ' + Math.round(p) + '%' + (l.length ? ', com ' + l.join(', ').replace(/, ([^,]*)$/, ' e $1') : '') + '.');
  }

  /* ---------- placar, gráfico e lista ---------- */
  function media(lado) { var s = 0, n = 0; jog.forEach(function (x, i) { if (i % 2 === lado && x.r) { s += x.r.precisao; n++; } }); return n ? s / n : 0; }
  function chance(n) { return 50 + 50 * (2 / (1 + Math.exp(-.00368208 * Math.max(-1500, Math.min(1500, n)))) - 1); }
  function painel() {
    var pts = [50], u = 0; jog.forEach(function (x) { if (x.r) u = x.r.brancas; pts.push(chance(u)); }); var W = 300 / Math.max(12, pts.length - 1);
    graf.innerHTML = '<path d="M0 84' + pts.map(function (p, i) { return 'L' + (i * W).toFixed(1) + ' ' + (84 - p * .84).toFixed(1); }).join('') + 'L' + ((pts.length - 1) * W).toFixed(1) + ' 84Z"/><line x1="0" x2="300" y1="42" y2="42"/>';
    regua.firstElementChild.style.transform = 'scaleY(' + pts[pts.length - 1] / 100 + ')'; regua.classList.toggle('neg', u < 0); regua.lastElementChild.textContent = Math.abs(u) > 29000 ? 'M' + mateEm(u) : virg(u / 100); regua.setAttribute('aria-label', Math.abs(u) < 30 ? 'Vantagem igual' : 'Vantagem de ' + virg(u / 100) + (u > 0 ? ' para você' : ' para o código'));
    [['p-voce', 0], ['p-cod', 1]].forEach(function (p) { $(p[0]).textContent = jog.some(function (x, i) { return i % 2 === p[1] && x.r; }) ? Math.round(media(p[1])) + '%' : ''; }); log.textContent = '';
    if (!jog.length) { var v = d.createElement('p'); v.className = 'vazio'; v.textContent = 'Os lances e as notas aparecem aqui.'; log.appendChild(v); return; }
    for (var i = 0; i < jog.length; i += 2) { var p = d.createElement('p'), n = d.createElement('span'); n.textContent = i / 2 + 1 + '.'; p.appendChild(n); [jog[i], jog[i + 1]].forEach(function (x) { if (!x) return; var s = d.createElement('s'), e = d.createElement('u'); s.textContent = x.san; if (x.r) { e.className = 'q-' + x.r.tipo; e.textContent = TIPO[x.r.tipo][0]; e.title = TIPO[x.r.tipo][1]; s.insertBefore(e, s.firstChild); } p.appendChild(s); }); log.appendChild(p); }
    log.scrollTop = log.scrollHeight;
  }

  /* ---------- partida ---------- */
  function acabou() {
    M.fen(atual()); if (!M.legais().length) return M.xeque() ? (M.vez() < 0 ? 'Xeque-mate, você ganhou do código' : 'Xeque-mate, o código ganhou') : 'Empate por afogamento';
    var pos = atual().split(' ').slice(0, 4).join(' '); return M.parado() || fens.filter(function (f) { return f.split(' ').slice(0, 4).join(' ') === pos; }).length > 2 ? 'Partida empatada' : false;
  }
  function jogar(m) {
    var f = atual(), ant = jog.length ? jog[jog.length - 1].m >> 7 & 127 : -1, x, meu = vez; M.fen(f); x = { m: m, san: san(m), r: null }; M.fazer(m); fens.push(M.escrever()); jog.push(x); sel = null; seta = null; fim = acabou();
    pedir('juiz', { fen: f, julgar: m, ultimo: ant }, function (r) { if (meu !== vez) return; x.r = r; x.t = performance.now(); var i = jog.indexOf(x); if (i % 2 === 0 && /imprecisao|erro|capivarada/.test(r.tipo) && jog.length - i < 3 && !tab.classList.contains('olho')) { /* mostra o que era melhor, sem atrapalhar a próxima jogada */ if (sel === null) seta = r.melhor; } painel(); veredito(); pintar(); });
    painel(); return x;
  }
  function toque(q) {
    if (pensando || fim) return; M.fen(atual()); if (sel !== null) { var m = M.legais().filter(function (x) { return (x & 127) === sel && (x >> 7 & 127) === q; })[0]; if (m) { jogar(m); mostra('', jog[jog.length - 1].san, 'Analisando o seu lance.'); pintar(); animar(m); if (fim) veredito(); else responder(); return; } }
    if (M.em(q) > 0) { sel = sel === q ? null : q; seta = null; if (sel !== null && !M.legais().some(function (x) { return (x & 127) === sel; })) diz.textContent = 'Essa peça não tem para onde ir agora.'; } else sel = null; pintar();
  }
  var W = {}, fila = {}, id = 0; ['jogador', 'juiz'].forEach(function (n) { try { W[n] = new Worker('js/motor.js'); W[n].onmessage = function (e) { var f = fila[e.data.id]; delete fila[e.data.id]; if (f) f.fn(e.data.r); }; W[n].onerror = function () { W[n] = null; Object.keys(fila).forEach(function (k) { var f = fila[k]; if (f.n === n) { delete fila[k]; aqui(f.o, f.fn); } }); }; } catch (e) { W[n] = null; } });
  function aqui(o, fn) { setTimeout(function () { fn(o.julgar ? M.julgar(o.fen, o.julgar, o.ultimo) : M.pensar(o.fen, o.prof, o.dama)); }, 60); }
  function pedir(n, o, fn) { if (!W[n]) return aqui(o, fn); o.id = ++id; fila[o.id] = { n: n, o: o, fn: fn }; W[n].postMessage(o); }
  function responder() {
    pensando = true; var meu = vez, t0 = performance.now(), i = jog.length - 1;
    pedir('jogador', { fen: atual(), prof: PROF, dama: DAMA * 100 }, function chegou(r) {
      if (meu !== vez) return; var t = performance.now() - t0; var y = jog[i], ruim = y.r && /imprecisao|erro|capivarada/.test(y.r.tipo); if (t < 900 || (!y.r && t < 2600) || (ruim && performance.now() - y.t < 1700)) return setTimeout(function () { chegou(r); }, 120); // dá tempo de ler o seu veredito
      pensando = false; heat = r.calor; jogar(r.lance); if (jog[i].r && /imprecisao|erro|capivarada/.test(jog[i].r.tipo)) seta = null; pintar(); animar(r.lance); veredito();
    });
  }
  function voltaInicio() { mostra('', 'Você joga de brancas', 'Toque numa peça e depois na casa.'); }
  $('x-prof').addEventListener('click', function () { PROF = PROF % 5 + 1; this.textContent = PROF; dica.textContent = PROF === 1 ? 'Ele só olha o próprio lance. Vai cair em armadilha.' : 'Ele olha ' + PROF + ' lances à frente, contando os seus e os dele.'; });
  $('x-dama').addEventListener('click', function () { DAMA = DAMA === 9 ? 1 : 9; this.textContent = DAMA; dica.textContent = DAMA === 1 ? 'Agora ele acha que a dama vale um peão. As capivaradas vêm.' : 'A dama voltou a valer nove peões.'; pintar(); });
  $('x-olho').addEventListener('click', function () { var v = tab.classList.toggle('olho'); this.setAttribute('aria-pressed', v); this.textContent = v ? 'Ver as peças' : 'Ver como o código vê'; dica.textContent = v ? 'Cada peça vira quanto ela vale naquela casa. Quanto mais azul a casa, mais ele pensou nela.' : 'Mude um valor e ele passa a jogar diferente.'; pintar(); });
  $('x-desfaz').addEventListener('click', function () { if (!jog.length) return; vez++; pensando = false; var n = jog.length % 2 ? 1 : 2; jog.length -= n; fens.length -= n; sel = heat = seta = null; fim = false; jog.forEach(function (x, i) { if (!x.r) pedir('juiz', { fen: fens[i], julgar: x.m, ultimo: i ? jog[i - 1].m >> 7 & 127 : -1 }, function (r) { x.r = r; painel(); }); }); if (jog.length) mostra('', 'Lance desfeito', 'Sua vez de novo.'); else voltaInicio(); painel(); pintar(); });
  $('x-nova').addEventListener('click', function () { vez++; pensando = fim = false; fens = [M.INI]; jog = []; sel = heat = seta = null; voltaInicio(); painel(); pintar(); });
  painel(); pintar();
})();
