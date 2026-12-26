// Pure steelmaking model. Inputs in, every output out. No drawing code here.
const M = {};
M.solve = (A, b) => {                       // Gauss elimination with pivoting
  const n = b.length, m = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r;
    [m[c], m[p]] = [m[p], m[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const f = m[r][c] / m[c][c]; for (let k = c; k <= n; k++) m[r][k] -= f * m[c][k]; }
  }
  return m.map((r, i) => r[n] / r[i]);
};
// Guide sections 10.3 and 10.4, per tonne of liquid steel.
M.CHARGE0 = { C: 4.5, Si: 0.4, T: 1350, TA: 1650, PCR: 0.08, v: 4, loss: 65 };
M.charge = (i) => {
  const Mn = 0.5, P = i.P ?? 0.08, steel = { C: 0.05, Mn: 0.12, P: 0.01 }, FeL = 18, OFe = 0.33 * FeL, TG = 1500;
  const FeH = 100 - i.C - i.Si - Mn - P, FeA = 100 - 0.05 - 0.12 - 0.01;
  const q = { C: [i.C / 100, 10 * steel.C], Mn: [Mn / 100, 10 * steel.Mn], P: [P / 100, 10 * steel.P], Si: [i.Si / 100, 0] };
  const sum = (w, k) => Object.keys(w).reduce((s, e) => s + w[e] * q[e][k], 0);
  const o = { C: 16 / 12 * (1 - i.PCR) + 32 / 12 * i.PCR, Mn: 16 / 55, P: 80 / 62, Si: 32 / 28 };
  const g = 28 / 12 * (1 - i.PCR) + 44 / 12 * i.PCR;
  const s = { Mn: 71 / 55, P: 142 / 62, Si: 60 / 28 };
  const gas = (0.00128 * (1 - i.PCR) + 0.00136 * i.PCR) * (TG - 1600);
  const h = { C: -3.37 * (1 - i.PCR) - 16.79 * i.PCR + gas, Mn: -5.34, P: -23.8, Si: -24.4 };
  const dT = i.TA - 1600;
  // unknowns: hot metal, scrap, lime, oxygen, slag, gas
  const A = [
    [FeH / 100, 1, 0, 0, -FeL / 100, 0],
    [-sum(o, 0), 0, 0, 1, -OFe / 100, 0],
    [g * q.C[0], 0, 0, 0, 0, -1],
    [sum(s, 0), 0, 1, 0, -(100 - FeL - OFe) / 100, 0],
    [i.v * 60 / 28 * i.Si / 100, 0, -1, 0, 0, 0],
    [0.00087 * (1600 - i.T) + sum(h, 0), 1.35, 1.5, -5.62, -0.0296 * FeL + 0.00204 * dT, 0]];
  const b = [FeA * 10, -sum(o, 1), g * q.C[1], sum(s, 1), 0, sum(h, 1) - i.loss - 0.00082 * dT * 1000];
  const x = M.solve(A, b);
  const [hm, scrap, lime, o2, slag, off] = x;
  return { hm, scrap, lime, o2, slag, gas: off, o2m3: o2 / 1.429, Q: { C: q.C[0] * hm - q.C[1], Mn: q.Mn[0] * hm - q.Mn[1], P: q.P[0] * hm - q.P[1], Si: q.Si[0] * hm }, A, b, share: scrap / (hm + scrap), ok: scrap >= 0 };
};
M.PRINTED = { hm: 885.3, scrap: 171.6, lime: 30.4, o2: 65.6, slag: 57.2, gas: 96.0 };
M.residual = (sys, a) => { const v = [a.hm, a.scrap, a.lime, a.o2, a.slag, a.gas]; return sys.A.map((r, k) => r.reduce((s, c, j) => s + c * v[j], 0) - sys.b[k]); };
// Guide 6.2.1. Hot metal with 0.5 Mn, 0.4 Si, 0.02 S, 0.08 P.
M.liquidus = (C, e = { Mn: 0.5, Si: 0.4, S: 0.02, P: 0.08 }) => {
  if (C > 4.4) return 389 * C - 10.5 * e.Mn + 105 * e.Si + 140 * e.S + 128 * e.P - 506;
  const tail = 4 * e.Mn + 14 * e.Si + 45 * e.S + 30 * e.P;
  return C < 0.5 ? 1537 - 73.1 * C - tail : 1531 - 61.5 * C - tail;
};
// Guide 6.2 (5 C per tonne, 13 MJ per tonne per 0.1 % C) and equation 8-3.
M.PER_TENTH_C = 13 / 0.9;
M.scrap = ({ scrap, T, burn }) => {
  const hm = 250, mixed = (scrap * 0.05 * 0.95 + hm * 4.5) / (hm + scrap), burnt = Math.min(burn, mixed - 0.05), C = mixed - burnt;
  const cooled = T - 5 * scrap, bath = cooled + burnt * 10 * M.PER_TENTH_C, liq = M.liquidus(C);
  return { mixed, C, burnt, cooled, bath, liq, margin: bath - liq, startMargin: cooled - M.liquidus(mixed) };
};
// Guide 6.3.3, carbon in kg/t (see the notes section).
M.tail = (c) => ({ o2: 10 * (0.98 * (0.8 - c) + 0.15 * (1 / c - 1 / 0.8)), ideal: 10 * 0.98 * (0.8 - c), share: 0.98 / (0.98 + 0.15 / (c * c)), next: (0.98 + 0.15 / (c * c)) / 10 });
// Guide 8.2.1 with an equilibrium split; sulfur from Total Materia eq. 16.
M.slag = ({ Pin, Lp, T, slag, B }) => {
  const L = Lp / Math.pow(1.6, (T - 1650) / 50), loadP = Pin * 8.2, loadS = 0.02 * 8.2 + 0.015 * 2.32;
  const Ls = 1.42 * B - 0.13 * 23.2 + 0.89;
  const split = (load, K) => { const pct = load / (10 + K * slag / 100); return { pct, slagKg: load - pct * 10, frac: 1 - pct * 10 / load }; };
  return { L, Ls, loadP, loadS, P: split(loadP, L), S: split(loadS, Ls) };
};
// Guide 9.3.3, aluminium per tonne of steel.
M.alu = ({ kg, T, slag, src }) => {
  const o = 0.89, d = (T - 1600) / 1000, h1 = -0.17 + 1.175 * d + o * (-5.62 + 1.17 * d), hr = -22.32;
  const total = -(h1 + hr), pay = src === "gas" ? 0 : src === "bath" ? 5.62 * o : (5.62 + 8.7) * o;
  const net = total - pay, cap = 0.82 + 0.00204 * slag;
  return { h1, hr, total, pay, net, cap, dT: kg * net / cap, end: T + kg * net / cap, o2: o * kg, al2o3: 1.89 * kg };
};
// Guide figure 6-1, read off the chart. x is the fraction of the blow.
M.CURVES = {
  Si: [[0, 0], [0.33, 100], [1, 100]], C: [[0, 0], [0.33, 28], [0.69, 78], [1, 100]],
  Mn: [[0, 0], [0.33, 63], [0.87, 63], [1, 72]], P: [[0, 0], [0.33, 50], [0.87, 50], [1, 80]],
  Fe: [[0, 0], [0.33, 5], [0.69, 5], [0.87, 10], [1, 20.5]] };
