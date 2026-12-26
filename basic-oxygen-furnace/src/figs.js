// Figure 3: seven sight columns. Each column's filled volume is proportional to its mass.
const COLS = [["hm", "Hot metal", 20, "iron"], ["scrap", "Scrap", 20, "scrapfill"], ["lime", "Lime", 6.32, "limefill"], ["o2", "Oxygen", 6.32, "oxy"], ["steel", "Steel", 20, "steel"], ["slag", "Slag", 6.32, "slag"], ["gas", "Off-gas", 6.32, "gasfill"]];
function makeColumns(host) {
  const xs = [-178, -122, -80, -52, 28, 78, 112], W = 700, H = 400;
  const base = { x: -212, y: -40, w: 352, d: 80, r: 8 };
  const P = fitProjection([...boxCorners(base, -20, 0), [-178, 0, 152], [112, 0, 152]], W, H, { pad: 30, azimuth: 66 });
  const o = [`<path class="iso-halo" d="${haloOf(base, -20, 12, P)}"/>`];
  corners(base, 20).sort((a, b) => depthOf([...a, 0], P) - depthOf([...b, 0], P)).forEach(([x, y]) => o.push(cyl(x, y, 8, -20, 8, P, { tone: "lo" })));
  o.push(S(slabOf(base, -12, 12, P, 8, 1.6), { tone: "mid" }), L(planOutline(insetPlan(base, 5), 0, P), { tone: "lo" }), screws(base, 11, 0, P));
  const strip = { x: -204, y: 27, w: 336, d: 7, r: 1 }; o.push(S(slabOf(strip, 0, 0.8, P, 3), { tone: "lo", crease: "none" })); const tk = topTicks(-200, 128, 4, 5, 27.6, 0.8, [2.2, 4], P); o.push(L(tk.minor), L(tk.major, { tone: "mid" }));
  o.push(box(-208, -32, 336, 9, 0, 6, P), box(-206, -30, 332, 5, 6, 3, P));
  for (const x of [-203, -26, 122]) o.push(box(x - 2, -31, 7, 7, 6, 134, P, { r: 1 }), D([iso([x + 1.5, -27.5, 140], P)], { size: 0.8 }));
  o.push(box(-208, -32, 336, 9, 134, 5, P, { bevel: 0.6 }));
  const area = (r) => r * r / 400, hOf = (kg, r) => kg * 0.105 / area(r);           // same scale for every column
  xs.forEach((x, i) => { const r = COLS[i][2]; o.push(cyl(x, 0, r + 4, 0, 5, P, { bevel: 0.5 }), cyl(x, 0, r + 2, 5, 2, P, { tone: "hi" })); });
  host.innerHTML = `<svg class="iso-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="A bench with seven glass columns. Four on the left hold what is charged: hot metal, scrap, lime, oxygen. Three on the right hold what comes out: steel, slag, off-gas.">${o.join("")}<g data-live></g></svg>`;
  const g = host.querySelector("[data-live]"), top = 148;
  return (x, ref) => {
    const val = { ...x, steel: 1000 }, rf = { ...ref, steel: 1000 }; let s = "";
    xs.forEach((cx, i) => {
      const [k, name, r, cls] = COLS[i], h = Math.max(0.5, Math.min(top - 10, hOf(Math.max(0, val[k]), r))), z = 7;
      const steps = r > 10 ? 44 : 28;
      s += S(cylinder(cx, 0, r - 0.8, z, h, P, steps), { tone: "mid", className: "fluid " + cls });
      const rr = Math.min(top - 10, hOf(rf[k], r)); s += pathEl(ring(cx, 0, r + 1.4, z + rr, P, steps), "mark");
      s += L(ring(cx, 0, r, top, P, steps), { tone: "mid" });
      const lx = [Math.cos((66 + 90) * Math.PI / 180) * r, Math.sin((66 + 90) * Math.PI / 180) * r];
      for (const q of [1, -1]) s += L(rise([cx + lx[0] * q, lx[1] * q], z, top, P), { tone: "mid" });
      for (let t = 20; t < 140; t += 20) s += L(sideArc(cx, 0, r, z + t, P, 14), { tone: "faint" });
      s += cyl(cx, 0, r + 2.4, top, 4, P, { bevel: 0.4 });
      const p = iso([cx, 34, -2], P); s += `<text class="tag" x="${n1(p[0])}" y="${n1(p[1] + 34 + (i === 3 || i === 6 ? 18 : 0))}" text-anchor="middle">${name}</text>`;
    });
    g.innerHTML = s;
  };
}

