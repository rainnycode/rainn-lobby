const { chromium } = require('playwright');
const FPS = 30, DUR = 10, WALK = 6.2;
function ease(x){ return x<0?0:x>1?1:x*x*(3-2*x); }
function noise(t, f, seed){ return Math.sin(t*f*6.283+seed)*.6 + Math.sin(t*f*2.71*6.283+seed*3)*.4; }
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1450, height: 1450 }, deviceScaleFactor: 0.745 });
  await p.goto("file://" + __dirname + "/back.html?m=sq&close");
  await p.waitForSelector("body[data-ready]"); await p.waitForTimeout(300);
  const art = await p.$("#art");
  for (let i = 0; i < FPS*DUR; i++) {
    const t = i / FPS;
    // 0.6 s quieto, luego camina ~5.6 s y se para
    const w = Math.min(1, Math.max(0, (t - .6) / (WALK - .6)));
    const k = ease(w);
    const walking = (t > .6 && t < WALK) ? Math.sin(Math.PI * w) : 0;   // intensidad del paso
    const step = 1.75;                                                   // pasos por segundo
    const amp = 2 + 14 * walking;
    const dy = Math.abs(Math.sin(Math.PI * step * (t - .6))) * amp - amp/2 + noise(t, .35, 1) * 4;
    const dx = Math.sin(Math.PI * step * (t - .6)) * amp * .55 + noise(t, .27, 2) * 5;
    const r  = Math.sin(Math.PI * step * (t - .6)) * .7 * walking + noise(t, .2, 3) * .35 - .9 * k;
    const bl = .9 + 1.4 * walking + Math.max(0, Math.sin((t - WALK) * 2.2)) * .5 * (t > WALK && t < WALK + 1.4 ? 1 : 0);
    await p.evaluate(a => window.cam(...a), [k, dx, dy, r, bl]);
    await art.screenshot({ path: `fr/${String(i).padStart(4,"0")}.png` });
  }
  await b.close();
})();
