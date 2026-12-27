/* Pelea 1080 — prueba jugable. Todo dibujado en código (canvas 2D), sin imágenes.
   Mundo: y = 0 es el piso, negativo = arriba. 60 pasos por segundo. */
{
const $ = s => document.querySelector(s), cv = $("#cv"), g = cv.getContext("2d");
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
   ángulos desde abajo, + = hacia el rival. F = adelante, T = atrás */
const P = {
  idle: [9, 0, 38, 122, 12, 112, 30, 0, -20, -40, 0], jd: [2, 4, 22, 78, -30, 14, 24, 2, -22, -34, 0],
  w1: [13, 2, 32, 118, 20, 115, 36, 14, -28, -52, 0], w2: [13, 2, 44, 126, 4, 108, -4, -40, 16, 6, 0],
  jump: [14, 6, 60, 120, -40, 30, 62, -30, 10, -66, 0], fall: [-4, 6, 100, 140, -80, -40, 34, -8, -12, -50, 0],
  block: [-4, 14, 66, 168, 48, 158, 34, -8, -26, -46, 0],
  j0: [-6, 0, 0, 105, 24, 122, 30, 0, -22, -42, 0], j1: [22, -8, 90, 92, -14, 96, 46, 4, -32, -50, 0],
  c0: [2, 0, 40, 125, -50, 60, 32, 0, -22, -42, 0], c1: [32, -14, 20, 112, 92, 91, 52, 4, -40, -56, 0],
  k0: [4, 6, 50, 130, -20, 80, 70, -30, -8, -20, 0], k1: [-34, 26, -30, 40, -70, -30, 104, 100, -10, -12, 0],
  u0: [30, -4, -20, 60, 10, 100, 58, -20, -10, -62, 0], u1: [-14, -14, 158, 176, -40, 20, 20, 2, -26, -34, 0],
  ak: [-20, 14, -40, 30, -80, -30, 74, 72, 44, -70, 0],
  pray: [6, 18, 40, 150, 46, 148, 20, 0, -14, -24, 0], push: [24, -8, 88, 90, 84, 92, 50, 4, -36, -52, 0],
  sn0: [-4, 6, 60, 140, -30, 10, 26, 2, -22, -32, 0], sn1: [8, -4, 104, 112, -44, -10, 34, 2, -26, -38, 0],
  up: [-8, -10, 160, 172, -40, 0, 24, 2, -24, -32, 0],
  hit: [-28, -26, 30, 70, -10, 40, 34, 4, -8, -36, 0], gut: [38, 24, 40, 80, 10, 50, 20, -14, -24, -40, 0],
  fly: [-20, -30, 70, 110, 60, 90, 60, 20, 30, -10, -64], down: [-4, -6, 40, 20, -30, -10, 14, 2, 26, -14, -90],
  dizzy: [20, 30, 10, 20, -4, 6, 24, -8, -14, -34, 0], win: [-6, -10, 164, 178, -30, 60, 14, 2, -14, -18, 0]
};
/* golpes: duración, activo desde/hasta, daño, empuje, alcance, altura, tiempo aturdido, poses */
const M = {
  a1: { d: 19, s: 5, e: 8, dmg: 4, kx: 3.2, r: 96, y: -140, st: 19, k: [[0, "j0"], [4, "j1"], [13, "idle"]], next: "a2" },
  a2: { d: 23, s: 6, e: 10, dmg: 5, kx: 4, r: 102, y: -132, st: 23, k: [[0, "c0"], [5, "c1"], [16, "idle"]], next: "a3", step: 5 },
  a3: { d: 34, s: 10, e: 14, dmg: 9, kx: 10, ky: -8, r: 116, y: -120, st: 30, heavy: 1, k: [[0, "k0"], [9, "k1"], [23, "idle"]], step: 7 },
  up: { d: 40, s: 8, e: 14, dmg: 8, kx: 2.4, ky: -16.5, r: 84, y: -150, tall: 1, st: 34, heavy: 1, k: [[0, "u0"], [7, "u1"], [26, "idle"]], step: 5 },
  air: { d: 26, s: 5, e: 15, dmg: 7, kx: 5, ky: -5, r: 92, y: -70, tall: 1, st: 24, k: [[0, "jump"], [4, "ak"], [20, "fall"]] }
};
const POW = { rainn: { d: 40, k: [[0, "pray"], [13, "push"], [32, "idle"]], at: 14 }, jd: { d: 40, k: [[0, "sn0"], [11, "sn1"], [32, "jd"]], at: 12 } };
const SUP = { rainn: { d: 120, k: [[0, "pray"]], at: 6 }, jd: { d: 70, k: [[0, "up"], [8, "sn1"]], at: 10 } };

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
  swing() { nz(.22, .12, 900, 2600); }, hit() { nz(.7, .09, 1800, 300); osc(.7, .12, 190, 60); },
  heavy() { nz(1, .22, 1400, 120, "lowpass"); osc(1, .34, 150, 34); osc(.25, .12, 700, 90, "square"); },
  block() { osc(.3, .1, 520, 300, "triangle"); nz(.25, .06, 3000, 1500); }, brk() { nz(.8, .4, 5000, 400); osc(.5, .4, 900, 80, "square"); },
  water() { nz(.45, .35, 500, 3200); osc(.25, .25, 300, 900); }, fire() { nz(.9, .5, 900, 140, "lowpass"); osc(.5, .4, 90, 40, "sawtooth", undefined, 300); },
  snap() { nz(.8, .035, 3600, 2400); osc(.25, .04, 1900, 1200, "square"); }, sup() { osc(.5, .7, 80, 640, "sawtooth", undefined, 1600); nz(.4, .7, 300, 6000); },
  jump() { osc(.18, .13, 220, 480, "triangle"); }, bell() { osc(.35, .8, 660, 655); osc(.2, .8, 1320, 1310); }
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
    if (hurt) { c.fillStyle = pal.ink; c.beginPath(); c.ellipse(13, 17, 3.5, 3, 0, 0, 7); c.fill(); } else line(c, pal.ink, 1.6, 11, 16.5, 17, 15.5);
    const w = new Path2D("M-20 1 Q-27 -34 3 -33 Q25 -31 21 -8 Q2 -12 -20 1Z"); cel(c, w, pal.wrap, pal.ink, 5);
    line(c, pal.wrap[1], 2, -17, -7, 2, -18, 20, -15); line(c, pal.wrap[1], 2, -15, -17, 0, -25, 14, -24);
    const gl = new Path2D("M-6 -5 L21 -8 Q24 0 17 4 Q8 5 5 0 L-6 -1Z"); c.fillStyle = "#08070c"; c.strokeStyle = pal.ink; c.lineWidth = 2; c.stroke(gl); c.fill(gl); line(c, "#fff", 2, 10, -4, 17, -5);
  } else {
    const f = new Path2D("M-13 -4 L-14 -22 L16 -22 L18 -9 L11 -13 L7 -7 L1 -14 L-4 -6Z"); c.fillStyle = pal.hair[0]; c.fill(f);
    c.fillStyle = "#fff"; c.beginPath(); c.moveTo(6, -2); c.lineTo(18, -4); c.lineTo(17, 2); c.lineTo(9, 2); c.fill();
    c.fillStyle = pal.band; c.beginPath(); c.arc(14, -1, 2.6, 0, 7); c.fill(); line(c, pal.ink, 3.4, 4, -5, 18, -5.5); if (hurt) line(c, pal.ink, 2, 7, 1, 17, -1);
    const m = new Path2D(hurt ? "M8 13 L17 11 L16 19 L10 19Z" : "M4 11 Q12 14 18 10 Q16 19 8 17Z"); c.fillStyle = "#fff"; c.fill(m); c.strokeStyle = pal.ink; c.lineWidth = 2; c.stroke(m);
    line(c, pal.ink, 1.4, 6, 14.5, 17, 13);
  }
}
/* devuelve la posición de las manos y el pie de adelante (para efectos) */
function body(c, id, q, pal, o = {}) {
  const C = CH[id], hip = [0, 0], T = 47, S = 48;
  const kF = pt([6, 0], T, q[6]), fF = pt(kF, S, q[7]), kB = pt([-5, 0], T, q[8]), fB = pt(kB, S, q[9]);
  const low = Math.max(fF[1], fB[1]) + 11, flat = clamp(-q[10] / 90, 0, 1), hy = -(low * (1 - flat) + 20 * flat) - (o.air || 0);
  c.save(); c.translate(0, hy); c.rotate(q[10] * D);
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
  const r = q[10] * D, tr = v => [v[0] * Math.cos(r) - v[1] * Math.sin(r), v[0] * Math.sin(r) + v[1] * Math.cos(r) + hy];
  return { hF: tr(hF), hB: tr(hB), fF: tr(fF) };
}

