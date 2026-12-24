// Run: node tests/rules.test.js   (no packages needed)
const fs = require("fs"), path = require("path"), assert = require("assert");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const { check, S } = new Function(
  html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1] +
  html.match(/const S=\[[\s\S]*?\n\];/)[0] + ";return{check,S};")();
const pays = a => a.filter(p => !p[6]).map(p => ({ date: p[0], amt: p[2], payee: p[3], listed: !!p[4], transfers: p[5] }));
const recs = a => a.map(x => ({ date: x[0], amt: x[1] }));
const firstAlert = (p, r, c) => { for (let i = 1; i <= p.length; i++) if (check(p.slice(0, i), r, c).alert) return i; return 0; };
const demo = id => { const s = S.find(x => x.id === id); return [pays(s.pays), recs(s.rec)]; };
const P = (date, amt, payee, extra) => ({ date, amt, payee, ...extra });
let n = 0; const is = (name, got, want) => { assert.strictEqual(got, want, name); n++; };

is("Case A alerts at payment 2", firstAlert(...demo("a")), 2);
is("Case B: second bank alerts at its 2nd payment (3rd overall)", firstAlert(...demo("b")), 2);
is("a genuine SIP does not hide a scam", firstAlert(...demo("s")), 3);
is("listed payees never alert", firstAlert(...demo("c")), 0);
is("matching records silence the alert", firstAlert(...demo("u")), 0);
is("the record desk was asked in that case", check(...demo("u")).asked, true);
is("home repair is a false alarm", firstAlert(...demo("d")), 2);
const [a] = demo("a");
is("clearing two accounts: alert returns at payment 4", firstAlert(a, [], ["New account 1", "New account 2"]), 4);
is("home repair stays cleared", firstAlert(demo("d")[0], [], ["Contractor", "Tile shop"]), 0);
is("payments more than 30 days apart", firstAlert([P("2026-01-01", 4e4, "x"), P("2026-02-15", 45e3, "y")], []), 0);
is("total below 50,000", firstAlert([P("2026-02-01", 1e4, "x"), P("2026-02-02", 2e4, "y")], []), 0);
is("shrinking payments, no flag (known limit)", firstAlert([P("2026-02-01", 6e4, "x"), P("2026-02-02", 2e4, "y")], []), 0);
is("shrinking payments, mule flag", firstAlert([P("2026-02-01", 6e4, "x"), P("2026-02-02", 2e4, "y", { flagged: true })], []), 2);
is("one large payment (known limit)", firstAlert([P("2026-02-01", 46e5, "x")], []), 0);
is("payees the customer already knows", firstAlert([P("2026-02-01", 6e4, "x", { known: true }), P("2026-02-02", 8e4, "y", { known: true })], []), 0);
is("a record of the wrong amount does not count", firstAlert([P("2026-02-01", 3e4, "x"), P("2026-02-02", 6e4, "y")], [{ date: "2026-02-02", amt: 5000 }]), 2);
is("a record from before the payment does not count", firstAlert([P("2026-02-10", 3e4, "x"), P("2026-02-11", 6e4, "y")], [{ date: "2026-02-01", amt: 6e4 }]), 2);
is("no payments", check([], []).alert, false);
console.log(`${n} rule checks passed`);
