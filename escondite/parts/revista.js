// La revista del escondite (sección Moodboard): una revista tirada en el piso.
// Al abrirla toma toda la pantalla y se lee pasando páginas (click, flechas, teclado o deslizando).
// En pantallas anchas se ve abierta a doble página; en celular, una página a la vez.
(function () {
  var IMG = "revista/";
  // Páginas en orden. Las fotos son de prueba hasta que Rubén mande su moodboard.
  var PAGES = [
    '<div class="mg-full" style="background-image:url(' + IMG + 'press-hero.jpg)"></div><div class="mg-cover">' +
      '<div class="mg-mast">rainn</div><div class="mg-issue">MOODBOARD · Nº 01 · DIC 2026</div>' +
      '<div class="mg-lines"><b>NEPO</b><span>todo lo de la mira</span><b>PTY · SECTOR 1080</b><span>de dónde sale todo</span></div>' +
      '<svg class="mg-mira" viewBox="0 0 40 40"><circle cx="20" cy="20" r="13"/><path d="M20 2v12M20 26v12M2 20h12M26 20h12"/></svg></div>',
    '<div class="mg-pad mg-index"><h4>En este número</h4><ol>' +
      '<li><i>02</i>La lluvia</li><li><i>04</i>La calle</li><li><i>06</i>Nepo</li><li><i>08</i>1080</li></ol>' +
      '<p class="mg-quote">“Todo lo que ves aquí es lo que tengo en la cabeza cuando hago música.”</p><p class="mg-sign">— rainn</p>' +
      '<p class="mg-tiny">Fotos de prueba. Pronto: el moodboard real.</p></div>',
    '<div class="mg-full mg-bw" style="background-image:url(' + IMG + 'live-bw-1.jpg)"></div><div class="mg-cap"><b>02</b> La lluvia</div>',
    '<div class="mg-pad"><h3>La lluvia</h3><p>Concreto mojado, luz dura de obra y un charco donde se refleja todo. De ahí sale el nombre y de ahí sale el sonido.</p>' +
      '<div class="mg-two"><div style="background-image:url(' + IMG + 'live-dark.jpg)"></div><div class="mg-bw" style="background-image:url(' + IMG + 'live-bw-2.jpg)"></div></div></div>',
    '<div class="mg-grid"><div style="background-image:url(' + IMG + 'listening-party.jpg)"></div><div style="background-image:url(' + IMG + 'clan.jpg)"></div>' +
      '<div style="background-image:url(' + IMG + 'gallery-3.jpg)"></div><div class="mg-txt"><b>04</b><span>La calle</span></div></div>',
    '<div class="mg-full" style="background-image:url(' + IMG + 'press-car.jpg)"></div><div class="mg-cap mg-cap-r"><b>05</b> Panamá de noche</div>',
    '<div class="mg-full" style="background-image:url(' + IMG + 'cover-nepo.jpg)"></div><div class="mg-cap"><b>06</b> Nepo</div>',
    '<div class="mg-pad mg-dark"><div class="mg-big">NEPO</div><p>Todo lo de la mira. El arco actual, el álbum por el que te conocen.</p>' +
      '<div class="mg-one" style="background-image:url(' + IMG + 'cover-nepo-girl.jpg)"></div></div>',
    '<div class="mg-pad"><h3>1080</h3><p>La ropa y el clan. Negro, pañuelo blanco y la mira roja.</p><div class="mg-wide" style="background-image:url(' + IMG + 'sys-x-1080.jpg)"></div>' +
      '<div class="mg-one mg-flag" style="background-image:url(tex/flag-1080.jpg)"></div></div>',
    '<div class="mg-back"><svg class="mg-mira" viewBox="0 0 40 40"><circle cx="20" cy="20" r="13"/><path d="M20 2v12M20 26v12M2 20h12M26 20h12"/></svg>' +
      '<b>rainn</b><span>1080colorado</span></div>'
  ];

  var CSS = '' +
    'body.mag-open .panel{left:0;right:0;top:0;bottom:0;width:100%;height:100%;border:0;opacity:0;transform:scale(.97);pointer-events:none;background:radial-gradient(ellipse at 50% 45%,rgba(28,30,36,.96),rgba(4,5,7,.985) 72%);transition:opacity 260ms ease,transform 320ms var(--ease-out)}' +
    'body.mag-open .panel.open{opacity:1;transform:none;pointer-events:auto}' +
    'body.mag-open .panel-head{box-sizing:border-box;max-width:1180px;width:100%;margin:0 auto;border-bottom:0;padding:calc(14px + env(safe-area-inset-top,0px)) 20px 0}' +
    'body.mag-open .panel-body{box-sizing:border-box;max-width:1180px;width:100%;margin:0 auto;padding:0 12px 12px;overflow:hidden;display:flex;flex-direction:column}' +
    'body.mag-open .hud-bottom,body.mag-open #minimap,body.mag-open .map-wrap{opacity:0;pointer-events:none}' +
    '.mag{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:0;user-select:none;-webkit-user-select:none}' +
    '.mg-stage{position:relative;perspective:2200px;touch-action:pan-y}' +
    '.mg-book{position:absolute;inset:0;transform-style:preserve-3d;transition:transform 700ms var(--ease-out)}' +
    '.mg-leaf{position:absolute;top:0;left:50%;width:50%;height:100%;transform-origin:0 50%;transform-style:preserve-3d;transition:transform 900ms cubic-bezier(.45,.05,.2,1);cursor:pointer}' +
    '.mg-leaf.flipped{transform:rotateY(-180deg)}' +
    '.mg-face{position:absolute;inset:0;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;background:#efeae0;color:#121212;box-shadow:0 8px 24px rgba(0,0,0,.45)}' +
    '.mg-face.back{transform:rotateY(180deg)}' +
    // gutter shadow + paper sheen
    '.mg-face::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(0,0,0,.28),rgba(0,0,0,0) 9%,rgba(255,255,255,0) 85%,rgba(255,255,255,.06))}' +
    '.mg-face.back::after{background:linear-gradient(270deg,rgba(0,0,0,.28),rgba(0,0,0,0) 9%)}' +
    '.mg-leaf.turning .mg-face::before{content:"";position:absolute;inset:0;z-index:3;pointer-events:none;animation:mgshade 900ms ease}' +
    '@keyframes mgshade{0%{background:rgba(0,0,0,0)}50%{background:rgba(0,0,0,.35)}100%{background:rgba(0,0,0,0)}}' +
    '.mg-single .mg-face.back{background:#e4dfd3}.mg-single .mg-book{left:-100%}' +
    '.mg-full{position:absolute;inset:0;background:#111 center/cover no-repeat}' +
    '.mg-bw{filter:grayscale(1) contrast(1.1)}' +
    '.mg-cover{position:absolute;inset:0;color:#fff;padding:6% 7%;display:flex;flex-direction:column;background:linear-gradient(180deg,rgba(0,0,0,.35),rgba(0,0,0,0) 35%,rgba(0,0,0,0) 55%,rgba(0,0,0,.7))}' +
    '.mg-mast{font:800 clamp(40px,12cqw,140px)/.82 "Inter Tight",sans-serif;letter-spacing:-.06em;color:#fff;mix-blend-mode:normal}' +
    '.mg-issue{font:500 clamp(8px,1.9cqw,14px)/1 var(--tech);letter-spacing:.18em;margin-top:2%;color:#ff4757}' +
    '.mg-lines{margin-top:auto;display:flex;flex-direction:column;gap:.3em;font-size:clamp(10px,3.2cqw,26px)}' +
    '.mg-lines b{font:800 1.4em/1 "Inter Tight",sans-serif;letter-spacing:-.02em}.mg-lines span{font:400 .8em/1.1 "Instrument Serif",serif;font-style:italic;opacity:.9;margin-bottom:.5em}' +
    '.mg-mira{position:absolute;right:7%;bottom:6%;width:13%;fill:none;stroke:#ff2338;stroke-width:2.6}' +
    '.mg-pad{position:absolute;inset:0;padding:9% 9%;display:flex;flex-direction:column;gap:3%;font-size:clamp(10px,3cqw,22px)}' +
    '.mg-pad h3{margin:0;font:800 2.6em/.9 "Inter Tight",sans-serif;letter-spacing:-.04em;color:#121212}' +
    '.mg-pad h4{margin:0;font:500 .8em/1 var(--tech);letter-spacing:.2em;text-transform:uppercase;color:#c0172a}' +
    '.mg-pad p{margin:0;font:400 1em/1.35 "Instrument Serif",serif;color:#222}' +
    '.mg-index ol{list-style:none;margin:4% 0 0;padding:0;display:flex;flex-direction:column;gap:.35em}' +
    '.mg-index li{font:800 1.9em/1 "Inter Tight",sans-serif;letter-spacing:-.03em;border-bottom:1px solid rgba(0,0,0,.15);padding-bottom:.25em}' +
    '.mg-index li i{font:500 .38em/1 var(--tech);font-style:normal;color:#c0172a;margin-right:.8em;vertical-align:middle}' +
    '.mg-quote{margin-top:auto!important;font-style:italic!important;font-size:1.5em!important;line-height:1.15!important}' +
    '.mg-sign{font:500 .7em/1 var(--tech)!important;letter-spacing:.14em}' +
    '.mg-tiny{font:500 .55em/1.3 var(--tech)!important;color:#8a857b!important;letter-spacing:.08em}' +
    '.mg-two{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:4%;min-height:0}.mg-two div,.mg-one,.mg-wide{background:#222 center/cover no-repeat}' +
    '.mg-one{flex:1;min-height:0}.mg-wide{height:18%}.mg-flag{flex:.8}' +
    '.mg-grid{position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:3px;background:#efeae0}' +
    '.mg-grid div{background:#222 center/cover no-repeat}' +
    '.mg-grid .mg-txt{background:#121212;color:#efeae0;display:flex;flex-direction:column;justify-content:flex-end;padding:10%;font-size:clamp(10px,3cqw,22px)}' +
    '.mg-txt b{font:500 .8em/1 var(--tech);color:#ff4757;letter-spacing:.2em}.mg-txt span{font:800 2.3em/.9 "Inter Tight",sans-serif;letter-spacing:-.04em;margin-top:.2em}' +
    '.mg-cap{position:absolute;left:6%;bottom:5%;color:#fff;font:400 clamp(11px,3cqw,22px)/1 "Instrument Serif",serif;font-style:italic;text-shadow:0 1px 12px rgba(0,0,0,.7)}' +
    '.mg-cap b{font:500 .6em/1 var(--tech);font-style:normal;color:#ff4757;letter-spacing:.2em;margin-right:.6em;vertical-align:middle}.mg-cap-r{left:auto;right:6%}' +
    '.mg-dark{background:#0d0d0f}.mg-dark p{color:#cfcac0}' +
    '.mg-big{font:900 italic clamp(40px,17cqw,180px)/.8 var(--exo);color:#ff2338;letter-spacing:-.02em}' +
    '.mg-back{position:absolute;inset:0;background:#0b0b0c;color:#efeae0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.4em}' +
    '.mg-back .mg-mira{position:static;width:22%;margin-bottom:6%}.mg-back b{font:800 clamp(24px,8cqw,70px)/1 "Inter Tight",sans-serif;letter-spacing:-.05em}.mg-back span{font:500 clamp(8px,1.9cqw,14px)/1 var(--tech);letter-spacing:.2em;color:#8f8a80}' +
    '.mg-face{container-type:inline-size}' +
    '.mg-ctl{display:flex;align-items:center;gap:18px;margin-top:14px;font:500 13px/1 var(--tech);letter-spacing:.14em;color:#9b968c}' +
    '.mg-ctl button{appearance:none;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.04);color:#f1f1f1;width:46px;height:46px;border-radius:50%;font:600 20px/1 "Inter",sans-serif;cursor:pointer;transition:background 160ms ease,border-color 160ms ease,transform 120ms ease}' +
    '.mg-ctl button:active{transform:scale(.94)}.mg-ctl button:disabled{opacity:.25;cursor:default}' +
    '@media (hover:hover) and (pointer:fine){.mg-ctl button:hover:not(:disabled){border-color:#ff2338;background:rgba(255,35,56,.12)}}' +
    '.mg-hint{font:500 11px/1 var(--tech);letter-spacing:.14em;color:#6f6b63;margin-top:10px;text-transform:uppercase}' +
    '@media (prefers-reduced-motion:reduce){.mg-leaf,.mg-book{transition-duration:1ms}.mg-leaf.turning .mg-face::before{animation:none}}';

  function injectCSS() { if (document.getElementById("mg-css")) return; var s = document.createElement("style"); s.id = "mg-css"; s.textContent = CSS; document.head.appendChild(s); }

  window.renderMag = function (root) {
    var box = root.querySelector("#mag"); if (!box) return;
    injectCSS();
    var state = { single: null, pos: 0, leaves: [], n: 0 };
    box.innerHTML = '<div class="mg-stage"><div class="mg-book"></div></div>' +
      '<div class="mg-ctl"><button type="button" class="mg-prev" aria-label="Página anterior">‹</button><span class="mg-num" aria-live="polite"></span><button type="button" class="mg-next" aria-label="Página siguiente">›</button></div>' +
      '<div class="mg-hint"></div>';
    var stage = box.querySelector(".mg-stage"), book = box.querySelector(".mg-book"), num = box.querySelector(".mg-num"),
      prev = box.querySelector(".mg-prev"), next = box.querySelector(".mg-next"), hint = box.querySelector(".mg-hint");

    function build(single) {
      state.single = single; book.innerHTML = ""; state.leaves = [];
      stage.classList.toggle("mg-single", single);
      // doble página: cada hoja lleva dos páginas (frente / vuelta). Una página: cada hoja una página.
      var n = single ? PAGES.length : Math.ceil(PAGES.length / 2);
      for (var k = 0; k < n; k++) {
        var leaf = document.createElement("div"); leaf.className = "mg-leaf";
        var f = single ? PAGES[k] : PAGES[2 * k], b = single ? "" : (PAGES[2 * k + 1] || "");
        leaf.innerHTML = '<div class="mg-face front">' + f + '</div><div class="mg-face back">' + b + '</div>';
        book.appendChild(leaf); state.leaves.push(leaf);
      }
      state.n = n; state.pos = Math.min(state.pos, n - (single ? 1 : 0));
      hint.textContent = single ? "Desliza o toca para pasar" : "Click en la página o usa ← →";
      size(); paint(true);
    }
    function size() {
      var head = 140, W = Math.min(box.clientWidth || window.innerWidth, 1160), H = Math.max(240, window.innerHeight - head - 40);
      var single = window.innerWidth < 760;
      if (single !== state.single && state.single !== null) { build(single); return; }
      var pw = single ? Math.min(W - 8, H * .72) : Math.min((W - 8) / 2, H * .72), ph = pw / .72;
      stage.style.width = (single ? pw : pw * 2) + "px"; stage.style.height = ph + "px";
      // en celular el libro es el doble de ancho y la mitad izquierda queda fuera: solo se ve la página derecha
      stage.style.clipPath = single ? "inset(-60px -60px -60px 0)" : "";
    }
    function paint(instant) {
      var p = state.pos, n = state.n;
      state.leaves.forEach(function (l, k) {
        var fl = k < p;
        if (instant) l.style.transition = "none";
        l.classList.toggle("flipped", fl);
        l.style.zIndex = fl ? k + 1 : n - k + 1;
        if (instant) { void l.offsetWidth; l.style.transition = ""; }
      });
      // cerrada: se ve solo la portada centrada; al final, solo la contraportada
      if (!state.single) book.style.transform = p === 0 ? "translateX(-25%)" : p === n ? "translateX(25%)" : "none";
      else book.style.transform = "none";
      prev.disabled = p === 0; next.disabled = state.single ? p >= n - 1 : p >= n;
      var total = PAGES.length;
      if (state.single) num.textContent = (p + 1) + " / " + total;
      else num.textContent = p === 0 ? "Portada" : p === n ? "Contraportada" : (2 * p) + "–" + (2 * p + 1) + " / " + total;
    }
    function go(d) {
      var p = state.pos + d, max = state.single ? state.n - 1 : state.n;
      if (p < 0 || p > max) return;
      var leaf = state.leaves[d > 0 ? state.pos : p];
      leaf.style.zIndex = 99; leaf.classList.remove("turning"); void leaf.offsetWidth; leaf.classList.add("turning");
      clearTimeout(leaf._t); leaf._t = setTimeout(function () { leaf.classList.remove("turning"); paint(false); }, 920);
      state.pos = p;
      leaf.classList.toggle("flipped", d > 0);
      if (!state.single) book.style.transform = p === 0 ? "translateX(-25%)" : p === state.n ? "translateX(25%)" : "none";
      prev.disabled = p === 0; next.disabled = p >= max;
      var total = PAGES.length;
      num.textContent = state.single ? (p + 1) + " / " + total : p === 0 ? "Portada" : p === state.n ? "Contraportada" : (2 * p) + "–" + (2 * p + 1) + " / " + total;
      if (window.escSfx) window.escSfx("page");
    }

    prev.addEventListener("click", function () { go(-1); });
    next.addEventListener("click", function () { go(1); });
    // click en la mitad izquierda = atrás, derecha = adelante; deslizar también
    var sx = null, sy = 0;
    stage.addEventListener("pointerdown", function (e) { sx = e.clientX; sy = e.clientY; });
    stage.addEventListener("pointerup", function (e) {
      if (sx == null) return; var dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { go(dx < 0 ? 1 : -1); return; }
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
        var r = stage.getBoundingClientRect();
        go(e.clientX < r.left + r.width * (state.single ? .3 : .5) ? -1 : 1);
      }
    });
    function key(e) {
      if (!document.body.classList.contains("mag-open")) { window.removeEventListener("keydown", key); return; }
      if (e.key === "ArrowRight") { go(1); e.preventDefault(); } else if (e.key === "ArrowLeft") { go(-1); e.preventDefault(); }
    }
    window.addEventListener("keydown", key);
    var onR = function () { if (!document.body.contains(box)) { window.removeEventListener("resize", onR); return; } size(); };
    window.addEventListener("resize", onR);
    build(window.innerWidth < 760);
  };
})();
