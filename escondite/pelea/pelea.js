/* Pelea 1080 — prueba jugable. Todo dibujado en código (canvas 2D), sin imágenes.
   Mundo: y = 0 es el piso, negativo = arriba. 60 pasos por segundo.
   Pelea de plataformas: el daño sube en %, y se gana sacando al rival del escenario. */
{
const $ = s => document.querySelector(s), cv = $("#cv"), g = cv.getContext("2d", { alpha: false });
const D = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const INK = "#0d0a14", RED = "#ff2338";
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

/* ───────── personajes: colores [base, sombra, filo de luz] ───────── */
const CH = {
  rainn: { name: "rainn", color: "#46b4ff", super: "LA ORACIÓN", hem: 23,
    pal: { ink: INK, skin: ["#e0a078", "#a9644f", "#ffd9b8"], top: ["#a9adbb", "#6b6d86", "#e6efff"], leg: ["#34344a", "#1b1a2b", "#6fc4ff"], shoe: ["#7b4632", "#48261f", "#c98a62"], wrap: ["#f1f0f2", "#a9abc2", "#ffffff"], hair: ["#2b1f25", "#150f15", "#7a5b52"], x: "#e9b83f", band: RED } },
  jd: { name: "JD RED", color: "#ff5a2b", super: "EL CHASQUIDO", hem: 18,
    pal: { ink: INK, skin: ["#f0343c", "#a01235", "#ffa15e"], top: ["#33293b", "#1a1322", "#ff8a3c"], leg: ["#33293b", "#1a1322", "#ff8a3c"], shoe: ["#f6f3f0", "#b5a9b5", "#ffffff"], hair: ["#241a28", "#100a12", "#ff7a3c"], x: "#d8d3dc", band: "#ffd84a" } }
};
const W3 = ["#fff", "#fff", "#fff"], K3 = ["#111", "#000", "#fff"], G3 = ["#fff", "#aaa", "#fff"];
CH.rainn.man = { ink: "#000", skin: G3, top: ["#ddd", "#777", "#fff"], leg: K3, shoe: K3, wrap: W3, hair: K3, x: "#fff", band: RED };
CH.jd.man = { ink: "#000", skin: ["#bbb", "#444", "#fff"], top: K3, leg: K3, shoe: W3, hair: K3, x: "#fff", band: "#fff" };

/* poses: [torso, cabeza, brazoF, antebrazoF, brazoT, antebrazoT, musloF, piernaF, musloT, piernaT, giro]
   ángulos desde abajo, + = hacia adelante. F = lado de adelante, T = atrás */
const P = {
  idle: [9, 0, 38, 122, 12, 112, 30, 0, -20, -40, 0], jd: [2, 4, 22, 78, -30, 14, 24, 2, -22, -34, 0],
  w1: [13, 2, 32, 118, 20, 115, 36, 14, -28, -52, 0], w2: [13, 2, 44, 126, 4, 108, -4, -40, 16, 6, 0],
  r1: [30, -12, -50, 30, 60, 140, 66, 6, -44, -86, 0], r2: [30, -12, 60, 140, -50, 30, -34, -80, 56, 0, 0],
  crouch: [28, -6, 45, 120, 20, 110, 78, -12, 20, -88, 0], squat: [20, 0, -20, 40, -40, 20, 62, -26, 10, -70, 0],
  jump: [10, 6, 60, 120, -40, 30, 62, -30, 10, -66, 0], fall: [-4, 6, 100, 140, -80, -40, 34, -8, -12, -50, 0],
  block: [-4, 14, 66, 168, 48, 158, 34, -8, -26, -46, 0], roll: [70, 50, 50, 130, 40, 130, 110, -20, 96, -30, 0], spot: [-24, -10, 10, 100, -30, 60, 20, -10, -20, -50, 0],
  j0: [-6, 0, 0, 105, 24, 122, 30, 0, -22, -42, 0], j1: [22, -8, 90, 92, -14, 96, 46, 4, -32, -50, 0],
  c0: [2, 0, 40, 125, -50, 60, 32, 0, -22, -42, 0], c1: [32, -14, 20, 112, 92, 91, 52, 4, -40, -56, 0],
  k0: [4, 6, 50, 130, -20, 80, 70, -30, -8, -20, 0], k1: [-34, 26, -30, 40, -70, -30, 104, 100, -10, -12, 0], ft: [-24, 18, -20, 50, -60, -20, 92, 90, -8, -12, 0],
  dt: [30, -10, 30, 110, -40, 20, 64, 62, 30, -80, 0], da: [44, -20, 70, 100, -60, -30, 60, -10, -50, -70, 0],
  u0: [30, -4, -20, 60, 10, 100, 58, -20, -10, -62, 0], u1: [-14, -14, 158, 176, -40, 20, 20, 2, -26, -34, 0],
  fs0: [-16, 6, -66, -20, 20, 110, 28, 4, -32, -46, 0], fs1: [38, -16, 90, 92, -50, -20, 62, 6, -48, -62, 0],
  us1: [-4, -14, 170, 178, 158, 174, 14, 0, -16, -20, 0], ds1: [6, 0, 84, 66, -84, -66, 70, 70, -70, -70, 0],
  na: [-10, 6, 40, 20, -60, -30, 82, 80, -20, -92, 0], fa0: [-14, -6, 150, 190, -40, 10, 50, -40, 0, -70, 0], fa1: [36, 10, 62, 52, -50, 0, 30, -50, -20, -80, 0],
  ba: [42, -20, 60, 110, -20, 60, 40, -30, -96, -94, 0], ua: [-44, -10, -60, -30, -90, -60, 152, 150, 40, -50, 0], dr: [4, 20, 140, 160, -140, -160, 8, 4, -6, -4, 0],
  reach: [26, -8, 86, 80, 74, 84, 44, 2, -30, -46, 0], hold: [4, 6, 80, 98, 66, 92, 28, 0, -24, -40, 0], ledge: [0, -14, 172, 178, 168, 176, 14, -20, -4, -34, 0],
  pray: [4, 30, 26, 138, 30, 136, 7, 2, -7, -10, 0], push: [24, -8, 88, 90, 84, 92, 50, 4, -36, -52, 0], surf: [26, -10, 88, 80, -70, -40, 56, 0, -30, -60, 0],
  sn0: [-4, 6, 60, 140, -30, 10, 26, 2, -22, -32, 0], sn1: [8, -4, 104, 112, -44, -10, 34, 2, -26, -38, 0], up: [-8, -10, 160, 172, -40, 0, 24, 2, -24, -32, 0],
  hit: [-28, -26, 30, 70, -10, 40, 34, 4, -8, -36, 0], gut: [38, 24, 40, 80, 10, 50, 20, -14, -24, -40, 0], fly: [-20, -30, 70, 110, 60, 90, 60, 20, 30, -10, -64], down: [-4, -6, 40, 20, -30, -10, 14, 2, 26, -14, -90],
  agr: [34, -12, 92, 84, 78, 88, 74, -20, -10, -76, 0], ahold: [10, 6, 82, 96, 68, 90, 70, -26, 6, -60, 0], slam: [30, 16, 40, 24, 24, 10, 80, -10, 20, -60, 0],
  agd: [-20, -22, 34, 60, -14, 26, 58, -14, 26, -44, 0],
  slip: [-46, -18, 128, 150, -104, -80, 84, 62, 40, 30, -8], back: [-24, 14, 82, 94, 74, 90, 44, -14, -26, -44, 0], cloud: [6, -16, 168, 176, 160, 172, 34, -22, 10, -40, 0], tuck: [64, 40, 60, 130, 50, 130, 112, -24, 100, -30, 0],
  sp0: [-26, -14, 172, 206, -50, 0, 60, -20, 14, -50, 0], sp1: [46, 14, 30, 16, -70, -20, 34, -40, -14, -70, 0], uk: [-40, 10, -30, 20, -70, -20, 140, 146, 30, -30, 0], hook: [18, -10, 78, 150, -30, 70, 40, 4, -28, -46, 0],
  nk0: [6, 4, 30, 100, -40, 40, 78, -20, 40, -50, 0], nk1: [-16, 4, 20, 90, -50, 10, 92, 88, 20, -60, 0], nk2: [4, -4, -40, 20, 60, 110, 30, -60, 98, 94, 0], nk3: [24, 6, 60, 120, -30, 50, 60, -40, -20, -80, 0], nk4: [-38, 12, -50, -10, -80, -40, 112, 110, -10, -70, 0],
  aim: [-6, 2, 86, 92, 46, 122, 36, 2, -34, -46, 0], aimu: [-12, -28, 146, 160, 112, 168, 22, 0, -24, -32, 0], aimd: [22, 18, 40, 70, -20, 40, 72, -22, 2, -76, 0],
  dk: [-62, 34, -20, 30, -50, 0, 98, 100, 84, 92, -16], splash: [10, -34, 112, 122, -104, -114, 20, -8, -16, -26, 58], head: [40, 26, -40, 20, -60, 0, 30, -20, -20, -50, 0], lazo: [20, -8, 92, 94, -60, -20, 50, 4, -40, -56, 0],
  sup: [-64, -40, 150, 172, 142, 164, 46, -10, 4, -64, -14], lift: [-10, -16, 166, 176, 158, 172, 26, 0, -24, -36, 0], guard: [6, 10, 60, 158, 52, 150, 38, -10, -30, -52, 0], ko0: [-26, 10, -84, -30, 60, 120, 40, 0, -34, -56, 0], ko1: [44, -18, 92, 94, -60, -30, 68, 6, -52, -66, 0],
  dizzy: [20, 30, 10, 20, -4, 6, 24, -8, -14, -34, 0], fix: [-6, -6, 118, 196, -20, 60, 26, 0, -18, -36, 0], toss: [-4, 8, 40, 112, -34, 10, 22, 2, -20, -32, 0], win: [-6, -10, 164, 178, -30, 60, 14, 2, -14, -18, 0], help: [-10, -20, 150, 120, -150, -120, 24, -20, -10, -50, 0]
};
/* golpes. h = zonas de daño: [desde, hasta, x, y, radio, daño, ángulo, empuje base, crecimiento]
   ángulo: 0 adelante, 90 arriba, 180 atrás, 270 abajo. k = poses por cuadro. ch = cuadro donde se carga. tr = estela */
const M = {
  j1: { d: 16, h: [[5, 7, 72, -130, 32, 3, 65, 14, .2]], k: [[0, "j0"], [4, "j1"], [12, "idle"]], tr: ["l", -130, 92], next: "j2" },
  j2: { d: 18, h: [[5, 8, 76, -125, 32, 3, 65, 16, .2]], k: [[0, "c0"], [4, "c1"], [13, "idle"]], tr: ["l", -124, 96], next: "j3" },
  j3: { d: 30, h: [[8, 11, 88, -115, 38, 6, 40, 46, .7]], k: [[0, "k0"], [7, "k1"], [21, "idle"]], tr: ["c", 0, -95, 100, 1.2, -.5] },
  ft: { d: 28, h: [[8, 11, 94, -98, 38, 10, 35, 18, .95]], k: [[0, "k0"], [7, "ft"], [19, "idle"]], tr: ["c", 0, -90, 104, .9, -.4] },
  ut: { d: 26, h: [[6, 13, 28, -205, 54, 7, 88, 34, .8]], k: [[0, "u0"], [5, "u1"], [20, "idle"]], tr: ["c", 0, -120, 104, .4, -2] },
  dt: { d: 29, h: [[9, 11, 88, -25, 36, 9, 78, 30, .6]], k: [[0, "crouch"], [8, "dt"], [19, "crouch"]], tr: ["l", -18, 104], low: 1 },
  da: { d: 35, h: [[6, 16, 58, -95, 46, 10, 62, 50, .6]], k: [[0, "r1"], [5, "da"], [26, "idle"]], tr: ["l", -110, 80], slide: 16 },
  fs: { d: 49, ch: 10, h: [[16, 20, 108, -124, 48, 17, 38, 25, 1]], k: [[0, "fs0"], [15, "fs1"], [36, "idle"]], tr: ["c", 10, -120, 122, .9, -1], heavy: 1, step: 9 },
  us: { d: 47, ch: 8, h: [[12, 17, 12, -230, 64, 15, 88, 30, .95]], k: [[0, "crouch"], [11, "us1"], [34, "idle"]], tr: ["c", 0, -140, 126, .5, -2.6], heavy: 1 },
  ds: { d: 45, ch: 8, h: [[11, 14, 84, -32, 46, 14, 30, 30, .85], [11, 18, -84, -32, 46, 13, 150, 30, .85]], k: [[0, "crouch"], [10, "ds1"], [32, "crouch"]], tr: ["l2", -26, 118], heavy: 1, low: 1 },
  na: { air: 1, d: 32, land: 5, h: [[5, 20, 34, -75, 58, 8, 45, 25, .8]], k: [[0, "jump"], [4, "na"], [24, "fall"]], tr: ["c", 0, -80, 90, 1.2, -.6] },
  fa: { air: 1, d: 37, land: 9, h: [[12, 16, 74, -95, 50, 13, 42, 25, .9]], k: [[0, "fa0"], [11, "fa1"], [28, "fall"]], tr: ["c", 6, -110, 104, -1.6, .7] },
  ba: { air: 1, d: 41, land: 11, h: [[7, 10, -84, -95, 44, 13, 145, 25, .95]], k: [[0, "jump"], [6, "ba"], [24, "fall"]], tr: ["l", -100, -112] },
  ua: { air: 1, d: 31, land: 8, h: [[7, 11, 14, -200, 54, 8, 82, 22, .9]], k: [[0, "jump"], [6, "ua"], [20, "fall"]], tr: ["c", 0, -120, 100, .2, -2.4] },
  dr: { air: 1, d: 44, land: 12, h: [[16, 18, 6, -4, 46, 14, 270, 20, .8]], k: [[0, "jump"], [15, "dr"], [32, "fall"]], tr: ["c", 0, -40, 66, .3, 2.8] },
  lat: { d: 55, h: [[20, 23, 80, -60, 50, 9, 40, 50, .5]], k: [[0, "crouch"], [19, "dt"], [36, "idle"]], tr: ["l", -40, 100], low: 1 },
  gua: { d: 49, one: 1, h: [[17, 19, 78, -50, 48, 7, 40, 50, .5], [17, 20, -78, -50, 48, 7, 140, 50, .5]], k: [[0, "crouch"], [16, "ds1"], [32, "crouch"]], tr: ["l2", -26, 110], low: 1 }, // levantarse pegando
  gr: { d: 32, grab: 1, h: [[7, 9, 66, -115, 40]], k: [[0, "hold"], [5, "reach"], [22, "idle"]] },
  // agarre en el aire: atrapa al que esquiva y al que ya viene golpeado. at = cuadro en que suelta, v = daño, ángulo, empuje, crecimiento
  ag: { air: 1, agrab: 1, d: 36, land: 13, h: [[6, 10, 54, -100, 46]], k: [[0, "jump"], [5, "agr"], [20, "fall"]] },
  af: { air: 1, thr: 1, d: 26, at: 7, v: [8, 32, 52, .8], k: [[0, "ahold"], [6, "push"], [18, "fall"]] },
  ab: { air: 1, thr: 1, d: 26, at: 9, v: [8, 148, 52, .8], k: [[0, "ahold"], [7, "ba"], [19, "fall"]] },
  au: { air: 1, thr: 1, d: 17, at: 7, v: [5, 88, 62, .22], k: [[0, "ahold"], [6, "us1"], [14, "fall"]] },
  ad: { air: 1, thr: 1, d: 17, at: 8, v: [6, 270, 78, .2], bnc: 1, k: [[0, "fa0"], [7, "slam"], [15, "fall"]] },
  tf: { thr: 1, d: 27, at: 13, v: [8, 40, 50, .7], k: [[0, "hold"], [11, "push"], [21, "idle"]] },
  tb: { thr: 1, d: 30, at: 20, v: [9, 140, 55, .72], k: [[0, "hold"], [6, "crouch"], [17, "ba"], [26, "idle"]] },
  tu: { thr: 1, d: 39, at: 18, v: [7, 90, 60, .7], k: [[0, "crouch"], [15, "us1"], [29, "idle"]] },
  td: { thr: 1, d: 39, at: 18, v: [5, 72, 58, .42], k: [[0, "fa0"], [16, "fa1"], [29, "idle"]] }
};
/* especiales (B). on(f, t, o) corre en cada cuadro */
/* golpes propios de cada uno; lo que no esté aquí usa M. jc = se cancela con salto si conecta, one = una sola zona pega */
M.ut.jc = M.dt.jc = 1;
const HD = f => f.id === "rainn" ? 112 : 80; // a qué distancia sostiene al agarrado
function smashOn(f, t) { const m = f.mv, h0 = m.h[0][0]; if (t === 3) sfx.lock(); if (t === m.ch && f.charge >= 1) { sfx.lock(); hype(.2); }
  if (t === h0 - 4) sfx.swing(); if (t === h0) for (const c of m.cf) for (let i = 0; i < 7; i++) fx.push({ k: "s", x: f.x + c[0] * f.dir + rnd(-20, 20), y: f.y + c[1] + rnd(-20, 20), vx: rnd(-5, 5), vy: rnd(-5, 5), l: 1, d: .06, c: i % 2 ? "#dfeaff" : "#fff", r: rnd(5, 10) }); }
/* explosión: el daño va en el golpe; aquí el dibujo, el sonido y secar los charcos */
function evap(f, x, y, r) { for (const e of ent) if (e.k === "pud" && e.own !== f && !e.dead && Math.abs(e.x - x) < r + 60 && Math.abs(e.y - y) < r + 70) { e.dead = 1; for (let i = 0; i < 9; i++) fx.push({ k: "smk", x: e.x + rnd(-70, 70), y: e.y - rnd(0, 30), vx: 0, vy: -2, l: 1, d: .03, r: rnd(12, 24) }); } }
function blast(f, x, y, r) { ent.push({ k: "exp", own: f, x, y, r, t: 0 }); sfx.fire(); if (!calm) shake = Math.max(shake, 4 + r * .06); flame(x, y, 8, r * .6); evap(f, x, y, r); }
function boomOn(f, t) { const m = f.mv; if (t === m.ch && f.charge > 0 && tick % 3 === 0 || t > 2 && t < m.h[0][0] && tick % 3 === 0) for (const c of m.ex) flame(f.x + c[0] * f.dir * .5, f.y + c[1] * .8, 1, 12 + f.charge * 10); if (t === m.h[0][0]) for (const [x, y, r] of m.ex) blast(f, f.x + x * f.dir, f.y + y, r + f.charge * 24); }
const MV = { jd: { // luchador: pocos golpes, pesados, y los mejores agarres. Los cargados explotan
  j1: { d: 23, h: [[5, 6, 72, -130, 34, 2.5, 65, 14, .2]], k: [[0, "j0"], [4, "j1"], [14, "idle"]], tr: ["l", -130, 92], next: "j2" },
  j2: { d: 37, h: [[4, 5, 84, -122, 44, 6.7, 40, 46, .72]], k: [[0, "ko0"], [3, "lazo"], [22, "idle"]], tr: ["c", 0, -120, 100, .9, -.7] },
  ft: { d: 36, h: [[12, 14, 84, -108, 44, 13, 36, 22, .95]], k: [[0, "fs0"], [11, "da"], [25, "idle"]], tr: ["l", -110, 104], step: 7 },
  ut: { d: 34, h: [[6, 11, 18, -186, 58, 9, 86, 38, .72]], k: [[0, "crouch"], [5, "head"], [21, "idle"]], tr: ["c", 0, -130, 84, .5, -2.2], jc: 1 },
  da: { d: 41, one: 1, h: [[8, 11, 74, -96, 48, 13, 40, 50, .7], [12, 15, 74, -96, 44, 9, 50, 50, .6]], k: [[0, "crouch"], [7, "dk"], [25, "crouch"], [34, "idle"]], tr: ["l", -98, 112], slide: 17 }, // patada voladora
  na: { air: 1, d: 41, land: 11, one: 1, h: [[5, 6, 28, -72, 62, 13, 45, 28, .8], [7, 25, 28, -72, 58, 7, 50, 28, .7]], k: [[0, "jump"], [4, "splash"], [29, "fall"]], tr: ["c", 0, -80, 92, 1.2, -.6] },
  fa: { air: 1, d: 44, land: 14, one: 1, h: [[8, 10, 78, -92, 46, 13, 38, 28, .92], [11, 14, 74, -92, 42, 9, 42, 28, .8]], k: [[0, "tuck"], [7, "dk"], [29, "fall"]], tr: ["l", -92, 116] },
  fs: { d: 51, ch: 12, one: 1, ex: [[126, -112, 78]], heavy: 1, h: [[16, 18, 124, -112, 68, 20, 38, 28, .84]], k: [[0, "ko0"], [15, "ko1"], [38, "idle"]], step: 8, on: boomOn },
  us: { d: 47, ch: 10, one: 1, ex: [[10, -240, 80]], heavy: 1, h: [[13, 18, 10, -232, 76, 17, 88, 32, .92]], k: [[0, "crouch"], [12, "lift"], [36, "idle"]], on: boomOn },
  ds: { d: 57, ch: 10, one: 1, ex: [[108, -40, 66], [-108, -40, 66]], heavy: 1, low: 1, h: [[18, 20, 104, -44, 60, 17, 34, 32, .88], [18, 20, -104, -44, 60, 17, 146, 32, .88]], k: [[0, "lift"], [17, "slam"], [40, "crouch"]], on: boomOn },
  gr: { d: 37, grab: 1, h: [[7, 9, 92, -112, 52]], k: [[0, "hold"], [5, "reach"], [24, "idle"]] },
  ag: { air: 1, agrab: 1, d: 34, land: 12, h: [[5, 10, 68, -100, 54]], k: [[0, "jump"], [4, "agr"], [19, "fall"]] },
  tf: { thr: 1, tn: "tf", bl: 58, d: 45, at: 22, v: [12, 38, 54, .72], k: [[0, "lift"], [20, "slam"], [34, "idle"]] },
  tb: { thr: 1, tn: "tb", bl: 66, d: 51, at: 28, v: [14, 140, 58, .74], k: [[0, "hold"], [11, "sup"], [40, "idle"]] }, // suplex
  tu: { thr: 1, tn: "tu", bl: 62, d: 55, at: 27, v: [12, 90, 66, .72], k: [[0, "crouch"], [22, "lift"], [43, "idle"]] },
  td: { thr: 1, tn: "td", d: 35, at: 22, v: [9, 76, 62, .32], k: [[0, "lift"], [19, "slam"], [30, "idle"]] },
  af: { air: 1, thr: 1, tn: "af", bl: 52, d: 27, at: 8, v: [10, 34, 54, .84], k: [[0, "ahold"], [7, "push"], [19, "fall"]] },
  ab: { air: 1, thr: 1, tn: "ab", bl: 52, d: 28, at: 10, v: [10, 146, 54, .84], k: [[0, "ahold"], [6, "sup"], [20, "fall"]] },
  au: { air: 1, thr: 1, tn: "au", d: 17, at: 7, v: [6, 88, 62, .22], k: [[0, "ahold"], [6, "lift"], [14, "fall"]] },
  ad: { air: 1, thr: 1, tn: "ad", d: 17, at: 8, v: [8, 270, 78, .2], bnc: 1, k: [[0, "lift"], [7, "slam"], [15, "fall"]] }
}, rainn: { // cortos, rápidos y con patadas: todo está hecho para seguir el combo
  j1: { d: 19, h: [[2, 3, 62, -130, 32, 2.2, 65, 12, .18]], k: [[0, "j0"], [1, "j1"], [10, "idle"]], tr: ["l", -130, 78], next: "j2" },
  j2: { d: 21, h: [[2, 3, 62, -128, 32, 1.7, 65, 14, .18]], k: [[0, "c0"], [1, "hook"], [11, "idle"]], tr: ["c", 0, -120, 74, .8, -.5], next: "j3" },
  j3: { d: 33, h: [[3, 4, 78, -112, 38, 4, 42, 44, .66]], k: [[0, "k0"], [2, "k1"], [19, "idle"]], tr: ["c", 0, -95, 92, 1.2, -.5] },
  ft: { d: 25, h: [[5, 7, 84, -98, 38, 7, 38, 20, .9]], k: [[0, "k0"], [4, "ft"], [16, "idle"]], tr: ["c", 0, -90, 96, .9, -.4] },
  ut: { d: 29, h: [[5, 11, 26, -190, 52, 5.5, 88, 34, .62]], k: [[0, "crouch"], [4, "u1"], [19, "idle"]], tr: ["c", 0, -120, 94, .6, -1.9], jc: 1 },
  dt: { d: 27, h: [[5, 7, 80, -22, 36, 7, 80, 32, .5]], k: [[0, "crouch"], [4, "dt"], [17, "crouch"]], tr: ["l", -18, 96], low: 1, jc: 1 },
  da: { d: 41, one: 1, roll: 1, h: [[5, 8, 34, -62, 50, 11, 80, 54, .34], [9, 12, 34, -62, 46, 9, 80, 54, .34]], k: [[0, "tuck"], [20, "crouch"], [32, "idle"]], slide: 15, low: 1 }, // vuelta hacia adelante
  // cj + cjh = si conecta la tercera, puedes saltar de una para seguir. go = no pierde la inercia: cada patada lo empuja hacia adelante (mínimo esa velocidad) y se lleva al rival, también fuera del borde. Con la dirección contraria frenas
  // tres patadas: pam, pam… PAM. Las dos primeras (2 al final) arrastran al rival con rainn y la tercera lo lanza
  /* cargados: la mira marca el punto (siempre derecha y quieta), el círculo se cierra mientras cargas y al soltar cae ahí un puño de nube.
     cf = puños: [x, y, ángulo en pantalla, radio, x de salida, y de salida]. Los agarres usan la misma idea con una mano de nube: mira en h[0] */
  fs: { d: 47, ch: 10, one: 1, heavy: 1, h: [[15, 17, 152, -118, 52, 17.7, 38, 25, 1], [15, 17, 78, -114, 44, 14.6, 40, 25, .95]], k: [[0, "aim"], [11, "fs1"], [35, "idle"]], cf: [[152, -118, 0, 44, 60, -118]], on: smashOn },
  us: { d: 39, ch: 5, one: 1, heavy: 1, h: [[9, 12, 14, -252, 64, 14, 88, 30, .95], [9, 12, 26, -140, 46, 12, 86, 30, .9]], k: [[0, "aimu"], [7, "us1"], [28, "idle"]], cf: [[14, -256, -90, 44, 14, -170]], on: smashOn },
  ds: { d: 44, ch: 5, one: 1, heavy: 1, low: 1, h: [[8, 10, 100, -42, 50, 12, 30, 30, .85], [8, 10, -100, -42, 50, 12, 150, 30, .85]], k: [[0, "aimd"], [6, "ds1"], [31, "crouch"]], cf: [[104, -42, 0, 36, 30, -60], [-104, -42, 180, 36, -30, -60]], on: smashOn },
  // agarre de cadena: tet = desde dónde sale la mano; avanza hasta h[2]. De cerca es igual de rápido; fallarlo cuesta más
  gr: { d: 46, grab: 1, tet: 60, h: [[12, 17, 200, -112, 42]], k: [[0, "hold"], [9, "reach"], [32, "hold"], [39, "idle"]] },
  ag: { air: 1, agrab: 1, tet: 50, d: 41, land: 14, h: [[6, 13, 130, -102, 44]], k: [[0, "jump"], [5, "agr"], [27, "fall"]] },
  na: { air: 1, d: 33, land: 7, cj: 1, cjh: 2, go: { 4: 6.5, 11: 8, 20: 10 }, h: [[5, 6, 46, -88, 54, 3, 70, 26, 0, 2], [12, 13, 60, -96, 48, 3, 70, 26, 0, 2], [21, 24, 66, -104, 54, 7, 56, 40, .78]], k: [[0, "nk0"], [4, "nk1"], [8, "nk0"], [11, "nk2"], [15, "nk3"], [20, "nk4"], [30, "fall"]],
    on(f, t) { const n = [5, 12, 21].indexOf(t); if (n < 0) return; if (n) sfx.swing(); push("arc", 0, 0, { tr: [["l", -92, 88], ["c", 0, -90, 82, .7, -.6], ["c", 0, -92, 104, 1.3, -.9]][n], dir: f.dir, f, c: CH[f.id].color, d: n > 1 ? .09 : .16 }); } },
  fa: { air: 1, d: 59, land: 17, one: 1, h: [[16, 18, 66, -62, 26, 14, 270, 34, .72, 1], [16, 21, 50, -104, 46, 12, 42, 24, .8]], k: [[0, "sp0"], [15, "sp1"], [38, "fall"]], tr: ["c", 6, -110, 98, -2.1, .9] }, // solo el puño clava: a tiempo y con el rival a tu altura o más abajo
  ba: { air: 1, d: 33, land: 6, one: 1, h: [[6, 7, -80, -95, 43, 10.5, 145, 24, .92], [8, 10, -78, -95, 40, 7, 145, 24, .85]], k: [[0, "jump"], [5, "ba"], [19, "fall"]], tr: ["l", -100, -106] },
  ua: { air: 1, d: 30, land: 6, h: [[4, 7, 14, -192, 54, 7, 82, 26, .62]], k: [[0, "jump"], [3, "uk"], [17, "fall"]], tr: ["c", 0, -120, 94, .4, -2.4] }
} };
const mo = (f, k) => MV[f.id][k] || M[k];
/* la gota de rainn: K la saca, K otra vez la tira. Donde caiga deja un charco */
const GOTA = 300, PUDL = 190, PUDW = 82, puds = f => ent.filter(e => e.k === "pud" && e.own === f && !e.dead);
function puddle(f, x, gr) { const L = puds(f), p = PL[gr]; if (L.length > 1) L[0].t = Math.max(L[0].t, PUDL - 8); ent.push({ k: "pud", own: f, x: clamp(x, p.a + 40, p.b - 40), y: p.y, gr, t: 0, w: PUDW }); push("ring", x, p.y - 4, { c: "#aee2ff", r: 80, flat: 1 }); spark(x, p.y - 8, "#7fd0ff", 14, 9); }
function dropGota(f) { if (f.gota) { f.gota = 0; spark(f.x + f.dir * 40, f.y - 110, "#7fd0ff", 14, 8); } }
const GT = { sp: 1, d: 27, k: [[0, "j0"], [7, "push"], [18, "idle"]], on(f, t) { if (t !== 8) return; sfx.water(); f.gota = 0; const [x, y] = f.aim, dn = y > 0, up = y < 0; if (x) f.dir = x;
  ent.push({ k: "gota", own: f, x: f.x + (dn || up ? f.dir * 26 : f.dir * 52), y: f.y - (dn ? 60 : 125), vx: dn ? f.dir * 3 : up ? 0 : f.dir * 16, vy: dn ? 16 : up ? -21 : -3, dn, t: 0, dir: f.dir }); } };
for (const k of ["tf", "tb", "tu", "td", "af", "ab", "au", "ad"]) M[k].tn = k;
const lift = (f, v) => { f.vy = v; ungr(f); };
const SP = {
  rainn: {
    n: { name: "Gota", d: 21, k: [[0, "pray"], [9, "hold"]], on(f, t) { if (t === 8) { f.gota = GOTA; sfx.water(); spark(f.x + f.dir * 50, f.y - 120, "#aee2ff", 8, 5); } } },
    // dispara el chorro hacia atrás y sale de espalda contra el rival. Mantén K para cargar: más lejos y más duro. El agua solo empuja
    s: { name: "Empujón de lluvia", d: 52, cj: 1, ch: 8, chk: "b", chf: 40, rev: [4, 40], h: [[9, 33, 44, -98, 52, 9, 74, 52, .42]], k: [[0, "crouch"], [4, "back"], [38, "idle"]], once: "side", on(f, t, o) {
      const c = f.charge, end = 22 + Math.round(c * 10), hx = f.x - f.dir * 58, hy = f.y - 118;
      if (t < 9) { f.vx *= .7; f.vy = Math.min(f.vy, c ? 4 : 1.5); if (c && tick % 3 === 0) fx.push({ k: "s", x: hx, y: hy, vx: -f.dir * rnd(1, 5), vy: rnd(-3, 1), l: 1, d: .07, c: "#aee2ff", r: 3 + c * 6 }); return; }
      if (t === 9) { sfx.water(); if (c > .5) sfx.swing(); push("ring", hx, hy, { c: "#aee2ff", r: 50 + c * 60 }); }
      if (f.conn) { f.vx *= .6; return; } if (t >= end) { if (t < 34) f.t = 34; f.vx *= .84; return; }
      f.vx = f.dir * (21 + c * 9); f.vy = 0; const L = 190 + c * 90;
      for (let i = 0; i < 5; i++) fx.push({ k: "s", x: hx + rnd(-6, 6), y: hy + rnd(-10, 10), vx: -f.dir * rnd(.5, 1) * L / 9, vy: rnd(-2.4, 1.4), l: 1, d: .085, c: i % 3 ? "#7fd0ff" : "#fff", r: rnd(5, 10) });
      const dx = (o.x - f.x) * -f.dir; if (dx > 10 && dx < L + 40 && Math.abs(o.y - f.y) < 120 && canHit(o) && o.st !== "ledge") { o.vx = -f.dir * 15; if (air(o)) o.vy = Math.min(o.vy, 2); if (tick % 2) spark(o.x, o.y - 100, "#aee2ff", 3, 6); } } },
    u: { name: "La nube", d: 77, once: "nube", free: 1, k: [[0, "crouch"], [5, "cloud"]], on(f, t, o, I) { if (t < 7) { f.vx *= .7; f.vy = Math.min(f.vy, 1); if (t === 6) { sfx.jump(); sfx.water(); ent.push({ k: "nube", own: f, x: f.x, y: f.y - 262, t: 0, on: 1 }); } return; }
      lift(f, t < 65 ? -11.5 : -11.5 + (t - 65)); f.vx = clamp(f.vx + I.x * .7, -7, 7) * (Math.abs(I.x) > .2 ? 1 : .94);
      if (t > 13 && (I.p.d || f.buf && f.buf.k !== "b")) { set(f, "air", { vy: Math.max(f.vy, -5) }); f.ff = f.fft = 0; } } }, // se suelta con golpe, esquive, salto o abajo
    d: { name: "Gota pesada", d: 47, k: [[0, "sn0"], [8, "up"], [34, "idle"]], on(f, t, o, I) { if (t < 20) { f.vx *= .8; f.vy = Math.min(f.vy, 2); } if (t === 9 && !ent.some(e => e.k === "hvy" && e.own === f)) { sfx.jump(); const x = f.x + f.dir * (I.x * f.dir > .4 ? 330 : 180); let gr = -1; PL.forEach((p, i) => { if (x > p.a && x < p.b && p.y >= f.y - 8 && (gr < 0 || p.y < PL[gr].y)) gr = i; }); const y1 = gr < 0 ? OUT.bot : PL[gr].y; ent.push({ k: "hvy", own: f, x, y: (gr < 0 ? f.y : y1) - 780, y1, gr, t: 0 }); } } }
  },
  jd: {
    n: { name: "Chasquido", d: 49, k: [[0, "sn0"], [11, "sn1"], [34, "jd"]], on(f, t) { if (t === 12) { sfx.snap(); ent.push({ k: "boom", own: f, x: f.x + f.dir * 235, y: f.y - 95, dir: f.dir, t: 0 }); } } },
    s: { name: "Agarrón", d: 57, grab: 1, gair: 1, to: () => ROPE, h: [[16, 32, 60, -108, 48]], k: [[0, "crouch"], [14, "reach"], [38, "idle"]], once: "side", on(f, t) { if (t < 16) { f.vx *= .7; f.vy = Math.min(f.vy, 1.5); } else if (t < 33) { f.vx = f.dir * 16; f.vy = 0; if (t % 2) flame(f.x - f.dir * 20, f.y - 20, 2, 18); } else f.vx *= .8; if (t === 16) sfx.fire(); } },
    u: { name: "Agarre aéreo", d: 44, grab: 1, gair: 1, to: () => SLAM, h: [[11, 24, 26, -130, 62]], k: [[0, "u0"], [10, "lift"], [32, "help"]], help: 1, on(f, t, o, I) { if (t < 10) { f.vx *= .6; f.vy *= .3; } if (t === 10) { sfx.fire(); lift(f, -33); f.vx = I.x * 7; } if (t > 10 && t < 30) { flame(f.x, f.y, 3, 26); f.vx = clamp(f.vx + I.x * .5, -8, 8); } } },
    d: { name: "Contragolpe", d: 56, ctr: [5, 27], k: [[0, "guard"], [34, "jd"]], on(f, t) { f.vx *= .85; if (t < 27) f.vy = Math.min(f.vy, 2); if (t === 4) { sfx.lock(); push("ring", f.x, f.y - 100, { c: "#ff962e", r: 100, d: .06 }); f.flash = 4; } } }
  }
};
/* barra de fuego de JD: sube cuando pega y cuando le pegan. Llena, su B neutral es El Remate. La pierde al usarla o al salir del escenario */
function heatUp(f, v) { if (f.id !== "jd" || f.dead) return; const was = f.fire; f.fire = Math.min(100, f.fire + v); if (f.fire >= 100 && was < 100) { sfx.sup(); hype(.7); flame(f.x, f.y - 90, 26, 60); push("ring", f.x, f.y - 100, { c: "#ff962e", r: 150, d: .05 }); push("txt", f.x, f.y - 240, { s: "¡PRENDIDO!", c: "#ffcf4a", d: .02 }); } }
const KO = { name: "El Remate", sp: 1, d: 64, heavy: 1, h: [[15, 18, 84, -118, 52, 25, 42, 64, .92]], k: [[0, "ko0"], [14, "ko1"], [44, "idle"]], tr: ["c", 6, -118, 124, .9, -1], on(f, t) { if (t === 0) { f.fire = 0; sfx.sup(); push("ring", f.x, f.y - 110, { c: "#ffcf4a", r: 130, d: .05 }); } if (t < 14) { f.vx *= .7; f.vy = Math.min(f.vy, 1.5); flame(f.x - f.dir * 40, f.y - 110, 3, 22); } if (t === 13) f.vx = f.dir * 15; if (t === 15) blast(f, f.x + f.dir * 104, f.y - 116, 92); } };
const COUNTER = { name: "Contragolpe", sp: 1, cd: 1, d: 30, heavy: 1, h: [[3, 9, 80, -110, 78, 0, 42, 40, .74]], k: [[0, "ko0"], [2, "lazo"], [20, "idle"]], on(f, t) { f.vx *= .8; if (t === 1) f.vx = f.dir * 12; if (t === 3) blast(f, f.x + f.dir * 84, f.y - 110, 72); } };
/* agarrón: lo lanza contra unas cuerdas de fuego y al volver le da el lazo. Un golpe a tiempo (rw) lo hace durísimo; solo cuenta el primer toque */
const RT0 = 34, RW = [26, 34], ROPE = { name: "Cuerdas", sp: 1, rope: 1, d: 60, k: [[0, "hold"], [7, "push"], [20, "ko0"], [32, "lazo"], [48, "idle"]], on(f, t, o, I) {
  if (t === 0) { f.rp = 0; return; } const v = f.grab; if (t > RT0) return; if (!v || v.st !== "held") { f.grab = null; set(f, air(f) ? "air" : "idle"); return; }
  f.vx = f.vy = 0; f.buf = null; if (!f.rp && t > 8 && (I.p.a || I.p.b || I.p.g || I.p.h)) { f.rp = t; if (t >= RW[0]) sfx.lock(); }
  const e = q => q * (2 - q), dx = t < 7 ? 80 : t < 20 ? 80 + 200 * e((t - 7) / 13) : t < 23 ? 280 : 280 - 196 * ((t - 23) / 11) ** 1.4; v.x = f.x + f.dir * dx; v.y = f.y; v.gr = null; v.dir = -f.dir; if (t === 7) sfx.swing(); if (t === 20) { sfx.fire(); flame(v.x + f.dir * 30, v.y - 100, 10, 40); }
  if (t === RT0) { f.grab = null; set(v, "idle"); v.inv = 0; const ok = f.rp >= RW[0]; hurt(v, f, ok ? { mk: ROPE, dmg: 20, ang: 40, b: 50, g: .92, dir: f.dir, x: v.x, y: v.y - 120, heavy: 1 } : { mk: ROPE, dmg: 12, ang: 54, b: 56, g: .45, dir: f.dir, x: v.x, y: v.y - 120 }); if (ok) { blast(f, v.x, v.y - 118, 84); hype(.6); push("txt", f.x + f.dir * 40, f.y - 250, { s: "¡LAZO!", c: "#ffcf4a", d: .024 }); } } } };
/* agarre aéreo: se lo lleva y cae con él. Sin piso debajo lo saca hacia afuera y toma impulso para volver */
const SLAM = { name: "Martinete", sp: 1, slam: 1, d: 86, k: [[0, "lift"], [11, "slam"], [72, "crouch"]], on(f, t, o) {
  const v = f.grab; if (t > 59) return; if (!v || v.st !== "held") { f.grab = null; f.dive = 0; set(f, air(f) ? "air" : "idle"); return; } f.vx *= .9; f.buf = null; if (t < 11) { if (t === 1) ungr(f); f.vy = -13; }
  if (t === 11 && Math.abs(f.x) > EDGE + 8) { f.grab = null; set(v, "idle"); v.inv = 0; hurt(v, f, { mk: SLAM, dmg: 11, ang: 32, b: 46, g: .7, dir: Math.sign(f.x), x: v.x, y: v.y - 100, heavy: 1 }); blast(f, v.x, v.y - 100, 60); set(f, "air", { vy: -22, ff: 0 }); return; }
  if (t >= 11 && f.gr === null) { f.dive = 1; f.vy = 24; f.t = Math.min(f.t, 58); flame(f.x, f.y - 120, 2, 26); }
  v.x = f.x + f.dir * 46; v.y = f.y - (t < 11 ? 24 : 6); v.gr = null; v.dir = -f.dir;
  if (t >= 11 && f.gr !== null) { f.dive = 0; f.t = 60; f.grab = null; set(v, "idle"); v.inv = 0; hurt(v, f, { mk: SLAM, dmg: 14, ang: 74, b: 54, g: .7, dir: f.dir, x: v.x, y: v.y - 40, heavy: 1 }); blast(f, v.x, f.y - 30, 88); hype(.6); } } };
for (const c in SP) for (const k in SP[c]) Object.assign(SP[c][k], { sp: 1, h: SP[c][k].h || [] });

/* ───────── sonido sintetizado ───────── */
let ac, master, muted = store.get("pelea-mute") === "1", noise, seq = 0, seqAt = 0;
function audio() {
  if (ac) { ac.resume(); return; }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  ac = new A(); master = ac.createGain(); master.gain.value = muted ? 0 : .5; master.connect(ac.destination);
  noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
function env(v, dur, t) { const n = ac.createGain(); n.gain.setValueAtTime(v, t); n.gain.exponentialRampToValueAtTime(.001, t + dur); n.connect(master); return n; }
function nz(v, dur, f, f2, type = "bandpass", t = ac && ac.currentTime) { if (!ac) return; const s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = noise; b.type = type; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + dur); s.connect(b).connect(env(v, dur, t)); s.start(t, Math.random() * .5, dur); }
function osc(v, dur, f, f2, type = "sine", t = ac && ac.currentTime, lp) { if (!ac) return; const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur); let n = o; if (lp) { const b = ac.createBiquadFilter(); b.type = "lowpass"; b.frequency.value = lp; o.connect(b); n = b; } n.connect(env(v, dur, t)); o.start(t); o.stop(t + dur); }
const sfx = {
  swing() { nz(.22, .12, 900, 2600); }, hit() { nz(.8, .025, 5200, 2600); nz(.7, .08, 1700, 300); osc(.85, .13, 170, 52); },
  heavy() { nz(1, .03, 6000, 2200); nz(1, .22, 1400, 120, "lowpass"); osc(1, .4, 140, 30); osc(.25, .12, 700, 90, "square"); },
  block() { osc(.3, .1, 520, 300, "triangle"); nz(.25, .06, 3000, 1500); }, brk() { nz(.8, .4, 5000, 400); osc(.5, .4, 900, 80, "square"); },
  water() { nz(.45, .35, 500, 3200); osc(.25, .25, 300, 900); }, fire() { nz(.9, .5, 900, 140, "lowpass"); osc(.5, .4, 90, 40, "sawtooth", undefined, 300); },
  snap() { nz(.8, .035, 3600, 2400); osc(.25, .04, 1900, 1200, "square"); }, sup() { osc(.5, .7, 80, 640, "sawtooth", undefined, 1600); nz(.4, .7, 300, 6000); },
  jump() { osc(.18, .13, 220, 480, "triangle"); }, lock() { osc(.2, .07, 1300, 1300, "square"); osc(.2, .1, 1750, 1750, "square", ac && ac.currentTime + .09); }, out() { nz(1, .9, 3000, 60, "lowpass"); osc(1, .8, 260, 28, "sawtooth", undefined, 700); osc(.6, 1, 70, 30); },
  crowd(v) { if (!ac) return; const t = ac.currentTime; nz(.16 * v, 1.3, 900, 620, "bandpass", t); nz(.1 * v, 1.1, 1700, 1100, "bandpass", t + .05); for (let i = 0; i < 7; i++) { const f = rnd(150, 330); osc(.022 * v, rnd(.7, 1.3), f, f * rnd(1.05, 1.3), "sawtooth", t + rnd(0, .1), 900); } },
  thunder() { nz(.4, 2.2, 260, 45, "lowpass"); osc(.2, 1.6, 60, 28); }, parry() { osc(.4, .3, 2100, 2050); osc(.3, .4, 3150, 3100); nz(.4, .05, 5000, 4000); }, bell() { osc(.35, .8, 660, 655); osc(.2, .8, 1320, 1310); }
};
function music() {
  if (!ac || muted || mode !== "fight" || paused) { seqAt = 0; return; }
  if (!seqAt) seqAt = ac.currentTime + .05;
  while (seqAt < ac.currentTime + .15) {
    const i = seq % 16, bar = (seq >> 4) % 4, root = [55, 55, 43.65, 49][bar], t = seqAt;
    if (i % 8 === 0 || i === 10) osc(.42, .16, 130, 42, "sine", t);
    if (i % 8 === 4) nz(.22, .13, 1800, 900, "bandpass", t);
    if (i % 2 === 0) nz(.06, .035, 8000, 7000, "highpass", t);
    if ([0, 3, 6, 8, 11, 14].includes(i)) osc(.2, .15, root * (i === 14 ? 1.5 : 1), root * (i === 14 ? 1.5 : 1), "sawtooth", t, 420);
    if (bar % 2 === 1 && [0, 3, 6, 10].includes(i)) { const f = root * [8, 9.51, 12, 8][[0, 3, 6, 10].indexOf(i)]; osc(.045, .2, f, f, "square", t, 1800); }
    if (hot() && i % 2 === 1) { const f = root * 8 * [1, 1.189, 1.498, 2][(i >> 1) % 4]; osc(.028, .11, f, f, "square", t, 2600); } if (hot() && i % 4 === 2) nz(.09, .05, 9000, 6000, "highpass", t); // última vida o mucho %: la música sube
    seq++; seqAt += 60 / 148 / 4;
  }
}

