/* P.A Parking 3D — rendu three.js (MIT) au-dessus du moteur core.js. © 2026 P.A Nation */
import * as THREE from '../assets/vendor/three/three.module.js';
const PK = window.Parking, $ = (id) => document.getElementById(id);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

const T = {
  fr: { lvl: 'Niveau', start: 'Gare le SUV dans la place dorée', tip: '⟲ ⟳ tourner · ▲ avancer · ▼ reculer · clavier : flèches', go: "C'est parti", ok: 'Bien garé !', crash: 'Aïe, accrochage !', crashP: 'Évite les voitures, les cônes et les bords.', next: 'Niveau suivant', retry: 'Recommencer', levels: 'Niveaux', done: 'Bravo, les 30 niveaux sont finis ! 🏆', time: 'Temps', pause: 'Pause', resume: 'Reprendre', free: 'Gratuit · sans pub', more: 'Mes autres créations', classic: 'Version classique', camTop: 'Vue de dessus', camChase: 'Vue suivie', guideOn: 'Aide de trajectoire activée', guideOff: 'Aide de trajectoire coupée', park: 'Tiens bon…',
    names: ['Tout droit', 'Entre deux voitures', 'Décalé', 'Marche arrière', 'En biais', 'Le créneau', 'Slalom de cônes', 'Le garage', 'En bataille', 'Créneau serré', 'Demi-tour', 'Le labyrinthe', 'Centre commercial', 'Garage étroit', 'Épi en marche arrière', 'Final VIP', 'Rue de la ville', 'Marché du village', 'La ruelle', 'Le rond-point', 'Station-service', 'Parking souterrain', 'Allée du village', 'Grand final', 'Aéroport : dépose-minute', 'Hôtel de luxe', 'Parking à étages', 'Quai de livraison', 'Embouteillage', 'Finale P.A Nation VIP'], themes: { hq: 'Siège P.A Nation', city: 'Ville', village: 'Village' } },
  en: { lvl: 'Level', start: 'Park the SUV in the gold spot', tip: '⟲ ⟳ steer · ▲ forward · ▼ reverse · keyboard: arrows', go: "Let's go", ok: 'Nicely parked!', crash: 'Ouch, a scrape!', crashP: 'Avoid cars, cones and the edges.', next: 'Next level', retry: 'Retry', levels: 'Levels', done: 'Well done, all 30 levels complete! 🏆', time: 'Time', pause: 'Paused', resume: 'Resume', free: 'Free · no ads', more: 'More of my creations', classic: 'Classic version', camTop: 'Top view', camChase: 'Chase view', guideOn: 'Path guide on', guideOff: 'Path guide off', park: 'Hold it…',
    names: ['Straight in', 'Between two cars', 'Offset', 'Reverse', 'Angled', 'Parallel parking', 'Cone slalom', 'The garage', 'Perpendicular', 'Tight parallel', 'U-turn', 'The maze', 'Shopping centre', 'Narrow garage', 'Reverse angled', 'VIP final', 'City street', 'Village market', 'The alley', 'Roundabout', 'Gas station', 'Underground car park', 'Village lane', 'Grand final', 'Airport drop-off', 'Luxury hotel', 'Multi-storey car park', 'Loading dock', 'Traffic jam', 'P.A Nation VIP final'], themes: { hq: 'P.A Nation HQ', city: 'City', village: 'Village' } }
};
let L = (() => { try { const q = (new URLSearchParams(location.search).get('lang') || '').slice(0, 2); if (q) return q === 'fr' ? 'fr' : 'en'; } catch (e) {} const s = store.get('pa-lang', null); if (s === 'fr' || s === 'en') return s; return (navigator.language || 'fr').startsWith('fr') ? 'fr' : 'en'; })();
const t = () => T[L];

/* ---------- Son ---------- */
let soundOn = store.get('pk-sound', true), actx = null;
const ac = () => { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (actx && actx.state === 'suspended') actx.resume(); return actx; };
function beep(f, d, v, type) { if (!soundOn) return; const a = ac(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime; o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(v || .12, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + d); o.connect(g).connect(a.destination); o.start(t0); o.stop(t0 + d + .02); }
let engine = null;
function engineSound(speed) {
  if (!soundOn) { if (engine) { engine.g.gain.value = 0; } return; }
  const a = actx; if (!a) return;
  if (!engine) { const o = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(); o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 320; g.gain.value = 0; o.connect(f).connect(g).connect(a.destination); o.start(); engine = { o, g }; }
  engine.o.frequency.setTargetAtTime(38 + Math.abs(speed) * .45, a.currentTime, .08); engine.g.gain.setTargetAtTime(.018 + Math.min(.04, Math.abs(speed) / 4000), a.currentTime, .1);
}

/* ---------- Rendu ---------- */
const canvas = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0e1118);
scene.fog = new THREE.Fog(0x0e1118, 45, 110);
const camera = new THREE.PerspectiveCamera(45, 1, .1, 400);
const S2W = 1 / 20, LW = PK.W * S2W, LH = PK.H * S2W;
const wx = (x) => (x - PK.W / 2) * S2W, wz = (y) => (y - PK.H / 2) * S2W;
function tex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }
let seed = 99; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x2a2a33, 1.15));
const sun = new THREE.DirectionalLight(0xfff0d8, 2.4); sun.position.set(-10, 22, 8); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 22, bottom: -22, near: 1, far: 70 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .02; scene.add(sun);

