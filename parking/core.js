/* P.A Parking — moteur physique et niveaux (pur JS, testable sous Node). */
(function (root) {
  const W = 400, H = 700, CW = 34, CH = 68, P = Math.PI;
  const car = (x, y, a, c) => ({ x, y, w: CW, h: CH, a: a || 0, k: 'car', c: c || '#c0392b' });
  const cone = (x, y) => ({ x, y, w: 14, h: 14, a: 0, k: 'cone' });
  const wall = (x, y, w, h) => ({ x, y, w, h, a: 0, k: 'wall' });
  // s = départ [x, y, cap], p = place [x, y, cap], o = obstacles, t = temps pour 3 et 2 étoiles. Cap 0 = vers le haut.
  const LV = [
    { s: [200, 600, 0], p: [200, 140, 0], o: [], t: [6, 10] },
    { s: [200, 600, 0], p: [200, 140, 0], o: [car(132, 140, 0, '#2e86de'), car(268, 140, 0, '#e1b12c')], t: [7, 12] },
    { s: [110, 600, 0], p: [300, 150, 0], o: [car(232, 150, 0, '#8e44ad'), car(368, 150, 0, '#27ae60'), cone(90, 380), cone(130, 380), cone(170, 380)], t: [9, 15] },
    { s: [200, 560, P], p: [200, 140, P], o: [car(132, 140, P, '#16a085'), car(268, 140, P, '#d35400')], t: [8, 14] },
    { s: [110, 600, 0], p: [290, 200, 0.55], o: [car(220, 170, 0.55, '#c0392b'), car(355, 250, 0.55, '#7f8c8d')], t: [9, 16] },
    { s: [230, 620, 0], p: [352, 350, 0], o: [car(352, 200, 0, '#2980b9'), car(352, 500, 0, '#f39c12'), wall(392, 350, 16, 700)], t: [12, 22] },
    { s: [200, 640, 0], p: [200, 95, 0], o: [cone(195, 540), cone(165, 540), cone(135, 540), cone(105, 540), cone(205, 420), cone(235, 420), cone(265, 420), cone(295, 420), cone(195, 300), cone(165, 300), cone(135, 300), cone(105, 300), car(132, 95, 0, '#9b59b6'), car(268, 95, 0, '#1abc9c')], t: [12, 20] },
    { s: [200, 620, 0], p: [200, 110, 0], o: [wall(87.5, 300, 175, 16), wall(312.5, 300, 175, 16), wall(152, 110, 16, 150), wall(248, 110, 16, 150), wall(200, 28, 112, 16), cone(260, 470), cone(140, 470)], t: [12, 20] },
   // 9 Bataille : se garer en travers
   { s: [250, 630, 0], p: [62, 350, -P / 2], o: [car(62, 294, -P / 2, '#2e86de'), car(62, 406, -P / 2, '#e74c3c'), car(62, 238, -P / 2, '#f1c40f'), car(62, 462, -P / 2, '#16a085'), car(338, 294, P / 2, '#8e44ad'), car(338, 406, P / 2, '#95a5a6')], t: [10, 18] },
   // 10 Créneau serré à gauche
   { s: [200, 640, 0], p: [44, 350, 0], o: [car(44, 250, 0, '#d35400'), car(44, 450, 0, '#2c3e50'), wall(4, 350, 8, 700)], t: [12, 22] },
   // 11 Demi-tour
   { s: [200, 200, 0], p: [200, 590, P], o: [cone(200, 330), cone(200, 360), cone(200, 390), cone(200, 420), cone(200, 450), car(132, 590, P, '#27ae60'), car(268, 590, P, '#c0392b')], t: [12, 22] },
   // 12 Labyrinthe
   { s: [320, 640, 0], p: [80, 100, 0], o: [wall(115, 480, 230, 16), wall(285, 270, 230, 16), cone(330, 380), cone(70, 380)], t: [14, 24] },
   // 13 Centre commercial (marche arrière en bataille)
   { s: [200, 640, 0], p: [228, 120, P], o: [car(60, 120, P, '#e67e22'), car(116, 120, P, '#3498db'), car(172, 120, P, '#9b59b6'), car(284, 120, P, '#1abc9c'), car(340, 120, P, '#e74c3c'), car(50, 430, 0, '#7f8c8d'), car(106, 430, 0, '#f1c40f'), car(294, 430, 0, '#2ecc71'), car(350, 430, 0, '#34495e')], t: [14, 24] },
   // 14 Garage étroit
   { s: [100, 630, 0], p: [345, 350, P / 2], o: [wall(330, 280, 140, 16), wall(330, 420, 140, 16), wall(396, 350, 8, 140), cone(200, 470), cone(230, 470)], t: [12, 22] },
   // 15 Épi en marche arrière
   { s: [300, 110, P], p: [110, 470, P + 0.55], o: [car(57, 438, P + 0.55, '#c0392b'), car(163, 502, P + 0.55, '#2980b9'), cone(300, 470), cone(330, 470)], t: [10, 18] },
   // 16 Final VIP : slalom puis créneau à droite
   { s: [200, 650, 0], p: [356, 150, 0], o: [cone(150, 540), cone(120, 540), cone(90, 540), cone(250, 430), cone(280, 430), cone(310, 430), cone(150, 320), cone(120, 320), cone(90, 320), car(356, 66, 0, '#f39c12'), car(356, 234, 0, '#8e44ad'), wall(396, 350, 8, 700)], t: [16, 28] },
 // 17 Rue de la ville : créneau à droite entre deux voitures, trottoir
 { s: [150, 650, 0], p: [356, 370, 0], o: [car(356, 230, 0, '#e74c3c'), car(356, 512, 0, '#3498db'), wall(396, 350, 8, 700), cone(200, 470), cone(200, 270)], t: [12, 22] },
 // 18 Marché du village : en bataille entre les étals
 { s: [200, 650, 0], p: [200, 120, 0], o: [wall(120, 120, 60, 90), wall(280, 120, 60, 90), wall(70, 330, 120, 20), wall(330, 330, 120, 20), cone(200, 470)], t: [10, 18] },
 // 19 Ruelle : couloir étroit puis virage à droite
 { s: [90, 650, 0], p: [320, 110, P / 2], o: [wall(30, 420, 16, 460), wall(150, 470, 16, 360), wall(250, 200, 300, 16), cone(320, 300)], t: [14, 24] },
 // 20 Rond-point : contourner l'îlot et se garer en marche arrière
 { s: [200, 650, 0], p: [200, 100, P], o: [cone(200, 330), cone(170, 350), cone(230, 350), cone(160, 380), cone(240, 380), cone(170, 410), cone(230, 410), cone(200, 430), car(132, 100, P, '#16a085'), car(268, 100, P, '#f1c40f')], t: [14, 24] },
 // 21 Station-service : place en épi entre les pompes
 { s: [100, 650, 0], p: [300, 230, 0.6], o: [wall(230, 200, 30, 30), wall(370, 270, 30, 30), car(330, 120, 0.6, '#9b59b6'), cone(120, 400), cone(160, 400)], t: [10, 18] },
 // 22 Parking souterrain : piliers
 { s: [200, 650, 0], p: [300, 150, 0], o: [wall(250, 150, 20, 20), wall(350, 150, 20, 20), wall(150, 150, 20, 20), wall(250, 350, 20, 20), wall(150, 350, 20, 20), wall(350, 350, 20, 20), car(200, 150, 0, '#7f8c8d'), car(100, 150, 0, '#34495e'), wall(200, 20, 400, 16)], t: [12, 22] },
 // 23 Allée du village : slalom entre les cases
 { s: [200, 650, 0], p: [80, 110, 0], o: [wall(110, 520, 140, 40), wall(290, 400, 140, 40), wall(110, 280, 140, 40), cone(300, 200), cone(270, 200), car(150, 110, 0, '#c0392b')], t: [14, 24] },
 // 24 Grand final : slalom puis créneau en marche arrière à gauche
 { s: [300, 650, 0], p: [44, 200, 0], o: [cone(250, 540), cone(280, 540), cone(310, 540), cone(150, 430), cone(120, 430), cone(90, 430), car(44, 82, 0, '#e67e22'), car(44, 318, 0, '#2c3e50'), wall(4, 350, 8, 700), cone(250, 320), cone(280, 320)], t: [16, 28] },
 // 25 Aéroport : dépose-minute le long du trottoir, entre deux voitures
 { s: [200, 650, 0], p: [356, 330, 0], o: [car(356, 175, 0, '#ecf0f1'), car(356, 485, 0, '#2c3e50'), wall(396, 350, 8, 700), cone(250, 600), cone(250, 80), cone(250, 120)], t: [12, 22] },
 // 26 Hôtel de luxe : marche arrière sous l'auvent, entre deux colonnes
 { s: [200, 400, 0], p: [200, 610, 0], o: [wall(150, 610, 20, 20), wall(250, 610, 20, 20), wall(200, 690, 400, 16), car(80, 600, 0, '#111111'), car(320, 600, 0, '#7f8c8d'), cone(120, 300), cone(280, 300)], t: [12, 22] },
 // 27 Parking à étages : épi entre les piliers
 { s: [320, 650, 0], p: [120, 260, -0.5], o: [wall(60, 330, 20, 20), wall(185, 200, 20, 20), car(70, 170, -0.5, '#2980b9'), car(170, 360, -0.5, '#c0392b'), wall(300, 380, 20, 20), wall(300, 150, 20, 20)], t: [12, 22] },
 // 28 Quai de livraison : marche arrière dans une baie étroite
 { s: [200, 300, 0], p: [300, 600, 0], o: [wall(250, 610, 16, 150), wall(350, 610, 16, 150), wall(300, 692, 116, 16), car(160, 600, 0, '#f39c12'), cone(100, 450), cone(130, 450)], t: [14, 24] },
 // 29 Embouteillage : se faufiler entre les voitures arrêtées
 { s: [200, 650, 0], p: [200, 90, 0], o: [car(120, 540, 0, '#e74c3c'), car(280, 560, 0, '#3498db'), car(210, 430, 0.2, '#f1c40f'), car(90, 330, 0, '#16a085'), car(310, 300, 0, '#8e44ad'), car(190, 220, -0.2, '#e67e22'), car(132, 90, 0, '#2c3e50'), car(268, 90, 0, '#bdc3c7')], t: [14, 26] },
 // 30 Grande finale P.A Nation VIP : slalom, piliers, créneau en marche arrière à droite
 { s: [100, 650, 0], p: [356, 250, 0], o: [cone(150, 560), cone(180, 560), cone(210, 560), cone(250, 450), cone(280, 450), cone(310, 450), wall(150, 330, 20, 20), wall(150, 180, 20, 20), car(356, 110, 0, '#d4af37'), car(356, 390, 0, '#111111'), wall(396, 350, 8, 700)], t: [18, 30] }
  ];
  const corners = (o) => { const c = Math.cos(o.a), s = Math.sin(o.a), hw = o.w / 2, hh = o.h / 2; return [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(([x, y]) => [o.x + x * c - y * s, o.y + x * s + y * c]); };
  function sat(A, B) {
    for (const Q of [A, B]) for (let i = 0; i < 4; i++) {
      const p1 = Q[i], p2 = Q[(i + 1) % 4], nx = p2[1] - p1[1], ny = p1[0] - p2[0];
      let a1 = 1e9, a2 = -1e9, b1 = 1e9, b2 = -1e9;
      for (const q of A) { const d = q[0] * nx + q[1] * ny; a1 = Math.min(a1, d); a2 = Math.max(a2, d); }
      for (const q of B) { const d = q[0] * nx + q[1] * ny; b1 = Math.min(b1, d); b2 = Math.max(b2, d); }
      if (a2 < b1 || b2 < a1) return false;
    }
    return true;
  }
  function inside(pt, poly) { let c = false; for (let i = 0, j = 3; i < 4; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (((yi > pt[1]) !== (yj > pt[1])) && (pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi)) c = !c; } return c; }
  function start(lv) { const d = LV[lv]; return { x: d.s[0], y: d.s[1], a: d.s[2], v: 0, st: 0, hold: 0 }; }
  const SPOT_W = CW + 16, SPOT_H = CH + 18;
  /* Un pas de simulation. keys = {left,right,gas,back}. Renvoie 'crash', 'win' ou null. */
  function step(S, keys, dt, lv) {
    const target = (keys.left ? -0.62 : 0) + (keys.right ? 0.62 : 0);
    S.st += (target - S.st) * Math.min(1, dt * 10);
    if (keys.gas) S.v = Math.min(S.v + 190 * dt, 170);
    else if (keys.back) S.v = Math.max(S.v - 150 * dt, -95);
    else S.v *= Math.pow(0.08, dt);
    if (Math.abs(S.v) < 2 && !keys.gas && !keys.back) S.v = 0;
    S.a += S.v * Math.tan(S.st) / 52 * dt; S.x += Math.sin(S.a) * S.v * dt; S.y -= Math.cos(S.a) * S.v * dt;
    const me = corners({ x: S.x, y: S.y, w: CW, h: CH, a: S.a }), d = LV[lv];
    if (me.some(([x, y]) => x < 2 || x > W - 2 || y < 2 || y > H - 2) || d.o.some((o) => sat(me, corners(o)))) return 'crash';
    const spot = corners({ x: d.p[0], y: d.p[1], w: SPOT_W, h: SPOT_H, a: d.p[2] });
    const da = ((S.a - d.p[2]) % (2 * P) + 3 * P) % (2 * P) - P;
    S.inSpot = me.every((c) => inside(c, spot)) && Math.abs(da) < 0.3;
    if (S.inSpot && Math.abs(S.v) < 8) { S.hold += dt; if (S.hold > 0.5) return 'win'; } else S.hold = 0;
    return null;
  }
  /* Distance libre la plus proche (capteurs de stationnement), en pixels. */
  function clearance(S, lv) {
    const d = LV[lv], me = corners({ x: S.x, y: S.y, w: CW, h: CH, a: S.a }); let m = 1e9;
    for (const [x, y] of me) m = Math.min(m, x, W - x, y, H - y);
    for (const o of d.o) { const oc = corners(o); for (const [x, y] of me) for (const [u, v] of oc) m = Math.min(m, Math.hypot(x - u, y - v) - 4); const r = Math.max(o.w, o.h) / 2; m = Math.min(m, Math.hypot(S.x - o.x, S.y - o.y) - r - CH / 2); }
    return Math.max(0, m);
  }
  const API = { W, H, CW, CH, LV, SPOT_W, SPOT_H, corners, sat, inside, start, step, clearance, car, cone, wall };
  if (typeof module !== 'undefined') module.exports = API; else root.Parking = API;
})(this);