/* ───────── dibujo anime: tinta + 3 tonos ───────── */
const pt = (p, L, a) => [p[0] + L * Math.sin(a * D), p[1] + L * Math.cos(a * D)];
function seg(p, a, b, wa, wb) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; p.moveTo(a[0] + nx * wa, a[1] + ny * wa); p.lineTo(b[0] + nx * wb, b[1] + ny * wb); p.lineTo(b[0] - nx * wb, b[1] - ny * wb); p.lineTo(a[0] - nx * wa, a[1] - ny * wa); p.closePath(); }
function dot(p, c, r) { p.moveTo(c[0] + r, c[1]); p.arc(c[0], c[1], r, 0, 7, true); p.closePath(); }
function limb(a, b, c, wa, wb, wc, flat) { const p = new Path2D(); seg(p, a, b, wa, wb); seg(p, b, c, wb, wc); dot(p, a, wa); dot(p, b, wb); if (!flat) dot(p, c, wc); return p; }
function cel(c, p, t, ink, lw = 6) {
  c.lineJoin = "round"; c.lineWidth = lw; c.strokeStyle = ink; c.stroke(p); c.fillStyle = t[2]; c.fill(p);
  c.save(); c.clip(p); c.translate(2.6, .6); c.fillStyle = t[1]; c.fill(p); c.translate(5, -2.5); c.fillStyle = t[0]; c.fill(p); c.restore();
}
function line(c, col, w, ...q) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.beginPath(); c.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.stroke(); }