/* Asphalte, trottoir, pelouse */
const asphalt = tex(512, 512, (g, w, h) => { g.fillStyle = '#2f323a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 14000; i++) { const v = rnd(); g.fillStyle = v < .5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.08)'; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); } for (let k = 0; k < 6; k++) { g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1; g.beginPath(); let x = rnd() * w, y = rnd() * h; g.moveTo(x, y); for (let s = 0; s < 8; s++) { x += (rnd() - .5) * 40; y += (rnd() - .5) * 40; g.lineTo(x, y); } g.stroke(); } }, [4, 7]);
const lot = new THREE.Mesh(new THREE.PlaneGeometry(LW, LH), new THREE.MeshStandardMaterial({ map: asphalt, roughness: .92 }));
lot.rotation.x = -Math.PI / 2; lot.receiveShadow = true; scene.add(lot);
const grass = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ map: tex(256, 256, (g, w, h) => { g.fillStyle = '#2f5a2c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { g.fillStyle = rnd() < .5 ? 'rgba(90,140,70,.35)' : 'rgba(20,50,20,.35)'; g.fillRect(rnd() * w, rnd() * h, 2, 3); } }, [40, 40]), roughness: 1 }));
grass.rotation.x = -Math.PI / 2; grass.position.y = -.12; grass.receiveShadow = true; scene.add(grass);
const curbMat = new THREE.MeshStandardMaterial({ color: 0xbfc1c6, roughness: .85 });
for (const [x, z, w, d] of [[0, -LH / 2 - .35, LW + 1.4, .7], [0, LH / 2 + .35, LW + 1.4, .7], [-LW / 2 - .35, 0, .7, LH], [LW / 2 + .35, 0, .7, LH]]) { const c = new THREE.Mesh(new THREE.BoxGeometry(w, .22, d), curbMat); c.position.set(x, 0, z); c.receiveShadow = true; c.castShadow = true; scene.add(c); }
/* Décor : arbres, lampadaires, bâtiment P.A */
const markA = scene.children.length;
const leafM = new THREE.MeshStandardMaterial({ color: 0x3f7a3a, roughness: .9, flatShading: true }), trunkM = new THREE.MeshStandardMaterial({ color: 0x6b4a2f, roughness: 1 });
function tree(x, z, s) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.15, .22, 1.6, 7), trunkM); tr.position.y = .8; tr.castShadow = true; g.add(tr); for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(.9 - k * .12, 1), leafM); c.position.set((rnd() - .5) * .5, 1.9 + k * .55, (rnd() - .5) * .5); c.castShadow = true; g.add(c); } scene.add(g); }
for (let k = 0; k < 9; k++) { tree(-LW / 2 - 2.2 - rnd() * 2, -LH / 2 + 2 + k * 4, .9 + rnd() * .5); tree(LW / 2 + 2.2 + rnd() * 2, -LH / 2 + 2 + k * 4, .9 + rnd() * .5); }
const lampM = new THREE.MeshStandardMaterial({ color: 0x23252b, roughness: .5, metalness: .6 }), bulbM = new THREE.MeshStandardMaterial({ color: 0xfff1c8, emissive: 0xffd27a, emissiveIntensity: 1.2 });
for (const [x, z] of [[-LW / 2 - .9, -LH / 4], [LW / 2 + .9, -LH / 4], [-LW / 2 - .9, LH / 4], [LW / 2 + .9, LH / 4]]) {
  const p = new THREE.Mesh(new THREE.CylinderGeometry(.07, .09, 4.2, 8), lampM); p.position.set(x, 2.1, z); p.castShadow = true; scene.add(p);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(.9, .06, .1), lampM); arm.position.set(x + (x < 0 ? .45 : -.45), 4.15, z); scene.add(arm);
  const b = new THREE.Mesh(new THREE.BoxGeometry(.4, .08, .22), bulbM); b.position.set(x + (x < 0 ? .85 : -.85), 4.08, z); scene.add(b);
}
const markB = scene.children.length;
{ /* bâtiment P.A Nation au fond */
  const gb = new THREE.Group(); gb.position.set(0, 0, -LH / 2 - 7); scene.add(gb);
  const body = new THREE.Mesh(new THREE.BoxGeometry(LW + 4, 5, 6), new THREE.MeshStandardMaterial({ color: 0x15161b, roughness: .6, metalness: .3 })); body.position.y = 2.5; body.castShadow = true; gb.add(body);
  const band = new THREE.Mesh(new THREE.BoxGeometry(LW + 4.1, .18, 6.1), new THREE.MeshStandardMaterial({ color: 0xe9c25a, metalness: .8, roughness: .3, emissive: 0x5a4210 })); band.position.y = 4.4; gb.add(band);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.4), new THREE.MeshBasicMaterial({ map: tex(1024, 180, (g, w, h) => { g.fillStyle = '#0b0c10'; g.fillRect(0, 0, w, h); g.fillStyle = '#e9c25a'; g.font = '900 110px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('P.A NATION', w / 2, h / 2 + 6); }) }));
  sign.position.set(0, 3.3, 3.02); gb.add(sign);
  for (let k = -3; k <= 3; k++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1), new THREE.MeshStandardMaterial({ color: 0x9fb6cf, emissive: 0x2a3a4a, roughness: .2, metalness: .4 })); w.position.set(k * 2.6, 1.6, 3.02); gb.add(w); }
}

const markC = scene.children.length;
const hqTrees = scene.children.slice(markA, markB), hqBuilding = scene.children.slice(markB, markC);

/* ---------- Thèmes : siège P.A Nation, ville, village ---------- */
const THEME = ['hq', 'hq', 'hq', 'hq', 'hq', 'hq', 'hq', 'hq', 'city', 'city', 'city', 'city', 'city', 'city', 'city', 'city', 'city', 'village', 'city', 'city', 'city', 'city', 'village', 'village', 'city', 'hq', 'city', 'city', 'city', 'hq'];
const cityG = new THREE.Group(), villageG = new THREE.Group(); scene.add(cityG, villageG);
{ /* ville : tours aux fenêtres éclairées */
  const winTex = tex(128, 256, (g, w, h) => { g.fillStyle = '#121722'; g.fillRect(0, 0, w, h); for (let y = 8; y < h; y += 16) for (let x = 6; x < w; x += 14) { const on = rnd() < .55; g.fillStyle = on ? (rnd() < .5 ? '#ffd98a' : '#cfe3ff') : '#1d2433'; g.fillRect(x, y, 8, 10); } });
  winTex.wrapS = winTex.wrapT = THREE.RepeatWrapping;
  const roofM = new THREE.MeshStandardMaterial({ color: 0x20242e, roughness: .7 });
  const tower = (x, z, w, d, h) => { const m = new THREE.MeshStandardMaterial({ map: winTex.clone(), emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: .55, roughness: .4, metalness: .3 }); m.map.needsUpdate = true; m.map.repeat.set(Math.max(1, w / 3), Math.max(1, h / 6)); const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [m, m, roofM, roofM, m, m]); b.position.set(x, h / 2, z); b.castShadow = true; cityG.add(b); };
  for (let k = 0; k < 7; k++) { tower(-LW / 2 - 7 - rnd() * 3, -LH / 2 + 3 + k * 5.2, 4 + rnd() * 3, 4 + rnd() * 2, 8 + rnd() * 16); tower(LW / 2 + 7 + rnd() * 3, -LH / 2 + 3 + k * 5.2, 4 + rnd() * 3, 4 + rnd() * 2, 8 + rnd() * 16); }
  for (let k = -3; k <= 3; k++) tower(k * 6, -LH / 2 - 10 - rnd() * 4, 5, 5, 14 + rnd() * 18);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(6, 120), new THREE.MeshStandardMaterial({ color: 0x24262c, roughness: .95 })); road.rotation.x = -Math.PI / 2; road.position.set(-LW / 2 - 3.2, -.1, 0); cityG.add(road);
  const road2 = road.clone(); road2.position.x = LW / 2 + 3.2; cityG.add(road2);
}
{ /* village : cases, palmiers, terre rouge */
  const earth = new THREE.Mesh(new THREE.CircleGeometry(80, 48), new THREE.MeshStandardMaterial({ color: 0xc9925a, roughness: 1 })); earth.rotation.x = -Math.PI / 2; earth.position.y = -.11; earth.receiveShadow = true; villageG.add(earth);
  const clay = new THREE.MeshStandardMaterial({ color: 0xb8743d, roughness: .95 }), thatch = new THREE.MeshStandardMaterial({ color: 0xcaa257, roughness: 1, flatShading: true }), door = new THREE.MeshStandardMaterial({ color: 0x2b170a });
  const hut = (x, z, s) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); const w = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, 1.8, 18), clay); w.position.y = .9; w.castShadow = true; g.add(w); const r = new THREE.Mesh(new THREE.ConeGeometry(2.2, 2, 18), thatch); r.position.y = 2.8; r.castShadow = true; g.add(r); const d = new THREE.Mesh(new THREE.PlaneGeometry(.7, 1.2), door); d.position.set(0, .6, 1.58); g.add(d); g.lookAt(0, 0, 0); villageG.add(g); };
  const palmM = new THREE.MeshStandardMaterial({ color: 0x7a5a3a, roughness: 1 }), frond = new THREE.MeshStandardMaterial({ color: 0x5f9a3c, side: THREE.DoubleSide, flatShading: true });
  const palm = (x, z, h) => { const g = new THREE.Group(); g.position.set(x, 0, z); const t = new THREE.Mesh(new THREE.CylinderGeometry(.14, .2, h, 7), palmM); t.position.y = h / 2; t.rotation.z = .08; t.castShadow = true; g.add(t); for (let k = 0; k < 8; k++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(.5, 2.6), frond); f.position.set(0, h, 0); f.rotation.set(-1.1, k / 8 * Math.PI * 2, 0, 'YXZ'); f.translateY(1.2); g.add(f); } villageG.add(g); };
  for (let k = 0; k < 6; k++) { hut(-LW / 2 - 5 - rnd() * 3, -LH / 2 + 3 + k * 6, .9 + rnd() * .4); hut(LW / 2 + 5 + rnd() * 3, -LH / 2 + 4 + k * 6, .9 + rnd() * .4); }
  for (let k = -2; k <= 2; k++) hut(k * 5.5, -LH / 2 - 7 - rnd() * 3, 1.1);
  for (let k = 0; k < 10; k++) { palm(-LW / 2 - 2 - rnd() * 1.5, -LH / 2 + 1 + k * 3.6, 4 + rnd() * 2); palm(LW / 2 + 2 + rnd() * 1.5, -LH / 2 + 2 + k * 3.6, 4 + rnd() * 2); }
}
const laterite = tex(512, 512, (g, w, h) => { g.fillStyle = '#a5562d'; g.fillRect(0, 0, w, h); for (let i = 0; i < 12000; i++) { g.fillStyle = rnd() < .5 ? 'rgba(255,200,150,.08)' : 'rgba(60,20,5,.12)'; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 2 + rnd() * 3); } }, [4, 7]);
let curTheme = '';
function setTheme(th) {
  if (th === curTheme) return; curTheme = th;
  hqTrees.forEach((o) => (o.visible = th !== 'village')); hqBuilding.forEach((o) => (o.visible = th === 'hq'));
  cityG.visible = th === 'city'; villageG.visible = th === 'village'; grass.visible = th !== 'village';
  lot.material.map = th === 'village' ? laterite : asphalt; lot.material.needsUpdate = true;
  const bg = th === 'city' ? 0x161c2b : th === 'village' ? 0xe9c48c : 0x0e1118; scene.background.set(bg); scene.fog.color.set(bg);
  scene.fog.near = th === 'village' ? 40 : 45; scene.fog.far = th === 'village' ? 120 : 110;
  sun.intensity = th === 'village' ? 3 : th === 'city' ? 1.8 : 2.4; sun.color.set(th === 'village' ? 0xffe0b0 : 0xfff0d8);
}

