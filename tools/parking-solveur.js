const PK = require('../parking/core.js');
const DT = 1 / 60;
function macro(S0, lv, dir, steer, gasF) {
  const S = { ...S0 }; const keys = { gas: dir > 0, back: dir < 0, left: steer < 0, right: steer > 0 };
  const frames = [];
  for (let f = 0; f < gasF; f++) { const r = PK.step(S, keys, DT, lv); frames.push(keys); if (r) return { r, S, n: frames.length }; }
  keys.gas = keys.back = false; let n = gasF;
  for (let f = 0; f < 400; f++) { const r = PK.step(S, keys, DT, lv); n++; if (r) return { r, S, n }; if (S.v === 0) break; }
  const k2 = { gas: false, back: false, left: false, right: false };
  for (let f = 0; f < 60; f++) { const r = PK.step(S, k2, DT, lv); n++; if (r) return { r, S, n }; }
  return { r: null, S, n };
}
function key(S) { return [Math.round(S.x / 5), Math.round(S.y / 5), ((Math.round(S.a / (Math.PI / 24)) % 48) + 48) % 48].join(','); }
function solve(lv, maxNodes = 120000) {
  const d = PK.LV[lv], S0 = PK.start(lv);
  const h = (S) => { const da = Math.abs(((S.a - d.p[2]) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI); return Math.hypot(S.x - d.p[0], S.y - d.p[1]) + da * 60; };
  const heap = []; const push = (n) => { heap.push(n); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p].f <= heap[i].f) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l].f < heap[m].f) m = l; if (r < heap.length && heap[r].f < heap[m].f) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  const seen = new Set([key(S0)]); push({ S: S0, path: [], g: 0, f: h(S0) }); let nodes = 0;
  const acts = []; for (const dir of [1, -1]) for (const st of [-1, 0, 1]) for (const g of [6, 14, 30]) acts.push([dir, st, g]);
  while (heap.length && nodes < maxNodes) {
    const { S, path, g } = pop();
    for (const a of acts) {
      nodes++; const res = macro(S, lv, ...a);
      if (res.r === 'win') return { ok: true, path: [...path, a], nodes, sec: (g + res.n) / 60 };
      if (res.r === 'crash') continue;
      const k = key(res.S); if (seen.has(k)) continue; seen.add(k);
      const ng = g + res.n; push({ S: res.S, path: [...path, a], g: ng, f: h(res.S) + ng * 0.25 });
    }
  }
  return { ok: false, nodes };
}
module.exports = { solve, macro };
if (require.main === module) {
  const which = process.argv[2] ? process.argv[2].split(',').map(Number) : PK.LV.map((_, i) => i);
  for (const i of which) { const t = Date.now(); const r = solve(i); console.log('L' + (i + 1), r.ok ? 'OK ' + r.path.length + ' coups ~' + r.sec.toFixed(1) + 's' : 'ÉCHEC', r.nodes, (Date.now() - t) + 'ms', r.ok ? JSON.stringify(r.path) : ''); }
}