function head(c, id, pal, o = {}) { // centro de la cabeza en 0,0 mirando a la derecha
  const sw = o.sway || 0, hurt = o.hurt, p = new Path2D();
  if (id === "rainn") {
    const h = new Path2D(); [[-17, 3, 8], [-21, 10, 7], [-15, 15, 8], [-22, 18, 6], [-12, 8, 9]].forEach(q => dot(h, [q[0] - sw * .3, q[1]], q[2])); cel(c, h, pal.hair, pal.ink);
    const k = new Path2D(`M-17 -8 Q${-34 - sw} ${-8 + Math.abs(sw) * .2} ${-42 - sw * 1.6} ${8 - sw * .6} L${-34 - sw} ${14 - sw * .4} Q-24 4 -15 0Z`); cel(c, k, pal.wrap, pal.ink, 5);
  } else {
    const h = new Path2D(`M-14 10 L${-27 - sw} 12 L-20 2 L${-33 - sw} -4 L-21 -11 L${-31 - sw} -24 L-14 -23 L${-15 - sw} -38 L0 -28 L${10 - sw} -41 L14 -26 L24 -30 L19 -8Z`); cel(c, h, pal.hair, pal.ink);
  }
  p.addPath(new Path2D("M-13 -10 L17 -12 Q20 -4 19 0 L24 6 L18 9 L18 16 Q14 25 6 24 Q-6 20 -12 10Z")); cel(c, p, pal.skin, pal.ink, 5);
  const e = new Path2D(); dot(e, [-9, 3], 5.5); cel(c, e, pal.skin, pal.ink, 3);
  if (id === "rainn") {
    c.fillStyle = "#fff"; c.fillRect(-11, 7, 4, 4);
    line(c, pal.ink, 3, 9, 12.5, 18, 11.5); line(c, pal.ink, 2, 11, 22, 15, 20);
    if (hurt) { c.fillStyle = pal.ink; c.beginPath(); c.ellipse(13, 17, 3.5, 3, 0, 0, 7); c.fill(); } else if (o.mad) { const m = new Path2D("M8 14.5 L18 13.5 L17 19 L9 19.5Z"); c.fillStyle = "#fff"; c.fill(m); c.strokeStyle = pal.ink; c.lineWidth = 1.8; c.stroke(m); line(c, pal.ink, 1.2, 9, 17, 17, 16.4); } else line(c, pal.ink, 1.6, 11, 16.5, 17, 15.5);
    const w = new Path2D("M-20 1 Q-27 -34 3 -33 Q25 -31 21 -8 Q2 -12 -20 1Z"); cel(c, w, pal.wrap, pal.ink, 5);
    line(c, pal.wrap[1], 2, -17, -7, 2, -18, 20, -15); line(c, pal.wrap[1], 2, -15, -17, 0, -25, 14, -24);
    const gl = new Path2D("M-6 -5 L21 -8 Q24 0 17 4 Q8 5 5 0 L-6 -1Z"); c.fillStyle = "#08070c"; c.strokeStyle = pal.ink; c.lineWidth = 2; c.stroke(gl); c.fill(gl); line(c, "#fff", 2, 10, -4, 17, -5);
  } else {
    const f = new Path2D("M-13 -4 L-14 -22 L16 -22 L18 -9 L11 -13 L7 -7 L1 -14 L-4 -6Z"); c.fillStyle = pal.hair[0]; c.fill(f);
    if (!o.blink) { c.fillStyle = "#fff"; c.beginPath(); c.moveTo(6, -2); c.lineTo(18, -4); c.lineTo(17, 2); c.lineTo(9, 2); c.fill();
    c.fillStyle = pal.band; c.beginPath(); c.arc(14, -1, 2.6, 0, 7); c.fill(); } line(c, pal.ink, 3.4, 4, -5, 18, -5.5); if (hurt) line(c, pal.ink, 2, 7, 1, 17, -1);
    const m = new Path2D(hurt || o.mad ? "M5 11 L18 9 L17 20 L8 20Z" : "M4 11 Q12 14 18 10 Q16 19 8 17Z"); c.fillStyle = "#fff"; c.fill(m); c.strokeStyle = pal.ink; c.lineWidth = 2; c.stroke(m);
    line(c, pal.ink, 1.4, 6, 14.5, 17, 13);
  }
}
/* devuelve la posición de las manos y el pie de adelante (para efectos) */
function body(c, id, q, pal, o = {}) {
  const C = CH[id], hip = [0, 0], T = 47, S = 48;
  const kF = pt([6, 0], T, q[6]), fF = pt(kF, S, q[7]), kB = pt([-5, 0], T, q[8]), fB = pt(kB, S, q[9]);
  const low = Math.max(fF[1], fB[1]) + 11, flat = clamp(-q[10] / 90, 0, 1), hk = o.hk || 0, hy = -(low * (1 - flat) + 20 * flat) * (1 - hk) - 104 * hk, rot = q[10] + (o.spin || 0);
  c.save(); if (o.ball) { c.translate(0, -72); c.rotate(rot * D); c.translate(-34, 14); } else { c.translate(0, hy); c.rotate(rot * D); } // hecho bolita: gira sobre su centro
  const ln = q[0] * D, sh = [54 * Math.sin(ln), -54 * Math.cos(ln)], sF = [sh[0] + 7, sh[1] + 2], sB = [sh[0] - 9, sh[1] + 1];
  const eF = pt(sF, 33, q[2]), hF = pt(eF, 32, q[3]), eB = pt(sB, 33, q[4]), hB = pt(eB, 32, q[5]);
  const arm = (s, e, h, a, red) => {
    const w = pt(h, -3, a); cel(c, limb(s, e, w, 12, 10, 8.5, 1), pal.top, pal.ink);
    if (red) line(c, pal.band, 4, ...pt([h[0], h[1]], -4, a).map((v, i) => v + (i ? -Math.sin(a * D) : Math.cos(a * D)) * -7), ...pt([h[0], h[1]], -4, a).map((v, i) => v + (i ? -Math.sin(a * D) : Math.cos(a * D)) * 7));
    const f = new Path2D(), k = pt(h, 5, a); dot(f, k, 9.5); cel(c, f, pal.skin, pal.ink, 5); const t = pt(k, 5, a + 60); line(c, pal.ink, 1.8, k[0], k[1], t[0], t[1]);
  };
  const leg = (h, k, f, a) => {
    c.save(); c.translate(f[0], f[1]); c.rotate(-clamp(a, -70, 110) * D * (Math.abs(a) > 55 ? .85 : .35));
    cel(c, new Path2D("M-10 -8 L8 -9 Q26 0 25 8 Q24 11 20 11 L-10 11 Q-13 2 -10 -8Z"), pal.shoe, pal.ink, 5); c.restore();
    cel(c, limb(h, k, pt(f, -1, a), 15, 15, C.hem, 1), pal.leg, pal.ink);
    line(c, pal.leg[2], 1.4, k[0] - 3, k[1] + 4, (k[0] + f[0]) / 2 - 5, (k[1] + f[1]) / 2 + 6);
  };
  arm(sB, eB, hB, q[5]); leg([-5, 0], kB, fB, q[9]); leg([6, 0], kF, fF, q[7]);
  c.save(); c.rotate(ln);
  cel(c, new Path2D("M-5 -56 L-5 -72 L8 -72 L8 -56Z"), pal.skin, pal.ink, 5);
  cel(c, new Path2D("M-16 6 L-18 -20 Q-24 -44 -17 -58 Q-8 -65 0 -62 Q14 -64 20 -54 Q25 -40 18 -18 L17 6Z"), pal.top, pal.ink);
  if (id === "rainn") {
    c.fillStyle = pal.ink; c.fillRect(-17, -1, 35, 8); const b = new Path2D(); dot(b, [10, 3], 6.5); c.fillStyle = pal.x; c.fill(b); c.strokeStyle = pal.ink; c.lineWidth = 2; c.stroke(b);
    line(c, pal.top[1], 2.2, 11, -60, 13, -38); [[-54], [-47], [-41]].forEach(y => { c.fillStyle = "#fff"; c.fillRect(14, +y, 2.5, 2.5); }); line(c, pal.top[1], 2, -12, -14, 0, -10); line(c, pal.top[1], 2, 16, -22, 6, -16);
  } else {
    const v = new Path2D("M2 -63 L18 -56 L14 -24Z"); c.fillStyle = pal.skin[0]; c.fill(v); c.strokeStyle = pal.ink; c.lineWidth = 2.5; c.stroke(v); line(c, pal.skin[1], 2, 9, -48, 16, -46);
    line(c, pal.x, 2, 14, -24, 13, 5); line(c, pal.x, 1.6, -14, -34, -4, -31);
  }
  c.translate(3, -84); c.rotate(q[1] * D); head(c, id, pal, o); c.restore();
  arm(sF, eF, hF, q[3], id === "rainn");
  c.restore();
  const r = rot * D, tr = v => [v[0] * Math.cos(r) - v[1] * Math.sin(r), v[0] * Math.sin(r) + v[1] * Math.cos(r) + hy];
  return { hF: tr(hF), hB: tr(hB), fF: tr(fF) };
}

function layer(w, h, f) { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); return c; }
let R = 7; const sr = () => (R = (R * 16807) % 2147483647) / 2147483647;
const SKY = layer(1500, 1100, (c, w, h) => {
  const s = c.createLinearGradient(0, 0, 0, h); [[0, "#1d1750"], [.42, "#5a2c8c"], [.68, "#d2457f"], [.86, "#ff9a62"], [1, "#ffc98a"]].forEach(a => s.addColorStop(...a)); c.fillStyle = s; c.fillRect(0, 0, w, h);
  const cloud = (x, y, k, a, b) => { [[b, 9], [a, 0]].forEach(([col, dy]) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 7; i++) c.ellipse(x + (i - 3) * 46 * k, y + dy - Math.sin(i / 6 * Math.PI) * 30 * k, 52 * k, 26 * k, 0, 0, 7); c.fill(); }); };
  cloud(330, 520, 1.5, "#7c3f9e", "#e2608f"); cloud(1120, 420, 1.8, "#6a3799", "#c9528f"); cloud(740, 700, 1.4, "#e0628a", "#ffb27a"); cloud(1330, 760, 1.2, "#ea6f86", "#ffc38c"); cloud(130, 790, 1.1, "#ea6f86", "#ffc38c");
  [["#7a3f86", 250, 60, 90], ["#3c2464", 170, 50, 80]].forEach(([col, H, a, b], k) => { for (let x = -20; x < w;) { const bw = a + sr() * (b - a), bh = H * (.35 + sr() * .85); c.fillStyle = col; c.fillRect(x, h - bh, bw, bh); if (sr() > .6) c.fillRect(x + bw / 2 - 2, h - bh - 36, 4, 36); c.fillStyle = k ? "#ffd39a" : "#ff9f9a"; for (let y = h - bh + 12; y < h; y += 16) for (let q = x + 8; q < x + bw - 10; q += 14) if (sr() > .66) c.fillRect(q, y, 6, 8); x += bw + 3; } });
});
/* escenario blanco de práctica, sin decoración: es el que se usa mientras definimos la línea visual. El de la ciudad sigue abajo: se ve con ?ciudad */
const PLAIN = !location.search.includes("ciudad"), MUSIC = false; // sin música por ahora
document.documentElement.classList.toggle("plain", PLAIN);
const INW = { "#fff": "#8b95aa", "#aee2ff": "#4fb0f2", "#7fd0ff": "#3aa0ee", "#dfeaff": "#9fb4dc", "#ffd9cf": "#b9bfcc" }, onW = c => PLAIN && INW[c] || c; // lo blanco no se vería sobre blanco
let PAPEL, LOSA;
function hacePapel() { const R = i => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
  PAPEL = layer(512, 512, k => { const im = k.createImageData(512, 512), n = new Float32Array(512 * 512); for (const [z, a] of [[4, 5], [8, 4], [64, 3], [170.67, 2]]) { const m = Math.round(512 / z), t = Array.from({ length: m * m }, () => Math.random() - .5); for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) { const fx = x / 512 * m, fy = y / 512 * m, i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, i1 = (i + 1) % m, j1 = (j + 1) % m, U = u * u * (3 - 2 * u), V = v * v * (3 - 2 * v); n[y * 512 + x] += a * ((t[j * m + i] * (1 - U) + t[j * m + i1] * U) * (1 - V) + (t[j1 * m + i] * (1 - U) + t[j1 * m + i1] * U) * V); } }
    for (let i = 0; i < n.length; i++) { im.data[i * 4] = 251 + n[i]; im.data[i * 4 + 1] = 248 + n[i]; im.data[i * 4 + 2] = 241 + n[i]; im.data[i * 4 + 3] = 255; } k.putImageData(im, 0, 0); });
  const brocha = (k, x, y, w, h, c, a, s) => { for (let j = 0; j < 9; j++) { k.fillStyle = c; k.globalAlpha = a * (.5 + R(s + j) * .8); const q = y + h * j / 9; k.beginPath(); k.moveTo(x + R(s + j * 3) * 16 - 4, q); for (let i = 0; i <= 20; i++) k.lineTo(x + w * i / 20 + (i === 20 ? R(s + j * 5) * 22 - 16 : 0), q + (R(s + i * 7 + j) - .5) * 3); for (let i = 20; i >= 0; i--) k.lineTo(x + w * i / 20, q + h / 9 * 1.5 + (R(s + i * 11 + j) - .5) * 4); k.fill(); } k.globalAlpha = 1; };
  LOSA = [layer(1360, 260, k => { k.translate(60, 40); brocha(k, 0, 0, 1240, 54, "#77809c", .30, 1); k.save(); k.beginPath(); k.moveTo(0, 50); k.lineTo(1240, 50); k.lineTo(1186, 150); k.lineTo(54, 150); k.fill; k.clip(); brocha(k, 0, 50, 1240, 100, "#4d5578", .36, 40); k.restore(); k.globalAlpha = .75; k.strokeStyle = "#39406a"; k.lineWidth = 3; k.beginPath(); k.moveTo(-6, 0); for (let i = 1; i <= 40; i++) k.lineTo(-6 + 1252 * i / 40, (R(i * 3) - .5) * 2.4); k.stroke(); })]
    .concat([1, 2, 3].map(q => layer(330, 60, k => { k.translate(25, 14); brocha(k, 0, 0, 280, 22, "#5b6488", .36, q * 90); k.globalAlpha = .75; k.strokeStyle = "#39406a"; k.lineWidth = 3; k.beginPath(); k.moveTo(-3, 0); for (let i = 1; i <= 12; i++) k.lineTo(-3 + 286 * i / 12, (R(i * 5 + q) - .5) * 2.2); k.stroke(); }))); }
function plainBack() { if (G3D()) { if (!PAPEL) hacePapel(); const z = 1.2; for (let x = 0; x < CW; x += 512 * z) for (let y = 0; y < CHh; y += 512 * z) g.drawImage(PAPEL, x, y, 512 * z + 1, 512 * z + 1); return; } const s = g.createLinearGradient(0, 0, 0, CHh); s.addColorStop(0, "#fbfcfd"); s.addColorStop(1, "#e6e9ee"); g.fillStyle = s; g.fillRect(0, 0, CW, CHh); }
function plainStage() {
  if (G3D()) { g.drawImage(LOSA[0], -EDGE - 60, -40); PL.forEach((p, i) => i && g.drawImage(LOSA[i], p.a - 25, p.y + LIFE.dip[i] - 14)); return; }
  const poly = (col, ...q) => { g.fillStyle = col; g.beginPath(); q.forEach((v, i) => i % 2 || g.lineTo(v, q[i + 1])); g.closePath(); g.fill(); }, L = "#aab1bf";
  poly(L, -EDGE - 3, -3, EDGE + 3, -3, EDGE + 3, 55, EDGE - 53, 153, -EDGE + 53, 153, -EDGE - 3, 55); poly("#dfe3ea", -EDGE, 0, EDGE, 0, EDGE, 54, EDGE - 54, 150, -EDGE + 54, 150, -EDGE, 54); poly("#cdd2dc", -EDGE, 54, EDGE, 54, EDGE - 54, 150, -EDGE + 54, 150); poly("#fff", -EDGE, 0, EDGE, 0, EDGE, 14, -EDGE, 14);
  PL.forEach((p, i) => { if (!i) return; const y = p.y + LIFE.dip[i], w = p.b - p.a; g.fillStyle = L; g.fillRect(p.a - 3, y - 3, w + 6, 26); g.fillStyle = "#cdd2dc"; g.fillRect(p.a, y, w, 20); g.fillStyle = "#fff"; g.fillRect(p.a, y, w, 9); });
}
/* ───────── escenario: losa de concreto flotando sobre la ciudad ───────── */
const EDGE = 620, THICK = 150, PL = [{ a: -EDGE, b: EDGE, y: 0 }, { a: -470, b: -190, y: -205 }, { a: 190, b: 470, y: -205 }, { a: -140, b: 140, y: -400 }];
const OUT = { x: 1420, top: -1250, bot: 720 };
const FAR = layer(1800, 1000, (c, w, h) => { // esqueletos de edificios en obra, a contraluz
  for (const [x, W2, top, col, lit] of [[60, 420, 300, "#4c2f7d", "#8a4a96"], [1290, 460, 200, "#4c2f7d", "#8a4a96"], [560, 300, 560, "#5d3688", "#a4559a"]]) for (let y = top; y < h; y += 118) { c.fillStyle = col; c.fillRect(x - 14, y, W2 + 28, 22); c.fillStyle = lit; c.fillRect(x - 14, y, W2 + 28, 4); for (let i = 0; i < 4; i++) { c.fillStyle = col; c.fillRect(x + i * (W2 - 26) / 3, y, 26, 118); c.fillStyle = lit; c.fillRect(x + i * (W2 - 26) / 3 + 22, y + 22, 4, 96); } }
  c.strokeStyle = "#3c2464"; c.lineWidth = 9; c.beginPath(); c.moveTo(1500, 200); c.lineTo(1500, 20); c.moveTo(1240, 48); c.lineTo(1720, 48); c.moveTo(1500, 20); c.lineTo(1250, 48); c.stroke();
});
const STAGE = layer(1400, 640, (c, w) => { // x -700..700, y -20..620
  c.translate(700, 20); c.lineJoin = "round";
  const poly = (col, ...q) => { c.fillStyle = col; c.beginPath(); q.forEach((v, i) => i % 2 || c.lineTo(v, q[i + 1])); c.closePath(); c.fill(); };
  // varillas y pilares rotos por debajo
  c.strokeStyle = INK; c.lineWidth = 7; for (let i = 0; i < 26; i++) { const x = -540 + i * 43, L = 170 + sr() * 90; c.beginPath(); c.moveTo(x, 120); c.quadraticCurveTo(x + rnd(-6, 6), L - 20, x + (sr() - .5) * 40, L); c.stroke(); }
  for (const [x, W2, L] of [[-430, 130, 380], [-60, 170, 560], [330, 120, 330]]) { poly(INK, x - 6, 120, x + W2 + 6, 120, x + W2 * .78, L - 50, x + W2 * .5, L + 8, x + W2 * .3, L - 80, x + 4, L - 40); poly("#4b4470", x, 120, x + W2, 120, x + W2 * .75, L - 56, x + W2 * .5, L, x + W2 * .3, L - 88, x + 8, L - 50); poly("#2f2950", x, 120, x + W2 * .4, 120, x + W2 * .3, L - 88, x + 8, L - 50); poly("#ff9d86", x + W2 - 7, 120, x + W2, 120, x + W2 * .75, L - 56, x + W2 * .73, L - 58); }
  // losa
  poly(INK, -EDGE - 6, -8, EDGE + 6, -8, EDGE + 6, 56, EDGE - 50, 156, -EDGE + 50, 156, -EDGE - 6, 56);
  poly("#4b4470", -EDGE, 0, EDGE, 0, EDGE, 54, EDGE - 54, 150, -EDGE + 54, 150, -EDGE, 54); poly("#352e5a", -EDGE, 54, EDGE, 54, EDGE - 54, 150, -EDGE + 54, 150);
  poly("#c98fb0", -EDGE, -2, EDGE, -2, EDGE, 16, -EDGE, 16); poly("#ffd0b8", -EDGE, -2, EDGE, -2, EDGE, 4, -EDGE, 4);
  for (let i = 0; i < 40; i++) { c.fillStyle = "rgba(20,14,44,.35)"; c.fillRect(-590 + sr() * 1150, 24 + sr() * 90, 8 + sr() * 40, 3); }
  // tubería roja
  c.fillStyle = "#8d1230"; c.fillRect(-590, 62, 1180, 20); c.fillStyle = "#e92a44"; c.fillRect(-590, 62, 1180, 12); c.fillStyle = "#ff8b8b"; c.fillRect(-590, 64, 1180, 3); for (let x = -520; x < 560; x += 210) { c.fillStyle = "#6d0c25"; c.fillRect(x, 57, 16, 30); }
  // charcos
  [[-360, 150], [250, 190]].forEach(([x, a]) => { c.fillStyle = "#ff9fa0"; c.beginPath(); c.ellipse(x, 7, a, 7, 0, 0, 7); c.fill(); c.fillStyle = "#ffe0c8"; c.beginPath(); c.ellipse(x + 20, 6, a * .5, 3, 0, 0, 7); c.fill(); });
});
const PUD = [[-360, 150], [250, 190]]; // charcos
/* ───────── lo que está vivo: bandera, público, ciudad, relámpagos ───────── */
const LIFE = { hype: 0, gust: 0, bolt: 0, next: 500, bx: .3, dip: [0, 0, 0, 0], dv: [0, 0, 0, 0] };
const flagImg = new Image(); flagImg.src = "bandera.jpg";
const hot = () => mode === "fight" && F.some(f => f.lives === 1 || f.pc >= 100);
function hype(v) { if (!PLAIN && v > .5 && LIFE.hype < v - .3) sfx.crowd(v); LIFE.hype = Math.max(LIFE.hype, v); }
function live() {
  LIFE.hype *= .982; LIFE.gust *= .97; LIFE.bolt *= .86; if (LIFE.bolt < .02) LIFE.bolt = 0; for (let i = 1; i < 4; i++) { LIFE.dv[i] = (LIFE.dv[i] - LIFE.dip[i] * .09) * .86; LIFE.dip[i] += LIFE.dv[i]; }
  if (!PLAIN && --LIFE.next < 0) bolt(); if (mode !== "fight") return;
  for (const f of F) { if (f.dead) continue; const v = Math.abs(f.vx) + Math.abs(f.kx);
    if (!PLAIN && f.gr === 0 && v > 6 && tick % 4 === 0 && PUD.some(p => Math.abs(f.x - p[0]) < p[1])) for (let i = 0; i < 3; i++) fx.push({ k: "s", x: f.x + rnd(-20, 20), y: -2, vx: -Math.sign(f.vx) * rnd(0, 3), vy: rnd(-8, -3), l: 1, d: .05, c: "#ffd9cf", r: 5 });
    if (f.pc >= 100 && tick % (f.pc > 140 ? 5 : 9) === 0) fx.push({ k: "smk", x: f.x + rnd(-24, 24), y: f.y - rnd(60, 170), vx: rnd(-.4, .4), vy: -1.7, l: 1, d: .022, r: rnd(9, 17) }); }
}
function bolt() { if (PLAIN) return; LIFE.next = rnd(560, 1300); if (calm) return; LIFE.bolt = 1; LIFE.bx = rnd(.12, .88); if (mode === "fight") sfx.thunder(); }
function flag() { // tela amarrada arriba: cada franja se mueve más mientras más abajo está
  const W = 250, H = 138, N = 23, w = 4 + LIFE.gust * 16, t = tick * .075; const off = i => { const k = i / N; return Math.sin(t - k * 3.4) * w * k + LIFE.gust * 14 * k * k; };
  g.fillStyle = INK; g.beginPath(); for (let i = 0; i <= N; i++) g.lineTo(-W / 2 - 5 + off(i), 18 + i * H / N); for (let i = N; i >= 0; i--) g.lineTo(W / 2 + 5 + off(i), 18 + i * H / N + (i === N ? 6 : 0)); g.fill();
  if (flagImg.complete && flagImg.naturalWidth) for (let i = 0; i < N; i++) { const y = 21 + i * (H - 3) / N; g.drawImage(flagImg, 0, i * 384 / N, 640, 384 / N, -W / 2 + off(i), y, W, (H - 3) / N + .8); const sh = Math.sin(t - i / N * 3.4 + 1.2); g.fillStyle = sh > 0 ? `rgba(255,220,190,${sh * .1})` : `rgba(40,0,20,${-sh * .2})`; g.fillRect(-W / 2 + off(i), y, W, (H - 3) / N); }
  g.fillStyle = "#cfc6dd"; for (const x of [-118, -40, 40, 118]) g.fillRect(x - 4, 14, 8, 10);
}
// el público: JustDiego, Sebs, Kim Atenea y los galgos, detrás de la baranda
const pth = (d, col, lw = 5) => { const p = new Path2D(d); g.lineJoin = "round"; g.strokeStyle = INK; g.lineWidth = lw; g.stroke(p); g.fillStyle = col; g.fill(p); };
const CROWD = [
  { x: -505, d: 1, p: 0, f(h) { // JustDiego
    pth("M-34 0 L-30 -62 Q-26 -84 0 -86 Q26 -84 30 -62 L36 0Z", "#b3202f"); pth("M-24 -72 Q-32 -128 0 -132 Q30 -128 24 -72 Q0 -60 -24 -72Z", "#d02a3a"); pth("M-13 -84 L-13 -112 L18 -112 L18 -84Z", "#3b1a24", 3); pth("M-14 -100 Q-14 -122 4 -122 Q20 -120 20 -106 L40 -102 L38 -97 L-14 -98Z", "#cbb795", 4);
    g.fillStyle = "#fff"; g.fillRect(6, -94, 8, 5); g.fillStyle = INK; g.fillRect(10, -94, 4, 5); g.save(); g.scale(1, 1); big("1080", 0, -26, 25, "#ffc71e", g, 0); g.restore(); } },
  { x: -418, d: 1, p: 2, dog: 1, col: "#8d86a8" }, { x: -330, d: 1, p: 4, dog: 1, col: "#4a4266" },
  { x: 345, d: -1, p: 1, f(h) { // Kim Atenea, espíritu de agua
    pth("M-26 -20 Q-44 -70 -30 -112 Q0 -142 28 -112 Q40 -70 24 -20Z", "#39b9c9"); pth("M-22 0 L-20 -58 Q0 -70 20 -58 L22 0Z", "#2a2440"); pth("M-15 -72 Q-18 -112 4 -112 Q22 -110 18 -84 Q12 -66 -2 -66Z", "#f0c6b4", 4); pth("M-22 -88 Q-24 -128 2 -128 Q28 -126 24 -100 Q8 -112 -6 -100 Q-14 -98 -14 -76Z", "#5fdcea", 4); g.fillStyle = INK; g.fillRect(6, -90, 5, 6); g.fillRect(14, -90, 3, 6);
    g.fillStyle = "#a8f2ff"; for (let i = 0; i < 3; i++) { const a = tick * .05 + i * 2.1; g.beginPath(); g.arc(Math.cos(a) * 42, -76 + Math.sin(a) * 18, 5, 0, 7); g.fill(); } } },
  { x: 465, d: -1, p: 3, f(h) { // Sebs, con el martillo
    g.save(); g.translate(-30, -44); g.rotate(-.35 - h * .5); pth("M-4 10 L-4 -84 L4 -84 L4 10Z", "#a8764e", 4); pth("M-26 -84 L-26 -112 L24 -112 L24 -84Z", "#9aa0b8", 5); g.restore();
    pth("M-28 0 L-28 -56 Q-24 -72 0 -72 Q24 -72 28 -56 L28 0Z", "#5a6170"); pth("M-15 -76 Q-18 -112 3 -112 Q20 -110 17 -86 Q12 -68 0 -68Z", "#d99a74", 4); pth("M-19 -94 Q-20 -124 3 -124 Q20 -122 20 -100 L40 -97 L39 -91 L-19 -92Z", "#20243a", 4); g.fillStyle = INK; g.fillRect(9, -90, 5, 5); } }
];
function dog(c, h) { pth("M-30 0 Q-36 -44 -12 -52 L10 -74 L20 -70 L20 0Z", c.col); pth("M4 -66 Q4 -88 20 -90 L52 -80 L50 -74 L26 -68 L18 -58Z", c.col, 4); pth("M12 -86 L0 -100 L22 -92Z", c.col, 3); g.fillStyle = INK; g.fillRect(24, -84, 4, 4); g.beginPath(); g.arc(51, -78, 3.4, 0, 7); g.fill(); if (h > .3 && tick % 24 < 12) { g.fillStyle = "#e2506c"; g.fillRect(36, -74, 9, 7); } g.fillStyle = "#e3213a"; g.fillRect(6, -62, 17, 5); }
function crowd() {
  const h = LIFE.hype, a = F.filter(f => !f.dead), cx = a.length ? a.reduce((q, f) => q + f.x, 0) / a.length : 0;
  g.fillStyle = "#3a3160"; g.fillRect(-575, -66, 310, 66); g.fillRect(265, -66, 310, 66);
  for (const c of CROWD) { const j = Math.max(0, Math.sin(tick * .26 + c.p * 1.7)) * h * 46, b = Math.sin(tick * .05 + c.p) * 1.8, look = Math.abs(cx - c.x) > 40 ? Math.sign(cx - c.x) : c.d; c.lk = (c.lk ?? look) + (look - (c.lk ?? look)) * .12; const q = Math.abs(c.lk) < .3 ? .3 * look : c.lk; g.save(); g.translate(c.x, -14 - j + b); g.scale(.92 * q, .92 * (1 + h * .05 * Math.sin(tick * .52 + c.p))); c.dog ? dog(c, h) : c.f(h);
    if (!c.dog && h > .35) { const w = Math.sin(tick * .4 + c.p) * 8; pth(`M24 -52 L${40 + w} -${100 + w} L${50 + w} -${96 + w} L34 -44Z`, "#5b4a78", 4); } g.restore(); }
  g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); for (const x of [-575, 265]) { g.moveTo(x, -62); g.lineTo(x + 310, -62); for (let i = 0; i < 5; i++) { g.moveTo(x + i * 77.5, -62); g.lineTo(x + i * 77.5, 0); } } g.stroke(); g.strokeStyle = "#ff8f86"; g.lineWidth = 2; g.beginPath(); for (const x of [-575, 265]) { g.moveTo(x, -65); g.lineTo(x + 310, -65); } g.stroke();
}
function city(z, X, Y) { // encima del cielo: relámpago, tráfico, avión y ventanas
  g.save(); g.translate(X, Y); g.scale(z, z);
  if (LIFE.bolt > 0) { g.fillStyle = `rgba(214,200,255,${LIFE.bolt * .4})`; g.fillRect(0, 0, 1500, 1100); if (LIFE.bolt > .3) { g.strokeStyle = "#fff"; g.lineWidth = 6 * LIFE.bolt; g.lineJoin = "miter"; g.beginPath(); let x = LIFE.bx * 1500, y = 180; g.moveTo(x, y); for (let i = 0; i < 9; i++) { x += Math.sin(i * 12.9 + LIFE.bx * 90) * 46; y += 68; g.lineTo(x, y); } g.stroke(); } }
  for (let i = 0; i < 16; i++) { const d = i % 2, x = d ? (i * 211 + tick * 1.5) % 1600 - 50 : 1550 - (i * 187 + tick * 1.2) % 1600; g.fillStyle = d ? "#fff0c4" : "#ff4a5c"; g.fillRect(x, d ? 1078 : 1068, 11, 4); }
  for (let i = 0; i < 12; i++) if (Math.sin(tick * .012 + i * 5.3) > .2) { g.fillStyle = "#ffe2a8"; g.fillRect(90 + i * 118, 985 + (i * 37) % 60, 6, 8); }
  { const x = (tick * .9) % 2200 - 300; g.fillStyle = "#2a1c52"; g.fillRect(x, 300 - x * .05, 26, 4); if (tick % 50 < 9) { g.fillStyle = "#ff4a5c"; g.beginPath(); g.arc(x, 302 - x * .05, 5, 0, 7); g.fill(); } } g.restore();
}
function platforms() { PL.forEach((p, i) => { if (!i) return; const y = p.y + LIFE.dip[i], sw = Math.sin(tick * .02 + i * 2) * 1.5; g.strokeStyle = "rgba(13,10,20,.55)"; g.lineWidth = 4; g.beginPath(); for (const x of [p.a + 14, p.b - 14]) { g.moveTo(x, y); g.lineTo(x + sw * 8, -2400); } g.stroke(); g.fillStyle = INK; g.fillRect(p.a - 5, y - 5, p.b - p.a + 10, 30); g.fillStyle = "#6a5f94"; g.fillRect(p.a, y, p.b - p.a, 20); g.fillStyle = "#ffd0b8"; g.fillRect(p.a, y, p.b - p.a, 5); g.fillStyle = "#2f2950"; for (let x = p.a + 8; x < p.b - 10; x += 20) g.fillRect(x, y + 9, 12, 7); g.fillStyle = RED; g.fillRect(p.a, y, 9, 20); g.fillRect(p.b - 9, y, 9, 20); }); }