M.lerp = (k, x) => { for (let i = 1; i < k.length; i++) if (x <= k[i][0]) { const [a, p] = k[i - 1], [b, q] = k[i]; return p + (q - p) * (x - a) / (b - a || 1); } return k[k.length - 1][1]; };
// Hot metal pre-treatment, per tonne of hot metal. Heat figures from the Ispat Guru pre-treatment article.
M.HANDLING = 35;                              // assumed loss per treatment, C: three steps come to just over 100
M.prep = ({ T0, Si0, Si1, src, S0, S1, way, dep }) => {
  const P0 = 0.08, dSi = Math.max(0, Si0 - Si1), Si = Si0 - dSi, dS = Math.max(0, S0 - S1), S = S0 - dS, doSi = dSi > 1e-6, doS = dS > 1e-6, doP = dep === "on";
  const react = doSi ? dSi * 10 * (src === "gas" ? 27 : -10) : 0, a = T0 + react - (doSi ? M.HANDLING : 0), b = a - (doS ? M.HANDLING : 0), T = b - (doP ? M.HANDLING : 0);
  const pWorks = doP && Si <= 0.15 + 1e-9, P = pWorks ? P0 * 0.3 : P0, steps = doSi + doS + doP, liq = M.liquidus(4.5, { Mn: 0.5, Si, S, P });
  const bof = M.charge({ ...M.CHARGE0, Si, T, P });
  return { Si, S, P, P0, T, a, b, react, dSi, dS, steps, doSi, doS, doP, pWorks, o2: src === "gas" ? dSi * 14 : 0, reagent: dS * 10 * (way === "kr" ? 56.08 : 24.31) / 32.06, iron: steps * 20 * 0.4, liq, margin: T - liq, scrap: bof.scrap, slag: bof.slag, lime: bof.lime };
};
