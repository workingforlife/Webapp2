/* Numbers for /guides/fd-rates-rising-lock-in-ladder-or-wait/ from deposits.js (quarterly compounding, the bank formula). */
const D = require("../src/assets/js/deposits.js");
const CESS = 1.04;
const R = { y1: 6.40, y2: 6.50, y3: 6.60 }, SAV = 2.75, AMT = 600000;
const fv = (amt, rate, months) => D.fd({ amt, rate, months, payout: "reinvest" }).maturity;
/* (a) one 3-year FD now */
const a = fv(AMT, R.y3, 36);
/* (b) ladder: 2 lakh each in 1, 2, 3 years; the 1-year rung rolls into a 2-year FD, the 2-year rung into a 1-year FD, at today's rates + d */
function ladder(d) {
  const p = AMT / 3;
  const r1 = fv(fv(p, R.y1, 12), R.y2 + d, 24), r2 = fv(fv(p, R.y2, 24), R.y1 + d, 12), r3 = fv(p, R.y3, 36);
  return r1 + r2 + r3;
}
/* (c) wait 3 months in savings, then a 33-month FD at today's 3-year rate + d */
function wait(d) { const s = AMT * (1 + SAV / 100 * 3 / 12); return fv(s, R.y3 + d, 33); }
let be = 0; while (wait(be) < a) be += 0.01;
/* After-tax: interest taxed every year at slab + cess (a simple approximation: whole interest × (1 − slab × 1.04)) */
const after = (v, slab) => AMT + (v - AMT) * (1 - slab / 100 * CESS);
const real = (rate, slab) => rate * (1 - slab / 100 * CESS);
/* Break and rebook: ₹4 lakh booked 12 months ago for 3 years at 6.25%; 24 months left. Breaking pays the 1-year rate when booked (6.00%) minus a penalty. */
const B = 400000, keep = fv(B, 6.25, 36);
function brk(pen, newRate) { const held = fv(B, 6.00 - pen, 12); return fv(held, newRate, 24); }
function beRate(pen) { let r = 6.25; while (brk(pen, r) < keep) r += 0.01; return r; }
const out = { R, SAV, AMT, a, ladFlat: ladder(0), lad25: ladder(0.25), lad50: ladder(0.5), ladM25: ladder(-0.25), wait30: wait(0.30), waitBE: be,
  aft20: after(a, 20), aft30: after(a, 30), real20: real(R.y3, 20), real30: real(R.y3, 30),
  keep, brk05: brk(0.5, 6.85), brk10: brk(1.0, 6.85), be05: beRate(0.5), be10: beRate(1.0) };
for (const k of Object.keys(out)) if (typeof out[k] === "number") out[k] = Math.round(out[k] * 100) / 100;
console.log(JSON.stringify(out, null, 1));