/* ───────── estado ───────── */
let mode = "home", paused = false, F = [], fx = [], ent = [], tick = 0, stop = 0, shake = 0, manga = 0, mangaAt = [0, 0], slow = 0, phase = "intro", pt0 = 0, msg = "";
let dummy = 0; const DUM = ["Rival: quieto", "Rival: salta", "Rival: salta y esquiva", "Rival: te agarra"];
let level = +(store.get("pelea-nivel2") ?? 1), mine = "rainn", versus = "cpu";
const cam = { x: 0, y: -150, w: 1500 };
// ritmo: todo en cuadros (60/s) y píxeles del mundo
/* números de Mario en Ultimate a escala del escenario (1 unidad = 7.3 px): salto completo 56 cuadros en el aire, corto 40, con caída rápida 39 y 28.
   up = empujón extra de los primeros cuadros del salto completo (así sube Ultimate: explota y después flota). kg / sg = gravedad al salir volando / en especiales */
const RT = { grav: .635, fall: 11, fast: 17.5, jump: -14.6, hop: -12.9, dbl: -18.3, up: [30, 27, 22, 15, 8], squat: 3, buf: 9, accel: .6, brake: .2, kg: .635, sg: 1.2 };
/* reglas de Ultimate pasadas a la escala del escenario (fuentes: ssbwiki.com y ultimateframedata.com).
   KV = velocidad de salida por punto de empuje, KD = freno por cuadro. Pausa, escudo y daño repetido van con sus fórmulas en hurt */
const U = 7.3, KV = .03 * U, KD = .051 * U, V1 = 1.2, STQ = [.09, .08545, .07635, .0679, .05945, .05035, .04255, .03345, .025];
const lagOf = d => Math.min(30, Math.floor(d * .65 + 6));
// repetir el mismo golpe lo debilita (últimos 9 que conectaron); uno fresco pega 5% más
const stale = (a, k) => { let q = 0, n = 0; a.stq.forEach((e, i) => { if (e.k === k) { q += STQ[i] * e.w; n = 1; } }); return n ? 1 - q : 1.05; };
// rabia: con más daño encima pegas hasta 10% más duro (de 35% a 150%)
const rage = a => 1 + clamp(a.pc - 35, 0, 115) / 115 * .1;
/* cuánto dura el aturdimiento. Los golpes que tumban van en "cámara rápida" al salir (hasta ×6) y frenan: devuelve la velocidad de cada cuadro */
function flight(kb, tum) {
  let n = Math.max(5, Math.floor(kb * .4) - 1), out = []; if (!tum) { while (n-- > 0) out.push(1); return out; }
  let faf = n + 1; const f0 = Math.min(80, faf), m0 = 1 + 5 * clamp((f0 - 30) / 50, 0, 1); let m = m0; while (faf > 1) { out.push(m); faf -= m; m = Math.max(1, m0 * (f0 * .3 - Math.min(f0, faf)) / (f0 * .3 - f0)); } return out;
}
const DMG = { rainn: 1.08, jd: .9 };
const PH = { 
  rainn: { dash: 17, run: 16.4, air: 10.2, w: 98, roll: [29, 34], spot: 25, ad: [52, 87, 116, 102, 71, 77] },
  jd: { dash: 16.2, run: 15.4, air: 9.7, w: 102, roll: [30, 35], spot: 26, ad: [44, 76, 96, 86, 63, 72] } // ad = esquive aéreo: quieto, lado, arriba, arriba en diagonal, abajo, abajo en diagonal
 };
const none = () => ({ x: 0, y: 0, p: {}, h: {} });

function mk(id, x, dir, ctl) { return { id, x, y: 0, vx: 0, vy: 0, kx: 0, ky: 0, dir, ctl, pc: 0, fire: 0, lives: 3, st: "idle", t: 0, gr: 0, jumps: 1, sh: 50, q: P.idle.slice(), hk: 0, spin: 0, hl: 0, ph: 0, sq: 0, sqv: 0, fd: dir, buf: null, inv: 0, flash: 0, sway: 0, combo: 0, ct: 99, lcd: 0, ai: { t: 0, x: 0, y: 0, h: {} }, stq: [], at: 0, lg: 0, gi: 0, sho: 0, sp: [], stats: { ko: 0, dmg: 0 } }; }
function set(f, st, x) { f.st = st; f.t = 0; f.mv = null; f.charge = 0; f.dive = 0; f.iv = null; Object.assign(f, x); }
function ungr(f) { f.gr = null; }
const foe = f => F[0] === f ? F[1] : F[0], air = f => f.gr === null, home0 = f => F[0] === f ? -1 : 1;

/* ───────── efectos ───────── */
function spark(x, y, col, n = 10, sp = 9) { for (let i = 0; i < n; i++) { const a = rnd(0, 7), v = rnd(.3, 1) * sp; fx.push({ k: "s", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, d: rnd(.04, .08), c: col, r: rnd(4, 9) }); } }
function flame(x, y, n = 1, r = 12) { for (let i = 0; i < n; i++) fx.push({ k: "f", x: x + rnd(-r, r) * .6, y: y + rnd(-r, r) * .3, vx: rnd(-.6, .6), vy: rnd(-3.4, -1.2), l: 1, d: rnd(.05, .09), r: rnd(.6, 1) * r }); }
const push = (k, x, y, o) => fx.push({ k, x, y, vx: 0, vy: 0, l: 1, d: .09, ...o });

/* ───────── golpear ───────── */
const canHit = o => !o.dead && o.inv <= 0 && !["held", "spawn"].includes(o.st);
function touch(x, y, r, o) { // círculo contra el cuerpo
  const low = o.st === "crouch" || o.mv && o.mv.low, H = o.st === "down" ? 40 : low ? 105 : 168, cy = clamp(y, o.y - H, o.y - 28), dx = x - o.x, dy = y - cy; return dx * dx + dy * dy < (r + 30) ** 2;
}
function hurt(o, a, h) { // h: {dmg, ang, b, g, dir, x, y, heavy, c}
  if (!canHit(o)) return 0;
  const c = h.c || (a.id === "jd" ? "#ff9a3c" : "#7fd0ff");
  if (o.st === "sdrop" && o.t <= 5) { // escudo perfecto: soltarlo justo cuando llega el golpe
    set(o, "idle"); o.hl = 5; o.inv = 8; if (!h.pr) a.hl = 17; sfx.parry(); hype(.6); push("ring", h.x, h.y, { c: "#fff", r: 90, d: .06 }); push("star", h.x, h.y, { r: 60, a: 0, c: "#fff" }); push("txt", o.x, o.y - 225, { s: "¡PERFECTO!", c: "#fff", d: .028 }); return 1; }
  if (o.st === "atk" && o.mv.ctr && o.t >= o.mv.ctr[0] && o.t <= o.mv.ctr[1]) { // contragolpe de JD
    const dx = a.x - o.x; if (Math.abs(dx) > 8) o.dir = Math.sign(dx); if (!h.pr) a.hl = 24; doMove(o, COUNTER, { cdmg: Math.max(10, h.dmg * 1.3), inv: 16, hl: 9 }); heatUp(o, 25); sfx.parry(); hype(.7); push("ring", o.x, o.y - 100, { c: "#fff", r: 120, d: .06 }); push("txt", o.x, o.y - 235, { s: "¡CONTRA!", c: "#ffcf4a", d: .026 }); return 1; }
  let sf = 1; if (h.mk) { const dn = h.dn || {}, sh = o.st === "shield"; if (dn.sf === undefined) { dn.sf = stale(a, h.mk); a.stq.unshift({ k: h.mk, w: sh ? .85 : 1 }); a.stq.length = Math.min(9, a.stq.length); } sf = dn.sf; }
  const d = h.dmg * sf, cc = o.st === "crouch";
  if (o.st === "shield") { o.sh -= d * 1.19; o.stun = Math.floor(.8 * d * (h.heavy ? .725 : h.pr ? .29 : h.air ? .33 : 1)) + 2; o.vx = h.dir * Math.min(14, (o.stun + 1) * 1); a.vx -= air(a) ? 0 : h.dir * 2; push("ring", h.x, h.y, { c: "#fff", r: 40 }); sfx.block(); o.hl = Math.floor(lagOf(d) * .67); if (!h.pr) a.hl = o.hl; if (o.sh <= 0) brk(o); return 1; }
  if (o.grab) release(o);
  o.pc = Math.min(999, o.pc + d * V1); a.stats.dmg += d * V1; heatUp(a, d * .4); heatUp(o, d * .35); o.lg = 0; const p = o.pc, w = PH[o.id].w;
  const kd = h.dmg * (.7 + .3 * sf), kb = (((p / 10 + p * kd / 20) * 200 / (w + 100) * 1.4 + 18) * h.g + h.b) * rage(a) * (cc ? .85 : 1), v = kb * KV, tum = kb >= 80, sp = flight(kb, tum); if (a.mv && !a.mv.sp && !a.mv.thr && !h.pr) while (sp.length < 14) sp.push(1); // un golpe suave deja tiempo justo para seguir la cadena
  let ang = h.ang; if (ang === 270 && !air(o)) ang = 80;
  const vx = Math.cos(ang * D) * h.dir, vy = -Math.sin(ang * D), chain = ["hit", "held"].includes(o.st) && a.combo;
  const flinch = !air(o) && kb < 36 && ang < 100;
  set(o, "hit", { stun: sp.length, sp, va: ang > 65 && ang < 115 || ang > 245 && ang < 295, kx: vx * v, ky: flinch ? 0 : vy * v, vx: 0, vy: 0, tum, di: !flinch, gut: Math.random() < .4, help: 0 }); if (Math.abs(vx) > .15) o.dir = vx > 0 ? -1 : 1;
  if (!flinch) { ungr(o); o.y -= 2; } o.flash = 4; o.jumps = Math.max(o.jumps, 1); o.used = {}; a.combo = chain ? a.combo + 1 : 1; a.show = a.combo; a.ct = 0; o.last = a;
  const kill = lethal(o), big1 = kb > 125; o.hl = Math.min(30, Math.floor((h.hl || lagOf(d)) * (cc ? .67 : 1)) + (kill ? 8 : 0)); if (!h.pr) a.hl = o.hl;
  if (G3D()) { const L = P3D.LADO, F = clamp(.45 + h.dmg * .05 + v * .012, .5, 1.7); if (a.mv && !h.pr) P3D.impacto(a, a.mv.k.filter(q => q[0] <= a.t).pop()[1], P, tick); P3D.impacto(o, tum || !flinch ? "hit" : o.gut ? "gut" : "hit", P, tick, { F, x: .5 + clamp((h.x - o.x) * o.dir, -40, 40) / L, y: .5 + clamp(o.y - h.y - P3D.CY, -90, 90) / L, dx: vx * o.dir, dy: -vy }); }
  if (!G3D()) spark(h.x, h.y, c, 8 + h.dmg * .7, 8 + v * .3); push("star", h.x, h.y, { r: 36 + h.dmg * 4, a: rnd(0, 6), c, d: big1 ? .07 : .12, dx: vx, dy: vy, big: h.dmg >= 12 });
  LIFE.gust = Math.max(LIFE.gust, Math.min(1, v / 45)); hype(kill ? .85 : a.combo >= 4 ? .6 : v > 30 ? .45 : h.dmg * .015);
  if (!calm) punch = Math.max(punch, clamp(h.dmg * .0045 + v * .0012, .01, .12)); if (h.heavy || h.dmg >= 12) { sfx.heavy(); if (!calm) shake = Math.max(shake, 8 + v * .2); } else { sfx.hit(); if (!calm) shake = Math.max(shake, 3); }
  if (kill && !calm) { manga = Math.min(o.hl, 15) + (o.lives === 1 ? 6 : 0); mangaAt = [h.x, h.y]; if (o.lives === 1) slow = 40; } // el manga sale solo si el golpe saca al rival
  return 2;
}
function lethal(o) { let { x, y, kx, ky } = o, vy = 0; for (let t = 1; t < o.stun; t++) { const m = o.sp[t - 1] || 1, n = Math.hypot(kx, ky), k = Math.max(0, n - KD * m) / (n || 1); kx *= k; ky *= k; vy = Math.min(o.va ? 13.1 : RT.fall, vy + RT.kg * m); x += kx * m; y += (ky + vy) * m; if (Math.abs(x) > OUT.x || y < OUT.top) return true; if (y > 0 && Math.abs(x) < EDGE) return false; } return false; }
function brk(o) { set(o, "dizzy"); o.sh = 37.5; sfx.brk(); push("txt", o.x, o.y - 230, { s: "¡ESCUDO ROTO!", c: "#fff", d: .016 }); spark(o.x, o.y - 100, "#fff", 26, 16); }
function strikes(f, o) { // golpes activos de f en este cuadro
  if (f.st !== "atk" || !f.mv.h || o.dead) return null;
  const m = f.mv, ch = f.charge, done = f.done, dir = f.dir; // se guardan: si los dos se pegan a la vez, f cambia de estado antes
  for (let i = 0; i < m.h.length; i++) { const h = m.h[i]; if (f.t < h[0] || f.t > h[1] || f.done[i] || h[9] === 1 && o.y < f.y - 10) continue; const x = f.x + (m.tet ? m.tet + (h[2] - m.tet) * (f.t - h[0]) / (h[1] - h[0]) : h[2]) * f.dir, y = f.y + h[3]; if (!(canHit(o) || f.mv.agrab && o.st === "adodge" && o.inv <= 27) || !touch(x, y, h[4] + (m.cf ? ch * 12 : m.ex ? ch * 20 : 0), o)) continue;
    if (f.mv.agrab) { if (!air(o) || o.st === "ledge" || o.agl > 0) continue; const rd = o.st === "adodge", cb = o.st === "hit" ? f.combo : 0; return () => { if (f.st !== "atk" || ["held", "hold", "ahold"].includes(o.st)) return; done[i] = 1; airCatch(f, o, rd, cb); }; }
    if (f.mv.grab) { if (air(o) && !m.gair || ["down", "ledge"].includes(o.st) || !m.gair && o.gi > 0) continue; if (m.to) return () => { if (f.st !== "atk" || ["held", "hold", "ahold"].includes(o.st)) return; if (o.grab) release(o); set(o, "held", { kx: 0, ky: 0, vx: 0, vy: 0, spin: 0, bnc: 0 }); ungr(o); const mv = m.to(); doMove(f, mv); f.grab = o; mv.on(f, 0, o, f.I); f.hl = o.hl = 5; sfx.block(); hype(.35); push("ring", (f.x + o.x) / 2, f.y - 100, { c: "#ff962e", r: 90, d: .07 }); }; return () => { if (f.st !== "atk" || o.st === "held" || o.st === "hold") return; done[i] = 1; set(o, "held"); set(f, "hold", { grab: o, lim: 90 + o.pc * 1.7 }); f.vx = o.vx = 0; o.dir = -f.dir; sfx.block(); }; }
    return () => { done[i] = 1; done.any = 1; if (m === M.ds || m.one) done[0] = done[1] = 1; const res = hurt(o, f, { mk: m, dn: done, air: m.air, dmg: (m.cd ? f.cdmg : h[5]) * (1 + ch * .4) * (m.sp ? 1 : DMG[f.id]) * (m.air && f.sho ? .85 : 1), ang: h[6], b: h[7], g: h[8], dir, x: (x + o.x) / 2, y: clamp(y, o.y - 170, o.y - 20), heavy: m.heavy }); if (res === 2) { if (f.mv === m) f.conn = 1; if (h[9] === 2) { const u = Math.max(0, Math.min(1, (o.x - x) * -dir / 60 + .5)); o.kx = air(o) ? f.vx * .62 + dir * (u - .5) * 3 : 0; o.ky = air(o) ? Math.min(2, f.vy * .55) + (f.y - o.y) * .03 : 0; o.stun = 13; o.di = o.tum = 0; } if (h[9] === 1 && air(o)) { o.bnc = 1; push("ring", x, y, { c: "#fff", r: 90 }); hype(.6); } } }; }
  return null;
}
// soltarse: solo cuenta el primer toque de "agarrar". La ventana corre desde el impacto y se achica con el % (menos daño = más fácil); en medio de un combo es más corta
const escWin = (pc, combo) => Math.round(Math.max(9, 20 - pc * .07) * (combo ? .65 : 1));
function escape(f, o) { o.grab = null; const e = Math.sign(f.x - o.x) || 1; set(f, "air", { inv: 6, agl: 1, buf: null, hl: 0 }); set(o, "air", { hl: 0 }); f.vx = e * 13; o.vx = -e * 13; f.vy = o.vy = -8; sfx.parry(); hype(.5); push("ring", (f.x + o.x) / 2, f.y - 100, { c: "#fff", r: 80 }); push("txt", f.x, f.y - 225, { s: "¡SE SOLTÓ!", c: "#fff", d: .03 }); }
const inAir = (f, o) => f.st === "held" && o.grab === f && (o.st === "ahold" || o.st === "atk" && o.mv.air && o.mv.thr);
function airCatch(f, o, rd, cb) { // rd = lo atrapó esquivando: no se puede soltar
  if (o.grab) release(o); set(o, "held", { kx: 0, ky: 0, vx: 0, vy: 0, spin: 0, tum: 0, inv: 0, bnc: 0, esc: 0, tried: 0, win: rd ? 0 : escWin(o.pc, cb) }); ungr(o); set(f, "ahold", { grab: o, rd, cb, vx: 0, vy: -3, jumps: 1, buf: null }); f.used.dodge = 0; f.ff = 0; o.dir = -f.dir; f.tx = f.id === "rainn" ? Math.max(0, (o.x - f.x) * f.dir - 96) : 0; carry(f, o, f.dir * (f.tx ? 96 + f.tx : 90), -8); f.hl = o.hl = rd ? 11 : 6;
  if (rd) { sfx.parry(); hype(.7); push("txt", f.x, f.y - 235, { s: "¡TE LEÍ!", c: "#fff", d: .026 }); } else { sfx.block(); hype(.35); } push("ring", (f.x + o.x) / 2, f.y - 100, { c: CH[f.id].color, r: rd ? 110 : 70, d: .07 }); spark((f.x + o.x) / 2, f.y - 100, "#fff", rd ? 16 : 8, 8);
}
function carry(f, v, dx, dy) { v.x = f.x + dx; v.y = f.y + dy; v.gr = null; if (Math.abs(v.x) < EDGE + 16 && f.y <= 0) v.y = Math.min(v.y, -3); } // que nunca lo meta dentro de la losa
function release(f) { const o = f.grab; f.grab = null; if (o && o.st === "held") { o.gi = 60; set(o, "idle"); o.vx = f.dir * 8; } set(f, "idle"); f.vx = -f.dir * 6; }
function die(f) {
  const o = foe(f), side = f.x < -OUT.x ? 0 : f.x > OUT.x ? Math.PI : f.y > 0 ? -Math.PI / 2 : Math.PI / 2; f.dead = 58; f.lives--; o.stats.ko++; if (o.grab) release(o); if (f.grab) release(f); f.x = clamp(f.x, -OUT.x, OUT.x); f.y = clamp(f.y, OUT.top, OUT.bot);
  push("beam", f.x, f.y - 90, { a: side, c: CH[f.id].color, d: .022 }); sfx.out(); hype(1.1); bolt(); LIFE.gust = 1; if (!calm) shake = 26; stop = 3; ent = ent.filter(e => e.own !== f || !["hvy", "gota", "nube"].includes(e.k)); f.kx = f.ky = f.vx = f.vy = 0; f.gota = f.slide = f.fire = f.lg = f.gi = 0; f.stq = [];
  if (f.lives <= 0) { phase = "ko"; pt0 = 0; msg = "¡FUERA!"; slow = 50; }
}

