// node pruebas/pelea.js fotos <carpeta>      → capturas
// node pruebas/pelea.js mecanicas            → comprueba cada mecánica con teclas de verdad y en simulación
// node pruebas/pelea.js sim <nivel 0-2> [n]  → n partidas máquina vs máquina (correr los niveles a la vez)
const { chromium } = require("playwright"), [, , what, arg, n0] = process.argv, url = "file://" + require("path").resolve(__dirname, "../escondite/pelea/index.html") + "?debug";
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; p.on("pageerror", e => errs.push(e.message)); await p.route(/fonts\./, r => r.abort()); await p.goto(url);
  // T: arranca una práctica limpia, congelada. sim avanza cuadros
  await p.evaluate(() => { window.T = (c = "rainn") => { __p.setLevel(3); document.querySelector(`[data-c=${c}]`).click(); __p.freeze(); __p.sim(100); const [a, o] = __p.F; a.x = -60; o.x = 40; return [a, o]; }; });
  if (what === "sim") {
    const N = +n0 || 16, r = await p.evaluate(([l, N]) => { const w = {}, T = [], K = []; let nan = 0; __p.freeze(); for (let k = 0; k < N; k++) { document.querySelector(k % 2 ? "[data-c=rainn]" : "[data-c=jd]").click(); __p.freeze(); __p.setLevel(l); __p.F[0].ctl = "cpu"; let n = 0, last = [0, 0]; while (__p.s.phase !== "end" && n < 30000) { __p.sim(1); n++; __p.F.forEach((f, i) => { if (f.dead && !last[i]) K.push(Math.round(f.pc)); last[i] = f.dead; if (!isFinite(f.x + f.y + f.pc + f.q[0])) nan++; }); } T.push(n / 60 | 0); const v = __p.F.filter(f => f.lives > 0); w[v.length === 1 ? v[0].id : "sin fin"] = (w[v.length === 1 ? v[0].id : "sin fin"] || 0) + 1; } K.sort((a, b) => a - b); return { gana: w, seg: [Math.min(...T), Math.max(...T)], "% al salir (mediana)": K[K.length >> 1], self: K.filter(x => x < 20).length + "/" + K.length, nan }; }, [+arg, N]); console.log("nivel", arg, JSON.stringify(r));
  }
  if (what === "mecanicas") {
    const R = await p.evaluate(() => { const out = {}, ok = (k, v) => out[k] = v;
      for (const c of ["rainn", "jd"]) {
        for (const [n, k, x, y, ox, oy] of [["A", "a", 0, 0], ["A lado", "a", 1, 0], ["A arriba", "a", 0, -1, 0, -60], ["A abajo", "a", 0, 1], ["fuerte lado", "h", 1, 0], ["fuerte arriba", "h", 0, -1, 0, -60], ["fuerte abajo", "h", 0, 1], ["B", "b", 0, 0, c === "jd" ? 170 : 200], ["B lado", "b", 1, 0, 120], ["B arriba", "b", 0, -1, -40], ["B abajo", "b", 0, 1]]) { const [a, o] = T(c); o.x += ox || 0; if (oy) { o.x = a.x + 10; o.y = -120; o.gr = null; } __p.press(a, k, x, y); __p.sim(80); ok(`${c} ${n}`, +o.pc.toFixed(1)); }
        for (const [n, x, y, ox, oy] of [["aire", 0, 0, 40, 0], ["aire adelante", 1, 0, 70, 0], ["aire atrás", -1, 0, -80, 0], ["aire arriba", 0, -1, 0, -170], ["aire abajo", 0, 1, 0, 90]]) { const [a, o] = T(c); a.y = o.y = -300; a.gr = o.gr = null; a.st = o.st = "air"; a.x = 0; o.x = ox; o.y += oy; a.vy = o.vy = -6; __p.press(a, "a", x, y); __p.sim(30); ok(`${c} ${n}`, +o.pc.toFixed(1)); } }
      for (const [n, x, y] of [["adelante", 1, 0], ["atrás", -1, 0], ["arriba", 0, -1], ["abajo", 0, 1]]) { const [a, o] = T(); __p.press(a, "g"); __p.sim(22); const g = a.st === "hold" && o.st === "held"; if (x) __p.down[0][x > 0 ? "r" : "l"] = 1; else __p.down[0][y > 0 ? "d" : "u"] = 1; __p.sim(30); for (const k in __p.down[0]) delete __p.down[0][k]; ok("agarre " + n, g && o.pc > 0 && [o.x > a.x, o.x < a.x, o.y < -60, o.y < -20][["adelante", "atrás", "arriba", "abajo"].indexOf(n)]); }
      { const [a, o] = T(); __p.set(o, "shield", { stun: 60 }); __p.press(a, "a", 1, 0); __p.sim(12); ok("escudo bloquea", o.pc === 0 && o.sh < 50); }
      { const [a, o] = T(); __p.set(o, "shield", { stun: 60 }); __p.press(a, "g"); __p.sim(20); ok("agarre rompe escudo", o.st === "held"); }
      { const [a, o] = T(); o.sh = 4; __p.set(o, "shield", { stun: 60 }); __p.press(a, "h", 1, 0); __p.sim(40); ok("escudo roto", o.st === "dizzy"); }
      { const [a, o] = T(); __p.press(a, "g"); __p.sim(22); __p.down[0].l = 1; __p.sim(4); delete __p.down[0].l; const t = a.mv && a.mv.thr; __p.set(a, "hit", { stun: 10 }); a.grab = null; __p.sim(30); ok("agarrado se libera si golpean al que lanza", !!t && o.st !== "held"); }
      { const [a, o] = T(); __p.set(o, "shield"); __p.press(a, "a", 1, 0); __p.sim(5); __p.set(o, "sdrop"); __p.sim(5); ok("escudo perfecto", o.pc === 0 && o.sh > 48 && a.hl > 5 && o.st !== "sdrop"); }
      { const [a, o] = T(); o.x = 500; __p.hit[0].j = 1; __p.sim(1); __p.hit[0].a = 1; let top = 0, at = 0; for (let i = 0; i < 40; i++) { __p.sim(1); top = Math.min(top, a.y); if (a.mv && a.mv.air) at = 1; } ok("salto corto con ataque", at && top > -140 && top < -60); }
      { const [a, o] = T(); o.x = 560; a.x = -500; __p.down[0].r = 1; let n = 0; while (a.x < 400 && n < 300) { __p.sim(1); n++; } delete __p.down[0].r; ok("cuadros para correr 900 px", n); }
      { const [a, o] = T(); o.x = 560; __p.hit[0].j = 1; __p.down[0].j = 1; let n = 0; do { __p.sim(1); n++; } while ((a.gr === null || n < 6) && n < 200); delete __p.down[0].j; ok("cuadros de un salto completo", n); }
      { const [a, o] = T(); o.x = 500; o.pc = 60; const L = __p.F[0]; __p.press(a, "b", 0, 0); for (let i = 0; i < 90 && o.pc <= 60; i++) __p.sim(1); ok("el proyectil no congela al que lo lanza", o.pc > 60 && L.hl === 0); }
      { const [a, o] = T(); o.x = 500; __p.down[0].r = 1; __p.sim(12); const k = () => JSON.stringify(__p.F.map(f => [f.x, f.y, f.q, f.spin, f.fd])), b0 = k(); for (const t of [.25, .5, .75]) __p.drawAt(t); ok("dibujo suave no altera la partida", k() === b0); delete __p.down[0].r; }
      { const [a, o] = T(); __p.setLevel(1); o.lives = 1; o.x = 1440; o.y = -200; o.gr = null; __p.set(o, "air"); __p.sim(150); ok("el que pierde no vuelve", o.dead > 0 && a.st === "win"); }
      { const [a] = T(); __p.hit[0].t = 1; __p.sim(3); const t = a.st === "taunt"; __p.sim(70); ok("burla", t && a.st === "idle"); }
      const kb = pc => { const [a, o] = T(); o.pc = pc; __p.press(a, "h", 1, 0); let far = 0; for (let i = 0; i < 90; i++) { __p.sim(1); far = Math.max(far, o.x); if (o.dead) return "fuera"; } return far | 0; }; ok("fuerte: distancia a 0/50/120%", [kb(0), kb(50), kb(120)].join(" / "));
      { const [a, o] = T(); __p.F[0].x = 700; a.y = 60; a.gr = null; __p.set(a, "air"); __p.sim(30); ok("agarra el borde", a.st === "ledge"); __p.hit[0].u = 1; __p.sim(30); ok("sube del borde", a.gr === 0); }
      for (const c of ["rainn", "jd"]) { const [a, o] = T(c); a.x = 860; a.y = 330; a.gr = null; a.jumps = 0; __p.set(a, "air"); __p.down[0].l = 1; __p.press(a, "b", 0, -1); __p.sim(70); delete __p.down[0].l; ok(c + " vuelve con B arriba", ["ledge", "up", "idle", "walk", "run", "land"].includes(a.st) && !a.dead); }
      { const [a] = T(); a.x = 900; a.y = 500; a.gr = null; a.jumps = 0; __p.set(a, "air"); __p.sim(40); ok("cae y pierde vida", a.lives === 2); __p.sim(140); ok("reaparece en 0%", !a.dead && a.pc === 0); }
      { const [a] = T(); a.x = 330; a.y = -300; a.gr = null; __p.set(a, "air"); __p.sim(40); const on = a.gr === 2; __p.down[0].d = 1; __p.hit[0].d = 1; __p.sim(30); delete __p.down[0].d; ok("plataforma: cae encima y la atraviesa", on && a.gr === 0); }
      return out; });
    for (const k in R) console.log(R[k] === false || R[k] === 0 ? "✗" : "✓", k, R[k]);
    // teclas de verdad
    await p.reload(); await p.click("[data-l='3']"); await p.click("[data-c=rainn]"); await p.waitForFunction(() => __p.s.phase === "fight"); await p.keyboard.press("Space"); const y = await p.waitForFunction(() => __p.F[0].y < -40, null, { timeout: 4000 }).then(() => 1, () => 0); await p.waitForFunction(() => __p.F[0].gr === 0); await p.keyboard.down("d"); await p.waitForFunction(() => __p.F[0].st === "run"); await p.waitForFunction(() => __p.F[1].x - __p.F[0].x < 90); await p.keyboard.up("d"); await p.waitForTimeout(200); await p.keyboard.down("s"); await p.keyboard.press("j"); await p.keyboard.up("s"); await p.waitForTimeout(500); console.log("teclado: salta", y, "· S+J pega", await p.evaluate(() => __p.F[1].pc));
  }
  if (what === "fotos") {
    const shot = async (n, f) => { if (f) await p.evaluate(f); await p.evaluate(() => __p.cam()); await p.screenshot({ path: `${arg}/${n}.png` }); };
    await p.waitForTimeout(700); await shot("1");
    await shot("2", () => { document.querySelector("[data-c=rainn]").click(); __p.freeze(); __p.setLevel(3); __p.sim(29); });
    await shot("3", () => { const [a, o] = T(); a.x = -250; o.x = 260; __p.sim(5); });
    await shot("4", () => { const [a, o] = T(); o.x = 300; __p.hit[0].t = 1; __p.sim(17); });
    await shot("5", () => { const [a, o] = T("jd"); o.x = 300; o.pc = 150; __p.hit[0].t = 1; __p.sim(18); });
    await shot("6", () => { const [a, o] = T(); o.pc = 110; __p.press(a, "h", 1, 0); __p.sim(24); });
    await shot("7", () => { const [a, o] = T(); a.x = -300; o.x = 1430; o.y = -200; o.gr = null; __p.sim(8); });
    await shot("8", () => { const [a, o] = T("jd"); o.x = 700; o.y = 60; o.gr = null; __p.set(o, "air"); a.x = 480; __p.sim(12); __p.press(a, "b", 0, 1); __p.sim(17); });
    await shot("9", () => { __p.setLevel(1); document.querySelector("[data-c=rainn]").click(); __p.freeze(); __p.sim(100); const [a, o] = __p.F; a.grab = o.grab = null; __p.set(a, "idle"); __p.set(o, "air"); a.x = -100; o.lives = 1; o.x = 1440; o.y = -200; o.gr = null; __p.sim(190); });
    await shot("10", () => __p.sim(400));
  }
  if (errs.length) console.log("ERRORES", [...new Set(errs)]); await b.close();
})();
