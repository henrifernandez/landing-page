/* tabuleiro.js: a partida em 3D. Uma casa mede 1. As peças são geradas aqui, sem modelos externos.
   window.Tabuleiro = { pular(n), ir(n), camera({...}), vez(sim, fn), mate(), aoMudar(fn) } */
(function () {
  'use strict';
  if (!window.THREE || !window.PARTIDA) return;
  var palco = document.getElementById('palco'), R, cena, cam, tela, larg = 0, alt = 0, pend = false;
  var calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var L = PARTIDA.lances, N = L.length;
  function V(x, y) { return new THREE.Vector2(x, y); }
  function casa(n) { return { x: n.charCodeAt(0) - 97 - 3.5, z: 4.5 - +n[1] }; }
  function suave(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }

  try { R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return; }
  tela = R.domElement; tela.setAttribute('aria-hidden', 'true'); palco.appendChild(tela);
  R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(26, 1, 0.5, 90);
  // estúdio que só existe no reflexo
  (function () {
    var e = new THREE.Scene(), pm = new THREE.PMREMGenerator(R);
    e.add(new THREE.Mesh(new THREE.BoxGeometry(60, 40, 60), new THREE.MeshBasicMaterial({ color: 0x0a1326, side: THREE.BackSide })));
    [[0, 18, 0, 26, 1, 16, 7, 0xe6eeff], [-28, 6, 4, 1, 22, 9, 8, 0xffffff], [28, 4, -6, 1, 20, 5, 5, 0xffe0dc], [0, 2, 28, 18, 5, 1, 1.4, 0xffffff]].forEach(function (c) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(c[3], c[4], c[5]), new THREE.MeshBasicMaterial({ color: new THREE.Color(c[7]).multiplyScalar(c[6]) })); m.position.set(c[0], c[1], c[2]); e.add(m);
    });
    cena.environment = pm.fromScene(e, 0.02).texture; pm.dispose();
  })();
  var sol = new THREE.SpotLight(0xffffff, 1.25, 0, 0.42, 0.7, 0); sol.position.set(-9, 17, 9); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0003; sol.shadow.normalBias = 0.02; sol.shadow.radius = 5; sol.shadow.camera.near = 8; sol.shadow.camera.far = 40;
  cena.add(sol, sol.target, new THREE.AmbientLight(0xffffff, 0.12));

  function fis(c, r, cc) { return new THREE.MeshPhysicalMaterial({ color: new THREE.Color(c).convertSRGBToLinear(), roughness: r, clearcoat: cc, clearcoatRoughness: 0.18, envMapIntensity: 0.62 }); }
  var branca = fis('#d3def2', 0.42, 0.4), preta = fis('#16233f', 0.34, 0.65), cBranca = fis('#8ea3c8', 0.62, 0.12), cPreta = fis('#1a2744', 0.55, 0.25), borda = fis('#0d1527', 0.45, 0.45), sinal = fis('#2f6bff', 0.6, 0);

  /* ---------- tabuleiro ---------- */
  var mesa = new THREE.Group(); cena.add(mesa); var casas = {}; cPreta.envMapIntensity = 0.22; sinal.envMapIntensity = 0.12; cBranca.envMapIntensity = 0.45;
  function bloco(w, h, d, m, x, y, z) { var b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; mesa.add(b); return b; }
  bloco(8.9, 0.34, 8.9, borda, 0, -0.2, 0);
  for (var i = 0; i < 64; i++) { var f = i % 8, r = i >> 3, nome = 'abcdefgh'[f] + (r + 1), q = casa(nome); casas[nome] = bloco(0.985, 0.08, 0.985, (f + r) % 2 ? cBranca : cPreta, q.x, -0.04, q.z); casas[nome].userData = { casa: nome, cor: casas[nome].material }; casas[nome].castShadow = false; }
  var chao = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.34 })); chao.rotation.x = -Math.PI / 2; chao.position.y = -0.38; chao.receiveShadow = true; cena.add(chao);

  /* ---------- peças ---------- */
  function torno(p) { var c = []; p.forEach(function (q) { c.push(V(q[0], q[1])); }); return new THREE.LatheGeometry(c, 44); }
  function curva(p, n) { return new THREE.SplineCurve(p.map(function (q) { return V(q[0], q[1]); })).getPoints(n || 18).map(function (v) { return [v.x, v.y]; }); }
  function pe(r) { return [[0, 0], [r, 0], [r, 0.06]].concat(curva([[r, 0.06], [r * 0.97, 0.11], [r * 0.8, 0.15], [r * 0.78, 0.18]], 8)); }
  function esfera(r, y, sy) { var g = new THREE.SphereGeometry(r, 32, 22); if (sy) g.scale(1, sy, 1); g.translate(0, y, 0); return g; }
  function gola(r, y) { var g = new THREE.TorusGeometry(r, 0.035, 12, 40); g.rotateX(Math.PI / 2); g.translate(0, y, 0); return g; }
  function cavalo() {
    // perfil da cabeça, de frente para +x
    var s = new THREE.Shape(); s.moveTo(-0.2, 0.2); s.bezierCurveTo(-0.34, 0.5, -0.3, 0.86, -0.08, 1.03); s.lineTo(-0.03, 1.17); s.lineTo(0.05, 1.04); s.bezierCurveTo(0.17, 1.0, 0.24, 0.9, 0.3, 0.8);
    s.bezierCurveTo(0.36, 0.72, 0.42, 0.68, 0.42, 0.62); s.bezierCurveTo(0.42, 0.55, 0.35, 0.52, 0.29, 0.55); s.bezierCurveTo(0.22, 0.6, 0.14, 0.6, 0.08, 0.6); s.bezierCurveTo(0.12, 0.5, 0.22, 0.38, 0.23, 0.2); s.closePath();
    var g = new THREE.ExtrudeGeometry(s, { depth: 0.13, bevelEnabled: true, bevelThickness: 0.085, bevelSize: 0.055, bevelSegments: 6, curveSegments: 20 }); g.translate(0, 0, -0.065);
    var c = [torno(pe(0.35).concat([[0.27, 0.2], [0.25, 0.24], [0, 0.24]])), g];
    [-1, 1].forEach(function (k) { var o = new THREE.SphereGeometry(0.028, 12, 10); o.translate(0.13, 0.88, k * 0.145); c.push(o); });
    // crina
    for (var i = 0; i < 6; i++) { var t = i / 5, b = new THREE.SphereGeometry(0.066, 14, 10); b.scale(1, 1.25, 0.75); b.translate(-0.28 + 0.22 * t * t, 0.46 + 0.53 * t, 0); c.push(b); }
    return c;
  }
  var FORMAS = {
    P: function () { return [torno(pe(0.29).concat(curva([[0.2, 0.2], [0.13, 0.34], [0.1, 0.52]], 14), [[0.17, 0.55], [0.17, 0.58], [0, 0.6]])), esfera(0.165, 0.7)]; },
    R: function () {
      var g = [torno(pe(0.34).concat(curva([[0.25, 0.2], [0.19, 0.4], [0.18, 0.66]], 14), [[0.25, 0.7], [0.27, 0.74], [0.27, 0.84], [0.19, 0.84], [0.19, 0.78], [0, 0.78]]))];
      for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3, s = new THREE.Shape(); s.absarc(0, 0, 0.27, a - 0.34, a + 0.34, false); s.absarc(0, 0, 0.19, a + 0.34, a - 0.34, true); var b = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false, curveSegments: 8 }); b.rotateX(-Math.PI / 2); b.translate(0, 0.83, 0); g.push(b); } return g;
    },
    B: function () { return [torno(pe(0.33).concat(curva([[0.22, 0.2], [0.13, 0.42], [0.095, 0.74]], 16), [[0.19, 0.78], [0.19, 0.81], [0.1, 0.85]], curva([[0.1, 0.85], [0.18, 0.96], [0.14, 1.1], [0.03, 1.22]], 16), [[0, 1.23]])), esfera(0.048, 1.26), gola(0.13, 0.86)]; },
    Q: function () {
      var g = [torno(pe(0.37).concat(curva([[0.26, 0.2], [0.15, 0.5], [0.11, 0.94]], 18), [[0.22, 0.98], [0.22, 1.02], [0.13, 1.06]], curva([[0.13, 1.06], [0.16, 1.2], [0.25, 1.36]], 12), [[0.2, 1.37], [0.13, 1.33], [0, 1.36]])), esfera(0.07, 1.42), gola(0.15, 1.07)];
      for (var i = 0; i < 9; i++) { var a = i * Math.PI * 2 / 9, b = new THREE.SphereGeometry(0.045, 12, 10); b.translate(Math.cos(a) * 0.225, 1.385, Math.sin(a) * 0.225); g.push(b); } return g;
    },
    K: function () { var a = new THREE.BoxGeometry(0.07, 0.26, 0.07), b = new THREE.BoxGeometry(0.2, 0.07, 0.07); a.translate(0, 1.62, 0); b.translate(0, 1.64, 0); return [torno(pe(0.38).concat(curva([[0.27, 0.2], [0.16, 0.52], [0.125, 1.02]], 18), [[0.24, 1.06], [0.24, 1.1], [0.15, 1.14]], curva([[0.15, 1.14], [0.18, 1.28], [0.245, 1.42]], 12), [[0.2, 1.45], [0.08, 1.51], [0, 1.52]])), a, b, gola(0.16, 1.15)]; },
    N: cavalo
  }, geos = {};
  var pecas = [], fora = { b: 0, p: 0 };
  function criar(tipo, cor, nome) {
    geos[tipo] = geos[tipo] || FORMAS[tipo](); var g = new THREE.Group(), m = cor === 'b' ? branca : preta;
    geos[tipo].forEach(function (x) { var o = new THREE.Mesh(x, m); o.castShadow = o.receiveShadow = true; g.add(o); });
    if (tipo === 'N') g.rotation.y = cor === 'b' ? Math.PI / 2 : -Math.PI / 2;
    mesa.add(g); var p = { g: g, tipo: tipo, cor: cor, casa: nome, passos: [] }; g.userData.peca = p; pecas.push(p);
  }
  'RNBQKBNR'.split('').forEach(function (t, i) { var c = 'abcdefgh'[i]; criar(t, 'b', c + '1'); criar('P', 'b', c + '2'); criar('P', 'p', c + '7'); criar(t, 'p', c + '8'); });
  // cada peça guarda os seus passos: meio-lance, de onde sai, para onde vai
  (function () {
    var onde = {}; pecas.forEach(function (p) { onde[p.casa] = p; var q = casa(p.casa); p.ini = { x: q.x, y: 0, z: q.z }; });
    L.forEach(function (l, i) {
      var a = onde[l[0]], cap = onde[l[1]], d = casa(l[1]);
      if (cap) { var n = fora[cap.cor]++, lado = cap.cor === 'p' ? 1 : -1; cap.passos.push({ i: i, para: { x: lado * (5.25 + (n % 2) * 0.72), y: -0.38, z: lado * (3.4 - (n >> 1) * 0.82) }, alto: 2.6, atraso: 0.25 }); }
      a.passos.push({ i: i, para: { x: d.x, y: 0, z: d.z }, alto: a.tipo === 'N' ? 1.7 : 0.42, atraso: 0 }); onde[l[1]] = a; delete onde[l[0]];
      if (l[3]) { var t = onde[l[3][0]], e = casa(l[3][1]); t.passos.push({ i: i, para: { x: e.x, y: 0, z: e.z }, alto: 1.5, atraso: 0.2 }); onde[l[3][1]] = t; delete onde[l[3][0]]; }
    });
  })();
  var reiPreto = pecas.filter(function (p) { return p.tipo === 'K' && p.cor === 'p'; })[0], torreFinal = pecas.filter(function (p) { return p.passos.length && p.passos[p.passos.length - 1].i === N - 1 && p.cor === 'b'; })[0];

  /* ---------- estado ---------- */
  var alvo = 0, agora = 0, teto = N - 1, queda = 0, caiu = 0, C = { giro: 0.5, altura: 0.5, dist: 17, x: 0, z: 0, dx: 0, dy: 0 }, K = Object.assign({}, C), ouvinte = null, antes = 0, novo = true, vez = false, escolhida = false, mudou = null;
  function dispor(t) {
    pecas.forEach(function (p) {
      var a = p.ini, x = a.x, y = a.y, z = a.z;
      p.passos.forEach(function (s) { var u = suave((t - s.i - s.atraso) / (1 - s.atraso)); if (u <= 0) return; var b = s.para; x = a.x + (b.x - a.x) * u; z = a.z + (b.z - a.z) * u; y = a.y + (b.y - a.y) * u + Math.sin(Math.PI * u) * s.alto; a = b; });
      p.g.position.set(x, y + (p === torreFinal && escolhida ? 0.28 : 0), z);
    });
    var k = Math.min(N - 1, Math.max(0, Math.ceil(t) - 1)), l = t > 0.02 ? L[k] : null;
    Object.keys(casas).forEach(function (n) { var c = casas[n], m = l && (n === l[0] || n === l[1]) ? sinal : c.userData.cor; if (escolhida && n === 'd8') m = sinal; if (c.material !== m) c.material = m; });
    var o = reiPreto.g; o.rotation.z = -queda * Math.PI * 0.47; if (queda) o.position.y += Math.sin(queda * Math.PI * 0.47) * 0.34;
  }
  function medir() { var b = palco.getBoundingClientRect(); if (!b.width) return; larg = b.width; alt = b.height; R.setPixelRatio(Math.min(devicePixelRatio || 1, larg < 700 ? 1.75 : 2)); R.setSize(larg, alt, false); cam.aspect = larg / alt; cam.updateProjectionMatrix(); pedir(); }
  function quadro() {
    pend = false; if (!larg) return; var h0 = performance.now(), dt = Math.min(0.25, (h0 - antes) / 1000) || 0.016, mexe = false, f = calmo ? 1 : 1 - Math.exp(-dt * 4.8); antes = h0;
    var d = Math.min(alvo, teto) - agora; if (Math.abs(d) > 0.002) { agora += calmo ? d : Math.sign(d) * Math.min(Math.abs(d), Math.min(Math.abs(d) * 6 + 0.3, 2.1) * dt); if (Math.abs(Math.min(alvo, teto) - agora) < 0.006) agora = Math.min(alvo, teto); mexe = true; }
    if (caiu && queda < 1) { queda = calmo ? 1 : Math.min(1, queda + dt * 1.7); mexe = true; }
    for (var k in K) { var e = C[k] - K[k]; if (Math.abs(e) > 0.0008) { K[k] += e * f; mexe = true; } else K[k] = C[k]; }
    dispor(agora); var dist = K.dist * Math.max(1, 1.2 / cam.aspect), h = Math.sin(K.altura) * dist, r = Math.cos(K.altura) * dist;
    cam.position.set(K.x + Math.sin(K.giro) * r, h, K.z + Math.cos(K.giro) * r); cam.lookAt(K.x, 0.25, K.z);
    cam.setViewOffset(larg, alt, -K.dx * larg, -K.dy * alt, larg, alt); R.render(cena, cam);
    if (mudou) mudou(agora); if (mexe) pedir();
  }
  function pedir() { if (!pend) { pend = true; if (performance.now() - antes > 300) antes = performance.now() - 16; requestAnimationFrame(quadro); } }

  /* ---------- o último lance é do visitante ---------- */
  var raio = new THREE.Raycaster();
  tela.addEventListener('click', function (ev) {
    if (!vez || agora < N - 1.05) return; var b = tela.getBoundingClientRect(); raio.setFromCamera(V((ev.clientX - b.left) / b.width * 2 - 1, 1 - (ev.clientY - b.top) / b.height * 2), cam);
    var a = raio.intersectObjects(mesa.children, true)[0]; if (!a) return; var o = a.object, n = null, p = null;
    if (o.userData.casa) n = o.userData.casa; else if (o.parent.userData.peca) p = o.parent.userData.peca;
    if (p === torreFinal || n === 'd1') { escolhida = !escolhida; ouvinte && ouvinte(escolhida ? 'pegou' : 'soltou'); }
    else if (escolhida && n === 'd8') mate();
    else if (p && p.cor === 'b') { escolhida = false; ouvinte && ouvinte('outra', p.tipo); }
    else if (escolhida) ouvinte && ouvinte('errou');
    pedir();
  });
  function mate() { if (caiu) return; escolhida = false; teto = alvo = N; ouvinte && ouvinte('mate'); setTimeout(function () { caiu = 1; pedir(); }, calmo ? 0 : 900); pedir(); }

  new ResizeObserver(medir).observe(palco); medir();
  window.Tabuleiro = {
    naTela: function (n) { var q = casa(n), v = new THREE.Vector3(q.x, 0.05, q.z).project(cam), b = tela.getBoundingClientRect(); return [b.left + (v.x + 1) / 2 * b.width, b.top + (1 - v.y) / 2 * b.height]; },
    pular: function (t) { alvo = agora = t; caiu = 0; queda = 0; teto = N - 1; escolhida = false; pedir(); },
    ir: function (t) { alvo = caiu ? N : Math.max(0, Math.min(N - 1, t)); if (caiu && t < N - 2) { caiu = 0; queda = 0; teto = N - 1; alvo = t; } pedir(); },
    camera: function (n) { for (var k in n) if (k in C) C[k] = n[k]; if (n.casa) { var q = casa(n.casa); C.x = q.x * 0.55; C.z = q.z * 0.55; } if (n.casa === '') { C.x = C.z = 0; } if (novo) { novo = false; for (k in K) K[k] = C[k]; } pedir(); },
    vez: function (v, f) { vez = v; ouvinte = f; if (!v) escolhida = false; pedir(); },
    mate: mate, aoMudar: function (f) { mudou = f; }, acabou: function () { return !!caiu; }
  };
})();