/* ───────── lógica de cada peleador ───────── */
function doMove(f, m, x) { set(f, "atk", { mv: m, done: [], conn: 0, ...x }); if (!m.sp && !m.thr) sfx.swing(); }
function attack(f, I, smash) { // qué golpe sale según la dirección
  const X = Math.abs(I.x) > .4, U = I.y < -.45, Dn = I.y > .45;
  if (air(f)) return doMove(f, U ? mo(f, "ua") : Dn ? mo(f, "dr") : X ? (Math.sign(I.x) === f.dir ? mo(f, "fa") : mo(f, "ba")) : mo(f, "na"));
  if (smash) { if (X && !U && !Dn) f.dir = Math.sign(I.x); return doMove(f, U ? mo(f, "us") : Dn ? mo(f, "ds") : mo(f, "fs")); }
  if (f.st === "run" && f.t > 5 && !U && !Dn) return doMove(f, mo(f, "da"), { vx: f.dir * 16 });
  if (U) doMove(f, mo(f, "ut")); else if (Dn) doMove(f, mo(f, "dt")); else if (X) { f.dir = Math.sign(I.x); doMove(f, mo(f, "ft")); } else doMove(f, mo(f, "j1"));
}
function special(f, I) {
  const S = SP[f.id], k = I.y < -.45 ? "u" : I.y > .45 ? "d" : Math.abs(I.x) > .4 ? "s" : "n", m = f.id === "jd" && k === "n" && f.fire >= 100 ? KO : S[k];
  if (f.gota && !(air(f) && k === "u")) { const x = Math.abs(I.x) > .4 ? Math.sign(I.x) : 0; doMove(f, GT, { aim: k === "u" ? [x, -1] : k === "d" ? [x, 1] : [x, 0] }); return true; } if (f.id === "rainn" && k !== "n") dropGota(f);
  if (m.once && air(f) && f.used[m.once]) return false; if (m.once) f.used[m.once] = 1; if (Math.abs(I.x) > .4) f.dir = Math.sign(I.x);
  doMove(f, m); if (m.on) m.on(f, 0, foe(f), I); return true;
}
function jump(f, I, v) { f.sho = v === RT.hop ? 1 : 0; set(f, "air", { vy: v, jb: v === RT.jump ? RT.up.length : 0 }); ungr(f); f.y -= 1; f.sq = .16; f.vx = clamp(f.vx * .85 + I.x * 3, -PH[f.id].air, PH[f.id].air); sfx.jump(); }
function toGround(f) { set(f, Math.abs(f.vx) > 1 ? "idle" : "idle"); }
/* flujo: un golpe normal que conectó se puede cortar con otro golpe distinto, un fuerte, un especial o un salto. Cada golpe entra una sola vez por cadena, así no hay infinitos */
function flujo(f, m, B, I) { if (!B || !f.conn || m.heavy || m.sp || m.thr || m.grab || m.agrab || f.t < m.h[0][0] + 1 || m.h.length > 1 && !m.one && f.t < m.h[m.h.length - 1][0]) return false; if (f.combo < 2) f.cad = []; f.cad = f.cad || [];
  if (B === "j") return !f.cad.j && (f.cad.j = 1, true) && (!air(f) || f.jumps > 0); if (B === "b") return !f.cad.b && (f.cad.b = 1, true); if (B !== "a" && B !== "h") return false;
  const b = f.buf, x = Math.abs(I.x) > .4 ? I.x : b.x, y = Math.abs(I.y) > .4 ? I.y : b.y, X = Math.abs(x) > .4, n = air(f) ? (y < -.45 ? "ua" : y > .45 ? "dr" : X ? (Math.sign(x) === f.dir ? "fa" : "ba") : "na") : B === "h" ? (y < -.45 ? "us" : y > .45 ? "ds" : "fs") : y < -.45 ? "ut" : y > .45 ? "dt" : X ? "ft" : "j1", w = mo(f, n); return n !== "j1" && w !== m && !f.cad.includes(w); }
// al seguir la cadena se va detrás del rival: sin esto el segundo golpe queda corto
function sigue(f, o) { if (o.st !== "hit") return; const dx = o.x - f.x, d = Math.abs(dx) - 66; if (d < -40 || d > 260) return; if (f.mv !== mo(f, "ba") && f.mv !== mo(f, "ds")) f.dir = Math.sign(dx) || f.dir; if (air(f) || f.st === "squat") { f.vx = Math.sign(dx) * clamp(d * .14 + Math.abs(o.vx + o.kx) * .6, 0, 15); if (f.st === "atk" && o.y < f.y) f.vy = Math.min(f.vy, clamp((o.y - f.y) * .09, -12, -3)); } else f.vx = Math.sign(dx) * clamp(d * .3 + Math.abs(o.kx) * .8, 0, 30); }
function airAct2(f, I) { f.jumps--; jump(f, I, RT.dbl); push("ring", f.x, f.y, { c: "#fff", r: 60, flat: 1 }); }
function step(f, o, I) {
  f.I = I; for (const k of ["g", "b", "h", "a", "j", "s"]) if (I.p[k]) { if (k === "a" && f.buf && f.buf.k === "j" || f.st === "squat" && (k === "a" || k === "b")) f.sha = { k, x: I.x, y: I.y }; else f.buf = { k, t: RT.buf, x: I.x, y: I.y }; } if (f.tw > 0) f.tw--; if (I.p.s && f.st === "hit" && !(f.tl > 0)) { f.tw = 11; f.tl = 40; } if (I.p.d) f.fft = 9; else if (f.fft > 0) f.fft--;
  if (f.flash > 0) f.flash--;
  if (inAir(f, o)) { f.esc++; if (I.p.g && !f.tried) { f.tried = 1; f.buf = null; if (f.esc <= f.win) { escape(f, o); return; } } }
  if (f.hl > 0) { if (--f.hl > 0) return; if (f.di && f.st === "hit") { f.di = 0; const n = Math.hypot(f.kx, f.ky) || 1, a = (I.x * -f.ky + I.y * f.kx) / n * .17, c = Math.cos(a), q = Math.sin(a);[f.kx, f.ky] = [f.kx * c - f.ky * q, f.kx * q + f.ky * c]; if (f.tum && !f.va && Math.abs(I.y) > .4) { const l = I.y < 0 ? 1.095 : .92; f.kx *= l; f.ky *= l; } } } // influencia: al terminar la pausa del golpe puedes torcer tu vuelo
  f.t++; f.ct++; f.at = air(f) ? f.at + 1 : 0; if (f.gi > 0) f.gi--; if (f.tl > 0) f.tl--; if (f.agl && !["hit", "held", "down"].includes(f.st)) f.agl = f.agl > 24 ? 0 : f.agl + 1; if (f.st !== "hit") f.bnc = 0; if (f.inv > 0) f.inv--; if (f.iv && f.t === f.iv[0]) f.inv = Math.max(f.inv, f.iv[1] - f.iv[0] + 1); if (f.lcd > 0) f.lcd--; if (f.st !== "shield") f.sh = Math.min(50, f.sh + .08); f.was = f.st === "hit" || f.st === "held"; if (f.ct > 45 && !o.was) f.combo = 0;
  if (f.dead) { if (f.lives <= 0) f.dead = Math.max(1, f.dead - 1); else if (--f.dead <= 0) { f.dead = 0; Object.assign(f, { x: home0(f) * 120, y: -520, pc: 0, gr: null, inv: 150, sh: 50, spin: 0, jumps: 1, used: {}, help: 0 }); set(f, "spawn"); f.dir = -home0(f); } return; }
  if (f.buf && --f.buf.t < 0) f.buf = null;
  const B = f.buf && f.buf.k, take = () => { const b = f.buf; f.buf = null; return { ...I, x: Math.abs(I.x) > .4 ? I.x : b.x, y: Math.abs(I.y) > .4 ? I.y : b.y }; }, R0 = PH[f.id], g0 = !air(f); let fall = f.st === "atk" && f.mv.sp ? RT.sg / RT.grav : 1, fric = .74;
  const act = () => { // acciones comunes desde el piso
    if (B === "j") { take(); set(f, "squat"); return true; } if (B === "g") { take(); doMove(f, mo(f, "gr")); return true; }
    if (B === "h") { attack(f, take(), true); return true; } if (B === "b") { if (special(f, take())) return true; }
    if (I.p.t) { set(f, "taunt"); return true; } if (B === "a") { const J = take(); attack(f, J, J.flick); return true; } if (I.h.s) { set(f, "shield", { stun: 0 }); return true; } return false;
  };
  const airAct = () => {
    if (B === "j" && f.jumps > 0) { take(); f.jumps--; jump(f, I, RT.dbl); push("ring", f.x, f.y, { c: "#fff", r: 60, flat: 1 }); return true; }
    if (B === "g" && !f.used.ag) { const J = take(); if (Math.abs(J.x) > .4) f.dir = Math.sign(J.x); f.used.ag = 1; doMove(f, mo(f, "ag")); return true; }
    if (B === "b") { if (special(f, take())) return true; } if (B === "a" || B === "h") { attack(f, take()); return true; }
    if (B === "s" && !f.used.dodge) { take(); f.used.dodge = 1; const l = Math.hypot(I.x, I.y); const X = Math.abs(I.x) > .35, w = l <= .4 ? 0 : I.y < -.35 ? X ? 3 : 2 : I.y > .35 ? X ? 5 : 4 : 1; set(f, "adodge", { iv: w ? [3, 21] : [3, 29], ad: R0.ad[w], aw: w }); if (w) { f.vx = I.x / l * 13; f.vy = I.y / l * 13; } return true; } return false;
  };
  const drift = (k = 1) => { const m = I.x * R0.air; if (Math.abs(I.x) > .2) f.vx += clamp(m - f.vx, -RT.accel * k, RT.accel * k); else f.vx -= clamp(f.vx, -RT.brake, RT.brake); if (f.fft > 0 && f.vy > -2 && !f.ff) { f.ff = 1; f.fft = 0; f.vy = RT.fast; push("star", f.x, f.y - 60, { r: 26, a: 0, c: "#fff", d: .14 }); } if (f.vy < 0) f.ff = 0; };
  switch (f.st) {
    case "idle": case "walk": case "run": case "turn": case "crouch": {
      if (!g0) { set(f, "air"); break; } if (act()) break; const m = Math.abs(I.x) > .25 ? I.x : 0; if (f.st === "turn") { if (f.t > 6) set(f, "idle"); else { fric = .82; break; } }
      if (I.y > .5 && f.st !== "run") { if (f.gr > 0 && I.p.d) { f.drop = 10; f.y += 2; ungr(f); set(f, "air"); f.vy = 3; break; } if (f.st !== "crouch") set(f, "crouch"); }
      else if (m) { const d = Math.sign(m), hard = Math.abs(m) > .75; fric = 1;
        if (f.st === "run" && d !== f.dir && f.t > 14) { f.dir = d; set(f, "turn"); push("dust", f.x, f.y, { d: .07 }); break; } // frenazo; antes del cuadro 14 cambias de lado al instante
        if (hard && (f.st !== "run" || d !== f.dir)) { f.dir = d; set(f, "run"); f.vx = d * R0.dash; push("dust", f.x - d * 24, f.y, { d: .08 }); }
        else if (hard) f.vx += (d * (f.t < 11 ? R0.dash : R0.run) - f.vx) * .35; else { f.dir = d; if (f.st !== "walk") set(f, "walk"); f.vx += (d * 8.4 * Math.abs(m) - f.vx) * .4; } }
      else if (f.st !== "idle") set(f, "idle"); break; }
    case "squat": if (f.t < 2 && f.sha && f.sha.k === "a" && I.p.u) f.sha = null; if (I.p.a || I.p.h) { if (I.y < -.45) { f.buf = null; doMove(f, mo(f, "us")); break; } } if (f.t >= RT.squat) { const q = f.sha; f.sha = null; jump(f, I, I.h.j && !q ? RT.jump : RT.hop); if (q) { const J = { ...I, x: I.x || q.x, y: I.y || q.y }; if (q.k === "a") attack(f, J); else special(f, J); } } fric = 1; break; // salto + golpe juntos = salto corto con ataque
    case "air": if (!airAct()) drift(); fric = 1; break;
    case "help": drift(.7); fric = 1; break;
    case "taunt": if (!g0) { set(f, "air"); break; } if (f.t === 14) { hype(.55); if (f.id === "jd") { sfx.snap(); sfx.fire(); flame(f.x + f.dir * 74, f.y - 150, 16, 34); } else { sfx.water(); spark(f.x, f.y - 215, "#aee2ff", 22, 7); push("ring", f.x, f.y - 100, { c: "#aee2ff", r: 90, d: .05 }); } } if (f.t > 52 || f.t > 20 && f.buf) set(f, "idle"); break;
    case "land": if (f.t > f.lag) set(f, "idle"); break;
    case "atk": { const m = f.mv;
      if (m.ch && f.t === m.ch && (m.chk ? I.h[m.chk] : I.h.h | I.h.a) && f.charge < 1) { f.t--; f.charge = Math.min(1, f.charge + 1 / (m.chf || 60)); if (tick % 4 === 0) spark(f.x + rnd(-40, 40), f.y - rnd(0, 180), CH[f.id].color, 1, 3); }
      if (m.on) m.on(f, f.t, o, I); if (f.mv !== m) break;
      if (m.step && f.t === m.h[0][0] - 2) f.vx = f.dir * m.step; if (m.slide) fric = f.t < 16 ? .97 : .85;
      if (m.tr) for (const h of m.h) if (f.t === h[0]) { push("arc", 0, 0, { tr: m.tr, dir: f.dir, f, c: CH[f.id].color, d: m.heavy ? .09 : .13 }); break; }
      if (m.thr && m.air) { const v = f.grab; if (f.t < m.at) { fall = 0; f.vy = -1; f.vx *= .8; } if (v && f.t < m.at) { const u = f.t / m.at; carry(f, v, f.dir * (m.tn === "ab" ? 96 - 190 * u : m.tn === "af" ? 96 : 96 - 60 * u), m.tn === "au" ? -70 * u : m.tn === "ad" ? 50 * u : 0); }
        else if (v) { f.grab = null; const cb = f.cb; set(v, "idle"); v.inv = 0; f.vy = m.tn === "au" ? -9 : m.tn === "ad" ? -2 : -5; v.gi = 60; hurt(v, f, { mk: m, dmg: m.v[0] * DMG[f.id], ang: m.v[1], b: m.v[2], g: m.v[3], dir: f.dir, x: v.x, y: v.y - 90 }); v.agl = 1; if (m.bnc) v.bnc = 1; if (m.bl) blast(f, v.x, v.y - 90, m.bl); f.combo = f.show = cb + 1; } }
      else if (m.thr) { const v = f.grab; if (v && f.t < m.at) { const u = f.t / m.at; v.x = f.x + f.dir * (m.tn === "tb" ? HD(f) * (1 - 2 * u) : HD(f)); v.y = f.y - (m.tn === "tu" ? 60 * u : m.tn === "tb" ? 90 * Math.sin(u * 3) : 0); } else if (v) { f.grab = null; set(v, "idle"); v.inv = 0; if (m.tn === "tb") v.x = f.x - f.dir * 60; v.gi = 60; hurt(v, f, { mk: m, dmg: m.v[0] * DMG[f.id], ang: m.v[1], b: m.v[2], g: m.v[3], dir: f.dir, x: v.x, y: v.y - 100, heavy: 1 }); if (m.bl) blast(f, v.x, v.y - 90, m.bl); } }
      if (flujo(f, m, B, I)) { const J = take(), u = J.y < -.45, g1 = !air(f); f.cad.push(m); if (B === "j") { if (g1) set(f, "squat"); else airAct2(f, J); } else if (B === "b") special(f, J); else attack(f, J, B === "h" && g1); if (B !== "b") sigue(f, o); break; }
      if (m.next && B === "a" && f.t > m.h[0][1] && Math.abs(I.x) < .4 && Math.abs(I.y) < .45) { take(); doMove(f, mo(f, m.next)); break; }
      if (f.done.any && B === "j" && g0 && f.t > 10 && m.jc || m.cj && !m.cjh && f.conn && B === "j" && g0) { take(); set(f, "squat"); break; }
      if (m.cj && f.conn && (!m.cjh || f.done[m.cjh]) && B === "j" && f.jumps > 0) { airAct(); break; } if (m.roll) f.spin = f.t < 20 ? f.t / 20 * 360 : 0;
      if (m.go && !g0) { const v = f.vx, free = I.x * f.dir > -.3; drift(.8); if (free) f.vx = f.dir * Math.max(v * f.dir, m.go[f.t] || -99); fric = 1;
        if (f.conn && f.t < 21 && o.st === "hit" && !o.hl) { o.kx = o.ky = 0; o.vx = f.vx + clamp((f.x + f.dir * 62 - o.x) * .25, -9, 9); if (air(o)) o.vy = f.vy + clamp((f.y - o.y) * .2, -6, 6); } }
      else if (!g0) { fric = 1; if (m.rope && f.grab) { fall = 0; f.vy = 0; } if (!m.sp) drift(); else if (!m.once) drift(.4); }
      if (f.t >= m.d) { if (g0) set(f, "idle"); else { f.help = m.help; set(f, m.help ? "help" : "air"); } } break; }
    case "shield": f.sh -= .15; if (f.sh <= 0) { brk(f); break; } if (f.stun > 0) { f.stun--; break; }
      if (B === "j") { take(); set(f, "squat"); } else if (B === "a" || B === "g") { take(); doMove(f, mo(f, "gr")); } else if (B === "h" && I.y < -.45) { take(); doMove(f, mo(f, "us")); } else if (B === "b" && I.y < -.45) special(f, take());
      else if (f.t > 3 && I.p.l | I.p.r) { const rd = I.p.r ? 1 : -1, bk = rd !== f.dir; set(f, "roll", { rd, rn: R0.roll[+bk], iv: bk ? [5, 16] : [4, 15] }); } else if (f.t > 3 && I.p.d) set(f, "spot", { iv: [3, 17] }); else if (!I.h.s && f.t >= 3) set(f, "sdrop"); break;
    case "sdrop": if (B === "j") { take(); set(f, "squat"); } else if (B === "g") { take(); doMove(f, mo(f, "gr")); } else if (f.t >= 11) set(f, "idle"); break;
    case "roll": { const L = f.rn - 9; f.vx = f.t < L ? f.rd * 272 / L : 0; f.spin = f.t < L ? f.t / L * 360 * f.rd * f.dir : 0; } if (f.t >= f.rn) { f.spin = 0; f.dir = Math.sign(o.x - f.x) || f.dir; set(f, "idle"); } break;
    case "spot": if (f.t >= R0.spot || f.t >= R0.spot - 5 && "abhg".includes(B || "?")) { set(f, "idle"); act(); } break;
    case "adodge": fric = 1; if (f.aw) { fall = f.t < 14 ? 0 : 1; if (f.t < 14) { f.vx *= .9; f.vy *= .9; } else if (f.t > 24) drift(.5); } else drift(.6); if (f.t >= f.ad) set(f, "air"); break; // quieto conserva la inercia; con dirección se mueve pero queda vendido más tiempo
    case "hold": { const v = f.grab; if (!v || v.st !== "held") { f.grab = null; set(f, "idle"); break; } v.x += (f.x + f.dir * HD(f) - v.x) * (f.id === "rainn" ? .32 : .4); v.y = f.y; v.gr = f.gr; f.lim -= v.mash || 0; v.mash = 0; if (f.cd > 0) f.cd--; if (f.t > f.lim) { release(f); break; }
      if (f.t > 6) { const X = I.x * f.dir, m = I.p.u || I.p.j || I.y < -.6 ? mo(f, "tu") : I.p.d || I.y > .6 ? mo(f, "td") : X > .5 ? mo(f, "tf") : X < -.5 ? mo(f, "tb") : null; if (m) { const G = f.grab; doMove(f, m); f.grab = G; f.buf = null; break; } if (B === "a" && !(f.cd > 0)) { take(); f.cd = 19; const pm = (f.id === "jd" ? 1.6 : 1.3) * V1; v.pc += pm; v.flash = 4; f.stats.dmg += pm; sfx.hit(); spark(v.x, v.y - 110, "#fff", 5, 6); f.q[3] += 50; } } break; }
    case "ahold": { const v = f.grab; if (!v || v.st !== "held") { f.grab = null; set(f, "air"); break; } fall = 0; fric = 1; f.vx *= .8; f.vy = Math.min(-.2, f.vy * .8); f.tx *= .68; carry(f, v, f.dir * (96 + f.tx), -8);
      if (f.t > 3) { const X = I.x * f.dir, m = I.y < -.45 ? mo(f, "au") : I.y > .45 ? mo(f, "ad") : X > .4 ? mo(f, "af") : X < -.4 ? mo(f, "ab") : f.t > 26 ? mo(f, "af") : null; if (m && f.t > 8) { doMove(f, m); f.grab = v; f.buf = null; sfx.swing(); } } break; }
    case "held":
      if (o.grab !== f) { set(f, "idle"); break; } if (Object.keys(I.p).length) f.mash = 8; f.vx = f.vy = 0; fall = 0; break;
    case "hit": { const m = f.sp[f.t - 1] || 1, n = Math.hypot(f.kx, f.ky), k = Math.max(0, n - KD * m) / (n || 1); f.kx *= k; f.ky *= k; f.fm = m; fall = RT.kg / RT.grav; fric = 1; if (g0) { f.kx *= .9; } else if (f.tum) f.spin -= Math.min(22, n * .8); if (n > 15 && tick % 2 === 0) push("dust1", f.x, f.y - 90, { d: .05, r: 22 }); if (f.t > f.stun && !(f.bnc && f.t < f.stun + 20 && !g0 && Math.abs(f.x) < EDGE)) { if (g0) set(f, "idle"); else { f.vx += f.kx; f.vy += f.ky; f.kx = f.ky = 0; set(f, "air"); f.tumb = f.tum; } } break; }
    case "down": f.kx = 0; if (f.t > 11 && (Object.keys(I.p).length || Math.abs(I.x) > .5) || f.t > 60) { if (Math.abs(I.x) > .5) set(f, "roll", { rd: Math.sign(I.x), rn: 35, inv: 22 }); else if (B === "a") { take(); doMove(f, M.gua); f.inv = 20; } else set(f, "up", { ud: 30, inv: 22 }); } break;
    case "up": if (f.t >= f.ud) set(f, "idle"); break;
    case "slip": fric = .95; if (!g0) set(f, "air"); else if (f.t > 24) set(f, "idle"); break;
    case "dizzy": if (Object.keys(I.p).length) f.t += 8; if (f.t > 400 - f.pc) set(f, "idle"); break;
    case "ledge": { fall = 0; f.vx = f.vy = 0; const s = f.lside, lm = [1, .8, .5, 0][Math.min(3, f.lg - 1)]; if (f.t > 8) { const go = (st, x) => { f.lcd = 26; f.lg = 0; f.y = 0; f.gr = 0; f.x = s * (EDGE - 34); f.dir = -s; set(f, st, x); };
        if (B === "j") { take(); f.lcd = 26; f.x = s * (EDGE - 4); f.y = -6; set(f, "air"); f.vy = RT.dbl; f.vx = -s * 5; f.sq = .16; f.inv = Math.round(14 * lm); sfx.jump(); } else if (B === "a" || B === "h") { take(); go("idle", {}); doMove(f, M.lat); f.inv = Math.round(20 * lm); } else if (B === "s") { take(); go("roll", { rd: -s, rn: 49, inv: Math.round(26 * lm) }); } else if (I.p.u || I.x * -s > .5 && f.t > 14 || I.y < -.6) go("up", { ud: 34, inv: Math.round(31 * lm) }); else if (I.p.d || I.x * s > .6 || f.t > 260) { f.lcd = 34; f.inv = 0; set(f, "air"); f.vy = 3; } } break; }
    case "spawn": fall = 0; f.vx = f.vy = 0; if (f.t > 25 && (Object.keys(I.p).length || Math.abs(I.x) > .4) || f.t > 130) { set(f, "air"); f.inv = 60; } break;
    case "win": break;
  }
  move(f, fall, fric);
  if (f.slide > 0) { f.slide--; if (!air(f) && ["idle", "walk", "run", "crouch", "land", "atk", "turn"].includes(f.st)) { f.vx = f.sld * 22; fric = 1; if (tick % 2) spark(f.x, f.y - 4, "#aee2ff", 2, 5); } else f.slide = 0; }
  if (f.gota > 0) { if (f.st === "hit" || f.st === "held" || --f.gota === 0) { f.gota = Math.max(1, f.gota); dropGota(f); } }
  if (f.id === "jd" && f.fire >= 100 && !f.dead && tick % 2 === 0) flame(f.x + rnd(-34, 34), f.y - rnd(10, 170), 1, 20);
  if (f.id === "jd" && tick % (f.fire >= 100 ? 2 : f.fire > 50 ? 4 : 6) === 0 && f.hands && !f.dead) flame(f.x + f.hands.hF[0] * f.dir, f.y + f.hands.hF[1], 1, 9);
}
function move(f, fall, fric) {
  if (["held", "ledge", "spawn"].includes(f.st)) return; const py = f.y, g0 = !air(f), hit = f.st === "hit", q = hit ? f.fm || 1 : 1, kx = f.kx * q, ky = f.ky * q; // q = cámara rápida del vuelo
  if (g0) { f.vx *= fric; f.vy = 0; const p = PL[f.gr], nx = f.x + f.vx + kx; if (nx < p.a || nx > p.b) { if (["idle", "walk", "run", "turn", "hit", "land"].includes(f.st) && !(f.st === "idle" && Math.abs(f.vx) < 3)) { f.x = nx; ungr(f); if (f.st !== "hit") set(f, "air"); } else { f.x = clamp(nx, p.a, p.b); f.vx = 0; } } else f.x = nx; return; }
  if (f.jb > 0) { if (f.st === "air" || f.st === "atk" && !f.mv.sp && !f.mv.thr) f.y -= RT.up[RT.up.length - f.jb--]; else f.jb = 0; }
  f.vy += RT.grav * fall * q; f.vy = Math.min(f.vy, f.dive ? 25 : f.ff ? RT.fast : hit && f.va ? 13.1 : RT.fall); f.x += f.vx * q + kx; f.y += f.vy * q + ky; if (f.drop > 0) f.drop--;
  const dy = f.y - py;
  if (dy >= 0) for (let i = 0; i < PL.length; i++) { const p = PL[i]; if (i && (f.drop > 0 || f.I.y > .6 && f.st !== "hit" && !f.dive)) continue; if (py <= p.y + .01 && f.y >= p.y && f.x >= p.a - 12 && f.x <= p.b + 12) { landOn(f, i, dy); return; } }
  // la losa es sólida por los lados y por debajo
  const head = f.y - 175; if (f.y > 4 && head < THICK && Math.abs(f.x) < EDGE + 16) { if (py - 175 >= THICK - 2) { f.y = THICK + 175; if (f.vy < 0) f.vy = 0; f.ky = Math.abs(f.ky) * .5; } else { const s = Math.sign(f.x) || 1; f.x = s * (EDGE + 16); if (f.st === "hit" && Math.abs(f.kx) > 6) f.kx *= -.6; else f.vx = 0; } }
  // agarrarse del borde
  const s = Math.sign(f.x), out = Math.abs(f.x) - EDGE; if (!f.lcd && f.lg < 6 && f.vy > (f.mv && f.mv.sp ? -30 : 0) && out > 0 && out < 84 && f.y > 70 && f.y < 270 && (["air", "help"].includes(f.st) || f.st === "adodge" && f.t > 21 || f.st === "atk" && f.mv.sp && f.t > 8 && !f.grab) && !(f.I.y > .5) && !(foe(f).st === "ledge" && foe(f).lside === s)) { set(f, "ledge", { lside: s, inv: f.lg ? 0 : Math.max(23, Math.floor(Math.min(f.at, 300) / 5 + 44 - Math.min(f.pc, 120) / 120 * 44)) + 19, lg: f.lg + 1, jumps: 1, used: {}, help: 0, ff: 0, buf: null }); f.x = s * (EDGE + 24); f.y = 172; f.dir = -s; sfx.block(); push("ring", s * EDGE, 0, { c: "#fff", r: 34 }); }
}
function landOn(f, i, dy) {
  f.gr = i; f.y = PL[i].y; f.sq = -.17; const hard = Math.hypot(f.kx, f.ky); f.vy = 0; f.ff = 0; f.jumps = 1; f.used = {}; f.lg = f.sho = 0; push("dust", f.x, f.y, { d: .07 }); LIFE.dv[i] += Math.min(7, dy * .32);
  if (f.st === "hit" && f.bnc) { f.bnc = 0; ungr(f); f.y -= 2; f.kx = f.vx * .4; f.ky = -13; f.stun = f.t + 34; f.sp = []; f.fm = 1; f.va = 1; f.tum = 1; sfx.heavy(); if (!calm) shake = Math.max(shake, 9); push("ring", f.x, f.y - 4, { c: "#fff", r: 100, flat: 1 }); push("dust", f.x, f.y, { d: .05 }); return; } // rebota en el piso y se puede seguir
  if (f.st === "hit") { if (f.tum && f.t < f.stun) { if (f.tw > 0) { f.buf = null; f.tw = 0; f.kx = f.ky = 0; f.spin = 0; push("txt", f.x, f.y - 220, { s: "¡TÉCNICA!", c: "#fff", d: .03 }); if (Math.abs(f.I.x) > .5) set(f, "roll", { rd: Math.sign(f.I.x), rn: 40, inv: 20 }); else set(f, "up", { ud: 26, inv: 20 }); return; } if (hard > 21) { ungr(f); f.y -= 2; f.ky = -Math.abs(f.ky) * .7 - 3; f.kx *= .8; shake = calm ? 0 : 8; return; } f.vx = f.kx * .5; f.kx = f.ky = 0; f.spin = 0; set(f, "down"); return; } f.ky = 0; return; }
  f.spin = 0; f.kx = f.ky = 0; if (f.dive) return;
  if (f.tumb && f.st === "air") { f.tumb = 0; }
  if (f.st === "atk") { if (f.mv.air) { const early = f.mv.h && f.t < f.mv.h[0][0] - 3 || f.t > f.mv.d - 10 && !f.mv.agrab; set(f, "land", { lag: early ? 2 : f.mv.land || 4 }); } else if (f.mv.help) set(f, "land", { lag: 24 }); return; }
  set(f, "land", { lag: f.st === "help" ? 24 : f.st === "adodge" ? f.aw ? Math.round(19 - 8 * Math.min(1, f.t / f.ad)) : 10 : 2 });
}

