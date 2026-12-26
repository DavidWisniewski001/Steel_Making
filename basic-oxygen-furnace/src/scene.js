// Drawing helpers on top of the isometric kit. World units: 16 to the metre in the converter figures, z up.
const V3 = { dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]] };
const viewDir = (P) => { const a = P.azimuth * Math.PI / 180, e = P.elevation * Math.PI / 180; return [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)]; };
const n1 = (v) => Math.round(v * 10) / 10;
const dOf = (pts, P, close = true) => pts.length < 2 ? "" : "M" + pts.map((p) => { const s = iso(p, P); return n1(s[0]) + " " + n1(s[1]); }).join("L") + (close ? "Z" : "");
const pathEl = (d, cls, extra = "") => d ? `<path class="${cls}" d="${d}" ${extra}/>` : "";
const hull2 = (pts) => { const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), h = (l) => { const r = []; for (const q of l) { while (r.length > 1 && c(r[r.length - 2], r[r.length - 1], q) <= 0) r.pop(); r.push(q); } r.pop(); return r; }; return h(p).concat(h(p.reverse())); };
const dFlat = (pts) => "M" + pts.map((s) => n1(s[0]) + " " + n1(s[1])).join("L") + "Z";
const S = (p, o) => solidSvg(p, o), L = (d, o) => lineSvg(d, o), D = (p, o) => dotsSvg(p, o);
const box = (x, y, w, d, z, h, P, o = {}) => S(slabOf({ x, y, w, d, r: o.r ?? 1.5 }, z, h, P, 3, o.bevel ?? 0.5), { tone: o.tone || "mid", inner: o.inner || "", className: o.cls });
const cyl = (x, y, r, z, h, P, o = {}) => S(cylinder(x, y, r, z, h, P, o.steps || 36, o.bevel ?? 0), { tone: o.tone || "mid", crease: o.crease, inner: o.inner || "", className: o.cls, lit: o.lit });
const screws = (plan, inset, z, P) => D(corners(plan, inset).map(([x, y]) => iso([x, y, z], P)), { size: 0.7 });
const label = (at, to, text, P, anchor = "start") => { const a = iso(at, P), b = [a[0] + to[0], a[1] + to[1]]; return `<g class="lab"><path class="lab-line" d="M${n1(a[0])} ${n1(a[1])}L${n1(b[0])} ${n1(b[1])}"/><circle cx="${n1(a[0])}" cy="${n1(a[1])}" r="1.8"/><text x="${n1(b[0] + (anchor === "start" ? 4 : anchor === "end" ? -4 : 0))}" y="${n1(b[1] + (anchor === "middle" ? (to[1] > 0 ? 12 : -5) : 4))}" text-anchor="${anchor}">${text}</text></g>`; };

// A convex polygon in the x-z plane pushed along y: tipped boxes, chutes, beams.
function prismXZ(poly, y0, y1, P, cls = "") {
  const v = viewDir(P), area = poly.reduce((s, [x, z], i) => { const [X, Z] = poly[(i + 1) % poly.length]; return s + x * Z - X * z; }, 0);
  const p = area > 0 ? poly : poly.slice().reverse(), out = [];
  const all = p.flatMap(([x, z]) => [[x, y0, z], [x, y1, z]]).map((q) => iso(q, P));
  out.push(pathEl(dFlat(hull2(all)), "iso-fill"));
  p.forEach(([x, z], i) => { const [X, Z] = p[(i + 1) % p.length], n = [Z - z, 0, x - X], l = Math.hypot(n[0], n[2]) || 1, f = V3.dot(n, v) / l; if (f > 0.02) out.push(pathEl(dOf([[x, y0, z], [X, y0, Z], [X, y1, Z], [x, y1, z]], P), n[2] / l > 0.6 ? "iso-top" : "iso-shade", 'data-shade="1"') + L(dOf([[x, y1, z], [X, y1, Z]], P, false), { tone: "faint" })); });
  out.push(pathEl(dOf(p.map(([x, z]) => [x, y1, z]), P), "iso-shade", 'data-shade="2"'));
  out.push(pathEl(dOf(p.map(([x, z]) => [x, y1, z]), P), "iso-line", 'data-tone="lo"'));
  out.push(pathEl(dFlat(hull2(all)), "iso-line iso-edge", 'data-tone="mid"'));
  return `<g class="iso-solid ${cls}">${out.join("")}</g>`;
}