/* ───────── escenario (se pinta una vez) ───────── */
function layer(w, h, f) { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); return c; }
let R = 7; const sr = () => (R = (R * 16807) % 2147483647) / 2147483647;
const SKY = layer(1500, 1100, (c, w, h) => {
  const s = c.createLinearGradient(0, 0, 0, h); [[0, "#1d1750"], [.42, "#5a2c8c"], [.68, "#d2457f"], [.86, "#ff9a62"], [1, "#ffc98a"]].forEach(a => s.addColorStop(...a)); c.fillStyle = s; c.fillRect(0, 0, w, h);
  const cloud = (x, y, k, a, b) => { [[b, 9], [a, 0]].forEach(([col, dy]) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 7; i++) c.ellipse(x + (i - 3) * 46 * k, y + dy - Math.sin(i / 6 * Math.PI) * 30 * k, 52 * k, 26 * k, 0, 0, 7); c.fill(); }); };
  cloud(330, 520, 1.5, "#7c3f9e", "#e2608f"); cloud(1120, 420, 1.8, "#6a3799", "#c9528f"); cloud(740, 700, 1.4, "#e0628a", "#ffb27a"); cloud(1330, 760, 1.2, "#ea6f86", "#ffc38c"); cloud(130, 790, 1.1, "#ea6f86", "#ffc38c");
  [["#7a3f86", 250, 60, 90], ["#3c2464", 170, 50, 80]].forEach(([col, H, a, b], k) => { for (let x = -20; x < w;) { const bw = a + sr() * (b - a), bh = H * (.35 + sr() * .85); c.fillStyle = col; c.fillRect(x, h - bh, bw, bh); if (sr() > .6) c.fillRect(x + bw / 2 - 2, h - bh - 36, 4, 36); c.fillStyle = k ? "#ffd39a" : "#ff9f9a"; for (let y = h - bh + 12; y < h; y += 16) for (let q = x + 8; q < x + bw - 10; q += 14) if (sr() > .66) c.fillRect(q, y, 6, 8); x += bw + 3; } });
});
const BX = 1000, BT = 1100; // el edificio cubre x -1000..1000, y -1100..240
const ROOM = layer(2000, 1340, (c, w, h) => {
  const F = BT;
  const col = (x, W2) => { c.fillStyle = "#4b4470"; c.fillRect(x, 0, W2, F - 60); c.fillStyle = "#2f2950"; c.fillRect(x, 0, W2 * .36, F - 60); c.fillStyle = "#ff9d86"; c.fillRect(x + W2 - 7, 0, 7, F - 60); for (let i = 0; i < 26; i++) { c.fillStyle = "rgba(20,14,44,.35)"; c.fillRect(x + sr() * W2 * .8, sr() * F, 5 + sr() * 24, 2.5); } };
  // vigas y techo
  c.fillStyle = "#231d40"; c.fillRect(0, 0, w, 420); c.fillStyle = "#3a3360"; c.fillRect(0, 420, w, 46); c.fillStyle = "#ff8f86"; c.fillRect(0, 462, w, 4); c.fillStyle = "#1a1533"; for (let x = 60; x < w; x += 190) c.fillRect(x, 0, 60, 420);
  [170, 610, 1290, 1740].forEach(x => col(x, 92));
  // muro bajo con baranda
  c.fillStyle = "#3c355f"; c.fillRect(0, F - 118, w, 80); c.fillStyle = "#ff9d86"; c.fillRect(0, F - 118, w, 4); c.fillStyle = "#2a2449"; c.fillRect(0, F - 60, w, 30);
  c.strokeStyle = "#1a1430"; c.lineWidth = 7; c.beginPath(); c.moveTo(0, F - 172); c.lineTo(w, F - 172); for (let x = 30; x < w; x += 118) { c.moveTo(x, F - 172); c.lineTo(x, F - 116); } c.stroke();
  // tuberías rojas
  const pipe = (y, r) => { c.fillStyle = "#8d1230"; c.fillRect(0, y, w, r); c.fillStyle = "#e92a44"; c.fillRect(0, y, w, r * .6); c.fillStyle = "#ff8b8b"; c.fillRect(0, y + 2, w, 3); for (let x = 120; x < w; x += 330) { c.fillStyle = "#6d0c25"; c.fillRect(x, y - 4, 18, r + 8); } }; pipe(478, 22); pipe(512, 13);
  c.strokeStyle = "#17112c"; c.lineWidth = 4; [[262, 700], [702, 1290], [1382, 1740]].forEach(([a, b], i) => { c.beginPath(); c.moveTo(a, 540); c.quadraticCurveTo((a + b) / 2, 690 + i * 30, b, 540); c.stroke(); });
  // bandera 1080 colgada
  c.save(); c.translate(1000, F - 176); c.fillStyle = "#17112c"; c.fillRect(-122, -4, 244, 6); c.fillStyle = "#e3213a"; c.beginPath(); c.moveTo(-112, 0); c.lineTo(112, 0); c.lineTo(108, 106); c.quadraticCurveTo(60, 118, 10, 107); c.quadraticCurveTo(-60, 98, -110, 110); c.fill(); c.fillStyle = "#b01230"; [-70, -10, 62].forEach(x => c.fillRect(x, 0, 12, 104)); c.fillStyle = "#ffd42e"; c.font = "italic 900 74px 'Exo 2', Impact, sans-serif"; c.textAlign = "center"; c.fillText("1080", -2, 78); c.restore();
  // piso
  const f = c.createLinearGradient(0, F - 32, 0, h); f.addColorStop(0, "#8a5f8f"); f.addColorStop(.25, "#5d4680"); f.addColorStop(1, "#231b42"); c.fillStyle = f; c.fillRect(0, F - 32, w, h);
  c.strokeStyle = "rgba(20,12,44,.45)"; c.lineWidth = 3; for (let x = -1200; x < w + 1200; x += 210) { c.beginPath(); c.moveTo(1000 + (x - 1000) * .8, F - 32); c.lineTo(1000 + (x - 1000) * 1.5, h); c.stroke(); } c.beginPath(); c.moveTo(0, F + 66); c.lineTo(w, F + 66); c.stroke();
  [[420, 18, 170, 15], [1180, 40, 230, 20], [1640, 14, 130, 11], [840, 92, 190, 18]].forEach(([x, y, a, b]) => { c.fillStyle = "#c35f92"; c.beginPath(); c.ellipse(x, F + y, a, b, 0, 0, 7); c.fill(); c.fillStyle = "#ffb08a"; c.beginPath(); c.ellipse(x + a * .2, F + y - b * .15, a * .6, b * .45, 0, 0, 7); c.fill(); });
});

