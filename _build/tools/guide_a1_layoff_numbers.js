/* Numbers for /guides/laid-off-severance-tax-first-30-days/ from the site's own code:
   gratuity.js (gratuity and Code wages), fnf.js (leave encashment exemption), superannuation.js (new-regime tax with rebate, surcharge and cess). */
const GR = require("../src/assets/js/gratuity.js");
const FS = require("../src/assets/js/fnf.js");
const SA = require("../src/assets/js/superannuation.js");
const gross = 150000, basic = 60000, join = "2020-12-15", leave = "2026-12-31";
const salary = 9 * gross;                                   /* April to December, paid as usual */
const notice = 3 * gross, severance = 3 * gross;            /* the company's package */
const f = FS.calc({ join, leave, type: "permanent", employer: "covered", basic, total: gross, avg10: basic, divisor: "month", balance: 20, perYear: 24,
                   encashOn: "basic", earlierLeave: 0, noticeReq: 90, noticeServed: 90, noticeOn: "gross", bonus: 0, reimb: 0, other: 0, pf: false, slab: 30, earlierGrat: 0 });
const g = f.g, leaveAmt = f.leaveAmt, leaveFree = f.leaveFree;
const wages = GR.calc({ type: "permanent", reason: "leave", employer: "covered", basic, total: gross, avg10: basic, join, leave, earlier: 0 }).wages;
const years = g.yrs;
const retr26 = wages * 15 / 26 * years, retr30 = wages * 15 / 30 * years;   /* IR Code s.70: 15 days' average pay a completed year */
const retrFree = Math.min(retr26, 500000, severance);
const base = SA.taxOn(salary, "new");
const incA = salary + notice + severance + (leaveAmt - leaveFree) + g.taxable;          /* not a "worker": no retrenchment exemption */
const incB = incA - retrFree;                                                           /* a "worker": part of severance exempt */
const taxA = SA.taxOn(incA, "new"), taxB = SA.taxOn(incB, "new");
const pkg = notice + severance + g.grat + leaveAmt;
const spend = 90000;
const out = { gross, basic, wages, years, salary, notice, severance, grat: g.grat, gratFree: g.exempt, leaveAmt, leaveFree, retr26, retr30, retrFree,
  base, incA, incB, taxA, taxB, extraA: taxA - base, extraB: taxB - base, pkg, inA: pkg - (taxA - base), inB: pkg - (taxB - base), spend,
  monthsA: (pkg - (taxA - base)) / spend, monthsB: (pkg - (taxB - base)) / spend };
console.log(JSON.stringify(out, null, 1));