/* ───────── cosas sueltas: agua, fuego, mira ───────── */
function ents() {
  for (const e of ent) { e.t++; const o = e.own && foe(e.own), hit = (x, y, r, h) => !e.hit && canHit(o) && touch(x, y, r, o) && hurt(o, e.own, { x: (x + o.x) / 2, y: clamp(y, o.y - 170, o.y - 20), pr: 1, mk: e.k, ...h }) && (e.hit = 1);
    if (e.k === "gota") { const y0 = e.y; e.vy += e.dn ? .9 : .62; e.x += e.vx; e.y += e.vy; if (tick % 2 === 0) spark(e.x, e.y, "#aee2ff", 1, 2);
      if (hit(e.x, e.y, 26, { dmg: 5, ang: e.dn ? 80 : 68, b: 34, g: .26, dir: Math.sign(e.vx) || e.dir })) { e.dead = 1; sfx.water(); spark(e.x, e.y, "#7fd0ff", 16, 11); }
      else if (e.vy > 0) PL.forEach((p, i) => { if (!e.dead && y0 <= p.y && e.y >= p.y && e.x > p.a && e.x < p.b) { e.dead = 1; sfx.water(); puddle(e.own, e.x, i); } });
      if (e.y > OUT.bot || Math.abs(e.x) > OUT.x) e.dead = 1; }
    if (e.k === "pud") { if (e.t > PUDL) e.dead = 1; const f = e.own, inn = q => !q.dead && q.gr === e.gr && Math.abs(q.x - e.x) < e.w;
      if (inn(f)) { if (!e.in && ["run", "walk", "land", "idle"].includes(f.st) && Math.abs(f.vx) > 3) { f.slide = 9; f.sld = Math.sign(f.vx); f.dir = f.sld; sfx.swing(); f.sq = -.1; } e.in = 1; } else e.in = 0;
      if (!e.used && e.t > 6 && inn(o) && ["run", "walk", "turn"].includes(o.st) && canHit(o)) { e.used = 1; const v = Math.sign(o.vx) || o.dir; set(o, "slip"); o.vx = v * 9; sfx.water(); hype(.4); push("txt", o.x, o.y - 225, { s: "¡RESBALÓN!", c: "#fff", d: .03 }); spark(o.x, o.y - 6, "#aee2ff", 12, 8); }
      if (o.id === "jd" && !e.dead && (ent.some(x => x.k === "boom" && x.t > 8 && x.own === o && Math.abs(x.x - e.x) < 120 && Math.abs(x.y - e.y) < 130))) { e.dead = 1; for (let i = 0; i < 9; i++) fx.push({ k: "smk", x: e.x + rnd(-70, 70), y: e.y - rnd(0, 30), vx: 0, vy: -2, l: 1, d: .03, r: rnd(12, 24) }); } }
    if (e.k === "hvy") { if (e.t > 8) { const n = Math.min(1, (e.t - 8) / 22), a = (e.gr < 0 ? e.y1 - 780 - 430 : e.y1 - 780); if (e.gr < 0) e.y += 34; else e.y = a + 780 * n * n;
        if (e.t > 14 && hit(e.x, e.y - 40, 52, { dmg: 12, ang: 78, b: 42, g: .7, dir: Math.sign(o.x - e.x) || 1, heavy: 1 })) { e.dead = 1; sfx.water(); spark(e.x, e.y - 30, "#aee2ff", 26, 14); }
        else if (e.gr >= 0 && n >= 1) { e.dead = 1; sfx.water(); if (!calm) shake = Math.max(shake, 7); puddle(e.own, e.x, e.gr); spark(e.x, e.y1 - 20, "#aee2ff", 18, 12); } else if (e.y > OUT.bot) e.dead = 1; } }
    if (e.k === "nube") { const f = e.own; if (e.on && f.st === "atk" && f.mv === SP.rainn.u && !f.hl) { e.x = f.x; e.y = f.y - 262; } else if (!e.on || f.st !== "atk" || f.mv !== SP.rainn.u) { if (e.on) { e.on = 0; e.t = 0; } e.y -= 11.5; if (e.t > 52) e.dead = 1; }
      if (hit(e.x, e.y + 6, 58, { hl: 3, dmg: 2, ang: 82, b: 40, g: .06, dir: Math.sign(o.x - e.x) || 1 })) spark(e.x, e.y, "#fff", 10, 7); if (tick % 2 === 0) fx.push({ k: "s", x: e.x + rnd(-60, 60), y: e.y + 26, vx: 0, vy: 9, l: 1, d: .07, c: "#aee2ff", r: 4 }); }
    if (e.k === "boom") { if (e.t === 9) { sfx.fire(); if (!calm) shake = Math.max(shake, 5); } if (e.t >= 9 && e.t < 15) { flame(e.x, e.y, 4, 44); hit(e.x, e.y, 62, { dmg: 8, ang: 60, b: 38, g: .55, dir: Math.sign(o.x - e.own.x) || e.dir }); } if (e.t > 26) e.dead = 1; }
    if (e.k === "exp" && e.t > 17) e.dead = 1;
  } ent = ent.filter(e => !e.dead);
}

/* ───────── máquina ───────── */
function think(f, o) {
  const A = f.ai, lv = level, I = { x: 0, y: 0, p: {}, h: {} }, c = Math.sign(-f.x) || 1, dx = o.x - f.x, d = Math.abs(dx), to = Math.sign(dx) || 1, dy = o.y - f.y, R1 = Math.random, sk = [.25, .55, .85][lv];
  const pr = k => { I.p[k] = 1; I.h[k] = 1; }; if (lv === 3) { // práctica: el rival hace lo que elijas
    if (dummy === 3 && !f.dead) { // el rival te agarra en el aire, para practicar cómo soltarte
      if (f.st === "ahold") { if (f.t > 16) I.y = -1; return I; } if (["hit", "held", "down", "dizzy", "atk"].includes(f.st)) return I;
      if (Math.abs(f.x) > EDGE - 40) { I.x = c; return I; } if (d > 60) I.x = to; if (!air(f)) { if (air(o) && d < 260) { pr("j"); I.h.j = 1; } else if (d < 170) I.x = 0; } else { I.h.j = 1; if (d < 105 && Math.abs(dy) < 80 && !o.agl) pr("g"); } return I; }
    if (["hit", "held", "down", "dizzy"].includes(f.st) || !dummy || f.dead) return I; if (Math.abs(f.x) > 420) { I.x = c; return I; }
    if (!air(f)) { if (f.t > 34) { pr("j"); I.h.j = 1; } } else { I.h.j = 1; if (dummy === 2 && !f.used.dodge && f.vy > -9) pr("s"); } return I; }
  if (f.dead || o.dead && !air(f) && f.gr === 0) { if (!f.dead && Math.abs(f.x) > 90) I.x = c * .6; return I; }
  if (f.st === "held") { if (inAir(f, o)) { if (f.esc === 6 && R1() < sk * f.win * .022) pr("g"); return I; } if (R1() < sk * .25) pr("a"); return I; }
  if (f.st === "ahold") { if (f.t === 9 + (R1() * 5 | 0) || f.t > 14) { const out = Math.abs(f.x) > EDGE - 60; if (out) { if (R1() < .5) I.y = 1; else I.x = Math.sign(f.x); } else if (o.pc > 95) I.x = Math.sign(f.x) || f.dir; else I.y = R1() < .5 ? -1 : 1; } return I; }
  if (f.st === "hold") { if (f.t > 10) { if (R1() < .12) pr("a"); else if (f.t > 24) { const e = Math.sign(f.x) || f.dir; if (o.pc < 60 && R1() < .4) I.p.d = 1; else I.x = Math.abs(f.x) > 200 ? e : f.dir; } } return I; }
  if (f.st === "ledge") { if (f.t > [40, 26, 14][lv] + (tick % 17)) { const r = R1(); r < .4 ? pr("u") : r < .6 ? pr("j") : r < .8 ? pr("a") : pr("s"); } return I; }
  if (f.st === "hit") { I.x = c * sk; I.y = o.dead ? 0 : -.3; if (f.tum && f.y > -90 && f.vy + f.ky > 0 && R1() < sk * .16) pr("s"); return I; }
  if (f.st === "down") { if (R1() < .1) { if (R1() < .5) I.x = c; else pr("u"); } return I; }
  if (f.st === "dizzy" || f.st === "slip") return I;
  if (f.st === "atk" && f.mv.rope) { if (!f.rp && (f.t === 30 && R1() < sk || f.t > 14 && f.t < 26 && R1() < .02)) pr("b"); return I; }
  if (f.fire >= 100 && !air(f) && ["idle", "walk", "run"].includes(f.st) && d < 135 && Math.abs(dy) < 70 && o.inv <= 0 && o.st !== "shield" && R1() < (["land", "atk", "dizzy", "slip"].includes(o.st) ? .3 : .05) * sk) { f.dir = to; pr("b"); return I; }
  if (f.st === "atk" && f.mv === SP.rainn.u) { I.x = f.y > 0 && Math.abs(f.x) < EDGE + 70 ? -c : Math.abs(f.x) > EDGE - 60 ? c : 0; if (Math.abs(f.x) < EDGE - 40 && f.y < -60) pr("s"); return I; }
  if (f.st === "atk" && f.mv.cj && f.conn && (!f.mv.cjh || f.done[2] && Math.abs(f.x) < EDGE + 60)) { I.x = to; if (R1() < sk * .4) pr("j"); return I; }
  // volver al escenario
  if (air(f) && (Math.abs(f.x) > EDGE - 20 || f.y > 30)) { I.x = f.y > 175 && Math.abs(f.x) < EDGE + 50 ? -c : c; const under = f.y > 20; if (f.st === "help") return I;
    if (f.vy > 0 && (under || Math.abs(f.x) > EDGE + 260)) { if (f.jumps > 0 && f.vy > 3) pr("j"); else if (Math.abs(f.x) > EDGE + 330 && !f.used.side && f.y < 60) { I.x = c; pr("b"); } else if (f.y > 110 + (1 - sk) * 200 * R1() || Math.abs(f.x) > EDGE + 200 && f.y > -60) { I.y = -1; pr("b"); } } return I; }
  if (f.st === "shield") { I.h.s = A.sh-- > 0 ? 1 : 0; if (d < 110 && !o.mv && R1() < sk * .2) pr("g"); else if (R1() < .015) I.p[to > 0 ? "l" : "r"] = 1; return I; }
  if (f.st === "atk" && f.mv.next && f.done.any) { if (R1() < sk * .4) pr("a"); return I; }
  if (f.st === "atk" && f.mv.ch) { I.h[f.mv.chk || "h"] = A.ch-- > 0 ? 1 : 0; return I; }
  const brink = Math.abs(f.x) > EDGE - 170 && f.gr !== 0 && f.vx * -c > -3; if (f.st === "atk") { if (air(f)) I.x = brink ? c : to * .6; return I; }
  // defensa
  const danger = o.st === "atk" && d < 190 && Math.abs(dy) < 200 && o.t < 12 || ent.some(e => e.own === o && (e.k === "gota" && !e.dn && Math.abs(e.x - f.x) < 170 && Math.sign(f.x - e.x) === Math.sign(e.vx) || e.k === "hvy" && e.t > 8 && Math.abs(e.x - f.x) < 100));
  if (danger && !A.seen) { A.seen = 1; if (f.id === "jd" && !ent.some(e => e.k === "hvy") && R1() < sk * .22) { I.y = 1; pr("b"); return I; } if (R1() < sk * .75) { if (air(f)) { if (!f.used.dodge && R1() < .4) pr("s"); } else { A.sh = 16 + R1() * 12 | 0; I.h.s = 1; if (ent.some(e => e.k === "hvy" && e.own === o)) { A.sh = 0; I.h.s = 0; A.x = -to; A.t = 16; } } return I; } } if (!danger) A.seen = 0;
  if (f.st === "air" && air(o) && !f.used.ag && !o.agl && d < (f.id === "rainn" ? 160 : 115) && Math.abs(dy) < 90 && R1() < (o.st === "adodge" ? .3 : o.st === "hit" ? .09 : .04) * sk) { I.x = to; pr("g"); return I; }
  if (--A.t > 0) { I.x = A.x; I.y = A.y; return I; }
  A.t = rnd([18, 9, 4][lv], [34, 18, 9][lv]) | 0; A.x = A.y = 0; const r = R1(), kill = o.pc > 75, off = Math.abs(o.x) > EDGE + 10 || o.y > 20;
  if (off && !air(f)) { const e = Math.sign(o.x); if (Math.abs(f.x) < EDGE - 130) { A.x = I.x = e; A.t = 5; } else if (f.dir !== e) I.x = e * .5; else if (o.st === "ledge" && r < .25) { I.y = 1; pr("h"); A.ch = 8; } else if (r < .2) pr("b"); return I; }
  if (o.inv > 25) { A.x = I.x = Math.abs(f.x) > EDGE - 140 ? c : -to; return I; }
  if (air(f) && brink && f.y > -330 && !off) { I.x = c; A.t = 2; if (d < 110 && Math.abs(dy) < 110 && r < .3) { I.x = 0; pr("a"); } return I; }
  if (air(f)) { I.x = A.x = to; A.t = 3; if (d < 130 && Math.abs(dy) < 190) { if (dy < -90) I.y = -1; else if (dy > 90) I.y = 1; else if (r < .35) I.x = 0; if (r < .3 + sk * .6) pr("a"); } else if (dy < -190 && f.vy > 2 && f.jumps > 0 && r < .4) pr("j"); return I; }
  if (f.id === "jd" && dy < -90 && dy > -330 && d < 80 && air(o) && r < .22) { I.y = -1; I.x = to * .3; pr("b"); return I; }
  if (dy < -120 && d < 260) { if (dy > -290 && d < 70 && r < .6) { I.y = -1; pr(kill && r < .3 ? "h" : "a"); A.ch = 0; } else { A.x = I.x = to; pr("j"); A.t = 6; } return I; }
  if (dy > 120 && f.gr > 0) { I.y = 1; I.p.d = 1; A.y = 1; A.x = to; return I; }
  if (d > 420) { if (r < .22) { if (f.id === "rainn") { if (f.gota) { if (R1() < .45) I.y = 1; else I.x = to; } pr("b"); } else A.x = I.x = to; } else A.x = I.x = to; if (r > .86) pr("j"); return I; }
  if (f.id === "rainn" && d > 135 && d < 225 && !air(o) && Math.abs(dy) < 40 && R1() < (["shield", "land"].includes(o.st) ? .45 : .07) * sk) { if (f.dir !== to) I.x = to * .5; else { I.x = 0; pr("g"); } return I; }
  if (d > 135) { if (r < .5) { A.x = I.x = to; A.t = Math.min(A.t, 8); if (d < 230 && f.st === "run" && r < .22) pr("a"); } else if (r < .72) { A.x = I.x = to; pr("j"); I.h.j = R1() < .5 ? 1 : 0; } else if (r < .84) { I.x = to; if (f.id === "jd" && d < 300 && R1() < .6) I.x = 0, f.dir = to; pr("b"); A.ch = d > 300 ? 14 + R1() * 26 | 0 : 0; } else if (r < .92) A.x = I.x = -to * .6; return I; }
  if (f.dir !== to) { I.x = to * .5; if (r < .5) { pr("a"); I.x = to; } return I; }
  if (o.st === "shield" && r < sk) { pr("g"); return I; }
  if (kill && r < .25 + sk * .3) { I.x = to; pr("h"); A.ch = o.st === "dizzy" ? 55 : R1() * 14 | 0; return I; }
  if (o.st === "dizzy") { I.x = to; pr("h"); A.ch = 55; return I; }
  if (r < .22) pr("a"); else if (r < .38) { I.y = 1; pr("a"); } else if (r < .52) { I.x = to; pr("a"); } else if (r < .62) { I.y = -1; pr("a"); } else if (r < .76) pr("g"); else if (r < .82) { pr("h"); I.x = to; A.ch = 0; } else if (r < .88) { I.y = 1; pr("b"); } else { A.sh = 14; I.h.s = 1; }
  return I;
}