// Figure 5: one oxygen main splits between two flow tubes. A float's height is that branch's share.
function makeSplitter(host) {
  const W = 640, H = 420, base = { x: -120, y: -52, w: 240, d: 104, r: 8 };
  const P = fitProjection([...boxCorners(base, -20, 0), [-60, 0, 190], [60, 0, 190]], W, H, { pad: 34, azimuth: 60 });
  const o = [`<path class="iso-halo" d="${haloOf(base, -20, 12, P)}"/>`];
  corners(base, 18).sort((a, b) => depthOf([...a, 0], P) - depthOf([...b, 0], P)).forEach(([x, y]) => o.push(cyl(x, y, 8, -20, 8, P, { tone: "lo" })));
  o.push(S(slabOf(base, -12, 12, P, 8, 1.6), { tone: "mid" }), L(planOutline(insetPlan(base, 5), 0, P), { tone: "lo" }), screws(base, 11, 0, P));
  o.push(box(-96, -40, 192, 16, 0, 8, P)); for (const x of [-88, 76]) o.push(box(x, -37, 12, 10, 8, 166, P, { inner: [50, 100, 140].map((z) => L(sideSeam({ x, y: -37, w: 12, d: 10, r: 1.5 }, z, P, 3), { tone: "faint" })).join("") })); o.push(box(-96, -40, 192, 16, 174, 8, P, { bevel: 0.8 }));
  // manifold: inlet tee, two valve bodies
  o.push(box(-78, -9, 156, 18, 6, 14, P, { r: 4, bevel: 0.8, inner: L(sideSeam({ x: -78, y: -9, w: 156, d: 18, r: 4 }, 13, P, 3), { tone: "lo" }) }), D([-66, -34, 34, 66].map((x) => iso([x, 5, 20], P)), { size: 0.9 }));
  o.push(cyl(0, 0, 9, 20, 5, P, { tone: "hi" }), cyl(0, 0, 6, 25, 16, P, { inner: L(sideArc(0, 0, 6, 33, P), { tone: "lo" }) }), cyl(0, 0, 13, 41, 4, P, { tone: "hi", inner: L(knurl(0, 0, 13, 41, 45, 40, P), { tone: "lo" }), bevel: 0.5 }), L(lineOnTop([-6, 0], [9, 0], 45, P), { tone: "hi", free: true }));
  o.push(box(-14, 9, 28, 14, 7, 12, P, { r: 2 }), box(-11, 23, 22, 5, 8.5, 9, P, { r: 2 }), box(-9, 28, 18, 22, 9.5, 7, P, { r: 3 }));
  for (const x of [-56, 56]) o.push(cyl(x, 0, 17, 20, 5, P, { bevel: 0.5 }), cyl(x, 0, 14, 25, 5, P, { tone: "hi" }));
  const tags = [[-56, "To carbon"], [56, "To iron"]].map(([x, t]) => { const p = iso([x, 52, -12], P); return `<text class="tag" x="${n1(p[0])}" y="${n1(p[1] + 22)}" text-anchor="middle">${t}</text>`; }).join("");
  host.innerHTML = `<svg class="iso-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="An oxygen manifold with two glass flow tubes. The float in the left tube shows the share of oxygen that burns carbon, the right one the share that burns iron.">${o.join("")}<g data-live></g>${tags}</svg>`;
  const g = host.querySelector("[data-live]");
  return (share, ref) => {
    let s = "";
    [[-56, share, ref, "cfill"], [56, 1 - share, 1 - ref, "fefill"]].forEach(([x, u, r0, cls]) => {
      const z = 30, top = 160, r = 11, zf = z + 6 + u * 112;
      s += S(cylinder(x, 0, r - 0.8, z, zf - z, P, 30), { tone: "mid", className: "fluid " + cls });
      s += cyl(x, 0, 4, zf, 4, P, { tone: "hi", steps: 20, cls: "float" }) + cyl(x, 0, 8.6, zf + 4, 5, P, { tone: "hi", steps: 26, cls: "float" });
      s += pathEl(ring(x, 0, r + 1.2, z + 6 + r0 * 112, P, 30), "mark");
      for (let k = 0; k <= 10; k++) { const a = Math.PI / 3, w = k % 5 ? 0.35 : 0.7, zz = z + 6 + k * 11.2; s += L(dOf(Array.from({ length: 7 }, (_, i) => { const b = a - w + 2 * w * i / 6; return [x + r * Math.cos(b), r * Math.sin(b), zz]; }), P, false), { tone: k % 5 ? "lo" : "hi", free: true }); }
      const c = [Math.cos(5 * Math.PI / 6) * r, Math.sin(5 * Math.PI / 6) * r]; for (const q of [1, -1]) s += L(rise([x + c[0] * q, c[1] * q], z, top, P), { tone: "mid" });
      s += cyl(x, 0, 14, top, 5, P, { tone: "hi" }) + cyl(x, 0, 10, top + 5, 8, P) + cyl(x, 0, 6, top + 13, 7, P, { bevel: 0.4 });
    });
    g.innerHTML = s;
  };
}