// A vessel of revolution cut open on the plane y = 0, tilted about the y axis. Liquids stay level at any tilt.
let cutSeq = 0;
function makeCut({ inner, outer, brick, shell = 3, pivot, ring = null, tap = null, courses = 8, P }) {
  const v = viewDir(P), id = "cut" + (++cutSeq), N = 14;
  const seg = (pr, t) => { for (let i = 1; i < pr.length; i++) if (t <= pr[i][0]) { const [a, p] = pr[i - 1], [b, q] = pr[i]; return p + (q - p) * (t - a) / (b - a || 1); } return 0; };
  const s0 = inner[0][0], s1 = inner[inner.length - 1][0], cells = [];
  for (let i = 0; i < 56; i++) { const s = s0 + (s1 - s0) * (i + 0.5) / 56, r = seg(inner, s); for (let j = 0; j < 44; j++) { const t = -r + 2 * r * (j + 0.5) / 44; cells.push([s, t, 2 * Math.sqrt(r * r - t * t) * (2 * r / 44) * ((s1 - s0) / 56)]); } }
  const volume = cells.reduce((a, c) => a + c[2], 0);
  const profile = (pr) => pr.map(([s, r]) => [s, r]).concat(pr.slice().reverse().map(([s, r]) => [s, -r]));
  const F = (deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), q = Math.sin(a); return (s, t, y = 0) => [pivot.x + t * c + (s - pivot.s) * q, y, pivot.z - t * q + (s - pivot.s) * c]; };
  const levelOf = (deg, vols) => { const f = F(deg), list = cells.map(([s, t, w]) => [f(s, t)[2], w]).sort((a, b) => a[0] - b[0]); const out = []; let acc = 0, k = 0; for (const want of vols) { while (k < list.length && acc < want * volume) acc += list[k++][1]; out.push(k ? list[k - 1][0] : list[0][0] - 1); } return out; };
  const clipZ = (poly, z, below) => { const out = [], ok = (p) => below ? p[2] <= z : p[2] >= z; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length]; if (ok(p)) out.push(p); if (ok(p) !== ok(q)) { const k = (z - p[2]) / (q[2] - p[2]); out.push([p[0] + (q[0] - p[0]) * k, 0, z]); } }); return out; };
  const half = (f, s, r, n = N) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * i / n; return f(s, r * Math.cos(a), -r * Math.sin(a)); });
  return {
    volume, F, levelOf,
    draw({ deg = 0, layers = [], cls = "", coat = 0 }) {
      const f = F(deg), back = [], mid = [], front = [];
      if (ring) { const pts = [ring.s0, ring.s1].flatMap((s) => half(f, s, ring.r).concat(half(f, s, ring.r - 9))); back.push(pathEl(dFlat(hull2(pts.map((p) => iso(p, P)))), "iso-shade iso-ringback", 'data-shade="0"') + pathEl(dFlat(hull2(pts.map((p) => iso(p, P)))), "iso-line", 'data-tone="mid"')); }
      const shellPts = outer.flatMap(([s, r]) => r ? half(f, s, r) : [f(s, 0)]).map((p) => iso(p, P));
      const shellD = dFlat(hull2(shellPts));
      back.push(pathEl(shellD, "iso-fill") + pathEl(shellD, "iso-shade", 'data-shade="1"') + pathEl(shellD, "iso-line", 'data-tone="hi"'));
      const inP = profile(inner).map(([s, t]) => f(s, t)), mouth = half(f, s1, inner[inner.length - 1][1]);
      const outP = profile(outer).map(([s, t]) => f(s, t));
      const clipD = dOf(inP, P) + dOf(mouth, P);
      back.push(`<clipPath id="${id}"><path d="${clipD}"/></clipPath>`);
      // lip of the mouth, seen past the cut
      const lipO = half(f, outer[outer.length - 1][0], outer[outer.length - 1][1]);
      back.push(pathEl(dOf(lipO.concat(half(f, s1, inner[inner.length - 1][1]).reverse()), P), "brick-top"));
      const cav = [pathEl(clipD, "cav")];
      const S1 = inner.filter((p) => p[1] > 0);
      for (let k = 1; k < S1.length; k++) for (let i = 0; i < N; i++) {
        const [sa, ra] = S1[k - 1], [sb, rb] = S1[k], a0 = Math.PI * i / N, a1 = Math.PI * (i + 1) / N, g = (s, r, a) => f(s, r * Math.cos(a), -r * Math.sin(a));
        const q = [g(sa, ra, a0), g(sa, ra, a1), g(sb, rb, a1), g(sb, rb, a0)], am = (a0 + a1) / 2;
        let n = V3.cross(V3.sub(q[1], q[0]), V3.sub(q[3], q[0])); const l = Math.hypot(...n) || 1, c = f((sa + sb) / 2, 0), m = g((sa + sb) / 2, (ra + rb) / 2, am); if (V3.dot(n, V3.sub(c, m)) < 0) n = n.map((x) => -x);
        if (V3.dot(n, v) / l < 0) continue;
        const light = V3.dot(n, [0.75, -0.2, 0.62]) / l; cav.push(pathEl(dOf(q, P), "wall", `data-b="${light > 0.55 ? 3 : light > 0.2 ? 2 : light > -0.2 ? 1 : 0}"`));
      }
      for (let i = 1; i < courses; i++) { const s = S1[0][0] + (s1 - S1[0][0]) * i / courses; cav.push(pathEl(dOf(half(f, s, seg(inner, s)), P, false), "course")); }
      if (coat > 0) for (let i = 0; i < 26; i++) { const a = Math.PI * ((i * 0.618) % 1), s = 40 + ((i * 37) % 60) * coat; const r = seg(inner, s) - 0.5; cav.push(pathEl(dOf([f(s, r * Math.cos(a), -r * Math.sin(a)), f(s - 9, r * Math.cos(a), -r * Math.sin(a))], P, false), "coat")); }
      // liquids
      let cum = 0; const vols = layers.map((l) => (cum += l.vol)), zs = levelOf(deg, vols), fronts = [];
      const topAt = zs.length - 1;
      layers.forEach((l, i) => {
        if (l.vol <= 1e-4) return;
        const poly = clipZ(i ? clipZ(inP, zs[i - 1], false) : inP, zs[i], true);
        if (poly.length > 2) fronts.push({ l, poly, z: zs[i] });
      });
      const surface = (z) => { const a = deg * Math.PI / 180, xs = clipZ(inP, z, true).filter((p) => Math.abs(p[2] - z) < 1e-6).map((p) => p[0]); if (xs.length < 2) return []; const x0 = Math.min(...xs), x1 = Math.max(...xs), pts = []; for (let i = 0; i <= 28; i++) { const u = x0 + (x1 - x0) * (1 - Math.cos(Math.PI * i / 28)) / 2, dx = u - pivot.x, dz = z - pivot.z, t = dx * Math.cos(a) - dz * Math.sin(a), s = pivot.s + dx * Math.sin(a) + dz * Math.cos(a), r = seg(inner, s); pts.push([u, -Math.sqrt(Math.max(0, r * r - t * t)), z]); } return pts; };
      const paint = (k) => { const { l, poly, z } = fronts[k], top = surface(z); return pathEl(dOf(top, P), "liq-top " + l.cls) + pathEl(dOf(poly, P), "liq " + l.cls) + pathEl(dOf([top[0] || poly[0], top[top.length - 1] || poly[0]], P, false), "liq-edge " + l.cls); };
      const solid = fronts.map((x, k) => k).filter((k) => !fronts[k].l.over), over = fronts.map((x, k) => k).filter((k) => fronts[k].l.over);
      mid.push(solid.map(paint).join(""));
      // cut faces: shell, then brick
      const ringD = dOf(outP, P) + dOf(inP, P);
      const face = [pathEl(ringD, "brick", 'fill-rule="evenodd"')], back1 = profile(outer.map(([s, r]) => [s, Math.max(0, r - shell)])).map(([s, t]) => f(s, t));
      face.push(pathEl(dOf(outP, P) + dOf(back1, P), "shell", 'fill-rule="evenodd"'));
      for (let i = 1; i < brick; i++) { const s = S1[0][0] + 4 + (s1 - S1[0][0] - 4) * i / brick; for (const g of [1, -1]) face.push(L(dOf([f(s, g * seg(inner, s)), f(s, g * (seg(outer, s) - shell))], P, false), { tone: "lo" })); }
      if (tap) { const r0 = seg(inner, tap.s) - 0.6, r1 = seg(outer, tap.s1 ?? tap.s) + 0.8; face.push(pathEl(dOf([f(tap.s - 2.6, r0), f((tap.s1 ?? tap.s) - 2.6, r1), f((tap.s1 ?? tap.s) + 2.6, r1), f(tap.s + 2.6, r0)], P), "taphole")); }
      face.push(pathEl(dOf(inP, P, false), "iso-line", 'data-tone="mid"') + pathEl(dOf(outP, P), "iso-line", 'data-tone="hi"'));
      if (ring) for (const g of [1, -1]) { const q = [f(ring.s0, g * (ring.r - 9)), f(ring.s0, g * ring.r), f(ring.s1, g * ring.r), f(ring.s1, g * (ring.r - 9))]; face.push(pathEl(dOf(q, P), "ringcut") + pathEl(dOf([f(ring.s0 + 3, g * (ring.r - 6.5)), f(ring.s0 + 3, g * (ring.r - 2.5)), f(ring.s1 - 3, g * (ring.r - 2.5)), f(ring.s1 - 3, g * (ring.r - 6.5))], P), "ringhole")); }
      const clip = `clip-path="url(#${id})"`;
      return { back: back.join("") + `<g ${clip}>${cav.join("")}${mid.join("")}</g>`, over: `<g ${clip}>${over.map(paint).join("")}</g>`, face: face.join(""), f, zs, poly: (k) => (fronts.find((x) => x.l === layers[k]) || {}).poly };
    }
  };
}
const inside = (poly, x, z) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[2] > z) !== (b[2] > z) && x < (b[0] - a[0]) * (z - a[2]) / (b[2] - a[2]) + a[0]) c = !c; } return c; };
const hash = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
// n fixed pseudo-random points inside a polygon on the cut plane
const scatter = (poly, n, seed = 1, gap = 0) => { if (!poly || poly.length < 3) return []; const xs = poly.map((p) => p[0]), zs = poly.map((p) => p[2]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), out = []; for (let i = 1; out.length < n && i < 4000; i++) { const x = x0 + (x1 - x0) * hash(i, seed), z = z0 + (z1 - z0) * hash(i + 0.5, seed + 7); if (inside(poly, x, z) && (i > 1500 || out.every((o) => Math.hypot(o[0] - x, o[2] - z) > gap))) out.push([x, 0, z]); } return out; };