/* ---------- Véhicules ---------- */
const wheelGeo = new THREE.CylinderGeometry(.36, .36, .28, 18); wheelGeo.rotateZ(Math.PI / 2);
const tireM = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: .8 }), rimM = new THREE.MeshStandardMaterial({ color: 0xd9b64e, metalness: .9, roughness: .25 });
const glassM = new THREE.MeshStandardMaterial({ color: 0x1b2633, roughness: .08, metalness: .6 });
function rounded(w, h, d, r) { const s = new THREE.Shape(), x = -w / 2, y = -d / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d); s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: .06, bevelSize: .06, bevelSegments: 3 }); g.rotateX(-Math.PI / 2); return g; }
function vehicle(color, player) {
  const g = new THREE.Group(), W = PK.CW * S2W, Lg = PK.CH * S2W;
  const paint = new THREE.MeshStandardMaterial({ color, roughness: player ? .22 : .35, metalness: player ? .65 : .45 });
  const body = new THREE.Mesh(rounded(W, player ? .72 : .55, Lg, .32), paint); body.position.y = .34; body.castShadow = true; body.receiveShadow = true; g.add(body);
  const cabH = player ? .62 : .5, cab = new THREE.Mesh(rounded(W * .86, cabH, Lg * (player ? .62 : .5), .22), glassM); cab.position.set(0, player ? 1.1 : .95, player ? .12 : .05); cab.castShadow = true; g.add(cab);
  const roof = new THREE.Mesh(rounded(W * .8, .08, Lg * (player ? .56 : .44), .2), paint); roof.position.set(0, (player ? 1.1 : .95) + cabH + .02, player ? .12 : .05); g.add(roof);
  const wheels = [];
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const wg = new THREE.Group(); wg.position.set(sx * (W / 2 - .06), .36, sz * Lg * .32); const tire = new THREE.Mesh(wheelGeo, tireM); tire.castShadow = true; wg.add(tire); const rim = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .3, 12).rotateZ(Math.PI / 2), player ? rimM : new THREE.MeshStandardMaterial({ color: 0xb8bcc4, metalness: .8, roughness: .3 })); wg.add(rim); g.add(wg); wheels.push(wg); }
  const headM = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3cf, emissiveIntensity: player ? 1.4 : .5 });
  const tailM = new THREE.MeshStandardMaterial({ color: 0x5a0000, emissive: 0xff2a2a, emissiveIntensity: .8 });
  for (const sx of [-1, 1]) { const h = new THREE.Mesh(new THREE.BoxGeometry(.38, .12, .06), headM); h.position.set(sx * W * .3, .78, -Lg / 2 - .07); g.add(h); const tl = new THREE.Mesh(new THREE.BoxGeometry(.38, .12, .06), tailM); tl.position.set(sx * W * .3, .82, Lg / 2 + .07); g.add(tl); }
  if (player) {
    const gold = new THREE.MeshStandardMaterial({ color: 0xe9c25a, metalness: .9, roughness: .25, emissive: 0x3a2a05 });
    for (const sx of [-1, 1]) { const s = new THREE.Mesh(new THREE.BoxGeometry(.03, .05, Lg * .85), gold); s.position.set(sx * (W / 2 + .07), .72, 0); g.add(s); }
    const grille = new THREE.Mesh(new THREE.BoxGeometry(W * .5, .2, .05), gold); grille.position.set(0, .62, -Lg / 2 - .07); g.add(grille);
    g.userData.tail = tailM; g.userData.rev = []; for (const sx of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(.18, .08, .05), new THREE.MeshStandardMaterial({ color: 0x333333, emissive: 0xffffff, emissiveIntensity: 0 })); r.position.set(sx * W * .12, .7, Lg / 2 + .08); g.add(r); g.userData.rev.push(r); }
  }
  g.userData.wheels = wheels; return g;
}
const player = vehicle(0x1a1c23, true); scene.add(player);
{ const glow = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 5), new THREE.MeshBasicMaterial({ map: tex(128, 200, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, h / 2); gr.addColorStop(0, 'rgba(233,194,90,.55)'); gr.addColorStop(1, 'rgba(233,194,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false })); glow.rotation.x = -Math.PI / 2; glow.position.y = .015; player.add(glow); }
const levelGroup = new THREE.Group(); scene.add(levelGroup);
const coneM = new THREE.MeshStandardMaterial({ color: 0xff6a1a, roughness: .6 }), coneW = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .5 });
const stripeTex = tex(256, 64, (g, w, h) => { g.fillStyle = '#d6d6d0'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2c230'; for (let x = -h; x < w; x += 48) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 24, h); g.lineTo(x + 24 + h, 0); g.lineTo(x + h, 0); g.fill(); } g.fillStyle = '#1b1b1b'; for (let x = -h + 24; x < w; x += 48) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 24, h); g.lineTo(x + 24 + h, 0); g.lineTo(x + h, 0); g.fill(); } }, [1, 1]);
const lineM = new THREE.MeshBasicMaterial({ color: 0xf1f1ea, transparent: true, opacity: .82 });
let spotMesh = null, spotMat = null;
function paintLine(x1, z1, x2, z2, w) { const len = Math.hypot(x2 - x1, z2 - z1), m = new THREE.Mesh(new THREE.PlaneGeometry(w || .1, len), lineM); m.rotation.x = -Math.PI / 2; m.rotation.z = -Math.atan2(x2 - x1, z2 - z1); m.position.set((x1 + x2) / 2, .012, (z1 + z2) / 2); levelGroup.add(m); }
function bayLines(cx, cz, a) { const hw = (PK.CW + 16) / 2 * S2W, hh = (PK.CH + 18) / 2 * S2W, c = Math.cos(a), s = Math.sin(a); const P = (lx, lz) => [cx + lx * c - lz * s, cz + lx * s + lz * c]; const A = P(-hw, -hh), B = P(-hw, hh), C = P(hw, -hh), D = P(hw, hh); paintLine(A[0], A[1], B[0], B[1]); paintLine(C[0], C[1], D[0], D[1]); }
function buildLevel(i) {
  setTheme(THEME[i] || 'hq');
  while (levelGroup.children.length) { const o = levelGroup.children.pop(); o.traverse((m) => { if (m.geometry && !m.geometry.userData.keep) m.geometry.dispose(); }); }
  const d = PK.LV[i];
  for (let z = 300; z < PK.H; z += 34) paintLine(0, wz(z), 0, wz(z + 18), .12);
  for (const o of d.o) {
    if (o.k === 'car') { const v = vehicle(new THREE.Color(o.c).getHex(), false); v.position.set(wx(o.x), 0, wz(o.y)); v.rotation.y = -o.a; levelGroup.add(v); bayLines(wx(o.x), wz(o.y), o.a); }
    else if (o.k === 'cone') { const c = new THREE.Group(); c.position.set(wx(o.x), 0, wz(o.y)); const base = new THREE.Mesh(new THREE.BoxGeometry(.6, .06, .6), coneM); base.position.y = .03; c.add(base); const cn = new THREE.Mesh(new THREE.ConeGeometry(.24, .75, 16), coneM); cn.position.y = .42; cn.castShadow = true; c.add(cn); const band = new THREE.Mesh(new THREE.CylinderGeometry(.13, .17, .14, 16), coneW); band.position.y = .46; c.add(band); levelGroup.add(c); }
    else { const m = new THREE.MeshStandardMaterial({ map: stripeTex.clone(), roughness: .8 }); m.map.needsUpdate = true; m.map.repeat.set(Math.max(1, Math.round(Math.max(o.w, o.h) * S2W / 1.6)), 1); const wl = new THREE.Mesh(new THREE.BoxGeometry(o.w * S2W, .8, o.h * S2W), [m, m, new THREE.MeshStandardMaterial({ color: 0xcfd0cc, roughness: .9 }), m, m, m]); if (o.h > o.w) { m.map.repeat.set(1, 1); } wl.position.set(wx(o.x), .4, wz(o.y)); wl.castShadow = true; wl.receiveShadow = true; levelGroup.add(wl); }
  }
  /* place cible dorée */
  const sw = (PK.CW + 16) * S2W, sh = (PK.CH + 18) * S2W;
  spotMat = new THREE.MeshBasicMaterial({ map: tex(256, 448, (g, w, h) => { g.fillStyle = 'rgba(233,194,90,.22)'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e9c25a'; g.lineWidth = 12; g.setLineDash([26, 18]); g.strokeRect(8, 8, w - 16, h - 16); g.setLineDash([]); g.fillStyle = '#e9c25a'; g.font = '900 150px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('P', w / 2, h / 2 + 10); g.beginPath(); g.moveTo(w / 2, 34); g.lineTo(w / 2 - 30, 80); g.lineTo(w / 2 + 30, 80); g.fill(); }), transparent: true, depthWrite: false });
  spotMesh = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), spotMat); spotMesh.rotation.x = -Math.PI / 2; spotMesh.rotation.z = -d.p[2]; spotMesh.position.set(wx(d.p[0]), .02, wz(d.p[1])); levelGroup.add(spotMesh);
  bayLines(wx(d.p[0]), wz(d.p[1]), d.p[2]);
}

/* Aide de trajectoire (ligne prédite) */
const guideN = 26, guidePts = new Float32Array(guideN * 3), guideGeo = new THREE.BufferGeometry(); guideGeo.setAttribute('position', new THREE.BufferAttribute(guidePts, 3));
const guide = new THREE.Points(guideGeo, new THREE.PointsMaterial({ color: 0x7ef0b0, size: .22, transparent: true, opacity: .9, depthWrite: false })); scene.add(guide);
let guideOn = store.get('pk-guide', true);
function updateGuide() {
  guide.visible = guideOn && state === 'play';
  if (!guide.visible) return;
  const dir = keys.back ? -1 : keys.gas ? 1 : (S.v < -1 ? -1 : 1), st = (keys.left ? -0.62 : 0) + (keys.right ? 0.62 : 0) || S.st;
  let x = S.x, y = S.y, a = S.a; const ds = 7;
  for (let k = 0; k < guideN; k++) { a += dir * ds * Math.tan(st) / 52; x += Math.sin(a) * dir * ds; y -= Math.cos(a) * dir * ds; guidePts[k * 3] = wx(x); guidePts[k * 3 + 1] = .05; guidePts[k * 3 + 2] = wz(y); }
  guideGeo.attributes.position.needsUpdate = true; guide.material.color.set(dir < 0 ? 0xffc46b : 0x7ef0b0);
}

/* Confettis de victoire */
const conf = []; const confG = new THREE.PlaneGeometry(.18, .1);
function confetti() { if (RM) return; const cols = [0xe9c25a, 0xffffff, 0x7ef0b0, 0xff7a59]; for (let k = 0; k < 90; k++) { const m = new THREE.Mesh(confG, new THREE.MeshBasicMaterial({ color: cols[k % 4], side: THREE.DoubleSide })); m.position.set(player.position.x, 2.5, player.position.z); m.userData.v = new THREE.Vector3((Math.random() - .5) * 7, 4 + Math.random() * 5, (Math.random() - .5) * 7); m.userData.r = new THREE.Vector3(Math.random() * 8, Math.random() * 8, 0); scene.add(m); conf.push(m); } }
function updateConf(dt) { for (let i = conf.length - 1; i >= 0; i--) { const m = conf[i]; m.userData.v.y -= 9 * dt; m.position.addScaledVector(m.userData.v, dt); m.rotation.x += m.userData.r.x * dt; m.rotation.y += m.userData.r.y * dt; if (m.position.y < 0) { scene.remove(m); m.material.dispose(); conf.splice(i, 1); } } }

/* ---------- Caméra ---------- */
let camMode = store.get('pk-cam', 'top');
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
function topCam(out, look) {
  const asp = innerWidth / innerHeight; camera.fov = asp < .8 ? 52 : 42; camera.updateProjectionMatrix();
  const half = THREE.MathUtils.degToRad(camera.fov / 2), needV = (LH + 3) / 2 / Math.tan(half), needH = (LW + 3) / 2 / (Math.tan(half) * asp);
  const dist = Math.max(needV * .92, needH) * 1.04, tilt = .5;
  look.set(0, 0, 1.2); out.set(0, Math.cos(tilt) * dist, Math.sin(tilt) * dist + 1.2);
}
function chaseCam(out, look) {
  camera.fov = 60; camera.updateProjectionMatrix();
  const back = S.v < -1 ? -1 : 1, a = S.a, px = wx(S.x), pz = wz(S.y);
  out.set(px - Math.sin(a) * 6.5 * back, 4.2, pz + Math.cos(a) * 6.5 * back); look.set(px + Math.sin(a) * 2.5 * back, .4, pz - Math.cos(a) * 2.5 * back);
}
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize);

/* ---------- Jeu ---------- */
let lvl = 0, S = PK.start(0), keys = { left: false, right: false, gas: false, back: false }, state = 'menu', t0 = 0, pausedAt = 0, elapsed = 0, lastBeep = 0;
let best = store.get('pa-parking', []); if (!Array.isArray(best)) best = [];
function load(i) { lvl = i; S = PK.start(i); state = 'play'; t0 = performance.now(); if ($('pause')) $('pause').style.display = ''; $('lv').textContent = i + 1; buildLevel(i); hide(); keys.left = keys.right = keys.gas = keys.back = false; ac(); }
const ov = $('ov'), card = $('card');
function hide() { ov.classList.remove('show'); }
function show(stars) {
  const x = t(); ov.classList.add('show');
  if ($('pause')) $('pause').style.display = (state === 'play' || state === 'pause') ? '' : 'none';
  if (state === 'pause') { card.innerHTML = `<h2>${x.pause}</h2><div class="row"><button class="main" type="button" data-a="resume">${x.resume}</button><button type="button" data-a="menu">${x.levels}</button></div>`; }
  else if (state === 'menu') card.innerHTML = `<h2>P.A <b>Parking</b> 3D</h2><span class="pa-motto" translate="no" style="display:block;font-size:11px;letter-spacing:.12em;font-weight:700;opacity:.85;margin:-4px 0 8px;color:#e8c46a">THINK BEYOND. CREATE DIFFERENTLY. BUILD YOUR LEGACY.</span><span class="pa-sig" translate="no" style="display:block;font-size:10.5px;opacity:.72;color:#cdbb86;margin-top:2px">© 2026 P.A Nation · Prosper · Code sous licence MIT</span><p>${x.start}<br><small>${x.tip}</small></p><div class="lv">${PK.LV.map((_, i) => `<button type="button" data-l="${i}">${i + 1}<small>${'★'.repeat(best[i] || 0) || '·'}</small><span class="nm">${['hq', 'city', 'village'].indexOf(THEME[i]) === 1 ? '🏙️ ' : THEME[i] === 'village' ? '🛖 ' : ''}${x.names[i]}</span></button>`).join('')}</div><div class="row"><button class="main" type="button" data-a="go">${x.go}</button></div><p class="foot">© 2026 P.A Nation · ${x.free} · <a href="../univers/">${x.more}</a> · <a href="classique/">${x.classic}</a></p>`;
  else if (state === 'win') { const last = lvl === PK.LV.length - 1; card.innerHTML = `<h2>${x.ok}</h2><div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div><p>${x.lvl} ${lvl + 1} · ${x.names[lvl]}<br>${x.time} : ${elapsed.toFixed(1)} s</p>${last ? `<p>${x.done}</p>` : ''}<div class="row"><button type="button" data-a="retry">${x.retry}</button>${last ? `<button class="main" type="button" data-a="menu">${x.levels}</button>` : `<button class="main" type="button" data-a="next">${x.next}</button>`}</div>`; }
  else card.innerHTML = `<h2>${x.crash}</h2><p>${x.crashP}</p><div class="row"><button type="button" data-a="menu">${x.levels}</button><button class="main" type="button" data-a="retry">${x.retry}</button></div>`;
  const f = card.querySelector('.main'); if (f) setTimeout(() => f.focus(), 30);
}
card.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.l) { load(+b.dataset.l); return; } const a = b.dataset.a; if (a === 'go') { const i = best.findIndex((v, k) => !v && k < PK.LV.length); load(i < 0 ? (best.length < PK.LV.length ? best.length : 0) : i); } else if (a === 'retry') load(lvl); else if (a === 'next') load(Math.min(lvl + 1, PK.LV.length - 1)); else if (a === 'menu') { state = 'menu'; show(); } else if (a === 'resume') togglePause(); });
$('menu').addEventListener('click', () => { state = 'menu'; show(); });
function togglePause() { if (state === 'play') { state = 'pause'; pausedAt = performance.now(); show(); } else if (state === 'pause') { t0 += performance.now() - pausedAt; state = 'play'; hide(); } }
if ($('pause')) $('pause').addEventListener('click', togglePause);
const kmap = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'back', KeyS: 'back' };
addEventListener('keydown', (e) => { if (kmap[e.code]) { keys[kmap[e.code]] = true; e.preventDefault(); ac(); } if (e.code === 'Enter' && state !== 'play') { const f = card.querySelector('.main'); if (f) f.click(); } if (e.code === 'KeyC') $('cam').click(); if ((e.code === 'KeyP' || e.code === 'Escape') && (state === 'play' || state === 'pause')) togglePause(); });
addEventListener('keyup', (e) => { if (kmap[e.code]) keys[kmap[e.code]] = false; });
document.querySelectorAll('#ctl button').forEach((b) => { const k = b.dataset.k; const on = (e) => { e.preventDefault(); keys[k] = true; b.classList.add('on'); ac(); if (navigator.vibrate) navigator.vibrate(8); }, off = () => { keys[k] = false; b.classList.remove('on'); }; b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off); b.addEventListener('contextmenu', (e) => e.preventDefault()); });
function toast(s) { const el = $('toast'); el.textContent = s; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 1300); }
$('cam').addEventListener('click', () => { camMode = camMode === 'top' ? 'chase' : 'top'; store.set('pk-cam', camMode); toast(camMode === 'top' ? t().camTop : t().camChase); });
$('guide').addEventListener('click', () => { guideOn = !guideOn; store.set('pk-guide', guideOn); $('guide').classList.toggle('on', guideOn); toast(guideOn ? t().guideOn : t().guideOff); });
$('guide').classList.toggle('on', guideOn);
$('snd').addEventListener('click', () => { soundOn = !soundOn; store.set('pk-sound', soundOn); $('snd').textContent = soundOn ? '🔊' : '🔇'; if (!soundOn && engine) engine.g.gain.value = 0; });
$('snd').textContent = soundOn ? '🔊' : '🔇';
function setLang(l) { L = l; store.set('pa-lang', l); document.documentElement.lang = l; $('lang').textContent = l === 'fr' ? 'EN' : 'FR'; document.querySelectorAll('[data-t]').forEach((e) => (e.textContent = T[l][e.dataset.t])); if (ov.classList.contains('show')) show(best[lvl] || 1); }
$('lang').addEventListener('click', () => setLang(L === 'fr' ? 'en' : 'fr'));