// Figure 6: a cut ladle. 40 blue dots are the phosphorus, 40 rings are the sulfur.
function makeSettler(host) {
  const W = 640, H = 400, base = { x: -112, y: -88, w: 224, d: 124, r: 8 };
  const P = fitProjection([...boxCorners(base, -20, 0), [-70, -60, 128], [70, 0, 124]], W, H, { pad: 26, azimuth: 66 });
  const V = makeCut({ inner: [[8, 0], [9, 58], [112, 66]], outer: [[0, 0], [1, 68], [116, 77]], brick: 10, shell: 3, courses: 8, pivot: { x: 0, z: 10, s: 0 }, ring: { s0: 72, s1: 84, r: 84 }, P });
  const o = [`<path class="iso-halo" d="${haloOf(base, -20, 12, P)}"/>`];
  corners(base, 18).sort((a, b) => depthOf([...a, 0], P) - depthOf([...b, 0], P)).forEach(([x, y]) => o.push(cyl(x, y, 8, -20, 8, P, { tone: "lo" })));
  o.push(S(slabOf(base, -12, 12, P, 8, 1.6), { tone: "mid" }), L(planOutline(insetPlan(base, 5), 0, P), { tone: "lo" }), screws(base, 11, 0, P));
  for (const y of [-60, -14]) o.push(box(-60, y, 120, 12, 0, 10, P, { r: 2 }));
  host.innerHTML = `<svg class="iso-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="A cutaway ladle with a slag layer floating on steel. Dots show how much of the phosphorus and the sulfur sits in each layer.">${o.join("")}<g data-live></g></svg>`;
  const g = host.querySelector("[data-live]");
  return (r, slag) => {
    const d = V.draw({ layers: [{ vol: 0.5, cls: "steel" }, { vol: Math.max(0.03, slag / 53 * 0.2), cls: "slag" }] });
    const dots = (n, f, cls, seed) => { const k = Math.round(n * f); return scatter(d.poly(1), k, seed, 6).concat(scatter(d.poly(0), n - k, seed + 1, 8)).map((p) => { const q = iso(p, P); return `<circle class="${cls}" cx="${n1(q[0])}" cy="${n1(q[1])}" r="${cls === "pdot" ? 3.4 : 3}"/>`; }).join(""); };
    const tz = d.zs[1], mid = (d.zs[0] + d.zs[1]) / 2;
    g.innerHTML = d.back + d.over + d.face + dots(40, r.P.frac, "pdot", 5) + dots(40, r.S.frac, "sdot", 9) + label([72, 0, mid], [44, -30], "Slag", P) + label([68, 0, 40], [48, 10], "Steel", P);
  };
}

