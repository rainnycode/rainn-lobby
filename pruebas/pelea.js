// node pruebas/pelea.js <carpeta de capturas>
// node pruebas/pelea.js sim <nivel 0-2>  → máquina contra máquina (correr los 3 niveles a la vez)
const { chromium } = require("playwright"), out = process.argv[2] || ".", url = "file://" + require("path").resolve(__dirname, "../escondite/pelea/index.html") + "?debug";
if (process.argv[2] === "sim") (async () => {
  const b = await chromium.launch(), p = await b.newPage(), l = +process.argv[3] || 0; p.on("pageerror", e => console.log("ERROR", e.message)); await p.route(/fonts\./, r => r.abort()); await p.goto(url);
  console.log("nivel", l, JSON.stringify(await p.evaluate(l => { const w = { rainn: 0, jd: 0, izq: 0 }, T = []; __p.freeze();
    for (let k = 0; k < 60; k++) { document.querySelector(k % 2 ? "[data-c=rainn]" : "[data-c=jd]").click(); __p.setLevel(l); __p.F[0].cpu = true; let n = 0; while (__p.s.phase !== "end" && n < 40000) { __p.sim(1); n++; }
      T.push(n / 60 | 0); const v = __p.F.find(f => f.wins >= 2); w[v ? v.id : "nadie"]++; if (v === __p.F[0]) w.izq++; if (__p.F.some(f => !isFinite(f.x + f.y + f.hp + f.q[0]))) w.nan = 1; }
    return { w, seg: [Math.min(...T), Math.max(...T)] }; }, l))); await b.close();
})(); else (async () => {
  const b = await chromium.launch(), errs = [];
  const open = async o => { const c = await b.newContext(o), p = await c.newPage(); await p.route(/fonts\./, r => r.abort()); p.on("pageerror", e => errs.push(e.message)); await p.goto(url); return p; };
  const p = await open({ viewport: { width: 1200, height: 675 } }); await p.waitForTimeout(900); await p.screenshot({ path: out + "/1-home.png" });
  await p.click('[data-c=rainn]'); await p.waitForTimeout(300);
  // teclado real: avanza y pega
  await p.evaluate(() => { __p.F[1].cpu = false; __p.sim(70); }); const x0 = await p.evaluate(() => __p.F[0].x);
  await p.keyboard.down("d"); await p.waitForFunction(() => Math.abs(__p.F[1].x - __p.F[0].x) < 70); await p.keyboard.up("d");
  for (let i = 0; i < 4; i++) { await p.keyboard.press("j"); await p.waitForTimeout(170); } await p.waitForTimeout(400);
  console.log("teclado", await p.evaluate(x => ({ avanzo: __p.F[0].x > x, vidaRival: __p.F[1].hp, combo: __p.F[0].combo }), x0));
  const shot = async (n, f) => { await p.evaluate(f); await p.evaluate(() => { for (let i = 0; i < 40; i++) __p.draw(); }); await p.screenshot({ path: `${out}/${n}.png` }); };
  await p.evaluate(() => { __p.freeze(); __p.sim(100); });
  const set = `const [a,b]=__p.F;a.x=-45;b.x=50;a.hp=b.hp=100;a.y=b.y=0;a.cd=0;a.meter=b.meter=0;a.cpu=b.cpu=false;`;
  await shot("2-golpe", new Function(set + `a.buf={k:"a",t:9};__p.sim(7)`)); await shot("3-manga", new Function(set + `__p.sim(60);a.buf={k:"a",t:9,g:1};__p.sim(12)`));
  await shot("4-poder", new Function(set + `__p.sim(120);a.x=-150;b.x=170;a.buf={k:"p",t:9};b.buf={k:"p",t:9};b.cd=0;__p.sim(24)`));
  await shot("5-super", new Function(`__p.sim(140);` + set + `a.x=-150;b.x=150;a.meter=100;a.buf={k:"s",t:9};__p.sim(30)`)); await shot("6-lluvia", () => __p.sim(72));
  await shot("7-superjd", new Function(`__p.sim(260);` + set + `a.x=-150;b.x=150;b.meter=100;b.buf={k:"s",t:9};__p.sim(46)`)); await shot("8-fuego", () => __p.sim(43));
  for (const [n, vp] of [["m1", { width: 390, height: 780 }], ["m2", { width: 780, height: 360 }]]) {
    const q = await open({ viewport: vp, hasTouch: true, isMobile: true }); await q.waitForTimeout(600); await q.screenshot({ path: `${out}/${n}-home.png` }); await q.tap("[data-c=jd]"); await q.waitForTimeout(1700); const c = await q.evaluate(() => { __p.F[1].cpu = false; return 1; });
    await q.tap("#pad [data-k=a]"); await q.waitForTimeout(110); await q.screenshot({ path: `${out}/${n}-pelea.png` }); console.log(n, await q.evaluate(() => [__p.F[0].st, document.documentElement.scrollWidth <= innerWidth])); }
  const t = await open({ viewport: { width: 1200, height: 675 } }); await t.click("[data-c=rainn]"); console.log("ms por cuadro (dibujo, CPU)", await t.evaluate(() => { const a = performance.now(); for (let i = 0; i < 100; i++) __p.draw(); return (performance.now() - a) / 100; }));
  console.log("errores", errs); await b.close();
})();