const radarBars = [...document.querySelectorAll('#radar i')];
let prev = performance.now(), simAcc = 0;
function frame(now) {
  const dt = Math.min(.05, (now - prev) / 1000); prev = now;
  if (state === 'play') {
    simAcc += dt; const DT = 1 / 60;
    while (simAcc >= DT && state === 'play') {
      simAcc -= DT; const r = PK.step(S, keys, DT, lvl);
      if (r === 'crash') { state = 'crash'; beep(140, .35, .2, 'square'); if (navigator.vibrate) navigator.vibrate([60, 40, 60]); show(); }
      else if (r === 'win') { state = 'win'; elapsed = (now - t0) / 1000; const d = PK.LV[lvl], st = elapsed <= d.t[0] ? 3 : elapsed <= d.t[1] ? 2 : 1; if (!best[lvl] || st > best[lvl]) best[lvl] = st; store.set('pa-parking', best); [660, 880, 1175].forEach((f, k) => setTimeout(() => beep(f, .22, .14, 'triangle'), k * 120)); confetti(); setTimeout(() => show(st), 650); }
    }
    $('tm').textContent = ((now - t0) / 1000).toFixed(1);
    /* radar de recul */
    const cl = PK.clearance(S, lvl), lvR = cl > 90 ? 0 : cl > 60 ? 1 : cl > 40 ? 2 : cl > 24 ? 3 : cl > 12 ? 4 : 5;
    $('radar').classList.toggle('on', lvR > 0 && Math.abs(S.v) > .5);
    radarBars.forEach((b, k) => (b.style.background = k < lvR ? (lvR >= 4 ? '#ff5a3c' : lvR >= 3 ? '#ffb43c' : '#7ef0b0') : '#2a2d36'));
    if (lvR >= 2 && Math.abs(S.v) > .5 && now - lastBeep > [0, 0, 600, 360, 200, 90][lvR]) { lastBeep = now; beep(lvR >= 5 ? 1400 : 1000, .06, .07); }
    if (S.hold > 0) $('tm').textContent = t().park;
    engineSound(S.v);
  } else { $('radar').classList.remove('on'); if (engine) engineSound(0); }
  /* voiture */
  player.position.set(wx(S.x), 0, wz(S.y)); player.rotation.y = -S.a;
  const ws = player.userData.wheels; ws[0].rotation.y = ws[1].rotation.y = -S.st; ws.forEach((w) => (w.children[0].rotation.x -= S.v * dt / 7.2)); ws.forEach((w) => (w.children[1].rotation.x = w.children[0].rotation.x));
  player.userData.tail.emissiveIntensity = keys.back || (keys.gas && S.v < -1) || (!keys.gas && Math.abs(S.v) > 1) ? 2 : .8;
  player.userData.rev.forEach((r) => (r.material.emissiveIntensity = S.v < -1 ? 2 : 0));
  if (spotMat) { spotMat.opacity = S.hold > 0 ? 1 : .75 + Math.sin(now / 300) * .2; spotMat.color.set(S.hold > 0 ? 0x9dffb5 : 0xffffff); }
  updateGuide(); updateConf(dt);
  if (camMode === 'chase' && state === 'play') chaseCam(camPos, camLook); else topCam(camPos, camLook);
  const k = Math.min(1, dt * (camMode === 'chase' ? 4 : 6));
  camera.position.lerp(camPos, k); camLook.lerp(camLook, 1); camera.userData.look = (camera.userData.look || camLook.clone()).lerp(camLook, k); camera.lookAt(camera.userData.look);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
resize(); buildLevel(0); setLang(L); state = 'menu'; show();
topCam(camPos, camLook); camera.position.copy(camPos); camera.userData.look = camLook.clone(); camera.lookAt(camLook);
requestAnimationFrame(frame);
window.__parking = { LV: PK.LV, load, get S() { return S; }, keys, get state() { return state; } };
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