/* ───────── estado ───────── */
let mode = "home", paused = false, F = [], fx = [], ent = [], tick = 0, stop = 0, shake = 0, manga = 0, mangaAt = [0, 0], cut = null, slow = 0;
let round = 1, time = 60, phase = "intro", pt0 = 0, msg = "", level = +(store.get("pelea-nivel") ?? 1), mine = "rainn";
const cam = { x: 0, w: 900 };
const inp = { l: 0, r: 0, g: 0, press: {} };

function mk(id, x, dir, cpu) { return { id, x, y: 0, vx: 0, vy: 0, dir, cpu, hp: 100, lag: 100, meter: 0, guard: 100, st: "idle", t: 0, q: P.idle.slice(), wins: 0, combo: 0, air: 0, cd: 0, buf: null, ai: { t: 0, l: 0, r: 0, g: 0 }, inv: 0, flash: 0, sway: 0 }; }
function set(f, st, x) { f.st = st; f.t = 0; f.mv = null; Object.assign(f, x); }
function startRound() { F.forEach((f, i) => { Object.assign(f, { x: i ? 170 : -170, y: 0, vx: 0, vy: 0, dir: i ? -1 : 1, hp: 100, lag: 100, guard: 100, combo: 0, air: 0, cd: 0, buf: null, inv: 0 }); set(f, "idle"); }); fx = []; ent = []; time = 60; phase = "intro"; pt0 = 0; msg = "ROUND " + round; stop = slow = 0; cut = null; inp.press = {}; }
function startMatch(id) {
  audio(); mine = id; const other = id === "rainn" ? "jd" : "rainn"; F = [mk(id, -170, 1, false), mk(other, 170, -1, true)]; round = 1; mode = "fight"; paused = false; seq = 0;
  document.documentElement.classList.add("play"); $("#home").hidden = $("#over").hidden = true; $("#hud").hidden = $("#tools").hidden = false;
  F.forEach((f, i) => { const s = document.querySelectorAll(".side")[i], c = s.querySelector("canvas").getContext("2d"); s.querySelector(".nm span").textContent = CH[f.id].name; $("#hud").style.setProperty(i ? "--cb" : "--ca", CH[f.id].color);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = CH[f.id].color; c.fillRect(0, 0, 108, 108); c.translate(54, 60); c.scale(i ? -1.75 : 1.75, 1.75); head(c, f.id, CH[f.id].pal); });
  startRound(); resize();
}
function home() { mode = "home"; paused = false; F = [mk("rainn", -105, 1), mk("jd", 105, -1)]; ent = []; fx = []; manga = 0; cut = null; $("#home").hidden = false; $("#over").hidden = $("#hud").hidden = $("#tools").hidden = true; document.documentElement.classList.remove("play"); resize(); }
function overlay(t, p, b, fn) { $("#ot").textContent = t; $("#op").textContent = p; $("#o1").textContent = b; $("#o1").onclick = fn; $("#over").hidden = false; }
function pause(on) { if (mode !== "fight" || phase === "end" || on === paused) return; paused = on; releaseAll(); if (on) overlay("Pausa", "Golpe, golpe, golpe es el combo. Cubrirte + golpe es el gancho: los levanta y puedes seguir pegando en el aire.", "Seguir", () => pause(false)); else $("#over").hidden = true; }

/* ───────── efectos ───────── */
function spark(x, y, col, n = 10, sp = 9) { for (let i = 0; i < n; i++) { const a = rnd(0, 7), v = rnd(.3, 1) * sp; fx.push({ k: "s", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, d: rnd(.04, .08), c: col, r: rnd(3, 7) }); } }
function flame(x, y, n = 1, r = 12) { for (let i = 0; i < n; i++) fx.push({ k: "f", x: x + rnd(-r, r) * .6, y, vx: rnd(-.6, .6), vy: rnd(-3.4, -1.2), l: 1, d: rnd(.05, .09), r: rnd(.6, 1) * r }); }
const push = (k, x, y, o) => fx.push({ k, x, y, vx: 0, vy: 0, l: 1, d: .09, ...o });

function hurt(o, a, h) { // o recibe, a ataca
  if (o.inv > 0 || o.hp <= 0 || phase !== "fight") return false;
  const dir = h.dir ?? a.dir, hx = o.x - dir * 14, hy = h.at ?? clamp(h.y ?? -120, o.y - 170, o.y - 20);
  const facing = h.any || o.dir === -dir;
  if (o.st === "block" && facing) {
    o.guard -= h.dmg * 3 + 4; o.hp = Math.max(1, o.hp - h.dmg * .12); o.vx = dir * (h.kx || 3) * .8; o.bs = 10; a.meter = Math.min(100, a.meter + 2); o.meter = Math.min(100, o.meter + 2);
    push("ring", hx, hy, { c: "#fff", r: 34 }); sfx.block(); stop = Math.max(stop, 4);
    if (o.guard <= 0) { o.guard = 100; set(o, "dizzy"); sfx.brk(); push("txt", o.x, o.y - 215, { s: "¡SIN DEFENSA!", c: "#fff", d: .018 }); spark(hx, hy, "#fff", 18, 13); }
    return true;
  }
  if (o.st === "air" && o.air >= 5) return false;
  const n = a.combo, dmg = h.dmg * (a.id === "jd" && !h.sup ? 1.14 : 1) * Math.max(.4, 1 - n * .09);
  a.combo++; a.ct = 0; o.hp -= dmg; o.flash = 4; a.meter = Math.min(100, a.meter + (h.sup ? 0 : h.dmg * 1.5)); o.meter = Math.min(100, o.meter + h.dmg * .8);
  o.dir = -dir; const ko = o.hp <= 0;
  if (h.ky || o.y < 0 || ko) { set(o, "air", { vy: ko ? -11 : (h.ky || -7), vx: dir * (h.kx || 4) * .75 }); o.air++; } else set(o, "hit", { stun: h.st || 18, vx: dir * (h.kx || 3), gut: Math.random() < .4 });
  spark(hx, hy, h.c || "#fff", h.heavy ? 18 : 9, h.heavy ? 14 : 9); push("star", hx, hy, { r: h.heavy ? 74 : 44, a: rnd(0, 6), c: h.c || "#fff", d: h.heavy ? .07 : .12 });
  if (h.heavy || ko) { sfx.heavy(); stop = ko ? 26 : 13; shake = calm ? 0 : 13; if (!calm) { manga = ko ? 24 : 10; mangaAt = [hx, hy]; } } else { sfx.hit(); stop = Math.max(stop, 5); shake = calm ? 0 : Math.max(shake, 4); }
  if (ko) { o.hp = 0; phase = "ko"; pt0 = 0; msg = "K.O."; slow = 70; }
  return true;
}

