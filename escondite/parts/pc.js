// La computadora del escondite (sección "Computer"): el setup de dos monitores.
// Al entrar toma toda la pantalla y muestra los dos monitores; eliges uno y se agranda.
//   Izquierda: MANGA.EXE (NEPO, la mira, los actos) → entrada al manga (historia/).
//   Derecha: un escritorio retro-futurista con íconos (carpeta rainn, juego, misión, notas, papelera).
// Las ideas del escritorio se van agregando poco a poco en ICONS.
(function () {
  var MIRA = '<span class="pc-mira"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="13"/><circle cx="20" cy="20" r="6"/><path d="M20 1v12M20 27v12M1 20h12M27 20h12"/></svg></span>';

  // Íconos del escritorio. win = contenido de la ventana que abre.
  var ICONS = [
    { id: "rainn", name: "rainn", ico: "folder", title: "C:\\rainn",
      win: '<div class="pc-files">' +
        '<div class="pc-file"><i class="pc-i pc-i-txt"></i><b>bio.txt</b><span>Pronto</span></div>' +
        '<div class="pc-file"><i class="pc-i pc-i-folder"></i><b>fotos</b><span>Pronto</span></div>' +
        '<div class="pc-file"><i class="pc-i pc-i-audio"></i><b>nepo_demo.wav</b><span>Bloqueado</span></div>' +
        '<div class="pc-file"><i class="pc-i pc-i-txt"></i><b>letras.txt</b><span>Pronto</span></div>' +
        '</div><p class="pc-foot">3 archivos ocultos.</p>' },
    { id: "juego", name: "JUEGO.EXE", ico: "exe", title: "JUEGO.EXE",
      win: '<div class="pc-con"><p>&gt; iniciar JUEGO.EXE</p><p>&nbsp; cargando ......... 12%</p><p>&nbsp; error: todavía no está listo</p><p>&gt; <span class="pc-blink">▮</span></p></div>' +
        '<p class="pc-foot">Un segundo juego se está cocinando. Vuelve pronto.</p>' },
    { id: "mision", name: "MISIÓN", ico: "mission", title: "MISIÓN · ???",
      win: '<div class="pc-lock">' + MIRA + '<b>BLOQUEADO</b><span>Algo pasa en el escondite. Todavía no te toca.</span></div>' },
    { id: "notas", name: "notas.txt", ico: "note", title: "notas.txt",
      win: '<div class="pc-note"><p>— la mira se queda derecha y quieta.</p><p>— acto II: aún nos siguen apuntando.</p><p>— no olvidar regar las plantas del mezzanine.</p><p>— preguntarle a Sebs si sigue en pie lo del video.</p></div>' },
    { id: "papelera", name: "Papelera", ico: "trash", title: "Papelera",
      win: '<p class="pc-empty">Vacía.<br><span>(por ahora)</span></p>' }
  ];

  var CSS = '' +
    'body.pc-open .panel{left:0;right:0;top:0;bottom:0;width:100%;height:100%;border:0;opacity:0;transform:scale(.97);pointer-events:none;background:radial-gradient(ellipse at 50% 40%,rgba(20,26,44,.97),rgba(4,5,8,.99) 70%)}' +
    'body.pc-open .panel.open{opacity:1;transform:none;pointer-events:auto}' +
    'body.pc-open .panel-head{box-sizing:border-box;max-width:1240px;width:100%;margin:0 auto;border-bottom:0;padding:calc(14px + env(safe-area-inset-top,0px)) 20px 0}' +
    'body.pc-open .panel-body{box-sizing:border-box;max-width:1240px;width:100%;margin:0 auto;padding:0 14px 14px;display:flex;flex-direction:column}' +
    'body.pc-open .hud-bottom,body.pc-open #minimap,body.pc-open .map-wrap{opacity:0;pointer-events:none}' +
    '.pc{flex:1;display:flex;flex-direction:column;min-height:0;font-family:"Share Tech Mono",monospace;color:#f4fbfb}' +
    '.pc-top{display:flex;align-items:baseline;gap:14px;margin:4px 0 14px}' +
    '.pc-top h2{margin:0;font:italic 900 40px/1 "Exo 2",sans-serif;letter-spacing:.02em}' +
    '.pc-top span{color:#9aa6c4;font-size:13px;letter-spacing:.12em;text-transform:uppercase}' +
    '.pc-back{margin-left:auto;white-space:nowrap;background:#f4fbfb;color:#2b4fc9;border:0;font:14px "Share Tech Mono",monospace;padding:8px 12px;cursor:pointer;display:none}' +
    '.pc.z .pc-back{display:block}' +
    '.pc-desk{flex:1;display:grid;grid-template-columns:1fr 1.06fr;gap:22px;align-items:center;min-height:0;perspective:1400px}' +
    '.pc-mon{position:relative;background:#0b0c0f;border-radius:6px;padding:12px 12px 22px;box-shadow:0 30px 60px rgba(0,0,0,.6),0 0 0 1px #24262c inset;cursor:pointer;transition:transform .45s cubic-bezier(.2,.8,.2,1),opacity .3s,box-shadow .3s;text-align:left;border:0;color:inherit;font:inherit}' +
    '.pc-mon:nth-child(1){transform:rotateY(9deg)}.pc-mon:nth-child(2){transform:rotateY(-9deg)}' +
    '.pc-mon:hover,.pc-mon:focus-visible{box-shadow:0 30px 60px rgba(0,0,0,.6),0 0 0 2px #e9577a inset;outline:0}' +
    '.pc-mon::after{content:"";position:absolute;right:16px;bottom:8px;width:10px;height:4px;background:#f4fbfb;opacity:.8}' +
    '.pc-mon .pc-label{position:absolute;left:14px;bottom:4px;font-size:11px;color:#7d859a;letter-spacing:.1em}' +
    '.pc-scr{position:relative;aspect-ratio:4/3;overflow:hidden;background:#8ea9f4;background-image:linear-gradient(rgba(255,255,255,.28) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.28) 1px,transparent 1px);background-size:22px 22px}' +
    '.pc-mon:nth-child(2) .pc-scr{aspect-ratio:16/10}' +
    '.pc-scr::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,transparent 55%,rgba(0,0,0,.35))}' +
    // ventanas
    '.pc-w{position:absolute;background:#f4fbfb;padding:3px;box-shadow:0 8px 20px rgba(0,0,0,.25)}' +
    '.pc-w>.pc-tb{display:flex;align-items:center;height:20px;padding:0 6px;background:linear-gradient(90deg,#2b4fc9,#3c6cf0);color:#f4fbfb;font-size:12px}' +
    '.pc-w>.pc-tb i{margin-left:auto;width:10px;height:10px;background:#f4fbfb}' +
    '.pc-w>.pc-tb button{margin-left:auto;background:#f4fbfb;border:0;color:#2b4fc9;font:12px "Share Tech Mono",monospace;line-height:14px;padding:0 6px;cursor:pointer}' +
    '.pc-w>.pc-in{padding:12px;color:#14161c;font-size:13px}' +
    '.pc-task{position:absolute;left:0;right:0;bottom:0;height:24px;display:flex;align-items:center;gap:6px;padding:0 6px;background:linear-gradient(90deg,#2b4fc9,#3c6cf0);font-size:11px;color:#f4fbfb}' +
    '.pc-task b{background:#f7f39a;color:#2b4fc9;padding:1px 6px;font-weight:400}.pc-task span{background:rgba(255,255,255,.2);padding:1px 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:40%}.pc-task em{margin-left:auto;font-style:normal}' +
    // monitor izquierdo: manga
    '.pc-manga{left:4%;top:4%;right:4%;height:62%;padding:3px}.pc-manga>.pc-in{background:#14161c;color:#f4fbfb;position:absolute;inset:23px 3px 3px;display:flex;flex-direction:column;justify-content:center;padding:4% 5%}' +
    '.pc-nepo{font:italic 900 clamp(34px,7vw,96px)/.9 "Exo 2",sans-serif;letter-spacing:.01em;position:relative;z-index:1}' +
    '.pc-chip{display:inline-block;background:#e9577a;color:#f4fbfb;padding:2px 8px;font-size:12px;margin-top:10px;align-self:flex-start}' +
    '.pc-manga .pc-mira{position:absolute;right:5%;top:50%;width:34%;max-width:200px;transform:translateY(-50%);fill:none;stroke:#ff2338;stroke-width:2.2}' +
    '.pc-acts{position:absolute;left:4%;right:4%;bottom:34px;height:22%;display:grid;grid-template-columns:repeat(3,1fr);gap:4%}' +
    '.pc-acts .pc-w{position:relative}.pc-acts .pc-in{padding:6px 8px;height:calc(100% - 20px);box-sizing:border-box}.pc-acts b{display:block;font:italic 900 22px/1 "Exo 2",sans-serif}.pc-acts small{font-size:11px}' +
    '.pc-go{display:none;margin-top:16px;align-self:flex-start;background:#f7f39a;color:#14161c;text-decoration:none;font:15px "Share Tech Mono",monospace;padding:9px 14px;box-shadow:0 0 0 3px #f4fbfb}' +
    '.pc.z-l .pc-go{display:inline-block}' +
    // monitor derecho: escritorio
    '.pc-icons{position:absolute;left:3%;top:4%;bottom:30px;display:grid;grid-auto-flow:column;grid-template-rows:repeat(3,auto);gap:10px 14px;align-content:start}' +
    '.pc-ic{width:86px;display:flex;flex-direction:column;align-items:center;gap:5px;background:none;border:0;color:#f4fbfb;font:12px "Share Tech Mono",monospace;cursor:pointer;padding:6px 2px;text-shadow:0 1px 0 #2b4fc9}' +
    '.pc-ic span{padding:1px 4px}.pc-ic:hover span,.pc-ic:focus-visible span,.pc-ic.on span{background:#2b4fc9}.pc-ic:focus-visible{outline:1px dotted #f4fbfb}' +
    '.pc-i{display:block;width:46px;height:40px;position:relative}' +
    '.pc-i-folder{background:#f7f39a;border-radius:2px 4px 4px 4px;box-shadow:inset 0 -12px 0 #e8df6a}.pc-i-folder::before{content:"";position:absolute;left:0;top:-6px;width:20px;height:8px;background:#f7f39a;border-radius:3px 3px 0 0}' +
    '.pc-i-exe{background:#14161c;border:3px solid #f4fbfb;box-sizing:border-box}.pc-i-exe::before{content:"";position:absolute;inset:6px 10px;border:2px solid #ff2338;border-radius:50%}.pc-i-exe::after{content:"";position:absolute;left:50%;top:3px;bottom:3px;width:2px;margin-left:-1px;background:#ff2338}' +
    '.pc-i-mission{background:#e9577a;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)}.pc-i-mission::after{content:"?";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#f4fbfb;font:900 20px "Exo 2",sans-serif}' +
    '.pc-i-note{background:#e8eef7;width:36px;margin:0 5px;background-image:repeating-linear-gradient(#e8eef7 0 7px,#9aa6c4 7px 8px)}' +
    '.pc-i-trash{width:32px;margin:0 7px;background:#f4fbfb;border-radius:0 0 4px 4px;background-image:repeating-linear-gradient(90deg,#f4fbfb 0 6px,#c6d0e6 6px 8px)}.pc-i-trash::before{content:"";position:absolute;left:-4px;right:-4px;top:-5px;height:4px;background:#f4fbfb}' +
    '.pc-i-txt{width:28px;background:#f4fbfb;background-image:repeating-linear-gradient(#f4fbfb 0 6px,#9aa6c4 6px 7px)}.pc-i-audio{width:28px;background:#9cf0a8}.pc-i-audio::after{content:"♪";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#24403f;font-size:18px}' +
    '.pc-cons{left:25%;top:6%;width:38%}.pc-cons .pc-in{background:#24403f;color:#9cff9c;font-size:13px;line-height:1.5;padding:10px 12px;white-space:nowrap}.pc-cons p,.pc-lav p{margin:0}' +
    '.pc-lav{right:4%;top:40%;width:30%}.pc-lav .pc-in{background:#e8eef7;line-height:1.5}' +
    '.pc-prog{right:4%;top:6%;width:30%}.pc-prog .pc-in{background:#f7f39a;text-align:center;padding:10px 6px}.pc-prog b{display:block;font:32px/1 "Mochiy Pop One",sans-serif;color:#e9577a}.pc-prog small{font-size:11px}' +
    '.pc-open-w{left:20%;top:10%;width:min(62%,460px);display:none;z-index:2}.pc-open-w.show{display:block}.pc-open-w .pc-in{max-height:60vh;overflow:auto}' +
    '.pc-files{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:10px}.pc-file{display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center}.pc-file .pc-i{height:34px}.pc-file b{font-weight:400}.pc-file span{font-size:10px;color:#e9577a}' +
    '.pc-foot{margin:12px 0 0;font-size:11px;color:#5b6684}' +
    '.pc-con{background:#24403f;color:#9cff9c;padding:10px 12px;margin:-12px -12px 0}.pc-con p{margin:0 0 4px}' +
    '.pc-blink{animation:pcb 1s steps(1) infinite}@keyframes pcb{50%{opacity:0}}' +
    '.pc-lock{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;padding:6px 0}.pc-lock .pc-mira{width:70px;fill:none;stroke:#ff2338;stroke-width:2.4}.pc-lock b{color:#e9577a;font-size:16px}' +
    '.pc-note{background:#e8eef7;margin:-12px;padding:12px}.pc-note p{margin:0 0 6px}' +
    '.pc-empty{text-align:center;margin:10px 0;font-size:15px}.pc-empty span{font-size:11px;color:#5b6684}' +
    // POV sobre los monitores 3D: la pantalla mide lo que diga escondite.html (grande 960×615 · chica 600×385)
    '.pcv{width:100%;height:100%}.pcv .pc-scr{width:100%;height:100%;aspect-ratio:auto}'+
    '.pcv .pc-nepo{font-size:118px}.pcv .pc-manga .pc-mira{max-width:230px}.pcv .pc-open-w{top:7%;width:min(66%,560px)}.pcv .pc-open-w .pc-in{max-height:470px}.pcv.sm .pc-open-w .pc-in{max-height:270px}'+
    '.pcv:not(.sm) .pc-ic{width:112px;font-size:15px;gap:8px}.pcv:not(.sm) .pc-i{transform:scale(1.25);margin:5px 0}.pcv:not(.sm) .pc-i-note,.pcv:not(.sm) .pc-i-trash{margin-left:5px;margin-right:5px}.pcv .pc-ic span{background:rgba(20,22,28,.55)}.pcv .pc-ic.on span,.pcv .pc-ic:hover span{background:#2b4fc9}'+
    '.pcv.sm .pc-cons{left:30%;width:38%}.pcv.sm .pc-cons .pc-in{font-size:9px;padding:5px 6px}.pcv.sm .pc-lav{top:42%}.pcv.sm .pc-lav .pc-in{font-size:10px;padding:6px}'+
    '.pcv.sm .pc-nepo{font-size:66px}.pcv.sm .pc-chip{font-size:11px;margin-top:6px}.pcv.sm .pc-go{margin-top:8px;font-size:13px;padding:6px 10px}.pcv.sm .pc-acts{height:24%}.pcv.sm .pc-acts b{font-size:17px}.pcv.sm .pc-acts small{font-size:10px}'+
    '.pcv.sm .pc-ic{width:70px;font-size:11px;padding:3px 2px}.pcv.sm .pc-icons{gap:0 8px}.pcv.sm .pc-i{width:36px;height:30px}.pcv.sm .pc-i-note,.pcv.sm .pc-i-trash,.pcv.sm .pc-i-txt{width:26px}.pcv.sm .pc-prog b{font-size:24px}.pcv.sm .pc-open-w{left:26%;width:70%;top:5%}.pcv.sm .pc-files{grid-template-columns:repeat(2,1fr);gap:6px}'+
    // zoom: el monitor elegido se agranda, el otro se va
    '.pc.z .pc-desk{grid-template-columns:1fr}' +
    '.pc.z-l .pc-mon:nth-child(2),.pc.z-r .pc-mon:nth-child(1){display:none}' +
    '.pc.z .pc-mon{transform:none;cursor:default;max-width:min(100%,calc((100vh - 190px) * 1.3));justify-self:center;width:100%}' +
    '.pc.z-r .pc-mon{max-width:min(100%,calc((100vh - 190px) * 1.56))}' +
    '.pc.z .pc-mon:hover{box-shadow:0 30px 60px rgba(0,0,0,.6),0 0 0 1px #24262c inset}' +
    '.pc:not(.z) .pc-scr *{pointer-events:none}' +
    '.pc-hint{text-align:center;color:#9aa6c4;font-size:13px;margin-top:14px;letter-spacing:.08em}.pc.z .pc-hint{display:none}' +
    '@media (max-width:760px){.pc-desk{grid-template-columns:1fr;gap:16px;align-content:start}.pc-mon:nth-child(n){transform:none}.pc-top h2{font-size:30px}' +
    '.pc-ic{width:62px;font-size:11px;padding:3px 2px}.pc-icons{gap:2px 8px}.pc:not(.z) .pc-i{width:34px;height:28px}.pc:not(.z) .pc-i-note,.pc:not(.z) .pc-i-trash,.pc:not(.z) .pc-i-txt{width:26px}.pc.z .pc-top span{display:none}.pc-prog{width:34%}.pc-prog b{font-size:22px}.pc-acts small{display:none}.pc-acts b{font-size:16px}.pc-open-w{left:5%;width:90%;top:6%}.pc.z .pc-mon{max-width:100%}' +
    '.pc.z-l .pc-scr{aspect-ratio:3/4}.pc.z-l .pc-manga{height:58%}.pc.z-l .pc-mira{top:30%;width:44%}.pc.z-r .pc-scr{aspect-ratio:3/4}.pc.z-r .pc-prog{top:auto;bottom:34px}}' +
    '.pc-mira{display:block}.pc-mira svg{display:block;width:100%;height:auto;fill:none;stroke:inherit;stroke-width:inherit}' +
    '.pc-tt{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}' +
    '.pc-dk .pc-w>.pc-tb{cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}.pc-dk .pc-w.drag>.pc-tb{cursor:grabbing}.pc-dk .pc-w.drag{box-shadow:0 16px 34px rgba(0,0,0,.38)}' +
    '.pc-dk .pc-w:not(.act)>.pc-tb{background:linear-gradient(90deg,#5d6f9e,#8193c2)}' +
    '.pc-w>.pc-tb button{font-size:14px;line-height:16px;padding:0 7px;margin-right:-3px}' +
    '.pc-app>.pc-in{max-height:400px;overflow:auto}.pcv.sm .pc-app>.pc-in{max-height:220px}' +
    '.pc-task .pc-inicio{background:#f7f39a;color:#2b4fc9;border:0;font:11px "Share Tech Mono",monospace;padding:2px 7px;cursor:pointer;flex:none}' +
    '.pc-tabs{display:flex;gap:6px;min-width:0;overflow:hidden;flex:1}' +
    '.pc-tab{background:rgba(255,255,255,.2);color:#f4fbfb;border:0;font:11px "Share Tech Mono",monospace;padding:2px 7px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:150px;flex:0 1 auto}.pc-tab.act{background:#f4fbfb;color:#2b4fc9}' +
    '.pc-start{position:absolute;left:4px;bottom:26px;z-index:9999;width:190px;background:#f4fbfb;padding:3px;box-shadow:0 8px 20px rgba(0,0,0,.3);display:none}.pc-start.show{display:block}' +
    '.pc-st-h{background:linear-gradient(90deg,#2b4fc9,#3c6cf0);color:#f4fbfb;font-size:12px;padding:3px 8px;margin-bottom:3px}' +
    '.pc-start button{display:block;width:100%;text-align:left;background:none;border:0;font:13px "Share Tech Mono",monospace;color:#14161c;padding:5px 8px;cursor:pointer}.pc-start button:hover{background:#2b4fc9;color:#f4fbfb}' +
    '.pcv.pc.z-l .pc-manga{height:62%}.pcv.pc.z-l .pc-mira{top:50%;width:34%}.pcv.pc.z-r .pc-prog{top:6%;bottom:auto}';

  function addCSS() { if (document.getElementById("pc-css")) return; var st = document.createElement("style"); st.id = "pc-css"; st.textContent = CSS; document.head.appendChild(st); }
  function sfx(k) { if (window.escSfx) window.escSfx(k); }
  function clock() { var d = new Date(); return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); }
  function tb(title, close) { return '<div class="pc-tb"><span class="pc-tt">' + title + '</span>' + (close ? '<button type="button" data-close aria-label="Cerrar">×</button>' : '<i></i>') + '</div>'; }

  function screenL() {
    return '<div class="pc-w pc-manga act">' + tb("MANGA.EXE — rainn") + '<div class="pc-in">' + MIRA + '<div class="pc-nepo">NEPO</div><span class="pc-chip">ARCO ACTUAL · AHORA</span>' +
        '<a class="pc-go" href="historia/">Leer el manga →</a></div></div>' +
      '<div class="pc-acts">' +
        '<div class="pc-w act">' + tb("ACTO I") + '<div class="pc-in" style="background:#9cf0a8"><b>I</b><small>Casi te da</small></div></div>' +
        '<div class="pc-w act">' + tb("ACTO II") + '<div class="pc-in" style="background:#f7f39a"><b>II</b><small>Aún nos siguen apuntando</small></div></div>' +
        '<div class="pc-w act">' + tb("ACTO III") + '<div class="pc-in" style="background:#e8eef7"><b>III</b><small style="color:#e9577a">BLOQUEADO</small></div></div>' +
      '</div>' +
      '<div class="pc-task"><b>INICIO</b><span>MANGA.EXE</span><span>Archivo: Bounty Hunter</span><em class="pc-clock">' + clock() + '</em></div>';
  }
  var CONS = ["&gt; conectar 108.0 MHz", "&nbsp; señal ......... OK", "&gt; buscar NEPO", "&nbsp; acto I ........ listo", "&nbsp; acto II ....... 64%", "&nbsp; acto III ...... ???", "&gt; ping sebs", "&nbsp; respuesta: ahí vamos"];

  // Programas del escritorio. x/y/w = posición y ancho al abrir (fracción de la pantalla); sm = en celular.
  // consola, PROGRESO y LAV.TXT arrancan abiertas; los demás se abren con su ícono o desde INICIO.
  var APPS = {
    cons: { name: "consola", title: "consola — sector1080", cls: "pc-cons", x: .25, y: .06, w: .38, sm: { x: .27, w: .4 },
      win: CONS.map(function (l) { return '<p>' + l + '</p>'; }).join("") + '<p>&gt; <span class="pc-blink">▮</span></p>' },
    prog: { name: "PROGRESO", title: "PROGRESO", cls: "pc-prog", x: .66, y: .06, w: .3, sm: { x: .69, w: .29 }, win: '<b>02</b><small>actos abiertos</small>' },
    lav: { name: "LAV.TXT", title: "LAV.TXT", cls: "pc-lav", x: .66, y: .4, w: .3, sm: { x: .69, y: .44, w: .29 }, win: '<p>la mira se queda</p><p>derecha y quieta.</p>' }
  };
  ICONS.forEach(function (c) { APPS[c.id] = { name: c.name, title: c.title, win: c.win, ico: c.ico }; });
  var BOOT = ["cons", "prog", "lav"];

  function screenR() {
    var icons = ICONS.map(function (c) { return '<button type="button" class="pc-ic" data-app="' + c.id + '"><i class="pc-i pc-i-' + c.ico + '"></i><span>' + c.name + '</span></button>'; }).join("");
    var menu = Object.keys(APPS).map(function (id) { return '<button type="button" data-app="' + id + '">' + APPS[id].name + '</button>'; }).join("");
    return '<div class="pc-icons">' + icons + '</div>' +
      '<div class="pc-start" role="menu"><div class="pc-st-h">rainn OS</div>' + menu + '</div>' +
      '<div class="pc-task"><button type="button" class="pc-inicio">INICIO</button><div class="pc-tabs"></div><em class="pc-clock">' + clock() + '</em></div>';
  }

  var ver = 1;   // sube cada vez que algo cambia en el escritorio → el monitor 3D se vuelve a pintar
  function dirty() { ver++; }

  // ---- el escritorio: ventanas que se arrastran por la barra, se apilan (la tocada pasa al frente) y se cierran con × ----
  function wireDesk(scope, opts) {
    var open = {}, z = 10, small = !!opts.small, cascade = 0, drag = null, raf = 0;
    var tabs = scope.querySelector(".pc-tabs"), start = scope.querySelector(".pc-start");
    function live() { return opts.live(); }
    // de coordenadas de la pantalla del navegador a coordenadas del escritorio (la pantalla puede estar en 3D)
    function local(cx, cy) {
      for (var n = scope; n && n !== document; n = n.parentNode) if (n._toLocal) return n._toLocal(cx, cy);
      var r = scope.getBoundingClientRect(), k = scope.offsetWidth / (r.width || 1);
      return { x: (cx - r.left) * k, y: (cy - r.top) * k };
    }
    function topmost() { var best = null; Object.keys(open).forEach(function (id) { if (!best || +open[id].style.zIndex > +best.style.zIndex) best = open[id]; }); return best; }
    function syncTabs() {
      tabs.innerHTML = Object.keys(open).map(function (id) { return '<button type="button" class="pc-tab' + (open[id].classList.contains("act") ? " act" : "") + '" data-tab="' + id + '">' + APPS[id].name + '</button>'; }).join("");
    }
    function focus(w) {
      if (!w) return;
      if (+w.style.zIndex !== z || !w.classList.contains("act")) { w.style.zIndex = ++z; Object.keys(open).forEach(function (id) { open[id].classList.toggle("act", open[id] === w); }); syncTabs(); dirty(); }
    }
    function openApp(id, quiet) {
      if (open[id]) { focus(open[id]); if (!quiet) sfx("hover"); return; }
      var a = APPS[id], s = (small && a.sm) || {}, w = document.createElement("div");
      var x = s.x != null ? s.x : a.x, y = s.y != null ? s.y : a.y, wd = s.w || a.w;
      if (x == null) { x = (small ? .3 : .3) + (cascade % 5) * .04; y = .06 + (cascade % 5) * .06; cascade++; wd = small ? .62 : .5; }
      w.className = "pc-w pc-app " + (a.cls || ""); w.dataset.app = id;
      w.innerHTML = tb(a.title, true) + '<div class="pc-in">' + a.win + '</div>';
      w.style.left = x * 100 + "%"; w.style.top = y * 100 + "%"; w.style.width = wd * 100 + "%";
      scope.insertBefore(w, start); open[id] = w; focus(w); if (!quiet) sfx("select");
    }
    function closeApp(id) {
      var w = open[id]; if (!w) return; w.remove(); delete open[id];
      var t = topmost(); if (t) { t.classList.remove("act"); focus(t); } else syncTabs();
      sfx("back"); dirty();
    }
    function showStart(on) { start.classList.toggle("show", on); }
    scope.addEventListener("click", function (e) {
      if (!live()) return;
      var t = e.target, b;
      if ((b = t.closest("[data-close]"))) { e.stopPropagation(); closeApp(b.closest(".pc-w").dataset.app); return; }
      if ((b = t.closest(".pc-inicio"))) { e.stopPropagation(); showStart(!start.classList.contains("show")); sfx("hover"); return; }
      if ((b = t.closest(".pc-ic, .pc-start [data-app]"))) { e.stopPropagation(); showStart(false); openApp(b.dataset.app); return; }
      if ((b = t.closest("[data-tab]"))) { e.stopPropagation(); focus(open[b.dataset.tab]); sfx("hover"); return; }
      showStart(false);
    });
    scope.addEventListener("pointerdown", function (e) {
      if (!live()) return;
      var w = e.target.closest(".pc-w"); if (!w || !scope.contains(w)) return;
      focus(w);
      var bar = e.target.closest(".pc-tb"); if (!bar || e.target.closest("button")) return;
      e.preventDefault();
      var p = local(e.clientX, e.clientY);
      drag = { w: w, bar: bar, id: e.pointerId, px: p.x, py: p.y, x: w.offsetLeft, y: w.offsetTop, W: scope.clientWidth, H: scope.clientHeight, cx: e.clientX, cy: e.clientY };
      try { bar.setPointerCapture(e.pointerId); } catch (_) {}
      w.classList.add("drag");
    });
    function move() {
      raf = 0; if (!drag) return;
      var p = local(drag.cx, drag.cy), ww = drag.w.offsetWidth;
      var nx = Math.max(70 - ww, Math.min(drag.W - 70, drag.x + p.x - drag.px)), ny = Math.max(0, Math.min(drag.H - 48, drag.y + p.y - drag.py));
      drag.w.style.left = nx / drag.W * 100 + "%"; drag.w.style.top = ny / drag.H * 100 + "%";
    }
    scope.addEventListener("pointermove", function (e) { if (!drag || e.pointerId !== drag.id) return; drag.cx = e.clientX; drag.cy = e.clientY; if (!raf) raf = requestAnimationFrame(move); });
    function end(e) { if (!drag || e.pointerId !== drag.id) return; if (raf) { cancelAnimationFrame(raf); raf = 0; move(); } drag.w.classList.remove("drag"); drag = null; dirty(); }
    scope.addEventListener("pointerup", end); scope.addEventListener("pointercancel", end);
    BOOT.forEach(function (id) { openApp(id, true); });
    return { closeStart: function () { showStart(false); } };
  }

  // reloj de las barras de tareas
  setInterval(function () { document.querySelectorAll(".pc-clock").forEach(function (c) { c.textContent = clock(); }); }, 20000);

  // ---- las dos pantallas viven siempre (no se reinician al salir): POV las pone encima de los monitores 3D ----
  var D = null, host = null;
  function desk(small) {
    small = !!small;
    if (D && D.small === small) return D;
    addCSS();
    var L = D ? D.L : document.createElement("div"), R = D ? D.R : document.createElement("div");
    var W = small ? 600 : 960, H = Math.round(W / 1.5625);
    [L, R].forEach(function (d) { d.style.width = W + "px"; d.style.height = H + "px"; });
    L.innerHTML = '<div class="pc pcv z z-l' + (small ? ' sm' : '') + '"><div class="pc-scr">' + screenL() + '</div></div>';
    R.innerHTML = '<div class="pc pcv z z-r' + (small ? ' sm' : '') + '"><div class="pc-scr pc-dk">' + screenR() + '</div></div>';
    if (!D) {
      host = document.createElement("div"); host.setAttribute("aria-hidden", "true");
      host.style.cssText = "position:fixed;left:-12000px;top:0;visibility:hidden;pointer-events:none";
      [L, R].forEach(function (d) { d.style.position = "absolute"; d.style.left = "0"; d.style.top = "0"; host.appendChild(d); });
      document.body.appendChild(host);
    }
    var mgr = wireDesk(R.querySelector(".pc-scr"), { small: small, live: function () { return !R.classList.contains("off"); } });
    D = { L: L, R: R, small: small, W: W, H: H, mgr: mgr }; dirty();
    return D;
  }

  // ---- pintar el monitor 3D igualito a la pantalla HTML: recorre el HTML y dibuja cada caja y cada texto ----
  var BLUE = "#2b4fc9", BLUE2 = "#3c6cf0", WH = "#f4fbfb", INK = "#14161c", PINK = "#e9577a", YEL = "#f7f39a";
  function box(el, root) {
    var x = 0, y = 0;
    for (var n = el; n && n !== root; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
    var w = el.offsetWidth, h = el.offsetHeight, cs = getComputedStyle(el), m = cs.transform;
    if (m && m !== "none") {   // escala/traslado propio (p. ej. los íconos agrandados)
      var v = m.match(/matrix\(([^)]+)\)/); if (v) { v = v[1].split(",").map(parseFloat);
        var o = cs.transformOrigin.split(" ").map(parseFloat), ox = x + (o[0] || 0), oy = y + (o[1] || 0);
        x = ox + (x - ox) * v[0] + v[4]; y = oy + (y - oy) * v[3] + v[5]; w *= v[0]; h *= v[3]; }
    }
    return { x: x, y: y, w: w, h: h };
  }
  function grad(x, X, W, act) { var g = x.createLinearGradient(X, 0, X + W, 0); g.addColorStop(0, act ? BLUE : "#5d6f9e"); g.addColorStop(1, act ? BLUE2 : "#8193c2"); return g; }
  function clear(c) { return !c || c === "transparent" || /rgba\(.*,\s*0\)$/.test(c); }
  function wrap(x, s, max) {
    if (!(max > 0) || x.measureText(s).width <= max) return [s];
    var out = [], line = "";
    s.split(" ").forEach(function (wd) { var t = line ? line + " " + wd : wd; if (line && x.measureText(t).width > max) { out.push(line); line = wd; } else line = t; });
    if (line) out.push(line); return out;
  }
  function text(x, el, s, cs, b) {
    if (cs.textTransform === "uppercase") s = s.toUpperCase();
    x.font = cs.fontStyle + " " + cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily;
    if ("letterSpacing" in x) x.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
    x.fillStyle = cs.color; x.textBaseline = "alphabetic";
    var pl = parseFloat(cs.paddingLeft) || 0, pr = parseFloat(cs.paddingRight) || 0, pt = parseFloat(cs.paddingTop) || 0;
    var fs = parseFloat(cs.fontSize), lh = cs.lineHeight === "normal" ? fs * 1.2 : parseFloat(cs.lineHeight), maxW = b.w - pl - pr;
    var lines = /nowrap|pre/.test(cs.whiteSpace) ? [s] : wrap(x, s, maxW + 1);
    var mt = x.measureText("Hg"), asc = mt.fontBoundingBoxAscent || fs * .8, desc = mt.fontBoundingBoxDescent || fs * .22;
    var al = cs.textAlign, X = al === "center" ? b.x + pl + maxW / 2 : (al === "right" || al === "end") ? b.x + b.w - pr : b.x + pl;
    x.textAlign = al === "center" ? "center" : (al === "right" || al === "end") ? "right" : "left";
    if (cs.display === "flex" && cs.alignItems === "center" && lines.length === 1) lh = b.h - pt - (parseFloat(cs.paddingBottom) || 0);
    lines.forEach(function (ln, i) { x.fillText(ln, X, b.y + pt + i * lh + (lh - asc - desc) / 2 + asc); });
    x.textAlign = "left"; if ("letterSpacing" in x) x.letterSpacing = "0px";
  }
  function mira(x, r, col) {
    var k = r.w / 40, cx = r.x + r.w / 2, cy = r.y + r.h / 2;   // la mira: derecha y quieta
    x.strokeStyle = col; x.lineWidth = 2.3 * k; x.beginPath(); x.arc(cx, cy, 13 * k, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.arc(cx, cy, 6 * k, 0, Math.PI * 2); x.stroke();
    x.beginPath(); x.moveTo(cx, r.y + k); x.lineTo(cx, r.y + 13 * k); x.moveTo(cx, r.y + 27 * k); x.lineTo(cx, r.y + 39 * k); x.moveTo(r.x + k, cy); x.lineTo(r.x + 13 * k, cy); x.moveTo(r.x + 27 * k, cy); x.lineTo(r.x + 39 * k, cy); x.stroke();
  }
  function icon(x, k, r) {
    var X = r.x, Y = r.y, W = r.w, H = r.h;
    if (k === "folder") { x.fillStyle = YEL; x.fillRect(X, Y - H * .15, W * .43, H * .2); x.fillRect(X, Y, W, H); x.fillStyle = "#e8df6a"; x.fillRect(X, Y + H * .7, W, H * .3); }
    else if (k === "exe") { x.fillStyle = WH; x.fillRect(X, Y, W, H); x.fillStyle = INK; x.fillRect(X + W * .065, Y + H * .075, W * .87, H * .85); x.strokeStyle = "#ff2338"; x.lineWidth = W * .045; x.beginPath(); x.ellipse(X + W / 2, Y + H / 2, W * .28, H * .3, 0, 0, Math.PI * 2); x.stroke(); x.fillStyle = "#ff2338"; x.fillRect(X + W / 2 - W * .022, Y + H * .15, W * .045, H * .7); }
    else if (k === "mission") { x.fillStyle = PINK; x.beginPath(); x.moveTo(X + W / 2, Y); x.lineTo(X + W, Y + H / 2); x.lineTo(X + W / 2, Y + H); x.lineTo(X, Y + H / 2); x.closePath(); x.fill(); x.textAlign = "center"; x.textBaseline = "middle"; x.font = "900 " + Math.round(H * .5) + "px 'Exo 2', sans-serif"; x.fillStyle = WH; x.fillText("?", X + W / 2, Y + H / 2 + 1); x.textAlign = "left"; }
    else if (k === "note" || k === "txt") { x.fillStyle = k === "note" ? "#e8eef7" : WH; x.fillRect(X, Y, W, H); x.fillStyle = "#9aa6c4"; for (var j = H * .2; j < H; j += H / 5) x.fillRect(X, Y + j, W, Math.max(1, H * .025)); }
    else if (k === "trash") { x.fillStyle = WH; x.fillRect(X - W * .12, Y - H * .12, W * 1.24, H * .1); x.fillRect(X, Y, W, H); x.fillStyle = "#c6d0e6"; for (var i = W * .19; i < W; i += W * .25) x.fillRect(X + i, Y, W * .06, H); }
    else if (k === "audio") { x.fillStyle = "#9cf0a8"; x.fillRect(X, Y, W, H); x.textAlign = "center"; x.textBaseline = "middle"; x.font = Math.round(H * .45) + "px sans-serif"; x.fillStyle = "#24403f"; x.fillText("♪", X + W / 2, Y + H / 2); x.textAlign = "left"; }
  }
  // dibuja el fondo y el texto de cada elemento dentro de `el` (en orden del HTML)
  function tree(x, el, root, self) {
    if (!el.offsetWidth && !el.offsetHeight) return;
    var cs = getComputedStyle(el); if (cs.visibility === "hidden" || cs.display === "none") return;
    var b = box(el, root), kids = el.children;
    if (el.classList.contains("pc-mira")) { mira(x, b, cs.stroke && cs.stroke !== "none" ? cs.stroke : "#ff2338"); return; }
    if (el.classList.contains("pc-i")) { icon(x, (el.className.match(/pc-i-(\w+)/) || [])[1], b); return; }
    if (self) {
      if (/0px 0px 0px 3px/.test(cs.boxShadow)) { x.fillStyle = WH; x.fillRect(b.x - 3, b.y - 3, b.w + 6, b.h + 6); }
      if (!clear(cs.backgroundColor)) { x.fillStyle = cs.backgroundColor; x.fillRect(b.x, b.y, b.w, b.h); }
      var s = ""; for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3) s += n.nodeValue;
      s = s.replace(/[\n\t ]+/g, " "); if (!/\S/.test(cs.whiteSpace === "nowrap" ? s : s.trim())) s = ""; else if (!/pre|nowrap/.test(cs.whiteSpace)) s = s.trim();
      if (el.classList.contains("pc-blink")) { x.fillStyle = cs.color; x.fillRect(b.x, b.y + b.h * .15, b.w * .6, b.h * .7); s = ""; }
      if (s) text(x, el, s, cs, b);
    }
    for (var i = 0; i < kids.length; i++) tree(x, kids[i], root, true);
  }
  function drawWin(x, w, root, act) {
    var r = box(w, root); if (!r.w) return;
    x.save(); x.beginPath(); x.rect(r.x - 4, r.y - 4, r.w + 8, r.h + 8); x.clip();
    x.fillStyle = "rgba(0,0,0,.22)"; x.fillRect(r.x + 4, r.y + 8, r.w, r.h);   // sombra
    x.fillStyle = WH; x.fillRect(r.x, r.y, r.w, r.h);
    var bar = w.querySelector(".pc-tb"), tr = box(bar, root);
    x.fillStyle = grad(x, tr.x, tr.w, act); x.fillRect(tr.x, tr.y, tr.w, tr.h);
    var tt = w.querySelector(".pc-tt"); tree(x, tt, root, true);
    var cb = bar.querySelector("button, i");
    if (cb) { var q = box(cb, root); x.fillStyle = WH; x.fillRect(q.x, q.y, q.w, q.h); if (cb.tagName === "BUTTON") { var cs = getComputedStyle(cb); x.textAlign = "center"; x.textBaseline = "middle"; x.font = cs.fontSize + " " + cs.fontFamily; x.fillStyle = BLUE; x.fillText("×", q.x + q.w / 2, q.y + q.h / 2); x.textAlign = "left"; } }
    var inn = w.querySelector(":scope > .pc-in");
    if (inn) { var ir = box(inn, root); x.beginPath(); x.rect(ir.x, ir.y, ir.w, ir.h); x.clip(); tree(x, inn, root, true); }
    x.restore();
  }
  function paint(side, x, w, h) {
    var d = desk(D ? D.small : Math.min(innerWidth, innerHeight) < 560), root = side ? d.R : d.L, scr = root.querySelector(".pc-scr");
    if (!root.offsetWidth) return false;
    x.save(); x.scale(w / d.W, h / d.H); w = d.W; h = d.H;
    x.fillStyle = "#8ea9f4"; x.fillRect(0, 0, w, h); x.fillStyle = "rgba(255,255,255,.28)";   // cuadrícula de plano
    for (var i = 0; i < w; i += 22) x.fillRect(i, 0, 1, h); for (var j = 0; j < h; j += 22) x.fillRect(0, j, w, 1);
    var desk_ = scr.classList.contains("pc-dk");
    [].forEach.call(scr.querySelectorAll(".pc-icons .pc-ic"), function (b) { tree(x, b, root, true); });
    var wins = [].slice.call(scr.querySelectorAll(".pc-w")).map(function (el, k) { return { el: el, z: +el.style.zIndex || 0, k: k }; });
    wins.sort(function (a, b) { return a.z - b.z || a.k - b.k; });
    wins.forEach(function (o) { drawWin(x, o.el, root, !desk_ || o.el.classList.contains("act")); });
    var task = scr.querySelector(".pc-task"), tr = box(task, root);
    x.fillStyle = grad(x, 0, tr.w, true); x.fillRect(tr.x, tr.y, tr.w, tr.h);
    [].forEach.call(task.children, function (c) { tree(x, c, root, true); });
    x.fillStyle = "rgba(0,0,0,.07)"; for (j = 0; j < h; j += 3) x.fillRect(0, j, w, 1);   // líneas de CRT + viñeta
    var g = x.createRadialGradient(w / 2, h / 2, h * .45, w / 2, h / 2, w * .62); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.3)"); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.restore();
    return true;
  }

  window.PC = {
    paint: paint,
    desk: desk,
    // cambia cuando hay que volver a pintar el monitor 3D (algo se movió / abrió / cerró, el reloj, o cargaron las letras)
    sig: function () { return ver + "|" + clock() + "|" + (document.fonts ? document.fonts.status : ""); },
    closeStart: function () { if (D) D.mgr.closeStart(); }
  };

  // sin WebGL: el panel viejo con los dos monitores en HTML
  window.renderPC = function (root) {
    addCSS();
    root.innerHTML =
      '<div class="pc">' +
        '<div class="pc-top"><h2>COMPUTER</h2><span>el setup de rainn</span><button type="button" class="pc-back">‹ Monitores</button></div>' +
        '<div class="pc-desk">' +
          '<div role="button" tabindex="0" class="pc-mon" data-m="l" aria-label="Monitor izquierdo: el manga, arco NEPO"><div class="pc-scr">' + screenL() +
          '</div><span class="pc-label">MONITOR 1 · MANGA</span></div>' +
          '<div role="button" tabindex="0" class="pc-mon" data-m="r" aria-label="Monitor derecho: el escritorio"><div class="pc-scr pc-dk">' + screenR() +
          '</div><span class="pc-label">MONITOR 2 · ESCRITORIO</span></div>' +
        '</div>' +
        '<p class="pc-hint">Elige una pantalla</p>' +
      '</div>';
    var pc = root.querySelector(".pc");
    wireDesk(root.querySelector(".pc-dk"), { small: innerWidth < 760, live: function () { return pc.classList.contains("z"); } });
    function zoom(side) {
      pc.classList.remove("z", "z-l", "z-r");
      if (side) { pc.classList.add("z", "z-" + side); sfx("open"); } else sfx("back");
    }
    root.querySelectorAll(".pc-mon").forEach(function (m) {
      m.addEventListener("click", function (e) { if (!pc.classList.contains("z")) { e.preventDefault(); zoom(m.dataset.m); } });
      m.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && !pc.classList.contains("z") && e.target === m) { e.preventDefault(); zoom(m.dataset.m); } });
    });
    root.querySelector(".pc-back").addEventListener("click", function () { zoom(null); });
  };
})();
