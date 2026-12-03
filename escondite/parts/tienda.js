// ALAMBIQUE 1080 — la tienda de gotas (pantalla con la paleta Hunter).
// Se dibuja dentro del panel cuando se abre la sección "tienda". Las compras pasan por Gotas.comprar (RPC en Supabase).
(function () {
  var DROP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c0 0-6.8 7.6-6.8 12.4a6.8 6.8 0 0013.6 0C18.8 10.1 12 2.5 12 2.5z"/></svg>';
  var ERR = { gotas_insuficientes: "Te faltan gotas. Gana más con las misiones.", ya_comprado: "Esto ya es tuyo.", item_no_disponible: "Se agotó.", no_login: "Entra para destilar." };
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function sfx(k) { if (window.escSfx) window.escSfx(k); }

  window.renderShop = function (root) {
    var box = root.querySelector("#shop"); if (!box) return;
    var G = window.Gotas;
    box.innerHTML =
      '<div class="sh-win sh-title"><div class="sh-bar">ALAMBIQUE_1080.EXE<i></i></div><div class="sh-in"><img src="alambique/titulo.jpg" alt="Alambique 1080" width="1200" height="672"><span>La lluvia entra. Algo sale.</span></div></div>' +
      '<div class="sh-win sh-bal"><div class="sh-bar">TUS GOTAS<i></i></div><div class="sh-in" id="sh-bal"></div></div>' +
      '<div class="sh-win sh-cat"><div class="sh-bar">CATÁLOGO<i></i></div><ul class="sh-in" id="sh-list"><li class="sh-load">Cargando…</li></ul></div>' +
      '<p class="sh-msg" id="sh-msg" role="status"></p>';

    function balance() {
      var el = box.querySelector("#sh-bal"); if (!el) return;
      var n = G && G.user() ? G.gotas() : null;
      el.innerHTML = n == null
        ? '<p>Entra para guardar y gastar tus gotas.</p><button type="button" class="sh-btn" data-sh-login>Entrar</button>'
        : DROP + '<b>' + n + '</b><span>gotas</span><button type="button" class="sh-link" data-sh-login>Ver misiones</button>';
    }
    function msg(t, ok) { var m = box.querySelector("#sh-msg"); if (m) { m.textContent = t || ""; m.classList.toggle("ok", !!ok); } }

    function list() {
      if (!G || !G.catalogo) return;
      G.catalogo().then(function (r) {
        var ul = box.querySelector("#sh-list"); if (!ul) return;
        var logged = !!G.user(), have = G.gotas() || 0;
        ul.innerHTML = r.items.map(function (it) {
          var mine = !!r.mias[it.id], out = it.stock === 0, can = logged && !mine && !out && have >= it.precio;
          var btn = mine ? '<span class="sh-own">Tuyo ✓</span>'
            : out ? '<span class="sh-out">Agotado</span>'
            : '<button type="button" class="sh-btn" data-buy="' + esc(it.id) + '"' + (logged && !can ? ' aria-disabled="true"' : '') + '>' + (logged ? 'Destilar' : 'Entrar') + '</button>';
          return '<li' + (mine ? ' class="mine"' : '') + '><div class="sh-it"><b>' + esc(it.nombre) + '</b><span>' + esc(it.descripcion) + '</span></div>' +
            '<div class="sh-pr">' + DROP + it.precio + '</div>' + btn + '</li>';
        }).join("") + '<li class="sh-lock"><div class="sh-it"><b>???</b><span>Llega con el próximo parche.</span></div><div class="sh-pr">—</div><span class="sh-out">Bloqueado</span></li>';
      });
    }

    box.addEventListener("click", function (e) {
      if (e.target.closest("[data-sh-login]")) { G && G.abrir(); return; }
      var b = e.target.closest("[data-buy]"); if (!b || b.disabled) return;
      if (!G.user()) { G.abrir(); return; }
      if (b.getAttribute("aria-disabled") === "true") { msg(ERR.gotas_insuficientes); sfx("hover"); return; }
      b.disabled = true; b.textContent = "Destilando…"; msg("");
      G.comprar(b.dataset.buy).then(function (r) {
        if (r.error) { msg(ERR[r.error] || "No se pudo. Intenta otra vez."); b.disabled = false; b.textContent = "Destilar"; return; }
        sfx("open"); msg("¡Destilado! Ya es tuyo. Te avisamos cuando esté listo para descargar.", true);
        if (window.alambiqueDestilar) window.alambiqueDestilar();
        list();
      });
    });

    balance(); list();
    if (G && G.onChange && !box._watch) { box._watch = true; G.onChange(function () { if (document.body.contains(box)) { balance(); list(); } }); }
  };
})();