/* ───────── máquina ───────── */
function think(f, o) {
  const A = f.ai, d = Math.abs(o.x - f.x), lv = level, fw = o.x > f.x ? "r" : "l", bk = fw === "r" ? "l" : "r"; A.press = null;
  // reacciona a lo que viene
  const danger = (o.st === "atk" && d < 150 && o.t < 9) || ent.some(e => e.own !== f && Math.abs(e.x - f.x) < 150 && (e.k !== "pil" || e.t > e.w - 16 - lv * 4));
  if (danger && !A.seen) { A.seen = 1; if (Math.random() < [.2, .48, .74][lv]) { A.t = 20; A.l = A.r = 0; if (ent.some(e => e.own !== f && e.k === "pil") && Math.random() < .5) { A[fw] = 1; A.press = "u"; } else A.g = 1; return A; } }
  if (!danger) A.seen = 0;
  if (f.st === "atk" && f.mv && f.mv.next && f.hitOk && f.t === f.mv.e + 1) { if (Math.random() < [.45, .72, .92][lv]) A.press = "a"; return A; }
  if (--A.t > 0) return A;
  A.l = A.r = A.g = 0; A.t = rnd([24, 13, 7][lv], [44, 27, 17][lv]) | 0; const x = Math.random();
  if (f.meter >= 100 && d < 420 && o.st !== "down" && o.st !== "up" && x < [.2, .45, .7][lv]) { A.press = "s"; return A; }
  if (o.st === "air" && d < 120 && x < [.2, .5, .8][lv]) { A.press = o.y < -90 && f.y === 0 ? "u" : "a"; A.t = 5; return A; }
  if (d > 250) { if (x < .34 && !f.cd) A.press = "p"; else if (x < .92) A[fw] = 1; else { A[fw] = 1; A.press = "u"; } }
  else if (d > 104) { if (x < .68) A[fw] = 1; else if (x < .8) { A[fw] = 1; A.press = "u"; } else if (x < .9 && !f.cd) A.press = "p"; else A[bk] = 1; A.t = Math.min(A.t, 12); }
  else { if (f.y < 0) A.press = "a"; else if (x < [.4, .6, .74][lv]) A.press = "a"; else if (x < [.5, .74, .88][lv]) { A.g = 1; A.press = "a"; A.t = 6; } else if (x < .9) A.g = 1; else A[bk] = 1; }
  return A;
}

