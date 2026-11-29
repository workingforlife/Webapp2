/* Numbers for the T11 guides (petrol vs electric two-wheeler). One example throughout: Ananya, 26, rides 1,000 km a month in Delhi
   (about 33 km a day) and keeps the scooter 8 years. Petrol scooter ₹90,000 on-road; electric scooter ₹1,25,000 on-road with a 3 kWh battery.
   Variations change one thing. Usage: node tools/guide_t11_numbers.js -> JSON */
const E = require("../src/assets/js/two-wheeler.js");
const P = { name: "Petrol", fuel: "petrol", price: 90000, mileage: 45, fuelPrice: 102.12, insFirst: 6300, insLater: 1800, service: 4500, resalePct: 30, loan: 0, rate: 12, tenure: 3, batCost: 0, batYear: 0 };
const V = { name: "Electric", fuel: "ev", price: 125000, mileage: 30, fuelPrice: 8, insFirst: 7000, insLater: 2000, service: 2500, resalePct: 20, loan: 0, rate: 12, tenure: 3, batCost: 45000, batYear: 6 };
const K = { kmMonth: 1000, years: 8, rise: 3 };
const r0 = n => Math.round(n);
function both(p, v, k) {
  const a = E.car(p, k), b = E.car(v, k), be = E.breakEvenKm(p, v, k);
  const parts = x => Object.fromEntries(Object.entries(x.parts).map(([n, y]) => [n, r0(y)]));
  return { pet: r0(a.total), ev: r0(b.total), gap: r0(a.total - b.total), petM: r0(a.perMonth), evM: r0(b.perMonth), petKm: +a.perKm.toFixed(2), evKm: +b.perKm.toFixed(2),
    petRun: +a.runPerKm.toFixed(2), evRun: +b.runPerKm.toFixed(2), be: be ? Math.round(be / 50) * 50 : null, beYear: E.breakEvenYear(a, b), petParts: parts(a), evParts: parts(b),
    petResale: r0(a.resale), evResale: r0(b.resale) };
}
const w = (o, x) => Object.assign({}, o, x);
const out = { P, V, K };
out.fuelKm = { pet: +(P.fuelPrice / P.mileage).toFixed(2), ev: +(V.fuelPrice / V.mileage).toFixed(2) };
out.fuelMonth = { pet: r0(1000 / P.mileage * P.fuelPrice), ev: r0(1000 / V.mileage * V.fuelPrice) };
out.main = both(P, V, K);
out.noBat = both(P, w(V, { batCost: 0 }), K);
out.dist = [300, 500, 1000, 1500, 2000].map(km => Object.assign({ km }, both(P, V, w(K, { kmMonth: km }))));
/* resale by age: petrol scooters hold value better; electric resale is less settled (examples) */
const RES = { 3: [60, 50], 5: [45, 35], 8: [30, 20], 10: [22, 12] };
out.years = [3, 5, 8, 10].map(y => Object.assign({ y, resP: RES[y][0], resE: RES[y][1] }, both(w(P, { resalePct: RES[y][0] }), w(V, { resalePct: RES[y][1] }), w(K, { years: y }))));
out.public = both(P, w(V, { fuelPrice: 20 }), K);   /* all charging at ₹20 a unit */
out.lowResale = both(P, w(V, { resalePct: 5 }), K);
/* battery guide */
out.bat = [["none", { batCost: 0 }], ["y6", {}], ["y4hi", { batCost: 70000, batYear: 4 }], ["two", { batCost: 90000, batYear: 5 }]].map(([k, x]) => Object.assign({ k }, both(P, w(V, x), K)));
out.batWarranty = both(P, w(V, { price: 134000, batCost: 0 }), K);   /* paid 8-year battery warranty, about ₹9,000, instead of a replacement */
out.batLowKm = [["none", { batCost: 0 }], ["y6", {}]].map(([k, x]) => Object.assign({ k }, both(P, w(V, x), w(K, { kmMonth: 500 }))));
/* subsidy guide: ₹2,500 a kWh, capped at ₹5,000 (and at 15% of the ex-factory price) */
out.sub = [1.5, 2, 3, 4].map(kwh => ({ kwh, amt: Math.min(2500 * kwh, 5000) }));
out.noSub = both(P, w(V, { price: 130000 }), K);   /* the same scooter without the ₹5,000 */
out.subMonths = +(5000 / (out.fuelMonth.pet - out.fuelMonth.ev)).toFixed(1);
/* EMI guide: ₹1,25,000 electric scooter, ₹25,000 down, ₹1,00,000 loan for 3 years */
const L = 100000, n = 36;
out.emi = [10, 12, 15, 18].map(rt => { const e = E.emiOf(L, rt, n); return { rt, emi: r0(e), interest: r0(e * n - L) }; });
const flat = 7, flatInt = L * flat / 100 * 3, flatEmi = (L + flatInt) / n;
function irr(emi) { let lo = 0, hi = 60; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; E.emiOf(L, m, n) > emi ? hi = m : lo = m; } return (lo + hi) / 2; }
out.flat = { rate: flat, interest: r0(flatInt), emi: r0(flatEmi), eff: +irr(flatEmi).toFixed(1) };
/* processing fee 2% on a 12% loan: effective rate */
function irrNet(emi, net) { let lo = 0, hi = 60; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; E.emiOf(net, m, n) > emi ? hi = m : lo = m; } return (lo + hi) / 2; }
const e12 = E.emiOf(L, 12, n);
out.fee = { fee: 2000, apr: +irrNet(e12, L - 2000).toFixed(1) };
/* "0% EMI": no interest but a ₹3,000 fee and ₹4,000 cash discount given up */
out.zero = { fee: 3000, discount: 4000, cost: 7000, apr: +irrNet(L / n, L - 7000).toFixed(1) };
/* Cash instead: ₹1,00,000 left in an FD at 7% for 3 years, taxed at 20% or 30% (+4% cess) */
out.fd = [20, 30].map(sl => { const t = sl / 100 * 1.04, net = 7 * (1 - t); const g = L * (Math.pow(1 + net / 100 / 4, 12) - 1); return { sl, net: +net.toFixed(2), gain: r0(g) }; });
/* Loan vs cash, both measured as money spent over 3 years: loan interest + fee vs FD interest after tax given up */
out.loanVsCash = out.fd.map(f => ({ sl: f.sl, extra: r0(out.emi[1].interest + 2000 - f.gain) }));
/* Two-wheeler total with a loan (calculator): 80% loan at 12% for 3 years */
out.withLoan = both(w(P, { loan: 72000 }), w(V, { loan: 100000 }), K);
/* Charging guide: units a month = km ÷ 30 km a unit (from the wall); cost at different rates */
out.chg = [500, 1000, 1500].map(km => ({ km, units: r0(km / 30), rates: [4.5, 7, 9, 20].map(rt => r0(km / 30 * rt)) }));
out.fullCharge = { units: 3.3, cost: [4.5, 7, 9, 20].map(rt => r0(3.3 * rt)) };
out.petMonth = [500, 1000, 1500].map(km => r0(km / 45 * 102.12));
/* Used guide: 3-year-old electric scooter at ₹60,000 (battery may need replacing in year 3 of ownership) vs new ₹1,25,000; kept 5 years, 1,000 km a month */
const K5 = w(K, { years: 5 });
const UN = w(V, { price: 125000, resalePct: 35, batCost: 0 });                        /* new, under warranty for the 5 years */
const UU = w(V, { price: 60000, insFirst: 2500, service: 3000, resalePct: 20, batCost: 45000, batYear: 3 });  /* used, 3 years old, worth 20% at 8 */
const UW = w(UU, { price: 70000, batCost: 0 });                                         /* used, battery replaced or warranty to age 8 */
out.used = [["new", UN], ["used", UU], ["usedOk", UW]].map(([k, v]) => { const x = E.car(v, K5); return { k, total: r0(x.total), m: r0(x.perMonth), km: +x.perKm.toFixed(2) }; });
out.usedPet = (() => { const x = E.car(w(P, { resalePct: 45 }), K5); return { total: r0(x.total), m: r0(x.perMonth) }; })();
console.log(JSON.stringify(out));