// Figure 7: ladle, aluminium bars and an immersion thermometer with a rising column.
function makeAlu(host) {
  const W = 640, H = 420, base = { x: -130, y: -86, w: 276, d: 122, r: 8 };
  const P = fitProjection([...boxCorners(base, -20, 0), [-40, -60, 176], [116, -40, 176]], W, H, { pad: 24, azimuth: 64 });
  const V = makeCut({ inner: [[8, 0], [9, 46], [96, 53]], outer: [[0, 0], [1, 55], [100, 63]], brick: 9, shell: 3, courses: 7, pivot: { x: -48, z: 10, s: 0 }, ring: { s0: 62, s1: 73, r: 70 }, P });
  const o = [`<path class="iso-halo" d="${haloOf(base, -20, 12, P)}"/>`];
  corners(base, 18).sort((a, b) => depthOf([...a, 0], P) - depthOf([...b, 0], P)).forEach(([x, y]) => o.push(cyl(x, y, 8, -20, 8, P, { tone: "lo" })));
  o.push(S(slabOf(base, -12, 12, P, 8, 1.6), { tone: "mid" }), L(planOutline(insetPlan(base, 5), 0, P), { tone: "lo" }), screws(base, 11, 0, P));
  for (const y of [-52, -12]) o.push(box(-98, y, 100, 11, 0, 10, P, { r: 2 }));
  o.push(cyl(82, -58, 13, 0, 5, P, { bevel: 0.5 }), cyl(82, -58, 5, 5, 164, P, { inner: [40, 90, 130].map((z) => L(sideArc(82, -58, 5, z, P), { tone: "faint" })).join("") }), cyl(82, -58, 7, 169, 4, P));
  const strip = { x: 40, y: -6, w: 66, d: 34, r: 2 }; 
  host.innerHTML = `<svg class="iso-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="A cutaway ladle of steel beside a stack of aluminium bars and a tall gauge that shows the steel temperature">${o.join("")}<g data-live></g></svg>`;
  const g = host.querySelector("[data-live]");
  return (r, i) => {
    const d = V.draw({ layers: [{ vol: 0.66, cls: "steel" }, { vol: 0.02 + i.slag / 400, cls: "slag" }] });
    let s = d.back + d.face;
    // gauge: 1560 to 1760 C over 120 units
    const gx = 82, gy = -22, z = 12, zt = (t) => z + (Math.max(1560, Math.min(1760, t)) - 1560) * 0.62;
    s += cyl(gx, gy, 13, 0, 6, P, { bevel: 0.5 }) + cyl(gx, gy, 10, 6, 6, P, { tone: "hi" });
    s += S(cylinder(gx, gy, 6.2, z, zt(r.end) - z, P, 24), { tone: "mid", className: "fluid steel" }) + pathEl(ring(gx, gy, 8.4, zt(i.T), P, 24), "mark");
    const a = (64 + 90) * Math.PI / 180; for (const q of [1, -1]) s += L(rise([gx + q * 7 * Math.cos(a), gy + q * 7 * Math.sin(a)], z, 140, P), { tone: "mid" });
    for (let t = 1560; t <= 1760; t += 20) { const w = (t % 100) ? 0.35 : 0.8, c = 64 * Math.PI / 180; s += L(dOf(Array.from({ length: 6 }, (_, k) => { const b = c - w + 2 * w * k / 5; return [gx + 7 * Math.cos(b), gy + 7 * Math.sin(b), zt(t)]; }), P, false), { tone: (t % 100) ? "lo" : "hi", free: true }); }
    for (const t of [1600, 1700]) { const q = iso([gx - 9, gy, zt(t)], P); s += `<text class="tag" text-anchor="end" x="${n1(q[0] - 6)}" y="${n1(q[1] + 8)}">${t}</text>`; }
    s += cyl(gx, gy, 9, 140, 5, P, { tone: "hi" }) + box(gx - 4, gy - 30, 8, 30, 145, 5, P);
    // one bar is 0.25 kg per tonne
    const n = Math.round(i.kg / 0.25); s += box(28, 4, 72, 28, 0, 4, P, { r: 2 });
    for (let k = 0; k < n; k++) { const row = Math.floor(k / 4), c = k % 4; s += box(33 + c * 16, 7, 12, 22, 4 + row * 7, 6, P, { tone: "hi", r: 1, bevel: 0.8 }); }
    g.innerHTML = s + label([-48, 0, 60], [-120, -40], "Steel", P, "end") + label([64, 32, 4], [30, 24], "Aluminium", P);
  };
}