/* ───────── lógica ───────── */
function doAtk(f, name) { set(f, "atk"); f.mv = M[name]; f.mn = name; f.hitOk = false; f.did = false; sfx.swing(); }
function step(f, o, I) {
  f.t++; if (f.cd > 0) f.cd--; if (f.inv > 0) f.inv--; if (f.flash > 0) f.flash--; f.ct = (f.ct || 0) + 1; f.guard = Math.min(100, f.guard + (f.st === "block" ? .05 : .28)); f.lag += (f.hp - f.lag) * (f.ct > 0 && o.combo ? .015 : .07);
  if (["idle", "walk", "block", "down", "up", "dizzy", "jump"].includes(o.st) && o.y === 0 && f.ct > 6) f.combo = 0;
  if (I.press) f.buf = { k: I.press, t: 9, g: I.g }; else if (f.buf && --f.buf.t <= 0) f.buf = null;
  const b = f.buf && f.buf.k, ground = f.y >= 0, free = ["idle", "walk", "block"].includes(f.st) && !(f.bs > 0); if (f.bs > 0) f.bs--;
  const use = () => { const u = f.buf; f.buf = null; return u; };
  const special = b === "s" && f.meter >= 100 || b === "p" && !f.cd;
  if (free) {
    f.dir = o.x >= f.x ? 1 : -1;
    if (special) cast(f, o, use().k);
    else if (b === "a") { const u = use(); doAtk(f, u.g || I.g ? "up" : "a1"); }
    else if (b === "u") { use(); set(f, "jump", { vy: -17.5, vx: (I.r - I.l) * 6 }); f.y = -1; sfx.jump(); push("dust", f.x, 0, { d: .06 }); }
    else if (I.g) { if (f.st !== "block") set(f, "block"); f.vx *= .7; }
    else { const m = I.r - I.l; f.vx += (m * (m === f.dir ? 5.4 : 4.3) * (f.id === "jd" ? 1.08 : 1) - f.vx) * .45; const s = m ? "walk" : "idle"; if (f.st !== s) set(f, s); }
  } else if (f.st === "jump") { f.vx += (I.r - I.l) * .25; f.vx = clamp(f.vx, -7, 7); if (b === "a") { use(); doAtk(f, "air"); f.airAtk = 1; } }
  else if (f.st === "atk") {
    const m = f.mv; if (m.step && f.t === m.s - 2) f.vx = f.dir * m.step;
    if (f.t === m.s) { const a = f.mn; push("arc", f.x + f.dir * 22, f.y + (a === "up" ? -110 : m.y), { a, dir: f.dir, c: CH[f.id].color, d: .13, f }); }
    if (f.t >= m.s && f.t <= m.e && !f.did) { const dx = (o.x - f.x) * f.dir, ay = f.y + m.y, tall = m.tall ? 74 : 34; if (dx > -24 && dx < m.r + 16 && ay + tall > o.y - 190 && ay - tall < o.y && o.st !== "down" && o.st !== "up") { f.did = true; const blk = o.st === "block"; if (hurt(o, f, { ...m, c: f.id === "jd" ? "#ff9a3c" : "#7fd0ff" })) f.hitOk = !blk || !!m.next; } }
    if (f.did && special && ground) { cast(f, o, use().k); }
    else if (f.hitOk && b === "u" && f.mn === "up") { use(); set(f, "jump", { vy: -18, vx: f.dir * 4 }); f.y = -1; sfx.jump(); }
    else if (m.next && b === "a" && f.t > m.e) { use(); if (I.g) doAtk(f, "up"); else doAtk(f, m.next); }
    else if (f.t >= m.d) set(f, ground ? "idle" : "jump");
    if (ground && f.st === "atk") f.vx *= .84;
  } else if (f.st === "pow" || f.st === "sup") {
    f.vx *= .8; if (f.id === "rainn" && f.st === "sup") f.inv = 2;
    if (f.t === f.mv.at) fire(f, o, f.st); if (f.t >= f.mv.d) set(f, "idle");
  } else if (f.st === "hit") { f.vx *= .87; if (f.t > f.stun) set(f, "idle"); }
  else if (f.st === "dizzy") { f.vx *= .85; if (f.t > 78) set(f, "idle"); }
  else if (f.st === "down") { f.vx *= .85; if (f.hp > 0 && f.t > 24) set(f, "up", { inv: 26 }); }
  else if (f.st === "up") { f.vx = 0; if (f.t > 16) { set(f, "idle"); f.air = 0; } }
  else f.vx *= .8;
  if (!f.hitlock) f.x += f.vx;
  if (f.y < 0 || f.vy < 0) { f.vy += .92; f.y += f.vy; if (f.y >= 0) { f.y = 0; f.vy = 0; push("dust", f.x, 0, { d: .06 }); if (f.st === "air") { set(f, "down"); shake = calm ? 0 : Math.max(shake, 6); nz(.5, .15, 300, 80, "lowpass"); } else if (f.st === "jump" || f.mn === "air" && f.st === "atk") { set(f, "idle"); f.vx *= .3; } } }
  if (f.id === "jd" && tick % 5 === 0 && f.hands) flame(f.x + f.hands.hF[0] * f.dir, f.y + f.hands.hF[1], 1, 8);
}
function cast(f, o, k) {
  if (k === "s") { f.meter = 0; set(f, "sup"); f.mv = SUP[f.id]; cut = { f, t: 0 }; sfx.sup(); f.inv = 30; if (f.id === "jd") setTimeout(() => sfx.snap(), 640); }
  else { f.cd = 68; set(f, "pow"); f.mv = POW[f.id]; }
}
function fire(f, o, k) {
  if (k === "pow") { if (f.id === "rainn") { sfx.water(); ent.push({ k: "wat", own: f, x: f.x + f.dir * 60, y: f.y - 128, vx: f.dir * 11.5, dir: f.dir, t: 0 }); } else { sfx.snap(); ent.push({ k: "pil", own: f, x: clamp(o.x + o.vx * 6, -690, 690), t: 0, w: 28, dmg: 10 }); } }
  else if (f.id === "rainn") { for (let i = 0; i < 11; i++) ent.push({ k: "drop", own: f, tgt: o, x: o.x, t: -i * 9, last: i === 10, off: rnd(-34, 34) }); }
  else { const id = {}; for (let i = 0; i < 9; i++) for (const s of i ? [f.dir] : [f.dir]) ent.push({ k: "pil", own: f, x: f.x + s * (82 + i * 88), t: -i * 5, w: 8, dmg: 31, grp: id, big: 1 }); }
}
function ents() {
  for (const e of ent) {
    e.t++; const o = F[0] === e.own ? F[1] : F[0];
    if (e.k === "wat") { e.x += e.vx; if (tick % 2 === 0) fx.push({ k: "s", x: e.x - e.dir * 30, y: e.y + rnd(-9, 9), vx: -e.dir * 2, vy: rnd(-1, 1), l: 1, d: .08, c: "#aee2ff", r: 5 }); if (Math.abs(e.x - o.x) < 34 && o.y > -118 && o.y - 190 < e.y && o.st !== "down" && o.st !== "up") { if (hurt(o, e.own, { dmg: 8, kx: 6, st: 26, dir: e.dir, at: e.y, c: "#7fd0ff" })) { e.dead = 1; spark(e.x, e.y, "#7fd0ff", 16, 11); } } if (Math.abs(e.x) > 900 || phase !== "fight") e.dead = 1; }
    if (e.k === "pil") { if (e.t === e.w) { sfx.fire(); shake = calm ? 0 : Math.max(shake, 7); } if (e.t >= e.w && e.t < e.w + 18) { flame(e.x, rnd(-160, 0), 2, e.big ? 26 : 20); if (!e.hit && !(e.grp && e.grp.hit) && Math.abs(e.x - o.x) < (e.big ? 52 : 40) && o.y > -90 && o.st !== "down" && o.st !== "up") { if (hurt(o, e.own, { dmg: e.dmg, kx: 4, ky: -14, st: 30, dir: Math.sign(o.x - e.own.x) || 1, any: 1, heavy: e.big || 0, sup: e.big, at: o.y - 90, c: "#ff9a3c" })) { e.hit = 1; if (e.grp) e.grp.hit = 1; } } } if (e.t > e.w + 26) e.dead = 1; }
    if (e.k === "drop") { if (e.t === 0) e.x = e.tgt.x + e.off; if (e.t === 13) { sfx.water(); spark(e.x, -10, "#aee2ff", 10, 9); push("ring", e.x, -4, { c: "#aee2ff", r: 60, flat: 1 }); if (Math.abs(e.x - o.x) < 58) { o.air = 0; if (o.st === "down") set(o, "hit", { stun: 12 }); hurt(o, e.own, { dmg: e.last ? 7 : 3, kx: e.last ? 9 : .4, ky: e.last ? -11 : 0, st: 22, any: 1, heavy: e.last, sup: 1, at: o.y - 110, c: "#7fd0ff" }); } } if (e.t > 13) e.dead = 1; }
  }
  ent = ent.filter(e => !e.dead);
}
function update() {
  tick++; if (shake > 0) shake *= .86; if (shake < .4) shake = 0;
  for (const p of fx) { p.x += p.vx; p.y += p.vy; if (p.k === "s") { p.vy += .35; p.vx *= .95; } p.l -= p.d; } fx = fx.filter(p => p.l > 0); if (fx.length > 260) fx.splice(0, fx.length - 260);
  if (mode === "home") return;
  if (cut) { if (++cut.t > (calm ? 30 : 58)) cut = null; return; }
  if (manga > 0) manga--; if (stop > 0) { stop--; return; } if (slow > 0) { slow--; if (tick % 3) return; }
  pt0++; const [a, b] = F;
  if (phase === "intro") { if (pt0 === 1) sfx.bell(); if (pt0 === 62) { msg = "¡PELEA!"; sfx.bell(); } if (pt0 > 62) { phase = "fight"; pt0 = 0; } }
  else if (phase === "fight") {
    if (pt0 === 34) msg = ""; if (tick % 60 === 0 && --time <= 0) { time = 0; phase = "ko"; pt0 = 0; msg = "TIEMPO"; }
  } else if (phase === "ko") {
    if (pt0 === 60) { const w = a.hp === b.hp ? null : a.hp > b.hp ? a : b; if (w) { w.wins++; w.won = 1; msg = w.hp >= 99 ? "PERFECTO" : "GANA " + CH[w.id].name; } else msg = "EMPATE"; F.forEach(f => { if (f === w && f.y === 0) set(f, "win"); }); }
    if (pt0 === 190) { const w = F.find(f => f.wins >= 2); if (w) { phase = "end"; msg = ""; const y = w === a; overlay(y ? "¡Ganaste!" : "Perdiste", y ? CH[w.id].name + " se queda con el edificio." : CH[w.id].name + " te tumbó. Cúbrete cuando ataque y responde con el gancho.", "Revancha", () => startMatch(mine)); } else { round++; startRound(); } return; }
  }
  const live = phase === "fight", none = { l: 0, r: 0, g: 0 };
  const key = ["s", "p", "u", "a"].find(k => inp.press[k]); inp.press = {};
  const Ia = live ? (a.cpu ? think(a, b) : { ...inp, press: key }) : none, Ib = live ? (b.cpu ? think(b, a) : none) : none;
  step(a, b, Ia); step(b, a, Ib); ents();
  // no se atraviesan ni se alejan demasiado
  const dx = b.x - a.x, ad = Math.abs(dx); if (ad < 52 && Math.abs(a.y - b.y) < 120 && ![a.st, b.st].some(s => s === "down" || s === "air")) { const p = (52 - ad) / 2 * (dx >= 0 ? 1 : -1); a.x -= p; b.x += p; }
  if (ad > 620) { const p = (ad - 620) / 2 * Math.sign(dx); a.x += p; b.x -= p; } F.forEach(f => f.x = clamp(f.x, -700, 700));
}
function animate() { // busca la pose y se mueve hacia ella
  for (const f of F) {
    const rest = f.id === "jd" ? "jd" : "idle"; let n = rest, k = .3;
    if (f.st === "walk") { n = Math.sin(f.t * .3) > 0 ? "w1" : "w2"; k = .22; } else if (f.st === "jump") { n = f.vy < 2 ? "jump" : "fall"; k = .28; }
    else if (f.mv) { n = f.mv.k.filter(a => a[0] <= f.t).pop()[1]; k = .58; } else if (f.st === "hit") { n = f.gut ? "gut" : "hit"; k = .5; } else if (f.st === "air") { n = "fly"; k = .35; } else if (f.st === "up") { n = "u0"; k = .25; }
    else if (P[f.st]) { n = f.st; k = f.st === "block" ? .5 : .3; }
    const T = P[n]; for (let i = 0; i < 11; i++) f.q[i] += (T[i] - f.q[i]) * k;
    if (n === rest || n === "win") { const s = Math.sin(tick * .09 + (f.id === "jd" ? 2 : 0)); f.q[0] += s * .35; f.q[2] += s * .6; f.q[4] -= s * .5; f.q[6] += s * .3; f.q[8] -= s * .3; }
    f.sway += ((f.vx * f.dir * 1.6 + (f.y < 0 ? f.vy * .5 : 0) + Math.sin(tick * .07) * 2) - f.sway) * .15;
  }
}