const CONVERTER = { inner: [[14, 0], [15, 20], [19, 34], [27, 44], [36, 48], [102, 48], [148, 27]], outer: [[0, 0], [1, 22], [6, 40], [16, 53], [30, 61], [36, 62], [104, 62], [150, 39]] };
const LADLE = (r, h) => ({ inner: [[5, 0], [5.5, r - 6], [h, r - 3.5]], outer: [[0, 0], [0.5, r - 3], [h, r]] });

// Lance: three-hole copper tip, water jacket, hose connections. Built once, moved with a transform.
const lanceArt = (P, len) => [
  cyl(0, 0, 3.6, 0, 7, P, { tone: "hi", cls: "copper", steps: 20 }), cyl(0, 0, 3, 7, len - 7, P, { tone: "hi", crease: "none", steps: 20, inner: [0.3, 0.6, 0.85].map((k) => L(sideArc(0, 0, 3, len * k, P, 12), { tone: "lo" })).join("") }),
  cyl(0, 0, 5, len, 5, P, { tone: "mid", steps: 24 }), box(-4, 3, 8, 7, len + 4, 5, P), box(-11, -3, 8, 6, len + 7, 5, P), cyl(0, 0, 4, len + 5, 9, P, { steps: 24 }), cyl(0, 0, 5.4, len + 14, 3, P, { steps: 24, bevel: 0.4 })].join("");