/* ───────── partida ───────── */
function startMatch(id) {
  audio(); mine = id; const other = id === "rainn" ? "jd" : "rainn"; F = [mk(id, -300, 1, "p1"), mk(other, 300, -1, versus === "2p" ? "p2" : "cpu")]; F.forEach(f => f.used = {}); mode = "fight"; paused = false; seq = 0; fx = []; ent = []; stop = slow = manga = 0; phase = "intro"; pt0 = 0; msg = ""; keysOff();
  $("#home").hidden = $("#over").hidden = true; $("#hud").hidden = $("#tools").hidden = false; cam.w = 1900;
  $("#dum").hidden = level !== 3 || versus !== "cpu";
  F.forEach((f, i) => { const s = els[i].el; els[i].fb.hidden = f.id !== "jd"; els[i].fr = -1; s.style.setProperty("--c", CH[f.id].color); s.querySelector(".nm").textContent = CH[f.id].name; s.querySelector(".who").textContent = i ? (versus === "2p" ? "Jugador 2" : level === 3 ? "Práctica" : "Máquina") : "Jugador 1"; const c = s.querySelector("canvas").getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = CH[f.id].color; c.fillRect(0, 0, 144, 144); c.translate(72, 80); c.scale(i ? -2.3 : 2.3, 2.3); head(c, f.id, CH[f.id].pal); }); resize();
}
function home() { mode = "home"; paused = false; F = [mk("rainn", -120, 1), mk("jd", 120, -1)]; F.forEach(f => f.used = {}); ent = []; fx = []; manga = 0; $("#home").hidden = false; $("#over").hidden = $("#hud").hidden = $("#tools").hidden = true; }
function overlay(t, p, b, fn) { $("#ot").textContent = t; $("#op").textContent = p; $("#o1").textContent = b; $("#o1").onclick = fn; $("#over").hidden = false; $("#o1").focus(); }
function pause(on) { if (mode !== "fight" || phase === "end" || on === paused) return; paused = on; keysOff(); if (on) overlay("Pausa", "", "Seguir", () => pause(false)); else { $("#over").hidden = true; document.activeElement.blur(); } $("#okeys").hidden = !on; }
function update() {
  tick++; if (shake > 0) shake *= .88; if (shake < .4) shake = 0;
  for (const p of fx) { p.x += p.vx; p.y += p.vy; if (p.k === "s") { p.vy += .35; p.vx *= .95; } p.l -= p.d; } fx = fx.filter(p => p.l > 0); if (fx.length > 300) fx.splice(0, fx.length - 300);
  live(); if (mode === "home") { if (tick % 260 === 0) hype(.5); return; } if (manga > 0) manga--; const [a, b] = F;
  if (stop > 0) { stop--; latch(); return; } if (slow > 0 && !manga) { slow--; if (tick % 3) { latch(); return; } } pt0++;
  if (phase === "intro") { F.forEach((f, i) => { if (pt0 !== 6 + i * 20) return; if (!calm) shake = 9; f.sq = -.3; if (f.id === "jd") { sfx.snap(); sfx.fire(); for (let y = 0; y < 260; y += 26) flame(f.x, -y, 5, 46); } else { sfx.water(); spark(f.x, -30, "#aee2ff", 34, 15); push("ring", f.x, -6, { c: "#aee2ff", r: 130, flat: 1 }); } }); if (pt0 === 42) { msg = "¿LISTOS?"; }
    if (pt0 === 76) { phase = "fight"; pt0 = 0; msg = "¡PELEA!"; sfx.bell(); } } else if (phase === "fight" && pt0 === 30) msg = "";
  else if (phase === "ko" && pt0 > 26 && pt0 < 150) { const w = F.find(f => f.lives > 0); if (pt0 === 60) msg = ""; if (w && !air(w) && !w.dead && !["win", "hit", "down"].includes(w.st)) { set(w, "win"); w.vx = 0; w.charge = 0; w.dir = w.x > 0 ? -1 : 1; hype(1); } if (w && w.st === "win" && pt0 % 4 === 0) w.id === "jd" ? flame(w.x + rnd(-90, 90), w.y, 2, 22) : spark(w.x + rnd(-90, 90), w.y - 230, "#aee2ff", 2, 3); if (pt0 % 30 === 0) hype(.9); }
  else if (phase === "ko" && pt0 === 150) { const w = F.find(f => f.lives > 0), y = w === a; phase = "end"; msg = ""; const s = f => `${CH[f.id].name}: ${Math.round(f.stats.dmg)}% de daño hecho`; $("#okeys").hidden = true; overlay(versus === "2p" ? `Gana ${CH[w.id].name}` : y ? "¡Ganaste!" : "Perdiste", `${s(a)}. ${s(b)}.`, "Revancha", () => startMatch(mine)); return; }
  const go = phase === "fight" || phase === "ko" && pt0 < 26, Ia = go ? a.ctl === "cpu" ? think(a, b) : read(0) : none(), Ib = go ? b.ctl === "cpu" ? think(b, a) : read(1) : none();
  step(a, b, Ia); step(b, a, Ib); const ha = !a.hl && strikes(a, b), hb = !b.hl && strikes(b, a); if (ha) ha(); if (hb) hb(); ents();
  if (!a.dead && !b.dead && !air(a) && a.gr === b.gr && Math.abs(a.x - b.x) < 50 && ![a.st, b.st].some(s => ["held", "hold", "ahold", "roll", "down", "atk"].includes(s))) { const p = (50 - Math.abs(a.x - b.x)) * .15 * (b.x >= a.x ? 1 : -1); a.x -= p; b.x += p; }
  if (phase === "fight") F.forEach(f => { if (!f.dead && f.st !== "spawn" && (Math.abs(f.x) > OUT.x || f.y > OUT.bot || f.y < OUT.top && f.st === "hit")) { if (level === 3 && versus === "cpu" && f.lives === 1) f.lives = 2; die(f); } });
}
const POSE = { shield: "block", squat: "squat", crouch: "crouch", help: "help", land: "squat", ledge: "ledge", hold: "hold", ahold: "ahold", held: "gut", roll: "roll", spot: "spot", adodge: "roll", down: "down", up: "crouch", dizzy: "dizzy", slip: "slip", win: "win", spawn: "idle", taunt: "idle" };
let no3 = 0; const G3D = () => !no3 && window.P3D && P3D.listo; let A3 = 1;
function animate() {
  for (const f of F) { const rest = f.id === "jd" ? "jd" : "idle"; let n = POSE[f.st] || rest, k = .34;
    if (f.hl > 0) continue; let T = null; f.ph += Math.abs(f.vx) * .026;
    const cyc = (a, b) => { const w = .5 + .5 * Math.sin(f.ph); return P[a].map((v, i) => v + (P[b][i] - v) * w); }; // el paso avanza con la distancia: los pies no patinan
    if (f.st === "walk") { T = cyc("w1", "w2"); k = .4; } else if (f.st === "run") { T = f.t < 5 ? P.r1 : cyc("r1", "r2"); k = .5; } else if (f.st === "turn") { n = "k0"; k = .5; } else if (f.st === "air") { n = f.vy < 2 ? "jump" : "fall"; k = .28; }
    else if (f.mv) { n = f.mv.k.filter(a => a[0] <= f.t).pop()[1]; k = .66; if (n === "idle") n = rest; } else if (f.st === "hit") { n = air(f) && f.tum ? "hit" : f.gut ? "gut" : "hit"; k = .5; } if (mode === "home") n = rest; if (f.st === "held" && f.gr === null) n = "agd";
    if (f.st === "win" && f.id === "rainn") n = "pray"; if (f.st === "taunt") { n = f.id === "rainn" ? (f.t < 40 ? "pray" : "up") : f.t < 13 ? "sn0" : f.t < 34 ? "sn1" : "up"; k = .4; }
    if (n === rest && (mode === "home" || f.st === "idle")) { const c = (tick + (f.id === "jd" ? 170 : 0)) % 340; if ((mode === "home" || f.t > 150) && c > 260) { n = f.id === "jd" ? "toss" : "fix"; k = .14; if (f.id === "jd" && c % 5 === 0) flame(f.x + f.dir * 60, f.y - 150 - Math.sin((c - 260) / 80 * Math.PI) * 46, 1, 13); } } // gestos cuando está quieto
    if (G3D()) P3D.paso(f, n, T, P, tick); T = T || P[n]; for (let i = 0; i < 11; i++) f.q[i] += (T[i] - f.q[i]) * k; f.hk += ((air(f) || f.st === "ledge" ? 1 : 0) - f.hk) * .4; if (!["roll", "hit"].includes(f.st) && !(f.mv && f.mv.roll)) f.spin *= .6;
    if (f.mv && f.charge > 0 && f.t <= f.mv.ch) f.q[0] += Math.sin(tick * 1.9) * 1.6;
    if (n === rest || n === "win") { const s = Math.sin(tick * .09 + (f.id === "jd" ? 2 : 0)); f.q[0] += s * .35; f.q[2] += s * .6; f.q[4] -= s * .5; f.q[6] += s * .3; f.q[8] -= s * .3; }
    f.sway += (((f.vx + f.kx) * f.dir * 1.3 + (air(f) ? f.vy * .5 : 0) + Math.sin(tick * .07) * 2) - f.sway) * .15; f.sway = clamp(f.sway, -18, 18); f.sqv = (f.sqv - f.sq * .34) * .62; f.sq += f.sqv; f.fd += ((f.mv && f.mv.rev && f.t >= f.mv.rev[0] && f.t < f.mv.rev[1] ? -f.dir : f.dir) - f.fd) * .55; }
}

/* ───────── pintar ───────── */
let CW = 1, CHh = 1, dpr = 1, camK = 1;
function resize() { const r = $("#stage").getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.7e6 / Math.max(1, r.width * r.height))); CW = r.width; CHh = r.height; cv.width = Math.round(CW * dpr); cv.height = Math.round(CHh * dpr); }
function fighter(f, man) {
  if (f.dead || mode === "fight" && phase === "intro" && pt0 < 6 + F.indexOf(f) * 20) return; const C = CH[f.id], dip = f.gr > 0 ? LIFE.dip[f.gr] : 0;
  if (!man) { let py = null; for (const p of PL) if (f.x > p.a && f.x < p.b && p.y >= f.y - 2 && (py === null || p.y < py)) py = p.y; if (py !== null) { const k = clamp(1 - (py - f.y) / 500, .25, 1); g.fillStyle = `rgba(16,9,38,${(PLAIN ? .22 : .5) * k})`; g.beginPath(); g.ellipse(f.x, py + 5, 58 * k, 8 * k, 0, 0, 7); g.fill(); } }
  g.save(); const vb = f.hl > 0 && f.st === "hit" ? (tick % 4 < 2 ? 1 : -1) * Math.min(9, 2 + f.hl * .5) : 0, fd = Math.abs(f.fd) < .4 ? .4 * f.dir : f.fd; g.translate(f.x + vb, f.y + dip); g.scale(fd * (1 - f.sq * .8), 1 + f.sq);
  const wh = (f.flash > 2 || f.charge > 0 && f.mv && f.t <= f.mv.ch && tick % 8 < 2) && !man, pal = wh ? { ...C.pal, skin: W3, top: W3, leg: W3, shoe: W3, wrap: W3, hair: W3 } : man ? C.man : C.pal;
  if (f.inv > 0 && !man && tick % 6 < 3) g.globalAlpha = .55; if (f.st === "help") g.globalAlpha = .75;
  if (G3D() && f.p3 && f.p3.x) { const L = P3D.LADO, bola = f.st === "roll" && f.t < 16 || f.mv && f.mv.roll && f.t < 20; g.setTransform(g.getTransform().scaleSelf(Math.sign(fd) / fd, 1)); P3D.pinta(f, F.indexOf(f), { a: A3, bola, rot: f.q[10] + (f.spin || 0), giro: (1 - Math.min(1, Math.abs(f.fd))) * 1.3, modo: man ? 1 : 0, blanco: wh ? .8 : 0, dt: man ? 0 : camK / 60 }); g.drawImage(P3D.lienzo, -L / 2, -P3D.CY - L / 2, L, L); const h = f.p3.h; f.hands = { hF: h.lh, hB: h.rh, fF: h.lf }; if (f.p3.huella) { f.p3.huella = 0; fx.push({ k: "tinta", x: f.x, y: f.y, vx: 0, vy: 0, l: 1, d: .02, im: P3D.huella(), dir: Math.sign(fd) }); } g.restore(); }
  else { f.hands = body(g, f.id, f.q, pal, { ball: f.st === "roll" && f.t < 16 || f.mv && f.mv.roll && f.t < 20, spin: f.spin, hk: f.hk, sway: f.sway, hurt: ["hit", "down", "dizzy", "held"].includes(f.st), mad: f.st === "atk" && !f.mv.grab || f.st === "ahold" || f.st === "taunt" && f.id === "jd" && f.t > 12, blink: (tick + 40) % 190 < 6 }); g.restore(); }
  if (f.mv === SP.rainn.s && f.t > 8 && f.t < 34 && !f.conn && !man) { const L = (190 + f.charge * 90) * Math.min(1, (f.t - 7) / 5); g.save(); g.translate(f.x - f.dir * 56, f.y - 118); g.scale(-f.dir, 1); // el chorro
    for (const [q, c, l] of [[1.35, INK, 1.03], [1, "#2f8dff", 1], [.62, "#8fdcff", .94], [.26, "#fff", .8]]) { const w = (13 + f.charge * 7) * q, y = i => Math.sin(tick * .9 - i * 1.5) * 5 * i / 4 + i * i * 1.6; g.fillStyle = c; g.beginPath(); g.moveTo(0, -w * .6); for (let i = 1; i <= 4; i++) g.lineTo(L * l * i / 4, y(i) - w * (.6 + i * .16)); g.arc(L * l, y(4), w * 1.24, -Math.PI / 2, Math.PI / 2); for (let i = 3; i > 0; i--) g.lineTo(L * l * i / 4, y(i) + w * (.6 + i * .16)); g.lineTo(0, w * .6); g.fill(); } g.restore(); }
  if (f.gota > 0 && f.hands) { if (f.gota > 60 || tick % 8 < 5) gotaAt(f.x + f.hands.hF[0] * fd, f.y + dip + f.hands.hF[1] - 12, 21 + Math.sin(tick * .2) * 1.5); }
  if (f.st === "shield" && !man) { const r = 60 + f.sh * 1.1; g.fillStyle = f.id === "jd" ? "rgba(255,80,50,.32)" : "rgba(80,180,255,.34)"; g.beginPath(); g.arc(f.x, f.y - 100, r, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = PLAIN ? C.color : "#fff"; g.stroke(); }
  if (f.st === "spawn") { g.fillStyle = INK; g.fillRect(f.x - 66, f.y - 2, 132, 20); g.fillStyle = C.color; g.fillRect(f.x - 61, f.y + 3, 122, 10); }
  if (f.st === "dizzy") for (let i = 0; i < 3; i++) { const a = tick * .12 + i * 2.1; star(f.x + Math.cos(a) * 36, f.y - 212 + Math.sin(a) * 8, 12, "#fff", 0, 4); }
}
function star(x, y, r, col, a = 0, n = 8) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); for (let i = 0; i < n * 2; i++) { const q = i % 2 ? r * .36 : r * (i % 4 ? .72 : 1), t = i / n * Math.PI; g.lineTo(Math.cos(t) * q, Math.sin(t) * q); } g.closePath(); g.lineJoin = "miter"; g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.fillStyle = col; g.fill(); g.restore(); }
const cued = (f, o) => f.ctl !== "cpu" && inAir(f, o) && !f.tried && f.esc <= f.win;
function escCue(f, o) { // la tecla para soltarse: el aro se vacía y desaparece cuando ya es tarde
  if (!cued(f, o)) return; const i = F.indexOf(f), k = gp[i].on ? "LB" : i ? "4" : "U", x = f.x, y = f.y - 262, l = 1 - (f.esc - 1) / f.win;
  g.fillStyle = INK; g.beginPath(); g.arc(x, y, 40, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 8; g.lineCap = "butt"; g.beginPath(); g.arc(x, y, 33, -Math.PI / 2, -Math.PI / 2 + 6.283 * l); g.stroke(); big(k, x, y + 13, k.length > 1 ? 28 : 38, "#fff", g, 0); }
function ropes(f) { // cuerdas de fuego y el aro para el lazo
  if (f.st !== "atk" || !f.mv.rope || f.t > RT0 + 4) return; const t = f.t, X = f.x + f.dir * 300, v = f.grab, bow = v ? Math.max(0, (v.x - f.x) * f.dir - 236) : 0, a = clamp(Math.min(t / 6, (RT0 + 4 - t) / 5), 0, 1); g.globalAlpha = a; g.lineCap = "round";
  for (const k of [0, 1, 2]) for (const [w, c] of [[13, INK], [8, "#ff2f2b"], [4, "#ffcf4a"]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); const x = X + k * 15 * f.dir; g.moveTo(x, f.y - 214); g.quadraticCurveTo(x + f.dir * bow * 1.3 + Math.sin(tick * .8 + k) * 3, f.y - 104, x, f.y - 2); g.stroke(); }
  g.globalAlpha = 1; if (tick % 2 === 0) flame(X + rnd(0, 30) * f.dir, f.y - rnd(0, 210), 1, 12);
  if (t > 14 && t <= RT0 && !f.rp) { const on = t >= RW[0], x = f.x, y = f.y - 262, r = 30 + Math.max(0, RT0 - 4 - t) * 3; g.fillStyle = INK; g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill(); for (const [w, c] of [[11, INK], [6, on ? "#ffcf4a" : "#fff"]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); } const i = F.indexOf(f); if (f.ctl !== "cpu") big(gp[i].on ? "B" : i ? "-" : "K", x, y + 12, 34, on ? "#ffcf4a" : "#fff", g, 0); } }
/* puño (o mano abierta) de nube. a = ángulo en pantalla, dir = lado de rainn */
function cloudFist(x, y, a, r, dir, o = {}) {
  g.save(); g.translate(x, y); g.scale(dir, 1); g.rotate(a * D); if (Math.cos(a * D) < -.5) g.scale(1, -1); g.globalAlpha *= o.al === undefined ? 1 : o.al; const W = o.man ? "#fff" : "#eef4ff", S = o.man ? "#fff" : "#a9c0ec";
  const c = o.open ? [[-.75, .1, .34], [-.35, -.3, .42], [-.3, .3, .44], [.05, 0, .55], [.62, -.55, .2], [.86, -.52, .19], [.72, -.2, .21], [1.02, -.18, .2], [.7, .14, .21], [.98, .18, .19], [.2, .62, .23], [.42, .76, .2]]
    : [[-.95, .06, .26], [-.62, -.22, .36], [-.58, .28, .38], [-.12, -.3, .5], [-.12, .28, .5], [.42, -.52, .29], [.56, -.17, .3], [.55, .19, .3], [.4, .52, .27]];
  for (const [q, col] of [[G3D() && !o.man ? 3 : 6, G3D() && !o.man ? "#6f97d8" : INK], [0, W]]) { g.fillStyle = col; for (const [cx, cy, cr] of c) { g.beginPath(); g.arc(cx * r, cy * r, cr * r + q, 0, 7); g.fill(); } }
  g.save(); g.beginPath(); for (const [cx, cy, cr] of c) { g.moveTo(cx * r + cr * r, cy * r); g.arc(cx * r, cy * r, cr * r, 0, 7); } g.clip(); g.fillStyle = S; g.beginPath(); g.ellipse(-.1 * r, 1.02 * r, 1.3 * r, .5 * r, 0, 0, 7); g.fill(); g.restore();
  g.strokeStyle = G3D() && !o.man ? "#6f97d8" : INK; g.lineWidth = Math.max(3, r * .09); g.lineCap = "round"; g.beginPath(); if (!o.open) { for (const fy of [-.35, .01, .36]) { g.moveTo(.76 * r, fy * r); g.lineTo(.3 * r, fy * r); } g.moveTo(-.16 * r, .42 * r); g.quadraticCurveTo(.2 * r, .16 * r, .3 * r, .5 * r); } else { g.moveTo(.1 * r, .42 * r); g.lineTo(.3 * r, .5 * r); } g.stroke(); g.restore();
}
function puffs(x0, y0, x1, y1, al, man) { const n = Math.min(5, Math.hypot(x1 - x0, y1 - y0) / 26 | 0); g.globalAlpha = al; for (const [q, c] of [[G3D() && !man ? 3 : 5, G3D() && !man ? "#6f97d8" : INK], [0, man ? "#fff" : "#dfeaff"]]) { g.fillStyle = c; for (let i = 0; i < n; i++) { const u = (i + .4) / n; g.beginPath(); g.arc(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(tick * .3 + i * 2) * 4, 9 + u * 9 + q, 0, 7); g.fill(); } } g.globalAlpha = 1; }
function chain(x0, y0, x1, y1, al, man) { // cadena de nube: eslabones de frente y de canto
  const L = Math.hypot(x1 - x0, y1 - y0), n = Math.round(L / 14), a = Math.atan2(y1 - y0, x1 - x0); if (n < 2) return; g.globalAlpha = al;
  for (const e of [1, 0]) for (let i = 0; i < n; i++) if (i % 2 === e) { const u = (i + .5) / n; g.save(); g.translate(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(tick * .5 + i * .9) * 5 * Math.sin(u * Math.PI)); g.rotate(a); g.beginPath(); g.ellipse(0, 0, e ? 9 : 11, e ? 1.5 : 7.5, 0, 0, 7); for (const [w, c] of [[G3D() && !man ? 8 : 11, G3D() && !man ? "#6f97d8" : INK], [5, man ? "#fff" : e ? "#a9c0ec" : "#eef4ff"]]) { g.strokeStyle = c; g.lineWidth = w; g.stroke(); } g.restore(); } g.globalAlpha = 1; }
function scope(x, y, r, k, hx, hy) { // la mira en su punto; k = qué tan cargado (el círculo de afuera se cierra)
  g.strokeStyle = "rgba(255,40,60,.55)"; g.lineWidth = 2.5; g.setLineDash([10, 7]); g.beginPath(); g.moveTo(hx, hy); g.lineTo(x, y); g.stroke(); g.setLineDash([]);
  const q = r * (2.5 - 1.2 * k); for (const [w, c] of G3D() ? [[4, k >= 1 ? "#7d0d1e" : RED]] : [[8, INK], [4, k >= 1 ? "#fff" : RED]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, q, 0, 7); g.stroke(); }
  { const R = RED, w = 5; g.save(); g.strokeStyle = G3D() ? "rgba(255,255,255,.7)" : INK; g.lineWidth = w + 5; g.beginPath(); g.arc(x, y, r, 0, 7); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(x + a * r * .3, y + b * r * .3); g.lineTo(x + a * r * 1.38, y + b * r * 1.38); } g.stroke(); g.restore(); mira(x, y, r, w); g.fillStyle = R; g.beginPath(); g.arc(x, y, 3 + 4 * k, 0, 7); g.fill(); } }
const THR = () => [[M.tf, 112, 0], [M.tb, -70, 0], [M.tu, 112, -60], [M.td, 112, 0], [M.af, 96, 0], [M.ab, -90, 0], [M.au, 96, -70], [M.ad, 36, 40]];
function clouds(f, man) { // puños y manos de nube de rainn: se dibujan encima de los dos
  if (f.id !== "rainn" || f.dead) return; const m = f.mv, t = f.t, X = v => f.x + v * f.dir, hx = X(16), hy = f.y - 172, H = f.hands ? [f.x + f.hands.hF[0] * f.dir, f.y + f.hands.hF[1]] : [X(50), f.y - 110];
  if (f.st === "hold" || f.st === "ahold") { const v = f.grab; if (!v) return; (Math.abs(v.x - f.x) > 132 ? chain : puffs)(H[0], H[1], v.x - f.dir * 26, v.y - 104, 1, man); cloudFist(v.x - f.dir * 4, v.y - 104, 0, 37 + Math.sin(tick * .25) * 1.5, f.dir, { man }); return; }
  if (f.st !== "atk" || !m) return;
  if (m.cf) { const h0 = m.h[0][0], h1 = m.h[0][1], u = clamp((t - h0 + 4) / 4, 0, 1), al = clamp((h1 + 10 - t) / 9, 0, 1);
    for (const [x, y, a, R, x0, y0] of m.cf) { if (t < h0 && !man) scope(X(x), f.y + y, 26, t < m.ch ? 0 : t > m.ch ? 1 : f.charge, hx, hy);
      if (u > 0 && al > 0) { const r = (R + f.charge * 14) * (.55 + .45 * u) * (t > h1 ? 1 + (t - h1) * .02 : 1), px = X(x0 + (x - x0) * u), py = f.y + y0 + (y - y0) * u; puffs(X(x0), f.y + y0, px - Math.cos(a * D) * r * .9 * f.dir, py - Math.sin(a * D) * r * .9, al, man); cloudFist(px, py, a, r, f.dir, { man, al }); } } return; }
  if (m.grab || m.agrab) { const [h0, h1, x, y] = m.h[0], al = clamp((h1 + 15 - t) / 4, 0, 1); if (t <= h1 && !man) scope(X(x + 8), f.y + y, 18, clamp(t / h0, 0, 1), hx, hy); if (t > h0 - 4 && al > 0) { const d = t < h0 ? m.tet - (h0 - t) * 6 : t <= h1 ? m.tet + (x - m.tet) * (t - h0) / (h1 - h0) : 40 + (x - 40) * clamp((h1 + 13 - t) / 12, 0, 1), px = X(d); chain(H[0], H[1], px - f.dir * 26, f.y + y, al, man); cloudFist(px, f.y + y, 0, 36, f.dir, { open: 1, man, al }); } return; }
  if (m.thr) { const q = THR().find(e => e[0] === m); if (!q) return; const v = f.grab, a = -m.v[1], c = Math.cos(a * D), n = Math.sin(a * D), bx = q[1], by = q[2] - 100;
    if (t < m.at && v) { if (!man) scope(X(bx + c * 150), f.y + by + n * 150, 22, t / m.at, v.x, v.y - 100); cloudFist(v.x - f.dir * 4, v.y - 104, 0, 37, f.dir, { man }); }
    else { const u = clamp((t - m.at + 1) / 4, 0, 1), al = clamp((m.at + 13 - t) / 8, 0, 1); if (al > 0) { const d = -30 + 100 * u, px = X(bx + c * d), py = f.y + by + n * d; puffs(px - c * f.dir * 90, py - n * 90, px - c * f.dir * 30, py - n * 30, al, man); cloudFist(px, py, a, 42, f.dir, { man, al }); } } }
}
function mira(x, y, r, w = 5) { g.strokeStyle = RED; g.lineWidth = w; g.lineCap = "butt"; g.beginPath(); g.arc(x, y, r, 0, 7); g.moveTo(x + r * .5, y); g.arc(x, y, r * .5, 0, 7); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(x + a * r * .3, y + b * r * .3); g.lineTo(x + a * r * 1.3, y + b * r * 1.3); } g.stroke(); }
function lance(L, l, c) { for (const [h, q] of [[20, c], [10, "#fff"]]) { g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * .6, -h * l * 1.5, L, 0); g.quadraticCurveTo(L * .6, h * l * 1.5, 0, 0); g.fill(); } }
function drawFx(p) { const l = p.l;
  if (p.k === "s") { g.fillStyle = onW(p.c); g.beginPath(); g.arc(p.x, p.y, p.r * l, 0, 7); g.fill(); }
  else if (p.k === "f") { for (const [q, c] of [[1, l > .5 ? "#ff3b2e" : "#8d1230"], [.62, "#ff9a2e"], [.3, "#fff0a0"]]) { const r = p.r * l * q; g.fillStyle = c; g.beginPath(); g.moveTo(p.x, p.y - r * 2.1); g.quadraticCurveTo(p.x + r * 1.5, p.y, p.x, p.y + r); g.quadraticCurveTo(p.x - r * 1.5, p.y, p.x, p.y - r * 2.1); g.fill(); } }
  else if (p.k === "star" && G3D()) impact(p);
  else if (p.k === "star") star(p.x, p.y, p.r * (.5 + l * .6), l > .55 ? "#fff" : p.c, p.a, 7);
  else if (p.k === "ring") { g.strokeStyle = onW(p.c); g.lineWidth = 10 * l; g.beginPath(); const r = p.r * (1.4 - l); g.ellipse(p.x, p.y, r, p.flat ? r * .25 : r, 0, 0, 7); g.stroke(); }
  else if (p.k === "dust") { g.fillStyle = (PLAIN ? "rgba(168,176,192," : "rgba(255,226,216,") + l * .85 + ")"; for (const s of [-1, 1]) { g.beginPath(); g.arc(p.x + s * (54 - l * 34), p.y - 6, 12 * l + 3, 0, 7); g.arc(p.x + s * (76 - l * 44), p.y - 4, 8 * l + 2, 0, 7); g.fill(); } }
  else if (p.k === "dust1") { g.fillStyle = (PLAIN ? "rgba(168,176,192," : "rgba(255,255,255,") + l * .8 + ")"; g.beginPath(); g.arc(p.x, p.y, p.r * (1.3 - l * .5), 0, 7); g.fill(); }
  else if (G3D() && (p.k === "smk" || p.k === "dust1")) { const r = p.r * (2.4 - l), w = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); w.addColorStop(0, `rgba(96,102,140,${l * .34})`); w.addColorStop(1, "rgba(96,102,140,0)"); g.fillStyle = w; g.beginPath(); g.arc(p.x, p.y, r, 0, 7); g.fill(); }
  else if (p.k === "smk") { g.fillStyle = `rgba(${PLAIN ? "140,146,160" : "214,204,226"},${l * .5})`; g.beginPath(); g.arc(p.x, p.y, p.r * (1.7 - l * .7), 0, 7); g.fill(); }
  else if (p.k === "beam") { g.save(); g.translate(p.x, p.y); g.rotate(p.a); const w = 170 * Math.sin(Math.min(1, l * 1.3) * Math.PI * .5); for (const [s, c] of [[1.25, INK], [1, p.c], [.6, "#fff"]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-300, -w * s); g.lineTo(500 + 900 * (1 - l), -w * s * .5); for (let i = 0; i < 5; i++) g.lineTo((i % 2 ? 620 : 860) * s + 900 * (1 - l), -w * s * (.5 - i * .25)); g.lineTo(-300, w * s); g.fill(); } g.restore(); }
  else if (p.k === "arc") { const [k, ...v] = p.tr; g.save(); if (G3D()) { g.globalAlpha = .55 * l; g.globalCompositeOperation = "multiply"; } g.translate(p.f.x, p.f.y); g.scale(p.dir, 1);
    if (k === "l") { g.translate(v[1] < 0 ? -10 : 10, v[0]); lance(v[1] + (v[1] < 0 ? -10 : 10), l, p.c); } else if (k === "l2") { g.translate(0, v[0]); lance(v[1], l, p.c); lance(-v[1], l, p.c); }
    else { const [cx, cy, R0, a0, a1] = v, cc = a0 > a1, am = (a0 + a1) / 2; g.translate(cx, cy); for (const [w, c] of [[34, p.c], [16, "#fff"]]) { g.fillStyle = c; g.beginPath(); g.arc(0, 0, R0, a0, a1, cc); g.quadraticCurveTo((R0 - w * l * 2.2) * Math.cos(am) * 1.15, (R0 - w * l * 2.2) * Math.sin(am) * 1.15, R0 * Math.cos(a0), R0 * Math.sin(a0)); g.fill(); } } g.restore(); }
  else if (p.k === "tinta") { const L = P3D.LADO; g.save(); g.globalAlpha = Math.min(1, l * 1.3) * .6; g.globalCompositeOperation = "multiply"; g.translate(p.x, p.y); g.scale(p.dir, 1); g.drawImage(p.im, -L / 2, -P3D.CY - L / 2, L, L); g.restore(); }
  else if (p.k === "txt") big(p.s, p.x, p.y - (1 - l) * 30, 38, p.c); }