/* ───────── pintar ───────── */
let CW = 1, CHh = 1, dpr = 1;
function resize() { const r = $("#stage").getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.6e6 / Math.max(1, r.width * r.height))); CW = r.width; CHh = r.height; cv.width = Math.round(CW * dpr); cv.height = Math.round(CHh * dpr); }
function fighter(f, man) {
  g.save(); g.translate(f.x, 0); g.scale(f.dir, 1);
  if (!man) { g.fillStyle = "rgba(16,9,38,.5)"; g.beginPath(); g.ellipse(0, 6, Math.max(20, 62 + f.y * .1), 11, 0, 0, 7); g.fill(); }
  const C = CH[f.id], white = f.flash > 2 && !man ? { ...C.pal, skin: W3, top: W3, leg: W3, shoe: W3, wrap: W3, hair: W3 } : man ? C.man : C.pal;
  if (f.meter >= 100 && !man && tick % 3 === 0) push("aura", f.x + rnd(-30, 30), f.y - rnd(0, 150), { vy: -4, d: .06, c: C.color });
  if (f.st === "up" && tick % 4 < 2) g.globalAlpha = .5;
  f.hands = body(g, f.id, f.q, white, { air: -f.y, sway: f.sway, hurt: ["hit", "air", "down", "dizzy"].includes(f.st) }); g.restore();
  if (f.st === "dizzy") for (let i = 0; i < 3; i++) { const a = tick * .12 + i * 2.1; star(f.x + Math.cos(a) * 34, -212 + Math.sin(a) * 8, 10, "#fff", 0, 4); }
}
function star(x, y, r, col, a = 0, n = 8) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); for (let i = 0; i < n * 2; i++) { const q = i % 2 ? r * .36 : r * (i % 4 ? .72 : 1), t = i / n * Math.PI; g.lineTo(Math.cos(t) * q, Math.sin(t) * q); } g.closePath(); g.lineJoin = "miter"; g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.fillStyle = col; g.fill(); g.restore(); }
function mira(x, y, r, w = 5) { g.strokeStyle = RED; g.lineWidth = w; g.lineCap = "butt"; g.beginPath(); g.arc(x, y, r, 0, 7); g.moveTo(x + r * .5, y); g.arc(x, y, r * .5, 0, 7); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(x + a * r * .3, y + b * r * .3); g.lineTo(x + a * r * 1.3, y + b * r * 1.3); } g.stroke(); }
function drawFx(p) {
  const l = p.l;
  if (p.k === "s") { g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r * l, 0, 7); g.fill(); }
  else if (p.k === "f") { for (const [q, c] of [[1, l > .5 ? "#ff3b2e" : "#8d1230"], [.62, "#ff9a2e"], [.3, "#fff0a0"]]) { const r = p.r * l * q; g.fillStyle = c; g.beginPath(); g.moveTo(p.x, p.y - r * 2.1); g.quadraticCurveTo(p.x + r * 1.5, p.y, p.x, p.y + r); g.quadraticCurveTo(p.x - r * 1.5, p.y, p.x, p.y - r * 2.1); g.fill(); } }
  else if (p.k === "star") star(p.x, p.y, p.r * (.5 + l * .6), l > .55 ? "#fff" : p.c, p.a, 7);
  else if (p.k === "ring") { g.strokeStyle = p.c; g.lineWidth = 9 * l; g.beginPath(); const r = p.r * (1.4 - l); g.ellipse(p.x, p.y, r, p.flat ? r * .25 : r, 0, 0, 7); g.stroke(); }
  else if (p.k === "dust") { g.fillStyle = "rgba(255,206,196," + l * .8 + ")"; for (const s of [-1, 1]) { g.beginPath(); g.arc(p.x + s * (54 - l * 34), -6, 12 * l + 3, 0, 7); g.arc(p.x + s * (76 - l * 44), -4, 8 * l + 2, 0, 7); g.fill(); } }
  else if (p.k === "aura") { g.fillStyle = p.c; g.beginPath(); g.moveTo(p.x, p.y - 22 * l); g.lineTo(p.x + 4 * l, p.y); g.lineTo(p.x, p.y + 12 * l); g.lineTo(p.x - 4 * l, p.y); g.fill(); }
  else if (p.k === "arc") { // estela del golpe
    const x = p.f.x + p.dir * 26, y = p.f.y + (p.a === "up" ? -118 : M[p.a].y); g.save(); g.translate(x, y); g.scale(p.dir, 1);
    if (p.a === "a1" || p.a === "a2") { for (const [h, c] of [[17, p.c], [9, "#fff"]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-10, 0); g.quadraticCurveTo(50, -h * l * 1.5, 88, 0); g.quadraticCurveTo(50, h * l * 1.5, -10, 0); g.fill(); } }
    else { const R0 = p.a === "up" ? 78 : 92, a0 = p.a === "up" ? 1.2 : p.a === "air" ? -.7 : 1.3, a1 = p.a === "up" ? -1.5 : p.a === "air" ? 1.1 : -.5; for (const [w, c] of [[26, p.c], [13, "#fff"]]) { g.fillStyle = c; g.beginPath(); g.arc(0, 0, R0, a0, a1, a0 > a1); g.quadraticCurveTo((R0 - w * l * 2) * Math.cos((a0 + a1) / 2), (R0 - w * l * 2) * Math.sin((a0 + a1) / 2), R0 * Math.cos(a0), R0 * Math.sin(a0)); g.fill(); } }
    g.restore();
  } else if (p.k === "txt") big(p.s, p.x, p.y - (1 - l) * 30, 34, p.c);
}
function drawEnt(e) {
  if (e.k === "wat") { g.save(); g.translate(e.x, e.y); g.scale(e.dir, 1); const w = Math.sin(tick * .8) * 4; for (const [s, c] of [[1.16, INK], [1, "#2f8dff"], [.68, "#8fdcff"], [.34, "#fff"]]) { g.fillStyle = c; g.beginPath(); g.moveTo(44 * s, 0); g.quadraticCurveTo(26 * s, -25 * s, -8 * s, -17 * s + w); g.quadraticCurveTo(-46 * s, -10 * s, -78 * s, w); g.quadraticCurveTo(-46 * s, 8 * s, -8 * s, 17 * s + w); g.quadraticCurveTo(26 * s, 25 * s, 44 * s, 0); g.fill(); } g.restore(); }
  if (e.k === "pil" && e.t >= 0) {
    if (e.t < e.w) { const q = e.t / e.w; g.strokeStyle = "#ffcf4a"; g.lineWidth = 5; g.beginPath(); g.ellipse(e.x, 0, 52, 11, 0, 0, 7); g.stroke(); g.fillStyle = "#ff3b2e"; g.beginPath(); g.ellipse(e.x, 0, 50 * q, 10 * q, 0, 0, 7); g.fill(); }
    else { const u = (e.t - e.w) / 26, h = 250 * Math.min(1, u * 5) * (e.big ? 1.3 : 1), W = (e.big ? 52 : 40) * (1 - Math.max(0, u - .5) * 2); for (const [s, c] of [[1.12, INK], [1, "#ff2f2b"], [.7, "#ff962e"], [.36, "#fff3b0"]]) { g.fillStyle = c; g.beginPath(); g.moveTo(e.x - W * s, 6); for (let i = 0; i <= 6; i++) { const y = -h * s * i / 6; g.quadraticCurveTo(e.x - W * s * (1.15 - i / 7) + Math.sin(tick + i * 2) * 9, y + h / 14, e.x - W * s * (1 - i / 6) + Math.sin(tick * .7 + i) * 6, y); } for (let i = 6; i >= 0; i--) { const y = -h * s * i / 6; g.lineTo(e.x + W * s * (1 - i / 6) + Math.sin(tick * .8 + i * 1.7) * 8, y); } g.fill(); } }
  }
  if (e.k === "drop") { if (e.t < 0 && e.t > -9) mira(e.tgt.x, e.tgt.y - 110, 46, 4); if (e.t >= 0) { const y = -760 + e.t / 13 * 760; for (const [s, c] of [[1.2, INK], [1, "#2f8dff"], [.62, "#a8e4ff"], [.28, "#fff"]]) { g.fillStyle = c; g.beginPath(); g.moveTo(e.x, y - 170 * s); g.quadraticCurveTo(e.x + 24 * s, y - 40, e.x + 19 * s, y - 14); g.arc(e.x, y - 14, 19 * s, 0, Math.PI); g.quadraticCurveTo(e.x - 24 * s, y - 40, e.x, y - 170 * s); g.fill(); } } }
}
function big(s, x, y, size, col = "#fff", c = g, lw = .2) { c.font = `italic 900 ${size}px "Exo 2", Impact, sans-serif`; c.textAlign = "center"; c.lineJoin = "round"; c.strokeStyle = INK; c.lineWidth = size * lw; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }
function rays(x, y, col, n, in0, W, seed) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.sin(i * 7.3 + seed) * .05, w = .008 + Math.abs(Math.sin(i * 3.1 + seed)) * .022, r = in0 * (1 + Math.abs(Math.sin(i * 5.7 + seed * 2)) * .9); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a - w) * W, y + Math.sin(a - w) * W); g.lineTo(x + Math.cos(a + w) * W, y + Math.sin(a + w) * W); } g.fill(); }
function drops(n, col) { g.strokeStyle = col; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < n; i++) { const x = (i * 137.5 + tick * 2) % (CW + 60) - 30, y = (i * 91.7 + tick * (15 + i % 5)) % (CHh + 60) - 40; g.moveTo(x, y); g.lineTo(x - 3, y + 22); } g.stroke(); }
let tone; function dots() { if (!tone) { const c = layer(8, 8, k => { k.fillStyle = "#000"; k.beginPath(); k.arc(2, 2, 1.5, 0, 7); k.arc(6, 6, 1.5, 0, 7); k.fill(); }); tone = g.createPattern(c, "repeat"); } return tone; }

