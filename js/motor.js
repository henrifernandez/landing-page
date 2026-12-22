/* motor.js: um motor de xadrez pequeno. Gera lances, soma o valor das peças e procura com poda alfa-beta.
   Roda num Worker para não travar a página; a mesma API (Motor) serve à página para conferir as regras.
   Casas em 0x88: fileira * 16 + coluna, com a1 = 0. Peças: 1 peão, 2 cavalo, 3 bispo, 4 torre, 5 dama, 6 rei; pretas negativas. */
(function (raiz) {
  'use strict';
  var N = [31, 33, 14, 18, -31, -33, -14, -18], B = [15, 17, -15, -17], T = [1, -1, 16, -16], Q = B.concat(T);
  var VAL = [0, 100, 300, 310, 500, 900, 0], INI = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  var ROQ = new Uint8Array(128).fill(15); ROQ[0] = 13; ROQ[7] = 14; ROQ[4] = 12; ROQ[112] = 7; ROQ[119] = 11; ROQ[116] = 3;
  var b = new Int8Array(128), vez = 1, roque = 15, ep = -1, meio = 0, rei = [4, 116], pilha = [];

  function fen(s) {
    var p = s.split(' '), r = 7, c = 0; b.fill(0); pilha.length = 0;
    for (var i = 0; i < p[0].length; i++) { var x = p[0][i]; if (x === '/') { r--; c = 0; } else if (x > '0' && x < '9') c += +x; else { var t = 'pnbrqk'.indexOf(x.toLowerCase()) + 1, k = x === x.toLowerCase() ? -1 : 1, q = r * 16 + c++; b[q] = t * k; if (t === 6) rei[k > 0 ? 0 : 1] = q; } }
    vez = p[1] === 'b' ? -1 : 1; roque = 0; for (i = 0; i < 4; i++) if (p[2].indexOf('KQkq'[i]) >= 0) roque |= 1 << i;
    ep = p[3] && p[3] !== '-' ? casa(p[3]) : -1; meio = +p[4] || 0;
  }
  function casa(n) { return (n.charCodeAt(1) - 49) * 16 + n.charCodeAt(0) - 97; }
  function nome(q) { return String.fromCharCode(97 + (q & 7)) + ((q >> 4) + 1); }

  function atacada(q, por) {
    var i, d, x;
    d = q - 16 * por; for (i = -1; i < 2; i += 2) if (!((d + i) & 136) && b[d + i] === por) return true;
    for (i = 0; i < 8; i++) { x = q + N[i]; if (!(x & 136) && b[x] === 2 * por) return true; x = q + Q[i]; if (!(x & 136) && b[x] === 6 * por) return true; }
    for (i = 0; i < 8; i++) { x = q + Q[i]; while (!(x & 136)) { d = b[x] * por; if (b[x]) { if (d === 5 || d === (i < 4 ? 3 : 4)) return true; break; } x += Q[i]; } }
    return false;
  }
  function xeque() { return atacada(rei[vez > 0 ? 0 : 1], -vez); }

  // lance: origem | destino << 7 | promoção << 14 | especial << 17 (1 en passant, 2 roque)
  function gerar(so) {
    var L = [], q, t, i, x, d;
    function peao(de, pa, f) { var r = pa >> 4; if (r === 0 || r === 7) { for (var k = 5; k > 1; k--) { L.push(de | pa << 7 | k << 14); if (so) break; } } else L.push(de | pa << 7 | (f || 0) << 17); }
    for (q = 0; q < 120; q++) {
      if (q & 136) { q += 7; continue; } t = b[q] * vez; if (t <= 0) continue;
      if (t === 1) {
        d = 16 * vez; x = q + d;
        if (!b[x] && (!so || x >> 4 === 0 || x >> 4 === 7)) { peao(q, x); if (!so && q >> 4 === (vez > 0 ? 1 : 6) && !b[x + d]) peao(q, x + d); }
        for (i = -1; i < 2; i += 2) { x = q + d + i; if (x & 136) continue; if (b[x] * vez < 0) peao(q, x); else if (x === ep) peao(q, x, 1); }
      } else {
        var D = t === 2 ? N : t === 3 ? B : t === 4 ? T : Q;
        for (i = 0; i < D.length; i++) { x = q + D[i]; while (!(x & 136)) { if (b[x]) { if (b[x] * vez < 0) L.push(q | x << 7); break; } if (!so) L.push(q | x << 7); if (t === 2 || t === 6) break; x += D[i]; } }
        if (t === 6 && !so) {
          var s = vez > 0 ? 0 : 2; q = rei[vez > 0 ? 0 : 1];
          if (roque & 1 << s && !b[q + 1] && !b[q + 2] && !atacada(q, -vez) && !atacada(q + 1, -vez)) L.push(q | q + 2 << 7 | 2 << 17);
          if (roque & 2 << s && !b[q - 1] && !b[q - 2] && !b[q - 3] && !atacada(q, -vez) && !atacada(q - 1, -vez)) L.push(q | q - 2 << 7 | 2 << 17);
        }
      }
    }
    return L;
  }
  function fazer(m) {
    var de = m & 127, pa = m >> 7 & 127, pr = m >> 14 & 7, f = m >> 17, p = b[de], c = b[pa], t = p * vez;
    if (f === 1) { c = b[pa - 16 * vez]; b[pa - 16 * vez] = 0; }
    pilha.push(m, c, roque, ep, meio); b[pa] = pr ? pr * vez : p; b[de] = 0; if (t === 6) rei[vez > 0 ? 0 : 1] = pa;
    if (f === 2) { if (pa > de) { b[pa - 1] = b[pa + 1]; b[pa + 1] = 0; } else { b[pa + 1] = b[pa - 2]; b[pa - 2] = 0; } }
    roque &= ROQ[de] & ROQ[pa]; ep = t === 1 && Math.abs(pa - de) === 32 ? (de + pa) / 2 : -1; meio = t === 1 || c ? 0 : meio + 1; vez = -vez;
    if (atacada(rei[vez > 0 ? 1 : 0], vez)) { voltar(); return false; } return true;
  }
  function voltar() {
    meio = pilha.pop(); ep = pilha.pop(); roque = pilha.pop(); var c = pilha.pop(), m = pilha.pop(), de = m & 127, pa = m >> 7 & 127, f = m >> 17; vez = -vez;
    b[de] = m >> 14 & 7 ? vez : b[pa]; b[pa] = 0; if (f === 1) b[pa - 16 * vez] = c; else b[pa] = c; if (b[de] * vez === 6) rei[vez > 0 ? 0 : 1] = de;
    if (f === 2) { if (pa > de) { b[pa + 1] = b[pa - 1]; b[pa - 1] = 0; } else { b[pa - 2] = b[pa + 1]; b[pa + 1] = 0; } }
  }
  function legais() { return gerar().filter(function (m) { if (!fazer(m)) return false; voltar(); return true; }); }

  // quanto vale a peça de uma casa, em centésimos de peão: valor fixo mais um bônus pela posição
  function peca(q, final) {
    var p = b[q], k = p > 0 ? 1 : -1, t = p * k, c = q & 7, r = k > 0 ? q >> 4 : 7 - (q >> 4), m = 3.5 - Math.max(Math.abs(c - 3.5), Math.abs(r - 3.5)), v = VAL[t];
    if (t === 1) v += r * 5 + (c > 1 && c < 6 && r > 1 ? 8 : 0) + ((c === 3 || c === 4) && r > 2 ? 16 : 0) + (r > 4 ? 25 : 0);
    else if (t === 2) v += m * 14 - 14 - (r ? 0 : 10); else if (t === 3) v += m * 7 - (r ? 0 : 14); else if (t === 4) v += (r === 6 ? 18 : 0) + (c === 3 || c === 4 ? 6 : 0); else if (t === 5) v += m * 2;
    else v += final ? m * 12 : -r * 18 + (r === 0 && (c === 6 || c === 2 || c === 1) ? 28 : 0) - (r === 0 && c > 2 && c < 6 ? 6 : 0);
    return v * k;
  }
  function eFinal() { var s = 0; for (var q = 0; q < 120; q++) { if (q & 136) { q += 7; continue; } var t = Math.abs(b[q]); if (t > 1 && t < 6) s += t === 5 ? 9 : t === 4 ? 5 : 3; } return s < 27; }
  function avaliar() { var s = 0, f = eFinal(); for (var q = 0; q < 120; q++) { if (q & 136) { q += 7; continue; } if (b[q]) s += peca(q, f); } return s; }

  var nos, calor, fimT, parar;
  function ordenar(L, pri) { var n = L.map(function (m) { var c = Math.abs(b[m >> 7 & 127]); return m === pri ? 1e6 : (c ? 1000 + VAL[c] * 10 - Math.abs(b[m & 127]) * 10 : 0) + (m >> 14 & 7) * 100; }); return L.map(function (m, i) { return i; }).sort(function (x, y) { return n[y] - n[x]; }).map(function (i) { return L[i]; }); }
  function calma(a, z) {
    nos++; var s = avaliar() * vez; if (s >= z) return z; if (s > a) a = s; var L = ordenar(gerar(true));
    for (var i = 0; i < L.length; i++) { if (!fazer(L[i])) continue; s = -calma(-z, -a); voltar(); if (s >= z) return z; if (s > a) a = s; } return a;
  }
  function buscar(p, a, z, n, pv, pri) {
    var xq = xeque(); if (xq && n < 9) p++; /* em xeque, olha um lance a mais */ if (p <= 0) return calma(a, z); nos++; if (!(nos & 1023) && Date.now() > fimT) parar = true; if (parar) return 0; if (n && meio >= 100) return 0;
    var L = ordenar(gerar(), pri), ha = false, s, f;
    for (var i = 0; i < L.length; i++) {
      if (!fazer(L[i])) continue; ha = true; calor[L[i] >> 7 & 127]++; f = []; s = -buscar(p - 1, -z, -a, n + 1, f); voltar(); if (parar) return 0;
      if (s > a) { a = s; pv.length = 0; pv.push(L[i]); Array.prototype.push.apply(pv, f); if (a >= z) return z; }
    }
    if (!ha) return xq ? n - 30000 : 0; return a;
  }
  function pensar(f, prof, dama) {
    fen(f); VAL[5] = dama || 900; nos = 0; calor = new Float64Array(128); parar = false; var t = Date.now(), r = null; fimT = t + 2500;
    for (var p = 1; p <= prof; p++) { var pv = [], s = buscar(p, -1e5, 1e5, 0, pv, r && r.pv[0]); if (parar) break; if (pv.length) r = { lance: pv[0], pv: pv, nota: s * vez, prof: p }; if (Math.abs(s) > 29000) break; }
    if (!r) r = { lance: legais()[0], pv: [], nota: 0, prof: 1 }; r.nos = nos; r.ms = Date.now() - t; r.calor = Array.from(calor); return r;
  }
  // material puro, do lado de quem joga, já resolvidas as capturas: serve para saber se uma peça foi entregue
  function material() { var s = 0; for (var q = 0; q < 120; q++) { if (q & 136) { q += 7; continue; } var t = Math.abs(b[q]); if (t && t < 6) s += b[q] > 0 ? VAL[t] : -VAL[t]; } return s * vez; }
  function trocas(a, z, n) { var s = material(); if (s >= z || n > 9) return s; if (s > a) a = s; var L = ordenar(gerar(true)); for (var i = 0; i < L.length; i++) { if (!fazer(L[i])) continue; s = -trocas(-z, -a, n + 1); voltar(); if (s >= z) return s; if (s > a) a = s; } return a; }
  // chance de vencer, de 0 a 100, a partir da nota em centésimos de peão (mesma curva usada pelo Lichess)
  function chance(n) { return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * Math.max(-1500, Math.min(1500, n)))) - 1); }
  // dá nota para todos os lances de uma posição e compara com o que foi jogado
  function julgar(f, lance, ultimo) {
    fen(f); VAL[5] = 900; nos = 0; calor = new Float64Array(128); parar = false; var t = Date.now(), L = legais().map(function (m) { return { lance: m, nota: 0, pv: [] }; }), feito = 0; fimT = t + 2000;
    for (var p = 2; p <= 5; p++) {
      var novo = []; for (var i = 0; i < L.length; i++) { var pv = []; fazer(L[i].lance); var s = -buscar(p - 1, -1e5, 1e5, 1, pv, L[i].pv[1]); voltar(); if (parar) break; novo.push({ lance: L[i].lance, nota: s, pv: [L[i].lance].concat(pv) }); }
      if (parar) break; novo.sort(function (x, y) { return y.nota - x.nota; }); L = novo; feito = p; if (Date.now() - t > 420) break;
    }
    parar = false; fimT = Date.now() + 1000; var M = L[0], J = L.filter(function (x) { return x.lance === lance; })[0], cM = chance(M.nota), cJ = chance(J.nota), perda = Math.max(0, cM - cJ), mat = trocas(-1e5, 1e5, 0), cap = Math.abs(b[lance >> 7 & 127]), pa = lance >> 7 & 127, m0 = material();
    fazer(lance); var m1 = -trocas(-1e5, 1e5, 0); voltar(); var dado = m0 - m1, tipo;
    if (L.length === 1) tipo = 'unico'; else if (perda < 2 && dado >= 200 && J.nota > -60 && (M.nota < 900 || (J.nota > 29000 && J.nota < 29999)) && L[1].nota < 1200 && dado > (m0 - mat) + 150) tipo = 'brilhante';
    else if (J === M && cM - chance(L[1].nota) >= 10 && !(cap && pa === ultimo)) tipo = 'otimo'; else if (J === M || perda < .6) tipo = 'melhor'; else if (perda < 5) tipo = 'bom'; else if (perda < 10) tipo = 'imprecisao'; else if (perda < 18) tipo = 'erro'; else tipo = 'capivarada';
    var k = vez; return { tipo: tipo, perda: perda, precisao: Math.max(0, Math.min(100, 103.1668 * Math.exp(-.04354 * perda) - 3.1669)), melhor: M.lance, notaMelhor: M.nota, nota: J.nota, brancas: J.nota * k, pvMelhor: M.pv.slice(0, 4), pv: J.pv.slice(0, 4), dado: dado, prof: feito, nos: nos, ms: Date.now() - t };
  }
  function perft(p) { if (!p) return 1; var s = 0; gerar().forEach(function (m) { if (fazer(m)) { s += perft(p - 1); voltar(); } }); return s; }
  function parado() { if (meio >= 100) return true; var n = 0; for (var q = 0; q < 120; q++) { if (q & 136) { q += 7; continue; } var t = Math.abs(b[q]); if (t && t < 6) { if (t !== 2 && t !== 3) return false; n++; } } return n < 2; }
  function escrever() { var s = '', r, c, v; for (r = 7; r >= 0; r--) { v = 0; for (c = 0; c < 8; c++) { var p = b[r * 16 + c]; if (!p) v++; else { if (v) s += v; v = 0; var l = 'pnbrqk'[Math.abs(p) - 1]; s += p > 0 ? l.toUpperCase() : l; } } if (v) s += v; if (r) s += '/'; } var k = ''; for (c = 0; c < 4; c++) if (roque & 1 << c) k += 'KQkq'[c]; return s + (vez > 0 ? ' w ' : ' b ') + (k || '-') + ' ' + (ep < 0 ? '-' : nome(ep)) + ' ' + meio + ' 1'; }

  raiz.Motor = { INI: INI, fen: fen, escrever: escrever, legais: legais, fazer: fazer, voltar: voltar, xeque: xeque, pensar: pensar, julgar: julgar, perft: perft, parado: parado, casa: casa, nome: nome,
    em: function (q) { return b[q]; }, vez: function () { return vez; }, peca: function (q, dama) { VAL[5] = dama; return b[q] ? peca(q, eFinal()) : 0; }, soma: function (dama) { VAL[5] = dama; return avaliar(); } };
  if (typeof document === 'undefined' && typeof raiz.postMessage === 'function') raiz.onmessage = function (e) { var x = e.data; raiz.postMessage({ id: x.id, r: x.julgar ? raiz.Motor.julgar(x.fen, x.julgar, x.ultimo) : raiz.Motor.pensar(x.fen, x.prof, x.dama) }); };
})(typeof self !== 'undefined' ? self : globalThis);
