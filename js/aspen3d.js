/* aspen3d.js: a Aspen Key (desenho da ideia final) e a bancada de hoje, em three.js r170. Unidade: 1 = 1 mm. */
import * as T from '../vendor/three-0.170.0.module.min.js';
import { montarBancada } from './bancada3d.js';
import { criarAnimacao } from './animacao.js';
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches, V = (x, y, z) => new T.Vector3(x, y, z), LUZ = 0x4fdcff, NAO = 0xff8f6b;

function palco(host, fov, paineis) {
  const r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.35; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; host.appendChild(r.domElement);
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(fov, 1, 1, 2000), est = new T.Scene(); est.background = new T.Color(0x070c18);
  paineis.forEach(([x, y, z, l, a, i, c]) => { const m = new T.Mesh(new T.PlaneGeometry(l, a), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); est.add(m); });
  const pm = new T.PMREMGenerator(r); cena.environment = pm.fromScene(est, 0.03).texture; pm.dispose();
  const P = { r, cena, cam, passo: null, perfil: 1 }; let vis = false, id = 0, ant = 0;
  function quadro(t) { id = 0; const dt = Math.min(.05, (t - ant) / 1000 || .016); ant = t; const mais = P.passo(dt, t / 1000); r.render(cena, cam); if (vis && mais) pedir(); }
  function pedir() { if (!id && vis) id = requestAnimationFrame(quadro); } P.pedir = pedir;
  new ResizeObserver(() => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); pedir(); }).observe(host);
  new IntersectionObserver(e => { vis = e[0].isIntersecting; ant = performance.now(); pedir(); }, { rootMargin: '80px' }).observe(host);
  return P;
}
function arrastar(el, giro, tocar) {
  let g = null, andou = 0;
  el.addEventListener('pointerdown', e => { g = [e.clientX, e.clientY]; andou = 0; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => { if (!g) return; const dx = e.clientX - g[0], dy = e.clientY - g[1]; g = [e.clientX, e.clientY]; andou += Math.abs(dx) + Math.abs(dy); giro(dx, dy); });
  el.addEventListener('pointerup', e => { if (g && andou < 8 && tocar) tocar(e); g = null; }); el.addEventListener('pointercancel', () => { g = null; });
}
function arred(x0, y0, x1, y1, r) { const s = new T.Shape(); s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); s.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0); s.lineTo(x1, y1 - r); s.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2); s.lineTo(x0 + r, y1); s.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI); s.lineTo(x0, y0 + r); s.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5); return s; }
function chapa(f, esp, bis) { const g = new T.ExtrudeGeometry(f, { depth: esp - bis * 2, bevelEnabled: bis > 0, bevelThickness: bis, bevelSize: bis, bevelOffset: -bis, bevelSegments: 4, curveSegments: 14 }); g.translate(0, 0, bis - esp / 2); g.rotateX(-Math.PI / 2); return g; }
function tela(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 8; return t; }