const touch = () => document.documentElement.classList.contains("touch");
function draw() {
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (cut) return cutin();
  const [a, b] = F, tall = CHh > CW * 1.05, d = Math.abs(a.x - b.x);
  let want = clamp(d + (tall ? 260 : touch() ? 560 : 420), tall ? 460 : 660, 1180); if (mode === "home") want = tall ? 420 : 620;
  want = Math.max(want, CW / CHh * (mode === "home" ? 425 : 360)); want = Math.min(want, 1500);
  cam.w += (want - cam.w) * .09; const s = CW / cam.w, lim = Math.max(0, 860 - cam.w / 2); cam.x += (clamp((a.x + b.x) / 2, -lim, lim) - cam.x) * .14;
  const floor = CHh * (mode === "home" ? (tall ? .6 : .74) : tall ? .82 : .84), sx = rnd(-shake, shake), sy = rnd(-shake, shake) * .6;
  const world = k => { g.setTransform(dpr * s, 0, 0, dpr * s, dpr * (CW / 2 - cam.x * s * k + sx), dpr * (floor + sy)); };
  if (manga > 0) {
    g.fillStyle = "#fff"; g.fillRect(0, 0, CW, CHh); const mx = CW / 2 + (mangaAt[0] - cam.x) * s, my = floor + mangaAt[1] * s, L = Math.hypot(CW, CHh);
    g.fillStyle = dots(); g.fillRect(0, floor - 20, CW, CHh); rays(mx, my, "#000", 90, Math.min(CW, CHh) * .3, L, manga >> 2);
    world(1); F.forEach(f => fighter(f, true)); mira(mangaAt[0], mangaAt[1], 54, 6); return;
  }
  g.fillStyle = "#231b42"; g.fillRect(0, 0, CW, CHh);
  world(.45); const kx = Math.max(1, cam.w / 1200); g.drawImage(SKY, -750 * kx, -1060, 1500 * kx, 1100);
  g.setTransform(dpr, 0, 0, dpr, 0, 0); drops(CW < 600 ? 26 : 46, "rgba(255,225,240,.4)");
  world(1); g.drawImage(ROOM, -BX, -BT);
  // reflejo suave en el piso mojado
  F.forEach(f => { g.fillStyle = f.id === "jd" ? "rgba(255,90,60,.16)" : "rgba(90,180,255,.16)"; g.beginPath(); g.ellipse(f.x, 26, 74, 18, 0, 0, 7); g.fill(); });
  ent.filter(e => e.k === "pil").forEach(drawEnt);
  const top = b.st === "atk" || b.st === "sup" ? [a, b] : [b, a]; top.forEach(f => fighter(f)); ent.filter(e => e.k !== "pil").forEach(drawEnt); fx.forEach(drawFx);
  g.setTransform(dpr, 0, 0, dpr, 0, 0); drops(CW < 600 ? 14 : 24, "rgba(255,255,255,.35)");
  if (mode !== "fight") return;
  const z = Math.min(CW, CHh * 1.4);
  F.forEach((f, i) => { if (f.combo > 1) { const x = i ? CW - z * .13 : z * .13, y = CHh * .36; big(f.combo, x, y, z * .11 * (f.ct < 6 ? 1.2 : 1), "#fff"); big("golpes", x, y + z * .045, z * .034, CH[f.id].color); } });
  if (msg) { const k = 1 + Math.max(0, 1 - pt0 / 8) * .7; big(msg, CW / 2, CHh * .47, Math.min(z * .17, CW * 1.5 / msg.length) * k, msg === "K.O." ? RED : "#fff"); }
}
function cutin() { // viñeta de manga del súper
  const t = cut.t, f = cut.f, C = CH[f.id], in0 = Math.min(1, t / 7), e = 1 - (1 - in0) ** 3, m = Math.min(CW * .95, CHh);
  g.fillStyle = "#fff"; g.fillRect(0, 0, CW, CHh); g.fillStyle = "#000"; g.beginPath();
  for (let i = 0; i < 46; i++) { const y = (i * 61.8) % 100 / 100 * CHh, h = 1 + (i * 37 % 10), off = ((i * 173 + t * 60) % 700) - 300; g.moveTo(off, y); g.lineTo(off + CW * .5, y - h / 2); g.lineTo(off + CW * .5, y + h / 2); } g.fill();
  g.fillStyle = dots(); g.fillRect(0, CHh * .7, CW, CHh * .3);
  g.save(); g.translate(CW / 2 - (1 - e) * CW * f.dir + t * .5 * f.dir, CHh * .43 + m * 1.3); const k = m / 150; g.scale(k * f.dir, k); const pose = f.id === "rainn" ? P.pray : t < 38 ? P.sn0 : P.sn1; body(g, f.id, pose, C.man, { sway: 8 }); g.restore();
  if (f.id === "rainn") mira(CW / 2 + f.dir * (m * .1 + t * .5), CHh * .43, m * .27, m * .018); else if (t > 36) { g.fillStyle = RED; star(CW / 2 + f.dir * m * .53, CHh * .3, m * .16, RED, t * .1, 7); }
  g.fillStyle = "#000"; g.fillRect(0, 0, CW, CHh * .07); g.fillRect(0, CHh * .93, CW, CHh * .07);
  if (t > 8) big(C.super, CW / 2, CHh * .87, Math.min(CW * .115, CHh * .2) * (t < 14 ? 1.25 : 1), "#fff");
}
const els = [...document.querySelectorAll(".side")].map(s => ({ hp: s.querySelector(".hp"), lag: s.querySelector(".lag"), mt: s.querySelector(".mt i"), mb: s.querySelector(".mt"), pips: s.querySelectorAll(".pips i") }));
function hud() { if (mode !== "fight") return; $("#hud").style.opacity = cut ? 0 : 1; $("#clock").textContent = time; F.forEach((f, i) => { const e = els[i]; e.hp.style.transform = `scaleX(${f.hp / 100})`; e.lag.style.transform = `scaleX(${clamp(f.lag, 0, 100) / 100})`; e.mt.style.transform = `scaleX(${f.meter / 100})`; e.mb.classList.toggle("full", f.meter >= 100); e.pips.forEach((p, k) => p.classList.toggle("on", f.wins > k)); }); $("[data-k=s]").classList.toggle("ready", F[0].meter >= 100); }