// Pre-treatment bay: three ladle stations on one bench. Dots show where each element sits.
function makePrep(host) {
  const W = 700, H = 420, base = { x: -196, y: -74, w: 392, d: 124, r: 8 }, X = [-124, 0, 124];
  const P = fitProjection([...boxCorners(base, -20, 0), [-190, -60, 176], [190, -60, 176]], W, H, { pad: 22, azimuth: 66 });
  const V = X.map((x) => makeCut({ inner: [[7, 0], [8, 33], [66, 39]], outer: [[0, 0], [1, 41], [70, 48]], brick: 7, shell: 2.5, courses: 6, pivot: { x, z: 13, s: 0 }, ring: { s0: 43, s1: 51, r: 54 }, P }));
  const o = [`<path class="iso-halo" d="${haloOf(base, -20, 12, P)}"/>`];
  corners(base, 20).sort((a, b) => depthOf([...a, 0], P) - depthOf([...b, 0], P)).forEach(([x, y]) => o.push(cyl(x, y, 8, -20, 8, P, { tone: "lo" })));
  o.push(S(slabOf(base, -12, 12, P, 8, 1.6), { tone: "mid" }), L(planOutline(insetPlan(base, 5), 0, P), { tone: "lo" }), screws(base, 11, 0, P));
  for (const x of [-188, -64, 60, 182]) o.push(box(x - 4, -70, 14, 14, 0, 4, P), box(x - 1, -67, 8, 8, 4, 154, P, { inner: [50, 100].map((z) => L(sideSeam({ x: x - 1, y: -67, w: 8, d: 8, r: 1.5 }, z, P, 3), { tone: "faint" })).join("") }));
  o.push(box(-192, -70, 388, 14, 158, 9, P, { bevel: 0.8 }));
  for (const y of [-26, 14]) { o.push(box(-184, y, 368, 5, 0, 3, P, { tone: "lo", r: 0.5 })); }
  const tags = [["1 Silicon", -124], ["2 Sulfur", 0], ["3 Phosphorus", 124]].map(([t, x]) => { const p = iso([x, 50, -12], P); return `<text class="tag" x="${n1(p[0])}" y="${n1(p[1] + 20)}" text-anchor="middle">${t}</text>`; }).join("");
  host.innerHTML = `<svg class="iso-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Three cutaway ladles of hot metal under a gantry. The first has silicon removed, the second sulfur, the third phosphorus. Dots show how much of each element is in the metal and how much has moved to the slag.">${o.join("")}<g data-live></g>${tags}</svg>`;
  const g = $("[data-live]", host), arm = (x) => box(x - 3, -56, 6, 60, 148, 6, P), head = (x) => cyl(x, 0, 6, 146, 10, P, { bevel: 0.4 });
  const rod = (x, z, r) => cyl(x, 0, r, z, 146 - z, P, { tone: "hi", steps: 18, crease: "none" });
  return (r, s) => {
    const plan = [[r.doSi, s.Si0 / 1.2, r.Si / 1.2, "sidot"], [r.doS, s.S0 / 0.07, r.S / 0.07, "sdot"], [r.doP, 1, r.P / r.P0, "pdot"]]; let out = "";
    plan.forEach(([on, before, after, cls], i) => {
      const x = X[i], d = V[i].draw({ layers: [{ vol: 0.6, cls: r.margin <= 0 && i === 2 ? "solidmetal" : "iron" }, { vol: on ? 0.13 : 0.02, cls: "slag" }] }), zm = d.zs[0], zs = d.zs[1];
      out += car(x, 88, P) + d.back + d.over;
      if (!on) out += "";
      else if (i === 0 && s.src === "gas") out += pathEl(dOf([[x - 2, 0, 104], [x + 2, 0, 104], [x + 11, 0, zs], [x - 11, 0, zs]], P), "jet") + rod(x, 104, 2.6) + arm(x) + head(x);
      else if (i === 0) { out += prismXZ([[x - 14, 146], [x + 14, 146], [x + 5, 116], [x - 5, 116]], -9, 9, P); for (let k = 0; k < 9; k++) { const q = iso([x - 4 + (k * 5) % 9, 0, 112 - k * (110 - zs) / 9], P); out += `<rect class="scale" x="${n1(q[0])}" y="${n1(q[1])}" width="4" height="4"/>`; } out += box(x - 17, -12, 34, 24, 146, 12, P, { bevel: 0.6 }); }
      else if (i === 1 && s.way === "kr") out += box(x - 15, -4, 30, 5, zm - 24, 15, P, { tone: "hi" }) + cyl(x, 0, 6, zm - 26, 19, P, { tone: "hi", steps: 20 }) + rod(x, zm - 7, 3.6) + arm(x) + head(x) + box(x - 9, -10, 18, 18, 156, 16, P, { bevel: 0.6 });
      else { out += rod(x, zm - 30, 2.8) + arm(x) + head(x); for (let k = 0; k < 14; k++) { const u = hash(k, 3), q = iso([x + (hash(k, 9) - 0.5) * (10 + u * 34), 0, zm - 30 + u * 28], P); out += `<circle class="bub" cx="${n1(q[0])}" cy="${n1(q[1])}" r="${1.4 + k % 3}"/>`; } }
      const n0 = Math.round(26 * before), n1s = Math.round(26 * after), pts = scatter(d.poly(0), n1s, 11 + i, 6).concat(scatter(d.poly(1), n0 - n1s, 21 + i, 4));
      out += pts.map((p) => { const q = iso(p, P); return `<circle class="${cls}" cx="${n1(q[0])}" cy="${n1(q[1])}" r="${cls === "sdot" ? 2.6 : 3}"/>`; }).join("") + d.face;
    });
    g.innerHTML = out;
  };
}