const shopP = fitProjection([[-168, 56, -18], [-168, -140, 0], [148, -140, 0], [148, 56, -18], [-160, -138, 346], [136, -138, 346], [0, -128, 380]], 640, 720, { pad: 26, azimuth: 62 });
function shopBack(P) {
  const o = [], floor = { x: -165, y: -140, w: 310, d: 196, r: 6 };
  o.push(`<path class="iso-halo" d="${haloOf(floor, -18, 10, P)}"/>`);
  corners(floor, 18).sort((a, b) => depthOf([...a, 0], P) - depthOf([...b, 0], P)).forEach(([x, y]) => o.push(cyl(x, y, 8, -18, 8, P, { tone: "lo" })));
  o.push(S(slabOf(floor, -10, 10, P, 6, 1.4), { tone: "mid" }), L(planOutline(insetPlan(floor, 6), 0, P), { tone: "lo" }), screws(floor, 11, 0, P));
  for (const y of [-22, 18]) { o.push(box(-158, y, 296, 4, 0, 3, P, { tone: "lo", r: 0.5 })); for (let x = -150; x < 135; x += 20) o.push(D([iso([x, y - 3, 0], P), iso([x, y + 7, 0], P)], { size: 0.6, tone: "lo" })); }
  // mast and crane beam behind the vessel
  for (const x of [-150, 126]) { o.push(box(x - 9, -139, 18, 18, 0, 5, P)); o.push(box(x - 6, -136, 12, 12, 5, 325, P, { inner: [60, 120, 180, 240, 300].map((z) => L(sideSeam({ x: x - 6, y: -136, w: 12, d: 12, r: 1.5 }, z, P, 3), { tone: "faint" })).join("") })); }
  o.push(box(-160, -138, 296, 16, 330, 14, P, { inner: L(sideSeam({ x: -160, y: -138, w: 296, d: 16, r: 1.5 }, 337, P, 3), { tone: "lo" }) }));
  o.push(box(-8, -134, 16, 12, 160, 214, P, { inner: [210, 260, 310].map((z) => L(sideSeam({ x: -8, y: -134, w: 16, d: 12, r: 1.5 }, z, P, 3), { tone: "faint" })).join("") }));
  // trunnion bearing on its pedestal, behind the shell
  o.push(box(-30, -112, 60, 34, 0, 8, P), box(-22, -106, 44, 24, 8, 104, P, { inner: [40, 75].map((z) => L(sideSeam({ x: -22, y: -106, w: 44, d: 24, r: 1.5 }, z, P, 3), { tone: "faint" })).join("") }), box(-26, -110, 52, 32, 112, 44, P, { bevel: 1 }), screws({ x: -26, y: -110, w: 52, d: 32, r: 2 }, 5, 156, P));
  // off-gas duct and stack
  o.push(box(24, -86, 56, 30, 238, 24, P), cyl(92, -72, 19, 228, 104, P, { inner: [250, 275, 300].map((z) => L(sideArc(92, -72, 19, z, P, 24), { tone: "lo" })).join("") }), cyl(92, -72, 21, 332, 5, P, { bevel: 0.6 }), L(ring(92, -72, 16, 337, P), { tone: "mid" }));
  // flux bin with its chute
  o.push(box(-112, -100, 40, 40, 256, 52, P, { bevel: 1, inner: L(sideSeam({ x: -112, y: -100, w: 40, d: 40, r: 1.5 }, 296, P, 3), { tone: "lo" }) }), L(planOutline({ x: -106, y: -94, w: 28, d: 28, r: 1 }, 308, P), { tone: "mid" }), prismXZ([[-104, 256], [-80, 256], [-86, 244], [-98, 244]], -92, -68, P), prismXZ([[-96, 246], [-88, 252], [-34, 232], [-36, 225]], -84, -76, P));
  return o.join("");
}
function hood(P) {     // back half of the water-cooled skirt, cut like the vessel
  const r = 43, z0 = 226, z1 = 250, h = (z, q) => Array.from({ length: 19 }, (_, i) => { const a = Math.PI * i / 18; return [q * Math.cos(a), -q * Math.sin(a), z]; });
  const o = [pathEl(dFlat(hull2(h(z0, r).concat(h(z1, r - 10)).map((p) => iso(p, P)))), "iso-fill"), pathEl(dOf(h(z0, r).concat(h(z1, r - 10).reverse()), P), "iso-shade", 'data-shade="0"')];
  for (let i = 1; i < 18; i++) { const a = Math.PI * i / 18; o.push(L(dOf([[r * Math.cos(a), -r * Math.sin(a), z0], [(r - 10) * Math.cos(a), -(r - 10) * Math.sin(a), z1]], P, false), { tone: "lo" })); }
  o.push(pathEl(dOf(h(z1, r - 10), P), "iso-top"), L(dOf(h(z1, r - 10), P), { tone: "hi" }), L(dOf(h(z0, r), P, false), { tone: "hi" }), L(dOf([[r, 0, z0], [r - 10, 0, z1]], P, false), { tone: "hi" }), L(dOf([[-r, 0, z0], [10 - r, 0, z1]], P, false), { tone: "hi" }));
  return o.join("");
}
const car = (x, w, P) => { const o = []; for (const y of [-24, 16]) for (const k of [x - w / 2 + 6, x + w / 2 - 6]) o.push(cyl(k, y + 4, 4, 3, 2, P, { tone: "lo", steps: 16 })); o.push(box(x - w / 2, -30, w, 58, 5, 6, P, { r: 3 }), screws({ x: x - w / 2, y: -30, w, d: 58, r: 3 }, 4, 11, P)); return o.join(""); };

