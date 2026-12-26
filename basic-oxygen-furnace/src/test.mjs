// Checks the model against the published answers. Run: node test.mjs
import { readFileSync } from "node:fs";
const M = new Function(readFileSync(new URL("model.js", import.meta.url), "utf8") + ";return M")();
let bad = 0;
const near = (name, got, want, tol) => { const ok = Math.abs(got - want) <= tol; if (!ok) bad++; console.log(ok ? "ok " : "BAD", name, +got.toFixed(3), "expected", want); };
const alu = (src) => M.alu({ kg: 1, T: 1620, slag: 20, src }).dT;
near("aluminium with oxygen gas, C", alu("gas"), 31.9, 0.06);
near("aluminium with dissolved oxygen, C", alu("bath"), 26.1, 0.06);
near("aluminium with slag oxygen, C", alu("slag"), 17.1, 0.06);
near("carbon after 10 t scrap, %", M.scrap({ scrap: 10, T: 1350, burn: 0 }).mixed, 4.33, 0.005);
const c = M.charge(M.CHARGE0), own = M.residual(c, c);
near("charge balance closes", Math.max(...own.map(Math.abs)), 0, 1e-6);
near("mass in minus mass out, kg", c.hm + c.scrap + c.lime + c.o2 - 1000 - c.slag - c.gas, 0, 1);
const prep = (src) => M.prep({ T0: 1400, Si0: 0.7, Si1: 0.4, src, S0: 0.05, S1: 0.005, way: "kr", dep: "off" }).T;
near("oxygen gas against mill scale, C", prep("gas") - prep("scale"), 111, 0.01);
console.log(bad ? bad + " failed" : "all passed"); process.exit(bad ? 1 : 0);