/* ---------- a chave ---------- */
export function chave(host, aoTocar) {
  const P = palco(host, 26, [[-30, 70, 20, 90, 26, 5.5, 0xffffff], [60, 30, -60, 70, 22, 4, 0x9cc4ff], [-70, 10, -30, 20, 60, 2.6, 0x6aa0ff], [40, 8, 80, 90, 12, 2.2, 0xdfeaff], [0, -60, 0, 80, 80, .25, 0x4a78ff]]), { cena, cam } = P;
  cena.fog = new T.Fog(0x070b14, 220, 380);
  const sol = new T.DirectionalLight(0xe8f0ff, 1.5); sol.position.set(-30, 90, 50); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -90, right: 90, top: 90, bottom: -90, near: 10, far: 220 }); sol.shadow.radius = 6; sol.shadow.bias = -.0005; cena.add(sol);
  const riscos = tela(1024, 256, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.strokeStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '0,0,0'},${Math.random() * .12})`; const y = Math.random() * h, x = Math.random() * w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 80 + Math.random() * 400, y); g.stroke(); } });
  riscos.wrapS = riscos.wrapT = T.RepeatWrapping; riscos.repeat.set(1 / 50, 1 / 20);
  const metal = new T.MeshStandardMaterial({ color: 0x4a505c, metalness: .88, roughness: .46, roughnessMap: riscos, bumpMap: riscos, bumpScale: .12 }), aco = new T.MeshStandardMaterial({ color: 0xc9d0da, metalness: 1, roughness: .28 }), escuro = new T.MeshStandardMaterial({ color: 0x0b0d11, metalness: .4, roughness: .6 }), anel = new T.MeshStandardMaterial({ color: 0x5a616e, metalness: 1, roughness: .24 });
  const led = new T.MeshStandardMaterial({ color: 0x0a2530, emissive: LUZ, emissiveIntensity: .6, roughness: .4 });
  const K = new T.Group(); cena.add(K);
  function add(g, m, pai) { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; (pai || K).add(o); return o; }
  add(chapa(arred(0, -10, 36.4, 10, 1.1), 6.6, .55), metal); const cab = arred(38, -10, 49, 10, 1.4), fura = new T.Path(); fura.absarc(43.4, -4, 1.9, Math.PI, 0, false); fura.absarc(43.4, 4, 1.9, 0, Math.PI, false); fura.closePath(); cab.holes.push(fura); add(chapa(cab, 6.6, .55), metal);
  const faixa = add(chapa(arred(36.2, -9.75, 38.2, 9.75, .3), 6.3, 0), led); faixa.castShadow = false;
  add(chapa(arred(-1.1, -6.2, .3, 6.2, .4), 4.6, .3), escuro);
  const plug = new T.Shape(); (function (a, b) { plug.absarc(a - b, 0, b, -Math.PI / 2, Math.PI / 2); plug.absarc(-a + b, 0, b, Math.PI / 2, Math.PI * 1.5); plug.closePath(); })(4.2, 1.28);
  const furo = new T.Path(); furo.absarc(2.92, 0, .95, -Math.PI / 2, Math.PI / 2); furo.absarc(-2.92, 0, .95, Math.PI / 2, Math.PI * 1.5); furo.closePath(); const plugO = plug.clone(); plugO.holes.push(furo);
  const gp = new T.ExtrudeGeometry(plugO, { depth: 6.6, bevelEnabled: false, curveSegments: 12 }); gp.rotateY(-Math.PI / 2); gp.translate(-1, 0, 0); add(gp, aco); add(new T.BoxGeometry(5.4, .7, 5.6), escuro).position.set(-3.9, 0, 0);
  const aros = new T.Group(); K.add(aros); aros.position.set(43.4 + 10.6, 0, 0); for (let i = 0; i < 3; i++) { const o = add(new T.TorusGeometry(11.4, .62, 14, 90), anel, aros); o.rotation.set((i - 1) * .05, 0, (i - 1) * .04); o.position.z = (i - 1) * 1.15; }
  aros.rotation.x = Math.PI / 2 - .32;
  new T.TextureLoader().load('midia/escudo.png', t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const m = new T.Mesh(new T.PlaneGeometry(9.4, 9.4), new T.MeshStandardMaterial({ map: t, color: 0xb4bcc8, transparent: true, metalness: .7, roughness: .4, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); m.position.set(17, 3.32, 0); K.add(m); P.pedir(); });
  const brilho = new T.Sprite(new T.SpriteMaterial({ map: tela(128, 128, (g) => { const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, 'rgba(255,255,255,.55)'); d.addColorStop(.3, 'rgba(255,255,255,.16)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }), color: LUZ, blending: T.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true })); brilho.scale.set(46, 46, 1); brilho.position.set(37.2, 0, 0); K.add(brilho);
  const lamp = new T.PointLight(LUZ, 0, 90, 1.6); lamp.position.set(37.2, 9, 0); K.add(lamp);
  // canto do notebook, com a entrada USB-C e teclas
  const N = new T.Group(); cena.add(N); const alu = new T.MeshStandardMaterial({ color: 0x55637d, metalness: .85, roughness: .42 }), tecla = new T.MeshStandardMaterial({ color: 0x0d131f, metalness: .1, roughness: .7 });
  const corpo = add(chapa(arred(-190, -120, -8, 110, 9), 13, 1.2), alu, N); corpo.position.y = -.6;
  const gt = chapa(arred(-6.6, -6.6, 6.6, 6.6, 1.6), 1, .2), tk = new T.InstancedMesh(gt, tecla, 60), mt = new T.Matrix4(); let q = 0; for (let i = 0; i < 6; i++) for (let j = 0; j < 10; j++) { mt.makeTranslation(-34 - i * 15.5, 6.2, -88 + j * 15.5 + (i % 2) * 5); tk.setMatrixAt(q++, mt); } tk.receiveShadow = true; N.add(tk);
  const boca = new T.ShapeGeometry(plug, 14); boca.scale(1.14, 1.3, 1); boca.rotateY(Math.PI / 2); const bo = new T.Mesh(boca, new T.MeshBasicMaterial({ color: 0x020307 })); bo.position.set(-7.96, 0, 0); N.add(bo);
  const mesa = add(new T.PlaneGeometry(900, 900), new T.MeshStandardMaterial({ color: 0x101a2e, metalness: .1, roughness: .6 }), cena); mesa.rotation.x = -Math.PI / 2; mesa.position.y = -8.2; mesa.castShadow = false;
  const gr = [], cor = new T.Color(LUZ); for (let i = 0; i < 26; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: brilho.material.map, color: LUZ, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); s.scale.set(5, 5, 1); cena.add(s); gr.push(s); }

  let u = 0, alvo = 0, press = 0, gx = 0, gy = 0, vx = 0, fluxo = null, estado = 'solta', pulso = 0, tz = 0, seta = 0;
  const A = V(0, 0, 0), C = V(0, 0, 0), qa = new T.Quaternion(), qb = new T.Quaternion(), eu = new T.Euler();
  P.passo = (dt, t) => {
    const m = calmo ? 1 : 1 - Math.exp(-dt * 4.2), w = calmo ? 0 : t; u += (alvo - u) * m; if (Math.abs(alvo - u) < .0005) u = alvo; press += ((tz > 0 ? 1 : 0) - press) * (1 - Math.exp(-dt * 16)); tz -= dt; pulso = Math.max(0, pulso - dt * .9);
    gx *= Math.exp(-dt * (alvo ? 5 : .6)); gy *= Math.exp(-dt * (alvo ? 5 : .6)); const e = u < .55 ? u / .55 : 1, en = Math.max(0, (u - .55) / .45), k = e * e * (3 - 2 * e);
    K.position.set(T.MathUtils.lerp(14, 22, k) * (1 - en) - 6.8 * en, T.MathUtils.lerp(17 + Math.sin(w * 1.1) * 1.2, 0, k) - press * .5, T.MathUtils.lerp(6, 0, k));
    qa.setFromEuler(eu.set(.62 + gy + Math.sin(w * .7) * .05, -.5 + gx + Math.sin(w * .5) * .12, .34)); qb.setFromEuler(eu.set(gy * .1, 0, 0)); K.quaternion.slerpQuaternions(qa, qb, k); aros.rotation.x = Math.PI / 2 - .32 - k * .1;
    const alto = Math.max(1, 1.09 / cam.aspect), d = T.MathUtils.lerp(188, 160, k) * alto; A.set(T.MathUtils.lerp(37, 23, k), T.MathUtils.lerp(8, 0, k), T.MathUtils.lerp(10, 0, k)); C.set(A.x + d * .34, A.y + d * .62, A.z + d * .72); cam.position.copy(C); cam.lookAt(A);
    const esp = estado === 'espera' ? .55 + .45 * Math.sin(w * 5) : 1, base = { solta: .35, espera: 1.5, pronta: 1.3, ok: 2.6, nao: 2.2 }[estado] * (estado === 'espera' ? esp : 1) + pulso * 3; led.emissiveIntensity += (base - led.emissiveIntensity) * (calmo ? 1 : 1 - Math.exp(-dt * 10));
    cor.lerp(new T.Color(estado === 'nao' ? NAO : LUZ), calmo ? 1 : 1 - Math.exp(-dt * 9)); led.emissive.copy(cor); brilho.material.color.copy(cor); lamp.color.copy(cor); brilho.material.opacity = Math.min(1, led.emissiveIntensity * .3); lamp.intensity = led.emissiveIntensity * 210;
    if (fluxo) { fluxo.t += dt / .9; gr.forEach((s, i) => { const f = fluxo.t * 1.5 - i * .02, vivo = f > 0 && f < 1, x = fluxo.ida ? T.MathUtils.lerp(34, -46, f) : T.MathUtils.lerp(-46, 34, f); s.position.set(x, x < -8 ? 6.8 : 4.4, Math.sin(i * 2.4) * 5 * Math.max(.18, Math.min(1, Math.abs(x + 4) / 22))); s.material.color.copy(cor); s.material.opacity = vivo ? Math.sin(f * Math.PI) : 0; }); if (fluxo.t > 1.05) { const f = fluxo.fim; fluxo = null; f(); } }
    return !calmo || fluxo || tz > -.6 || pulso > 0 || Math.abs(base - led.emissiveIntensity) > .01;
  };
  const raio = new T.Raycaster(), p2 = new T.Vector2();
  function acha(e) { const b = host.getBoundingClientRect(); p2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); raio.setFromCamera(p2, cam); return raio.intersectObject(K, true).some(h => h.object.isMesh); }
  arrastar(P.r.domElement, (dx, dy) => { gx += dx * .008; gy = Math.max(-.7, Math.min(.7, gy + dy * .005)); P.pedir(); }, e => { if (acha(e)) aoTocar(); });
  P.r.domElement.addEventListener('mousemove', e => { P.r.domElement.style.cursor = acha(e) ? 'pointer' : 'grab'; });
  return {
    conectar: v => new Promise(ok => { alvo = v ? 1 : 0; P.pedir(); setTimeout(ok, calmo ? 0 : 1150); }),
    estado: s => { estado = s; P.pedir(); }, tocar: () => { tz = .16; pulso = 1; P.pedir(); },
    dados: ida => new Promise(ok => { if (calmo) return ok(); let f = false; const fim = () => { if (!f) { f = true; ok(); } }; fluxo = { t: 0, ida, fim }; P.pedir(); setTimeout(fim, 1600); })
  };
}

/* ---------- a bancada de hoje ---------- */
export function bancada(host, aoEscolher, ordem, pinar) {
  const P = palco(host, 28, [[-60, 80, 60, 120, 80, 3.4, 0xf4f7ff], [80, 40, 40, 80, 90, 1.5, 0xcfe0ff], [0, 40, -80, 120, 50, 2, 0x8fb4ff]]), { cena, cam } = P, M = montarBancada(); cena.add(M.grupo); cena.environmentIntensity = .8;
  const sol = new T.DirectionalLight(0xf2f6ff, 1.5); sol.position.set(-70, 150, 90); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -130, right: 130, top: 130, bottom: -130, near: 20, far: 420 }); sol.shadow.normalBias = .5; cena.add(sol);
  const mesa = new T.Mesh(new T.PlaneGeometry(2000, 2000), new T.ShadowMaterial({ opacity: .5 })); mesa.rotation.x = -Math.PI / 2; mesa.receiveShadow = true; cena.add(mesa);
  const malhas = []; M.grupo.traverse(o => { if (!o.isMesh) return; const a = [].concat(o.material).map(m => { const c = m.clone(); c.userData.c = m.color.clone(); return c; }); o.material = Array.isArray(o.material) ? a : a[0]; let p = o; const ids = []; while (p && p !== M.grupo) { ids.push(p.name); p = p.parent; } malhas.push({ a, ids, k: 1 }); });
  const centro = {}, bx = new T.Box3(); Object.keys(M.partes).forEach(id => { bx.setFromObject(M.partes[id]); centro[id] = bx.getCenter(V(0, 0, 0)); });
  const pontos = ordem.map(id => { bx.setFromObject(M.partes[id === 'esp32' ? 'esp32-modulo' : id]); const c = bx.getCenter(V(0, 0, 0)); c.y = bx.max.y + 1; if (id === 'protoboard') c.set(-14, bx.max.y, 34); return c; }), pj = V(0, 0, 0);
  let th = -.6, ph = .92, d = 400, sel = null, mexeu = false; const al = V(0, 6, 8), alvo = V(0, 6, 8), pos = V(0, 0, 0);
  P.passo = dt => {
    const m = calmo ? 1 : 1 - Math.exp(-dt * 5), larg = cam.aspect < 1.05, longe = larg ? 420 : 340, dA = sel && sel !== 'protoboard' ? longe * .52 : longe; if (!mexeu && !calmo) th += dt * .09;
    alvo.copy(sel && sel !== 'protoboard' ? centro[sel] : V(0, 8, 6)); al.lerp(alvo, m); d += (dA - d) * m; pos.set(al.x + d * Math.sin(ph) * Math.sin(th), al.y + d * Math.cos(ph), al.z + d * Math.sin(ph) * Math.cos(th)); cam.position.copy(pos); cam.lookAt(al); cam.updateMatrixWorld(); pinar(pontos.map(p => { pj.copy(p).project(cam); return [(pj.x + 1) / 2 * host.clientWidth, (1 - pj.y) / 2 * host.clientHeight]; }));
    let muda = false; malhas.forEach(o => { const k = !sel || o.ids.includes(sel) ? 1 : .34; if (Math.abs(k - o.k) > .004) { o.k += (k - o.k) * m; muda = true; o.a.forEach(c => c.color.copy(c.userData.c).multiplyScalar(o.k)); } });
    return muda || (!mexeu && !calmo) || Math.abs(dA - d) > .2 || al.distanceTo(alvo) > .05;
  };
  const raio = new T.Raycaster(), p2 = new T.Vector2(), IDS = ['esp32-usb', 'esp32-botoes', 'esp32', 'nfc', 'chip-seguranca', 'protoboard'];
  arrastar(P.r.domElement, (dx, dy) => { mexeu = true; th -= dx * .008; ph = Math.max(.25, Math.min(1.4, ph - dy * .004)); P.pedir(); }, e => { const b = host.getBoundingClientRect(); p2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); raio.setFromCamera(p2, cam); const h = raio.intersectObject(M.grupo, true)[0]; if (!h) return aoEscolher(null); let p = h.object; while (p && !IDS.includes(p.name)) p = p.parent; aoEscolher(p ? p.name : null); });
  return { escolher: id => { sel = id && centro[id] ? id : null; mexeu = mexeu || !!id; P.pedir(); }, partes: Object.keys(M.partes) };
}

/* ---------- como funciona: a animação do site do Aspen, com luz de estúdio ---------- */
export function demonstracao(host, aoLegenda) {
  const P = palco(host, 30, [[-90, 90, 70, 140, 70, 3.2, 0xf4f7ff], [110, 50, 60, 70, 110, 1.7, 0xbfd6ff], [0, 50, -110, 160, 50, 2.6, 0x7fa8ff], [0, 120, 0, 90, 90, 1, 0xffffff]]), { cena, cam } = P, M = montarBancada(); cena.add(M.grupo); cena.environmentIntensity = .85; cena.fog = new T.Fog(0x070b14, 620, 1500); cam.near = 25; cam.far = 2600;
  const sol = new T.DirectionalLight(0xf2f6ff, 1.7), c = sol.shadow.camera; sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.normalBias = .5; sol.shadow.radius = 5; c.near = 10; cena.add(sol, sol.target);
  const mesa = new T.Mesh(new T.PlaneGeometry(3000, 3000), new T.MeshStandardMaterial({ color: 0x1b2a4a, metalness: .15, roughness: .55 })); mesa.rotation.x = -Math.PI / 2; mesa.position.y = -.1; mesa.receiveShadow = true; cena.add(mesa);
  const visor = { cena, explodirJa() {}, pedir() {}, aoRedimensionar() {}, fit2(rx, ry) { const v = Math.tan(T.MathUtils.degToRad(cam.fov / 2)); return Math.max(ry / v, rx / (v * cam.aspect)); }, palco(x, r) { sol.target.position.set(x, 0, 0); sol.position.set(x + 190, 260, 150); c.left = -r; c.right = r; c.top = r; c.bottom = -r; c.far = 760 + r; c.updateProjectionMatrix(); }, camera3d(th, ph, d, x, y, z) { cam.position.set(x + d * Math.sin(ph) * Math.sin(th), y + d * Math.cos(ph), z + d * Math.sin(ph) * Math.cos(th)); cam.lookAt(x, y, z); } };
  const A = criarAnimacao(visor, M), FIM = 27.6, caps = A.capitulos.slice(0, 5); A.ativar(); let t = 0, roda = !calmo, leg = '', cap = -1;
  P.passo = dt => { if (roda) t += dt; if (t > FIM) t = 0; A.aplicar(t); host.style.opacity = roda ? Math.min(1, t / .5, (FIM - t) / .5) : 1; const l = A.legenda(t); let k = 0; caps.forEach((x, i) => { if (t >= x.t - .05) k = i; }); if (l.titulo !== leg || k !== cap) { leg = l.titulo; cap = k; aoLegenda(l, k); } return roda; };
  return { nomes: caps.map(x => x.nome.replace('no ATECC', 'no chip')), ir(i) { t = caps[i].t + (roda ? 0 : 1.2); P.pedir(); }, tocar(v) { roda = v; P.pedir(); }, rodando: () => roda };
}