const lumps = (poly, n, P, size = 6, seed = 1) => scatter(poly, n, seed).map(([x, , z], i) => { const a = i * 1.7, s = size * (0.75 + (i % 4) * 0.12), q = [[-1, -0.5], [0.8, -0.6], [1, 0.5], [-0.7, 0.6]].map(([u, w]) => [x + (u * Math.cos(a) - w * Math.sin(a)) * s, z + (u * Math.sin(a) + w * Math.cos(a)) * s * 0.8]); return prismXZ(q, -5, -0.5, P, "scrap"); }).join("");
const stream = (a, b, w, cls, P) => pathEl(dOf([[a[0] - w / 2, 0, a[2]], [a[0] + w / 2, 0, a[2]], [b[0] + w / 3, 0, b[2]], [b[0] - w / 3, 0, b[2]]], P), "stream " + cls);

function makeShop(host, view = "0 0 640 720") {
  const P = shopP, V = makeCut({ ...CONVERTER, brick: 13, courses: 9, shell: 3, pivot: { x: 0, z: 135, s: 72 }, ring: { s0: 62, s1: 82, r: 74 }, tap: { s: 112, s1: 116 }, P });
  const HM = makeCut({ ...LADLE(30, 56), brick: 6, courses: 5, shell: 2, pivot: { x: -76, z: 246, s: 40 }, P });
  const TL = makeCut({ ...LADLE(31, 44), brick: 6, courses: 4, shell: 2, pivot: { x: 0, z: 11, s: 0 }, P });
  const SP = makeCut({ ...LADLE(26, 30), brick: 0, courses: 3, shell: 2, pivot: { x: -52, z: 11, s: 0 }, P });
  const LEN = 126;
  host.innerHTML = `<svg class="iso-svg" viewBox="${view}" role="img" aria-label="Cutaway of a steel shop: a brick-lined converter that tilts, an oxygen lance above it, a gas hood, a flux bin, a steel ladle and a slag pot on rails"><g>${shopBack(P)}</g><g>${hood(P)}</g><g data-k="v"></g><g data-k="fx"></g><g data-k="lance"><g>${box(-9, -122, 18, 10, LEN - 12, 20, P)}${box(-4, -112, 8, 110, LEN - 6, 6, P)}${lanceArt(P, LEN)}</g></g><g data-k="over"></g><g data-k="cars"></g><g data-k="charge"></g><g data-k="labs"></g></svg>`;
  const g = Object.fromEntries([...host.querySelectorAll("[data-k]")].map((e) => [e.dataset.k, e]));
  let carKey = "", carX = null;
  return (s) => {
    const layers = [{ vol: s.steel * 0.085, cls: s.solid ? "solidmetal" : s.hotmetal ? "iron" : "steel" }, { vol: s.slag * 0.022, cls: "slag" }, { vol: s.foam * 0.3, cls: "foam", over: true }];
    const d = V.draw({ deg: s.tilt, layers, coat: s.coat || 0 }), f = d.f;
    let vb = d.back;
    if (s.scrap > 0.02) { const h = V.levelOf(s.tilt, [0.1])[0], poly = profileLow(CONVERTER.inner, f, h); vb += lumps(poly, Math.round(s.scrap * 16), P, 7); }
    g.v.innerHTML = vb + d.face;
    g.lance.setAttribute("transform", translateAlong(P, [0, 0, s.lance]));
    // jet, sparks, off-gas
    let fx = "";
    const metal = d.zs[0];
    if (s.blow) {
      const tip = s.lance, w = Math.max(4, (tip - metal) * 0.22);
      fx += pathEl(dOf([[-2.5, 0, tip], [2.5, 0, tip], [w, 0, metal + 1], [-w, 0, metal + 1]], P), "jet");
      fx += pathEl(dOf(Array.from({ length: 25 }, (_, i) => { const a = i / 24 * 2 * Math.PI; return [w * Math.cos(a), Math.min(0, w * Math.sin(a)), metal + 0.5]; }), P), "dimple");
      const n = s.splash ? 22 : 8, k = Math.floor(s.clock * 8); for (let i = 0; i < n; i++) { const u = ((i * 0.618 + s.clock * 0.9) % 1), side = i % 2 ? 1 : -1, x = side * (w + u * (s.splash ? 38 : 20)), z = metal + (s.splash ? 70 : 30) * 4 * u * (1 - u) * (0.5 + (i % 5) / 8); const q = iso([x, 0, z], P); fx += `<circle class="spark" cx="${n1(q[0])}" cy="${n1(q[1])}" r="${s.splash ? 2 : 1.5}"/>`; }
    }
    if (s.gas) for (let i = 0; i < 9; i++) { const u = (i / 9 + s.clock * 0.35) % 1, q = iso([Math.sin(i * 2.4) * 18 * (1 - u * 0.4), -8, 196 + u * 36], P); fx += `<circle class="puff" cx="${n1(q[0])}" cy="${n1(q[1])}" r="${n1(6 + u * 6)}" opacity="${n1(4 * u * (1 - u))}"/>`; }
    if (s.flux) for (let i = 0; i < 10; i++) { const u = (i / 10 + s.clock * 0.8) % 1, q = iso([-26 + u * 16, -14, 226 - u * u * (226 - metal - 12)], P); fx += `<rect class="lime" x="${n1(q[0])}" y="${n1(q[1])}" width="4" height="4"/>`; }
    if (s.nitrogen) for (let i = 0; i < 26; i++) { const u = ((i * 0.618 + s.clock * 0.7) % 1), side = i % 2 ? 1 : -1, q = iso([side * (6 + 40 * u), 0, metal + 90 * u * (1 - u * 0.35) * (0.4 + (i % 6) / 8)], P); fx += `<circle class="slagdrop" cx="${n1(q[0])}" cy="${n1(q[1])}" r="2"/>`; }
    if (s.probe) { const a = [16, 0, metal - 6]; fx += pathEl(dOf([[14.6, 0, 244], [17.4, 0, 244], [17.4, 0, metal - 4], [14.6, 0, metal - 4]], P), "probe"); }
    g.fx.innerHTML = fx; g.over.innerHTML = d.over + (s.foam > 0.06 ? `<g>${scatter(d.poly(2), Math.round(16 + 40 * s.foam), 3).map((p, i) => { const q = iso(p, P); return `<circle class="bub" cx="${n1(q[0])}" cy="${n1(q[1])}" r="${1.4 + (i % 4)}"/>`; }).join("")}</g>` : "");
    // ladle car and slag pot
    const key = [Math.round(s.ladle * 150), Math.round(s.pot * 40), Math.round(s.ladleX)].join();
    if (key !== carKey) {
      carKey = key;
      const t = TL.draw({ layers: [{ vol: s.ladle * 0.62, cls: "steel" }] }), p = SP.draw({ layers: [{ vol: s.pot * 0.5, cls: "slag" }] });
      g.cars.innerHTML = `<g>${car(-52, 66, P)}${p.back}${p.over}${p.face}</g><g transform="${translateAlong(P, [s.ladleX, 0, 0])}">${car(0, 76, P)}${t.back}${t.over}${t.face}</g>`;
    }
    let ch = "";
    if (s.tapping) ch += stream(f(116, 57), [f(116, 57)[0], 0, 18 + s.ladle * 22], 6, "steel", P);
    if (s.dumping) { const a = f(150, -30); ch += stream(a, [a[0] - 2, 0, 16 + s.pot * 12], 9, "slag", P); }
    if (s.scrapBox > 0) { const a = -s.scrapBox * 0.75, c = Math.cos(a), q = Math.sin(a), X = (u, w) => [-86 + u * c - w * q, 236 + u * q + w * c]; ch += prismXZ([X(-52, 0), X(30, 0), X(34, 5), X(-52, 5)], -14, -10, P); ch += [0, 1, 2, 3, 4, 5].map((i) => { const u = ((i / 6 + s.clock * 0.5) % 1) * 80 - 46, [x, z] = X(u, 9 + (i % 3) * 3); return prismXZ([[x - 5, z - 3], [x + 5, z - 4], [x + 6, z + 3], [x - 4, z + 4]], -9, 2, P, "scrap"); }).join(""); ch += prismXZ([X(-52, 0), X(30, 0), X(34, 5), X(30, 18), X(-52, 18)], 3, 6, P) + L(dOf([X(-52, 5), X(33, 5)].map(([x, z]) => [x, 6, z]), P, false), { tone: "lo" }); for (const [x, z] of [X(-34, 18), X(12, 18)]) ch += L(dOf([[x, 5, z], [x, 5, 352]], P, false), { tone: "mid" }); ch += box(-122, -8, 72, 26, 352, 10, P); }
    if (s.hmLadle > 0) { const deg = 20 + s.hmLadle * 72, h = HM.draw({ deg, layers: [{ vol: Math.min(0.7, (1 - s.poured) * 0.7), cls: "iron" }] }), lip = h.f(56, 30); if (s.pouring) ch += stream([lip[0] + 1, 0, lip[2] - 1], [lip[0] + 2, 0, 150], 7, "iron", P); ch += h.back + h.over + h.face; const hk = iso([-76, 0, 246], P); for (const y of [0, 34]) ch += L(dOf([[-76, y, 246], [-76, y, 352]], P, false), { tone: "hi" }); ch += `<circle class="pin" cx="${n1(hk[0])}" cy="${n1(hk[1])}" r="5"/>` + box(-98, -8, 44, 46, 352, 10, P); }
    g.charge.innerHTML = ch;
    if (s.labels !== carX) { carX = s.labels; g.labs.innerHTML = s.labels ? [label([0, 0, s.lance + 100], [-54, -26], "Oxygen lance", P, "end"), label([-30, 0, 240], [-66, 10], "Gas hood", P, "end"), label([60, 0, 170], [54, 22], "Steel shell", P), label([-52, 0, 130], [-54, 18], "Brick lining", P, "end"), label([50, 0, 176], [70, -14], "Tap hole", P), label([s.ladleX + 26, 0, 40], [14, 62], "Steel ladle", P, "middle"), label([-66, 0, 30], [-34, 66], "Slag pot", P, "middle")].join("") : ""; }
  };
}
const profileLow = (inner, f, h) => { const p = inner.map(([s, r]) => f(s, r)).concat(inner.slice().reverse().map(([s, r]) => f(s, -r))), out = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; if (a[2] <= h) out.push(a); if ((a[2] <= h) !== (b[2] <= h)) { const k = (h - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * k, 0, h]); } }); return out; };