let last = 0, acc = 0;
function frame(now) { requestAnimationFrame(frame); const dt = Math.min(80, now - last); last = now; if (!paused) { acc += dt; while (acc >= 16.6) { acc -= 16.6; const held = stop > 0 || cut; update(); if (!held) animate(); } } music(); draw(); hud(); }

/* ───────── controles ───────── */
const KEY = { KeyA: "l", ArrowLeft: "l", KeyD: "r", ArrowRight: "r", KeyS: "g", ArrowDown: "g", KeyW: "u", ArrowUp: "u", Space: "u", KeyJ: "a", KeyZ: "a", KeyK: "p", KeyX: "p", KeyL: "s", KeyC: "s" };
function press(k, on) { if (k === "l" || k === "r" || k === "g") inp[k] = on ? 1 : 0; else if (on) inp.press[k] = 1; }
function releaseAll() { inp.l = inp.r = inp.g = 0; inp.press = {}; held.clear(); document.querySelectorAll("#pad .on").forEach(b => b.classList.remove("on")); }
const held = new Map();
addEventListener("keydown", e => { if (mode !== "fight") return; if (e.code === "Escape" || e.code === "KeyP") { if (!e.repeat) pause(!paused); return; } const k = KEY[e.code]; if (k && !paused && phase !== "end") { e.preventDefault(); if (!e.repeat) press(k, 1); } });
addEventListener("keyup", e => { const k = KEY[e.code]; if (k) press(k, 0); });
addEventListener("blur", () => pause(true)); document.addEventListener("visibilitychange", () => { if (document.hidden) pause(true); });
const pad = $("#pad");
function grab(e, b) { const old = held.get(e.pointerId); if (old === b) return; if (old) { old.classList.remove("on"); press(old.dataset.k, 0); } if (b) { held.set(e.pointerId, b); b.classList.add("on"); press(b.dataset.k, 1); } else held.delete(e.pointerId); }
pad.addEventListener("pointerdown", e => { e.preventDefault(); const b = e.target.closest("button"); if (b) { try { b.releasePointerCapture(e.pointerId); } catch (x) {} grab(e, b); } });
addEventListener("pointermove", e => { const o = held.get(e.pointerId); if (!o || !"lr".includes(o.dataset.k)) return; const n = document.elementFromPoint(e.clientX, e.clientY)?.closest("#pad button"); if (n && "lr".includes(n.dataset.k)) grab(e, n); });
["pointerup", "pointercancel"].forEach(t => addEventListener(t, e => { if (held.has(e.pointerId)) grab(e, null); }));
pad.addEventListener("contextmenu", e => e.preventDefault());
if (matchMedia("(pointer: coarse)").matches) document.documentElement.classList.add("touch");
addEventListener("touchstart", () => { if (!document.documentElement.classList.contains("touch")) { document.documentElement.classList.add("touch"); resize(); } }, { passive: true });

document.querySelectorAll(".pick button").forEach(b => b.onclick = () => startMatch(b.dataset.c));
const lv = [...document.querySelectorAll(".lv button")], paintLv = () => lv.forEach((b, i) => b.setAttribute("aria-pressed", i === level)); lv.forEach((b, i) => b.onclick = () => { level = i; store.set("pelea-nivel", i); paintLv(); }); if (!(level >= 0 && level <= 2)) level = 1; paintLv();
$("#o2").onclick = home; $("#pau").onclick = () => pause(true);
const paintS = () => $("#snd").textContent = muted ? "Silencio" : "Sonido"; $("#snd").onclick = e => { muted = !muted; store.set("pelea-mute", muted ? 1 : 0); if (master) master.gain.value = muted ? 0 : .5; paintS(); e.currentTarget.blur(); }; paintS();
new ResizeObserver(resize).observe($("#stage"));
home(); requestAnimationFrame(frame);
if (location.search.includes("debug")) window.__p = { get F() { return F; }, get s() { return { mode, phase, round, time, manga, cut, ent, stop, paused }; }, sim(n) { for (let i = 0; i < n; i++) { const h = stop > 0 || cut; update(); if (!h) animate(); } }, draw() { draw(); hud(); }, freeze() { paused = true; }, setLevel(n) { level = n; } };
}