function impact(p) { const l = p.l, R = p.r * (1.5 - l * .5), n = p.big ? 13 : 8; g.save(); g.translate(p.x, p.y); g.lineCap = "round";
  const w = g.createRadialGradient(0, 0, 0, 0, 0, R * 1.1); w.addColorStop(0, `rgba(255,255,255,${Math.min(1, l * 1.6)})`); w.addColorStop(.45, `rgba(255,255,255,${l * .8})`); w.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = w; g.beginPath(); g.arc(0, 0, R * 1.1, 0, 7); g.fill();
  for (let i = 0; i < n; i++) { const q = Math.sin(i * 12.9 + p.a * 7) * .5 + .5, a = p.a + i / n * 6.283 + q * .4, fw = p.dx === undefined ? 0 : Math.max(0, Math.cos(a) * p.dx + Math.sin(a) * p.dy), r0 = R * (.45 + (1 - l) * .9), r1 = r0 + R * (.35 + q * .7 + fw * 1.5) * Math.min(1, l * 1.7), h = (2.5 + q * 4 + fw * 4) * l * (p.r / 60), c = Math.cos(a), d = Math.sin(a); g.globalAlpha = Math.min(.92, l * 1.5); g.fillStyle = i % 3 === 1 ? "#2a1f4d" : p.c === "#fff" ? "#8b95aa" : p.c; g.beginPath(); g.moveTo(c * r0, d * r0); g.quadraticCurveTo(c * (r0 + r1) / 2 - d * h * 1.6, d * (r0 + r1) / 2 + c * h * 1.6, c * r1, d * r1); g.quadraticCurveTo(c * (r0 + r1) / 2 + d * h, d * (r0 + r1) / 2 - c * h, c * r0, d * r0); g.fill(); } g.restore(); }
function drop(x, y, L, r) { for (const [s, c] of [[1.2, INK], [1, "#2f8dff"], [.62, "#a8e4ff"], [.28, "#fff"]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - L * s); g.quadraticCurveTo(x + r * 1.25 * s, y - r * 2, x + r * s, y - r * .7); g.arc(x, y - r * .7, r * s, 0, Math.PI); g.quadraticCurveTo(x - r * 1.25 * s, y - r * 2, x, y - L * s); g.fill(); } }
function drawEnt(e) {
  if (e.k === "gota") gotaAt(e.x, e.y, 27, Math.atan2(e.vy, e.vx) - Math.PI / 2);
  if (e.k === "pud") { const l = Math.min(1, e.t / 8, Math.max(0, (PUDL - e.t) / 25)), w = e.w * l, y = e.y + 5 + (LIFE.dip[e.gr] || 0); if (e.t > PUDL - 50 && tick % 8 < 3) g.globalAlpha = .5; for (const [q, c, dy] of [[1.06, INK, 0], [1, "#2f8dff", 0], [.8, "#7fd0ff", -1]]) { g.fillStyle = c; g.beginPath(); g.ellipse(e.x, y + dy, w * q, (q > 1 ? 13 : 10) * q * l, 0, 0, 7); g.fill(); } g.fillStyle = "#fff"; g.beginPath(); g.ellipse(e.x - w * .3, y - 3, w * .22, 2.4, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
  if (e.k === "hvy") { if (e.gr >= 0) { const k = Math.min(1, e.t / 30); g.strokeStyle = PLAIN ? "#2f8dff" : "#fff"; g.fillStyle = `rgba(16,9,38,${.25 + .4 * k})`; g.lineWidth = 4; g.beginPath(); g.ellipse(e.x, e.y1 + 4, 26 + 34 * k, 6 + 5 * k, 0, 0, 7); g.fill(); g.stroke(); } if (e.t > 8) drop(e.x, e.y, 170, 46); }
  if (e.k === "nube") { const a = e.on ? 1 : Math.min(1, (53 - e.t) / 18), x = e.x, y = e.y + Math.sin(tick * .2) * 3; g.globalAlpha = Math.max(0, a); for (const [p, c] of [[6, INK], [0, "#dfeaff"]]) { g.fillStyle = c; g.beginPath(); for (const [dx, dy, r] of [[-52, 6, 24], [-22, -12, 34], [20, -16, 36], [54, 4, 26], [0, 10, 28]]) { g.moveTo(x + dx + r + p, y + dy); g.arc(x + dx, y + dy, r + p, 0, 7); } g.fill(); } g.fillStyle = "#9fb8e6"; g.beginPath(); g.ellipse(x, y + 22, 62, 11, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
  if (e.k === "boom") { if (e.t < 9) star(e.x, e.y, 14 + e.t * 2, "#ffcf4a", 0, 4); else { const r = 74 * Math.min(1, (e.t - 6) / 6) * (1 - Math.max(0, e.t - 17) / 10); star(e.x, e.y, r * 1.35, "#ff2f2b", 0, 10); star(e.x, e.y, r * .8, "#ffb03a", .3, 9); } }
  if (e.k === "exp") { const u = Math.min(1, (e.t + 2) / 5), v = 1 - Math.max(0, e.t - 7) / 11, r = e.r * u * v; if (r > 3) { star(e.x, e.y, r * 1.35, "#ff2f2b", e.x % 6, 11); star(e.x, e.y, r, "#ff962e", .4, 9); star(e.x, e.y, r * .6, "#fff3b0", .1, 8); } }
}
function big(s, x, y, size, col = "#fff", c = g, lw = .2) { c.font = `italic 900 ${size}px "Exo 2", Impact, sans-serif`; c.textAlign = "center"; c.lineJoin = "round"; c.strokeStyle = INK; c.lineWidth = size * lw; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }
function rays(x, y, col, n, in0, W, seed) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.sin(i * 7.3 + seed) * .05, w = .008 + Math.abs(Math.sin(i * 3.1 + seed)) * .022, r = in0 * (1 + Math.abs(Math.sin(i * 5.7 + seed * 2)) * .9); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a - w) * W, y + Math.sin(a - w) * W); g.lineTo(x + Math.cos(a + w) * W, y + Math.sin(a + w) * W); } g.fill(); }
function gotaAt(x, y, r, a = 0) { g.save(); g.translate(x, y); g.rotate(a); drop(0, r * .7, r * 2.9, r); g.restore(); }
function drops(n, col) { g.strokeStyle = col; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < n; i++) { const x = (i * 137.5 + tick * 2) % (CW + 60) - 30, y = (i * 91.7 + tick * (15 + i % 5)) % (CHh + 60) - 40; g.moveTo(x, y); g.lineTo(x - 3, y + 22); } g.stroke(); }
let tone; function dots() { if (!tone) { const c = layer(8, 8, k => { k.fillStyle = "#000"; k.beginPath(); k.arc(2, 2, 1.5, 0, 7); k.arc(6, 6, 1.5, 0, 7); k.fill(); }); tone = g.createPattern(c, "repeat"); } return tone; }
let punch = 0;
function draw() {
  const as = CW / CHh, H = mode === "home", on = F.filter(f => !f.dead), xs = on.map(f => clamp(f.x, -1150, 1150)), ys = on.map(f => clamp(f.y - 90, -900, 380));
  let w = 760 * as, x = 0, y = -110; if (H) { w = Math.max(700, 560 * as); y = -88; } else if (on.length) { const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); w = clamp(Math.max(x1 - x0 + (G3D() ? 620 : 760), (y1 - y0 + (G3D() ? 480 : 620)) * as), G3D() ? 900 : 1150, 2700); if (phase === "ko" && pt0 > 30 && on.length === 1) w = 720 * Math.max(1, as / 1.6); x = (x0 + x1) / 2 * (phase === "ko" ? 1 : .85); y = (y0 + y1) / 2 * .8 - 40; }
  const ck = q => 1 - (1 - q) ** camK; cam.w += (w - cam.w) * ck(H ? .2 : w > cam.w ? .13 : .06); cam.x += (x - cam.x) * ck(.13); cam.y += (y - cam.y) * ck(.13); punch *= G3D() ? .86 ** camK : 0; const s = CW / cam.w * (1 + punch), mid = CHh * .47, sx = rnd(-shake, shake), sy = rnd(-shake, shake) * .7;
  const world = (k = 1, z = 1) => g.setTransform(dpr * s * z, 0, 0, dpr * s * z, dpr * (CW / 2 - cam.x * s * k * z + sx), dpr * (mid - cam.y * s * k * z + sy)), flat = () => g.setTransform(dpr, 0, 0, dpr, 0, 0);
  flat(); if (manga > 0) { g.fillStyle = "#fff"; g.fillRect(0, 0, CW, CHh); const mx = CW / 2 + (mangaAt[0] - cam.x) * s, my = mid + (mangaAt[1] - cam.y) * s; g.fillStyle = dots(); g.fillRect(0, CHh * .72, CW, CHh); rays(mx, my, "#000", 96, Math.min(CW, CHh) * .26, Math.hypot(CW, CHh) * 1.2, manga >> 2); world(); F.forEach(f => fighter(f, true)); F.forEach(f => clouds(f, true)); mira(mangaAt[0], mangaAt[1], 78, 8); return; }
  if (PLAIN) { plainBack(); world(); plainStage(); } else {
  { const z = Math.max(CW / 1500, CHh / 900) * 1.12, W2 = 1500 * z, H2 = 1100 * z; g.drawImage(SKY, (CW - W2) / 2 - cam.x * .05 * s, CHh - H2 + CHh * .04 - cam.y * .04 * s, W2, H2); city(z, (CW - W2) / 2 - cam.x * .05 * s, CHh - H2 + CHh * .04 - cam.y * .04 * s); }
  world(.35, .8); g.drawImage(FAR, -1700, -420, 3400, 1890); flat(); drops(46, "rgba(255,225,240,.4)");
  world(); crowd(); platforms(); g.drawImage(STAGE, -700, -20); flag(); }
  ent.filter(e => e.k === "pud").forEach(drawEnt);
  const [a, b] = F; (b.st === "atk" ? [a, b] : [b, a]).forEach(f => fighter(f)); F.forEach(f => { clouds(f); ropes(f); }); ent.filter(e => e.k !== "pud").forEach(drawEnt); fx.forEach(drawFx); escCue(a, b); escCue(b, a); flat(); if (!PLAIN) drops(24, "rgba(255,255,255,.35)"); if (H) return;
  F.forEach(f => { // burbuja cuando sale de la pantalla, y nombre arriba
    if (f.dead) return; const px = CW / 2 + (f.x - cam.x) * s, py = mid + (f.y - 100 - cam.y) * s; if (px < -10 || px > CW + 10 || py < -10 || py > CHh + 10) { const bx = clamp(px, 56, CW - 56), by = clamp(py, 60, CHh - 60); g.fillStyle = "#fff"; g.strokeStyle = CH[f.id].color; g.lineWidth = 7; g.beginPath(); g.arc(bx, by, 40, 0, 7); g.fill(); g.stroke(); g.save(); g.translate(bx, by + 4); g.scale(f.dir, 1); head(g, f.id, CH[f.id].pal, { hurt: 1 }); g.restore(); }
    else if (!cued(f, foe(f)) && !(f.st === "atk" && f.mv.rope)) { g.fillStyle = CH[f.id].color; g.strokeStyle = INK; g.lineWidth = 4; const ty = py - 158 * s; g.beginPath(); g.moveTo(px - 9, ty - 12); g.lineTo(px + 9, ty - 12); g.lineTo(px, ty); g.closePath(); g.stroke(); g.fill(); } });
  F.forEach((f, i) => { if (f.combo > 1 && f.ct < 60) { const cx = i ? CW * .9 : CW * .1, cy = CHh * .34; big(f.combo, cx, cy, CHh * .13 * (f.ct < 6 ? 1.2 : 1)); big("golpes", cx, cy + CHh * .05, CHh * .042, CH[f.id].color); } });
  if (msg) big(msg, CW / 2, CHh * .25, Math.min(CHh * .19, CW * 1.4 / msg.length) * (1 + Math.max(0, 1 - pt0 / 8) * .7), msg === "¡FUERA!" ? RED : "#fff");
}
const els = [...document.querySelectorAll(".card")].map(el => ({ el, pc: el.querySelector(".pc"), lv: el.querySelectorAll(".lives i"), fb: el.querySelector(".fire"), fi: el.querySelector(".fire i"), v: -1 }));
function heat(p) { const t = clamp(p / 130, 0, 1), a = [255, 255, 255], b = [255, 178, 58], c = [255, 35, 56], m = (u, v, k) => u.map((q, i) => q + (v[i] - q) * k | 0); return `rgb(${t < .4 ? m(a, b, t / .4) : m(b, c, (t - .4) / .6)})`; }
function hud() { if (mode !== "fight") return; F.forEach((f, i) => { const e = els[i], v = Math.floor(f.pc); if (e.v !== v) { if (v > e.v && v) { e.pc.classList.remove("hit"); void e.pc.offsetWidth; e.pc.classList.add("hit"); } e.v = v; e.pc.firstChild.data = v; e.pc.style.color = heat(v); } if (f.id === "jd" && e.fr !== f.fire) { e.fr = f.fire; e.fi.style.width = f.fire + "%"; e.fb.classList.toggle("on", f.fire >= 100); } e.lv.forEach((p, k) => p.classList.toggle("on", f.lives > k)); e.el.classList.toggle("dead", !!f.dead); }); }

let last = 0, acc = 0, fdt = 16.7, lento = 0;
const STEP = 1000 / 60, KEEP = ["x", "y", "spin", "sway", "fd", "sq", "hk"];
function keep() { for (const f of F) { if (f.p3 && f.p3.x) P3D.quieto(f); const o = f.o || (f.o = { q: [] }); for (const k of KEEP) o[k] = f[k]; for (let i = 0; i < 11; i++) o.q[i] = f.q[i]; } for (const e of ent) e.ox = e.x; }
function drawAt(a) { // dibuja entre el paso anterior y el actual, y deja todo como estaba
  A3 = a; if (a >= 1) return draw(); const sv = []; for (const f of F) { const o = f.o; if (!o || Math.abs(f.x - o.x) + Math.abs(f.y - o.y) > 160) { sv.push(null); continue; } const c = { q: f.q }; for (const k of KEEP) { c[k] = f[k]; f[k] = o[k] + (f[k] - o[k]) * a; } f.q = c.q.map((v, i) => o.q[i] + (v - o.q[i]) * a); sv.push(c); } const ex = ent.map(e => e.x); ent.forEach(e => { if (e.k === "wat" && e.ox !== undefined) e.x = e.ox + (e.x - e.ox) * a; });
  draw(); F.forEach((f, i) => sv[i] && Object.assign(f, sv[i])); ent.forEach((e, i) => e.x = ex[i]);
}
function frame(now) {
  requestAnimationFrame(frame); let dt = Math.min(70, now - last); last = now; fdt += (dt - fdt) * .05; if (Math.abs(dt - STEP) < 2.5) dt = STEP; camK = dt / STEP; // en 60 Hz: un paso exacto por cuadro, sin tirones
  if (!paused) { acc += dt; while (acc >= STEP - .01) { acc = Math.max(0, acc - STEP); keep(); const held = stop > 0; update(); if (!held) animate(); } }
  if (G3D() && !paused && document.hasFocus()) { lento = fdt > 19.5 ? lento + 1 : Math.max(0, lento - 1); if (lento > 90 && P3D.N > 340) { lento = 0; P3D.talla(P3D.N > 520 ? 480 : 336); } } if (MUSIC) music(); drawAt(paused || fdt > 14 ? 1 : acc / STEP); hud();
}

/* ───────── controles: teclado (2 jugadores) y control de consola ─────────
   a = golpe, b = especial, h = golpe fuerte, g = agarrar, s = escudo, j = saltar */
const KEYS = [{ KeyA: "l", KeyD: "r", KeyW: "u", KeyS: "d", Space: "j", KeyJ: "a", KeyK: "b", KeyI: "h", KeyU: "g", KeyL: "s", ShiftLeft: "s", KeyT: "t" },
  { ArrowLeft: "l", ArrowRight: "r", ArrowUp: "u", ArrowDown: "d", Numpad0: "j", Numpad1: "a", Numpad2: "b", Numpad5: "h", Numpad4: "g", Numpad3: "s", Numpad6: "t", ShiftRight: "j", Period: "a", Slash: "b", Quote: "h", Semicolon: "g", Enter: "s" }];
const down = [{}, {}], hit = [{}, {}], gp = [{}, {}];
function keysOff() { for (const o of [...down, ...hit]) for (const k in o) delete o[k]; }
function pads() { let l = []; try { l = [...navigator.getGamepads()].filter(Boolean); } catch (e) {} return l; }
function poll() { const L = pads(), solo = versus !== "2p"; for (let i = 0; i < 2; i++) { const p = L.length > 1 || solo ? L[i] : i === 1 ? L[0] : null, G = gp[i]; if (!p || solo && i) { G.on = 0; continue; } const b = n => p.buttons[n] && p.buttons[n].value > .4, X = p.axes[0] || 0, Y = p.axes[1] || 0, N = { a: b(0), b: b(1) || b(2) && 0, j: b(2) || b(3), g: b(4) || b(5), s: b(6) || b(7), t: b(8), h: Math.hypot(p.axes[2] || 0, p.axes[3] || 0) > .6 };
    G.x = b(14) ? -1 : b(15) ? 1 : Math.abs(X) > .22 ? X : 0; G.y = b(12) ? -1 : b(13) ? 1 : Math.abs(Y) > .22 ? Y : 0; if (N.h) { G.cx = p.axes[2]; G.cy = p.axes[3]; }
    N.l = G.x < -.6; N.r = G.x > .6; N.u = G.y < -.6; N.d = G.y > .6; const o = G.st || {}; for (const k in N) if (N[k] && !o[k]) { hit[i][k] = 1; if ("lrud".includes(k)) G.fl = tick; } if (b(9) && !G.st9) pause(!paused); G.st9 = b(9); G.st = N; G.on = 1; } }
function latch() { poll(); }
function read(i) { poll(); const K = down[i], G = gp[i], I = { x: (K.r ? 1 : 0) - (K.l ? 1 : 0), y: (K.d ? 1 : 0) - (K.u ? 1 : 0), p: { ...hit[i] }, h: { ...K } }; if (!I.x) I.x = (I.p.r ? 1 : 0) - (I.p.l ? 1 : 0); if (!I.y) I.y = (I.p.d ? 1 : 0) - (I.p.u ? 1 : 0); if (!I.x) I.x = I.p.ax || 0; if (!I.y) I.y = I.p.ay || 0; // toque más corto que un cuadro
  if (G.on) { if (!I.x) I.x = G.x; if (!I.y) I.y = G.y; for (const k in G.st) if (G.st[k]) I.h[k] = 1; I.flick = tick - G.fl < 5; if (I.p.h && G.st.h) { I.x = Math.abs(G.cx) > Math.abs(G.cy) ? Math.sign(G.cx) : 0; I.y = I.x ? 0 : Math.sign(G.cy); } } for (const k in hit[i]) delete hit[i][k]; return I; }
addEventListener("keydown", e => { if (mode !== "fight") return; if (e.code === "Escape" || e.code === "KeyP") { if (!e.repeat) pause(!paused); return; } if (paused || phase === "end") return; KEYS.forEach((m, i) => { const k = m[e.code], n = versus === "2p" ? i : 0; if (k && (i === 0 || versus === "2p" || "lrud".includes(k))) { e.preventDefault(); if (!e.repeat) { const K = down[n]; K[k] = 1; hit[n][k] = 1; if (!"lrud".includes(k)) { hit[n].ax = (K.r ? 1 : 0) - (K.l ? 1 : 0); hit[n].ay = (K.d ? 1 : 0) - (K.u ? 1 : 0); } } } }); });
addEventListener("keyup", e => KEYS.forEach((m, i) => { const k = m[e.code]; if (k) delete down[versus === "2p" ? i : 0][k]; }));
addEventListener("blur", () => pause(true)); document.addEventListener("visibilitychange", () => { if (document.hidden) pause(true); });

document.querySelectorAll(".pick button").forEach(b => b.onclick = () => { b.blur(); startMatch(b.dataset.c); });
if (!(level >= 0 && level <= 3)) level = 3; const lv = [...document.querySelectorAll(".lv button")], paintLv = () => { lv.forEach(b => b.setAttribute("aria-pressed", b.dataset.l === "2p" ? versus === "2p" : versus !== "2p" && +b.dataset.l === level)); $("#home").classList.toggle("dos", versus === "2p"); };
lv.forEach(b => b.onclick = () => { if (b.dataset.l === "2p") versus = "2p"; else { versus = "cpu"; level = +b.dataset.l; store.set("pelea-nivel2", level); } paintLv(); }); paintLv();
$("#dum").onclick = e => { dummy = (dummy + 1) % 4; e.currentTarget.textContent = DUM[dummy]; e.currentTarget.blur(); }; $("#dum").textContent = DUM[0];
$("#o2").onclick = home; $("#pau").onclick = e => { e.currentTarget.blur(); pause(true); };
const paintS = () => $("#snd").textContent = muted ? "Silencio" : "Sonido"; $("#snd").onclick = e => { muted = !muted; store.set("pelea-mute", muted ? 1 : 0); if (master) master.gain.value = muted ? 0 : .5; paintS(); e.currentTarget.blur(); }; paintS();
new ResizeObserver(resize).observe($("#stage")); $("#okeys").innerHTML = $("#home .keys").innerHTML;
home(); requestAnimationFrame(frame);
if (location.search.includes("debug")) window.__p = { M, MV, SP, get F() { return F; }, get s() { return { mode, phase, manga, ent, stop, paused, pt0, LIFE }; }, escWin, sim(n) { for (let i = 0; i < n; i++) { const h = stop > 0; keep(); update(); if (!h) animate(); } }, drawAt, RT, cam() { no3 = 1; for (let i = 0; i < 60; i++) draw(); no3 = 0; hud(); }, freeze() { paused = true; }, setLevel(n) { level = n; }, setDummy(n) { dummy = n; }, press(f, k, x = 0, y = 0) { f.buf = { k, t: 8, x, y }; }, down, hit, set };
}
