# rainn — Press kit v2 "El escondite" (contexto para Claude Code)

Este archivo resume todo lo hablado en el chat de claude.ai (proyecto "1080") hasta el 22 nov 2026.
Léelo completo antes de tocar nada.

## Quién es el cliente
- **Rubén** = el artista **rainn** (venezolano, vive en Panamá). Instagram @iluvrainnsomuch.
- **1080colorado** es su marca de ropa y su clan creativo (se llama "1080colorado", NO "1080 fashion archive").
- Escribe en español casual y corto ("dale", "duro", "q sigue"). Responde en español, directo, sin rollos.
- Le gusta ir **poco a poco**, aprobar cada paso, y que le muestres una vista previa antes de seguir.
- **Créditos de Higgsfield: dile el costo antes de gastar.** Ha rechazado generaciones lanzadas sin su OK.
- Contacto público del EPK: contactrainn@gmail.com · +507 6591-4498.

## Qué existe ya
| Cosa | Dónde |
| --- | --- |
| EPK v1 de rainn (web + PDF) | `epk-v1/` · artifact https://claude.ai/artifact/HJs65WPbLgjxP7jQMosDNC |
| Versión para Vercel en 1080colorado.com/rainn | `vercel/` (`vercel.json` + `public/`) |
| Fotos/portadas usadas en el EPK | `assets/` |
| **El escondite 3D (v3)** — la página principal del press kit v2 | `escondite/escondite.html` · `escondite/index.html` (para abrir en el navegador) · artifact v3 https://claude.ai/artifact/1kLdGLDc1k4VEvzy62MjPp · **prueba con pulido (Claude Code)** https://claude.ai/artifact/M1452F4Kw1LXJdLWXcfYYh |
| Versión anterior del escondite (formas simples) | `escondite/escondite.v1.bak.html` |
| 9 modelos sueltos (vista previa de cada uno) | `escondite/modelos/*.html` (fragmento) y `escondite/modelos/ver/*.html` (para abrir) |
| Código fuente de cada modelo | `escondite/parts/*.js` |
| Capturas de referencia | `escondite/capturas/` |
| Script de prueba (Playwright + swiftshader) | `pruebas/` |

**Hosting:** el dominio 1080colorado.com está en Vercel conectado al repo de GitHub `salvame-kim` (del usuario `rainnycode`).
Ese repo también tiene el juego **SALVAME KIM!** — **NO tocar el juego.** El press kit vive en la ruta `/rainn`.
No conectes ni hagas push a repos sin que Rubén lo pida explícitamente.

Los archivos `escondite.html` y `modelos/*.html` son **fragmentos** (empiezan con `<title>`, sin `<html>/<body>`) porque así se publican como artifact. `index.html` y `modelos/ver/` son las mismas páginas envueltas en un documento completo para abrir local.

## El concepto (press kit v2, tras reunión con Squiz)
Página = **mundo 3D que se explora como un juego**: "el escondite de rainn".
- **El cursor es una mira roja.** Al pasar sobre un objeto lo "fija" y muestra nombre + qué abre.
- **Click en un objeto → la cámara hace zoom y se abre su sección** (panel lateral en PC, hoja inferior en celular). Botón volver + Esc.
- Tiene que ser **intuitivo**: intro corta, pistas, menú HUD siempre visible, minimapa, nunca más de 2 clicks, funciona en celular y PC.
- **Ambiente aprobado:** edificio abandonado en obra gris, de noche (basado en fotos de Rubén). Concreto crudo, columnas, tuberías rojas, cables, drywall, mezzanine de metal con baranda, charcos de agua con lluvia ("rainn"), mira roja pintada con spray en el piso. Casi todo negro, charcos de luz dura de lámparas de trabajo, tinte frío.
- **Gráficos:** videojuego **moderno** (no low-poly), pero **serio y oscuro**. NO colorido, NO caricaturesco/funny. "keep it serious, solo los graphics son los que vamos a improve".
- **Acabado glossy en todo** (clearcoat).
- Descartado: cueva de hielo, islas, granja, low-poly GameCube, estilo Switch colorido, look "minecraft".

### Objetos ↔ secciones
| Objeto | Sección | Estado |
| --- | --- | --- |
| Arcade | SALVAME KIM! (juego) | ✅ código |
| Rockola | Música (un título, un click) | ✅ código |
| TV + cámara en trípode, panel LED, claqueta | Videos + cómo se hacen + small team | ✅ código |
| Escenario de pallets, mic, monitores, DJ | Shows (con videos) | ✅ código |
| 5 monitores CRT en el mezzanine | Los números (máx. 5 líneas + screenshots) | ✅ código |
| Radio "108.0 MHz", libreta, sacos de arena | Contacto + links a perfiles | ✅ código |
| ~~Bultos envueltos en plástico~~ | ~~Lo que viene~~ | ❌ quitado el 6 dic a pedido de Rubén |
| Setup de 2 monitores (antes muro del mapa) | **Computer** (monitor izq. = manga/NEPO, der. = escritorio con íconos) | ✅ código |
| Revista abierta sobre pallets + copias tiradas en el piso (lámpara de pinza) | Moodboard (revista que se lee pasando páginas) | ✅ código (fotos de prueba) |
| ~~Tablero de expedientes~~ | ~~Colaboraciones~~ | ❌ quitado el 8 dic (Rubén: "lo hacemos de otra manera") |
| Repisa de figuras: rainn, Sebs (martillo/gorra), Kim Atenea (espíritu de agua), JD RED (piel roja, mono negro, llamas) | Bio + universo + personajes | ⏳ placeholder — falta 3D |
| Maniquí 1080 (ropa negra, pañuelo blanco) + perchero | 1080 | ⏳ placeholder — falta 3D |
| **rainn sentado orando, manos juntas** (clickeable: oraciones) | — | ✅ v3 (`rainn/rainn-v3.glb`: imagen corregida 0bf62c9a con ojos cerrados y sin tela atrás → Tripo detailed aafc8fa1) en escena (`escondite/rainn/rainn-orando-final.glb` + `.json` para artifacts); cara: pendiente foto de frente para proyectar |

## Técnico del escondite
- Three.js **r128** desde cdnjs; postprocesado desde jsDelivr `three@0.128.0/examples/js` (CopyShader, LuminosityHighPassShader, EffectComposer, RenderPass, ShaderPass, UnrealBloomPass).
- MeshStandard → MeshPhysical vía `glossify()` (clearcoat 1, roughness ×0.4; materiales mate ≥ .88 → clearcoat .35 / .3). ACES, sRGB, sombras PCFSoft (apagadas en táctil), entorno PMREM con paneles de luz, FogExp2, bloom, pase de grano/viñeta, conos de luz falsos aditivos, polvo (Points), lluvia (LineSegments).
- Texturas generadas en canvas (`canvasTex`, `rnd`, `px`, `Std`). Pantallas animadas en canvas.
- Patrón de modelos: `function make_X(){ ...; return {g: group, tick: fn}; }`; los ticks corren en el loop.
- `LAMP = 15`; sombras solo para juego, musica, shows, videos. En táctil: sin sombras (las point lights sí, desde el 6 dic), pixel ratio 1.
- `LAYOUT` (x,z[,y]) y `VIEW` (distancia/altura de cámara por objeto) están en `escondite.html`.
- Trampas conocidas de r128: `THREE.CapsuleGeometry` no existe; cuidado con z-fighting (usa offsets y `shadow.normalBias = .03`).
- Pendiente técnico: probar rendimiento real en celular (Rubén no ha confirmado); verificar el encuadre del zoom de cada objeto.

## rainn orando — estado (22 nov)
Intentos en Higgsfield (todo en su cuenta):
- Render aprobado temporalmente (estilo Smash, sentado en caja, outfit real): job `3a623218-d30f-4d11-826c-466376aea7ed`.
- 3D con Tripo de ese render: job `a9821c70-62fc-4977-aed6-d49054e3d82d` (GLB). Rubén: "está cool pero jorobado y el gorrito muy puntiagudo".
- Character sheets y retratos estilizados: **"who is bro / no se parece"** — los modelos de imagen cambian su cara al estilizar.
- **Outfit real** (de su foto en el espejo): pañuelo/wrap gris claro en la cabeza con rizos saliendo atrás, henley gris manga larga, correa negra con hebilla dorada, pantalón negro MUY ancho, mocasines marrón oscuro, pulsera roja de hilo + reloj plateado, aretes cuadrados de diamante. Complexión: alto y delgado normal (ni flaco extremo ni gordo), pelo corto-medio rizado debajo del wrap.
- Fotos suyas subidas a Higgsfield (media_id): `db28aa2e…` (espejo), `9bb3c30f…`, `93993a30…`, `0b804611…`, `c9176e23…`, `2aa966a4…`, `f37c535f…`, `a880c8ce…`, `ed87e512…`. Le gusta hacerlo **con los lentes negros envolventes** "para que sea más fácil".
- **Siguiente paso recomendado:** que Rubén se tome una foto real sentado orando con el outfit (pared lisa, buena luz, cuerpo completo; ideal también lado y espalda) y pasarla directo a 3D (Tripo ~34 créditos, o multi-imagen). Alternativas: entrenar Soul ID en Higgsfield, o un artista 3D.
- **22 nov (Claude Code):** render corregido `e82a6796…` (espalda recta pero wrap deformado; su 3D `70bd08aa…` se gastó por error). **Render final elegido: `c103598f-f930-4256-a51b-107070a9dea4`** (pose del primero + espalda recta + wrap redondo; copia en `escondite/rainn/rainn-orando-ref.png`). **3D final: job `6134c7ed-7d6a-4437-af25-bf36d5fe1d73`** (GLB en cloudfront `d8j0ntlcm91z4`, host bloqueado en la sesión cloud).
- **En escena (22 nov):** sobre el bloque de concreto en (-3.2, 0, -4.4), escala 2.3, respiración + balanceo por shader (`loadRainn`). Tela de atrás y cuña de caja quitadas (`pruebas/visor/cut.py`), piel menos naranja (`piel.py`). Artifacts no sirven .glb → se publica `rainn-orando-final.json` (glTF embebido); la página prueba .glb y luego .json.
- Proyección de cara con foto 3/4 (`proj.py`): Rubén dijo "se ve raro". Va a mandar **foto de frente** (ojos cerrados, cabeza un poco agachada, wrap, luz pareja) para reintentar.
- Animación: por código (respiración + balanceo leve + cabeza), NO rig — no hay animación de orar en la librería y el auto-rig falla sentado.
- Para meter un GLB en el escondite: cargarlo con `GLTFLoader` (r128 examples) y aplicarle `glossify()` + la luz de su charco.


## Avances 23 nov (Claude Code)
- Repo: **github.com/rainnycode/rainn-lobby** (público). Link de prueba del escondite: https://claude.ai/artifact/M1452F4Kw1LXJdLWXcfYYh
- Celular: sin mira (toque directo + onda roja); tarjeta previa (Volver/Entrar) → sección en media hoja con el objeto visible arriba. PC: mira + tarjeta + panel lateral.
- rainn: lluvia de una gotera cae encima; al tocarlo caja estilo RPG "Shhhh… rainn está orando." → Escuchar oración (9 oraciones al azar, sin repetir) / Dejarlo tranquilo.
- Vida: neblina baja, lámpara colgante que falla, ventanas altas + relámpagos cada 10–22 s.
- Sonido (Web Audio, sin archivos): lluvia + truenos (master 40%), efectos sutiles (hover/select/open/back/blips de texto), botón Sonido/Silencio. Arcade: baja la lluvia y suena `escondite/audio/arcade.mp3` ("crystals", type beat free — revisar crédito al productor).
- La paloma (página aparte) fue eliminada el 23 nov a pedido de Rubén. GitHub Pages sigue activo en el repo.
- `.nojekyll` en la raíz para Pages.


## Avances 24–28 nov (Claude Code) — leer esto primero en una sesión nueva
- **Proceso de modelos que funciona:** imagen de referencia propia (gpt_image_2_6, ~0.75 cr) → Tripo P2 `texture_quality: detailed`, `face_limit: 40000` (37 cr) → bajar GLB (host d8j0ntlcm91z4 permitido en el entorno `rainn-lobby`) → comprimir texturas (`pruebas/visor/glbtex.py`) → `.json` embebido para el artifact (artifacts no sirven .glb) → `loadGLTF([glb, json])`. Siempre mostrar la imagen y pedir OK antes del 3D.
- **Modelos IA en escena:** rainn v3 (`rainn/rainn-v3.glb`, ojos cerrados, sin tela atrás), galgo echado (`galgos/galgo-echado.glb`, respira + mueve cabeza por shader), galgo de pie (`galgos/galgo-pie.glb` + esqueleto en código `parts/galgo-rig.js`: idle, caminata con IK de patas, galope), arcade (`arcade/arcade.glb` + relleno negro + pantalla animada), cama japonesa (`cama/cama.glb`, diagonal, almohadas a la pared), sofá bajo + mesa chabudai (`sofa/sofa.glb`, mesa alargada en la malla).
- Rincón habitado bajo el mezzanine: bandera 1080 (`tex/flag-1080.jpg`, rojo / 1080 amarillo / animales negros), bombillos cálidos, alfombra. Neverita quitada.
- Scripts útiles en `pruebas/visor/`: `views.js`-style visor `glb.html`, `topdown.html` (orientación desde arriba), `cut.py`, `piel.py`, `rainn-hd-build.py`, `ojos-cerrados.py`, `sombra-cara.py`.
- Créditos Higgsfield aprox. al 24 nov: ~560.

## Rendimiento (29 nov)
- **Calidad automática** (`Q`, `LEVELS`, `applyQuality`, `watchFps` en escondite.html): 3 alta (PC) · 2 media (celular) · 1 baja · 0 mínima. Si el promedio baja de ~45 fps, baja un escalón (nunca sube). Escalones: nitidez (pixel ratio 1.5→1.25→1→0.8), sombras (cada 2 o 4 cuadros, luego apagadas), luces puntuales, resolución del bloom, y en 0 sin glossy ni bloom.
- **Piezas unidas:** ~4.5 s después de cargar todo, `mergeWatch` mira qué piezas nunca se mueven/parpadean y las une por material (`mergeNow`; materiales idénticos se comparten con `matKey`). ~850 → ~365 draw calls por cuadro. Materiales que cambian por código llevan `userData.live = true`; lo cargado por GLTF lleva `userData.noMerge`.
- Sin MSAA en el canvas (el composer no lo usa), hitboxes invisibles, objetos chiquitos sin sombra, minimapa cada 2 cuadros.
- **Modelos IA comprimidos con gltfpack** (`-c -vpf -kn -km -ke`: meshopt, posiciones en float para que los shaders de respiración sigan igual): 13 MB → 6 MB. Necesitan `MeshoptDecoder` (`vendor/meshopt_decoder.js`; jsDelivr `meshoptimizer@0.22.0` en el fragmento). Para modelos nuevos: `npx gltfpack@0.22.0 -i in.glb -o out.glb -c -vpf -kn -km -ke` y luego el .json embebido.
- Depuración: abrir con `?debug` → `window.__esc` (renderer, scene, `Q`, `setQ(n)`, `merge`).

## Diciembre (Claude Code)
- **rainn:** volvió el modelo **original** (`rainn/rainn-orando-final.glb`, 22 nov, cabeza agachada). Rubén: la cara de la HD y la v3 "se ve muy fea". No volver a v3/HD sin que lo pida.
- **Manga** (antes "modo historia"): `escondite/historia/index.html`, entrada desde el muro del mapa ("Leer el manga →"). Rubén: **Nepo es el protagonista** (su álbum, por lo que lo conocen, "todo lo de la mira"): NEPO gigante con la mira, "Arco actual · Ahora", Actos I Casi te da · II Aún nos siguen apuntando · III ??? (bloqueado). **Bounty Hunter va escondido** abajo en "Archivo · arco anterior" (plegable, sepia, lista simple de 6 capítulos). No poner "Dos eras" ni darle protagonismo a lo viejo. **Estilo retro-futurista** para todo lo tecnológico de la web (ref. pantalla de laptop de Hunter x Hunter): ventanas con barra de título, cuadrícula de plano, neón suave cian/menta/rosa/amarillo, líneas de CRT, barra de tareas azul. NEPO y números de actos en **Exo 2 itálica 900** (Rubén la eligió; NO letras de cuadritos/matriz de puntos), textos técnicos en Share Tech Mono. La mira **siempre derecha y quieta** (no rotarla ni torcerla). Bounty Hunter = pestaña minimizada "Archivo: Bounty Hunter" en la barra de tareas. Contenido en `NEPO` / `BOUNTY` (video embed, desc). Pendiente: video de "Casi te da" y descripciones.
- **Palabra clave MANGA:** cuando Rubén escriba "MANGA", retomar el contenido del manga: pedirle el video de "Casi te da" (YouTube o archivo), las descripciones de cada acto/capítulo y fotos o portadas por acto (para que no salga solo el número). No pedírselo antes.
- **Estética de la tecnología en el universo de rainn = retro-futurista** (la del manga): aplicarla a toda interfaz "tech" (login/gotas, avisos, tienda, pantallas).
- Ideas aprobadas para después: compartir a la story estilo Spotify Wrapped (tarjeta vertical + menú de compartir del celular; gotas grandes cuando alguien entra por su link), y un segundo juego además de KIM (falta saber cuál).

## Próximo: sistema de "gotas" (moneda del juego) — idea aprobada por Rubén
- Moneda: **gotas**. Se ganan con misiones/easter eggs: Diego ("perdí mi teléfono, necesito saber si Sebs está bien" → encontrar el teléfono → +30), pasar SALVAME KIM! (+50), escuchar las oraciones, objetos escondidos.
- **Tienda:** reemplaza los 5 monitores de "Los números" en el mezzanine (a Rubén no le gusta esa sección ahí). Estilo inspirado en una máquina de mejoras retro de videojuego (ref. Pack-a-Punch de CoD) pero **diseño y nombre propios**, no copia.
- Antes del álbum NO se venden canciones: snippets 10–15 s, wallpapers, oración secreta, pase del álbum (desbloquea 1 canción la semana del release); luego descuento 1080 / listas (mejor con servidor).
- Semana del release: comprar canción = 1 reproducción por streaming.
- Rubén quiere **servidor + login** a largo plazo (ver plan en la conversación del 28 nov). Luego: plan de "parches" semanales hasta el release.


## Supabase (28 nov) — proyecto `1080colorado` (ref gcqrmufhssizjverddxn, us-east-2), conectado por el conector
- Ya existía `public.signups` (registro de SALVAME KIM!: nombre, email, teléfono, fecha; 63 filas / 59 emails únicos). **No tocar.** No había usuarios de Auth.
- Migración `supabase/migrations/20261128_gotas.sql` aplicada: `perfiles` (gotas, aviso), `misiones`, `misiones_hechas`, `catalogo`, `compras`, RLS (cada uno ve lo suyo; catálogo/misiones públicos), funciones `completar_mision`, `comprar`, `ver_aviso` (solo authenticated), trigger `crear_perfil` (+20 gotas y aviso "Por haber peleado contra Kingpin…" si el email está en signups).
- Config pública en `escondite/supabase-config.js` (URL + publishable key).
- Login: Rubén configura en el dashboard (28 nov): URL Configuration (Site URL https://1080colorado.com/rainn; redirects 1080colorado.com/** y rainnycode.github.io/rainn-lobby/**) + Google OAuth (callback https://gcqrmufhssizjverddxn.supabase.co/auth/v1/callback). Probar login en GitHub Pages, no en el artifact (el iframe no deja redirecciones de OAuth).
- Antes del lanzamiento: SMTP propio (p. ej. Resend) — el correo de Supabase tiene límite muy bajo por hora.
- **Kingpin ≠ SALVAME KIM!** Kingpin es de **KILLPIN**, el primer juego de Rubén. Las +20 gotas no son misión: son un **agradecimiento a los que estuvieron desde el inicio**. En la cuenta salen en un recuadro aparte ("Desde el inicio"), no en la lista de misiones.
- **Login hecho (28 nov):** `escondite/parts/gotas.js` + supabase-js 2.49.4 (`vendor/supabase.js` en index.html; jsDelivr en el fragmento). Botón Entrar/contador bajo Sonido, modal (Google o link al correo), cuenta con pestañas Gotas | Misiones (n/total), aviso al entrar, toast "+N gotas". Gotas en **azul** (`--gota: #3aa8ff`). API: `Gotas.completar(id)`, `Gotas.comprar(id)`, `Gotas.abrir()`, `Gotas.onChange(fn)`. Misión `oraciones` se cobra al escuchar 3 oraciones. En iframe (artifact) el login sale desactivado.
- Google OAuth: provider activado en Supabase; la app de Google está en modo Testing (agregar test users o Publish app).
- Siguiente: Diego y el teléfono (`Gotas.completar('diego_telefono')`), luego la tienda.

## Pendientes
1. Modelo de rainn orando (arriba). Luego repisa de figuras (4 personajes) y maniquí 1080 — ~34–38 créditos c/u, avisar costo.
2. Contenido real de cada sección: links de canciones, videos (shows, singles, detrás de cámaras), screenshots de métricas, imágenes del moodboard, small team (nombres/roles), fecha de *Nepo*, avance de cada proyecto, info de personajes.
3. Pulido: intro, pistas, rendimiento en celular.
4. Publicar en 1080colorado.com/rainn (sin tocar el juego).
5. Más adelante: EPK/kit de 1080 (colección, bolso, precios, pop-up del 1 de diciembre).

## Se mantiene del v1
Rojo de la mira como acento, **Inter Tight** en títulos, letras grandes y fáciles de leer. El link no debe decir "Claude".

## 3 dic (Claude Code)
- **Paleta Hunter para toda la tecnología del universo** (encima de la estética retro): cada ventana con su color de relleno pastel (menta #9cf0a8, amarillo #f7f39a, azul cuadrícula #8ea9f4, lavanda #e8eef7, consola verde oscuro #24403f con texto #9cff9c), marco blanco #f4fbfb, chips/etiquetas rosadas #e9577a, barra de título/tareas azul (#2b4fc9→#3c6cf0). Cuadros amarillos con números en **Mochiy Pop One** rosado (letras pop tipo Kirby; Rubén aún puede elegir DynaPuff o Fredoka). El mundo 3D y el héroe NEPO siguen oscuros y serios; el color vive dentro de las pantallas.
- Aplicado a: botón de gotas, ventana de cuenta/login, aviso "+gotas", manga (Progreso lavanda, actos menta/amarillo/azul, barra de tareas azul).
- **Tienda = ALAMBIQUE 1080** (Rubén cambió el nombre el 3 dic; letrero "ALAMBIQUE 1080" arriba y 1080 pintado al lado; ref final job `0162ee96-63bc-4d4a-a5b5-d7d7523ca798` → `escondite/alambique/alambique-1080-ref.png`). Máquina de metal oscuro con alambique de cobre y vidrio, tanques de gotas azules, nube que llueve en un embudo arriba, CRT verde, ranura con luz roja, mira roja en spray. Imagen de referencia: job `f90ef208-98af-4efd-b1f2-03594d0f9610` (`escondite/alambique/alambique-ref.png`). Rubén iba a mandar su propia nube. Siguiente: OK de Rubén → 3D Tripo (~37 cr) → reemplazar los 5 monitores del mezzanine; pantalla de la tienda con la paleta Hunter.
- Story share: opciones A (expediente), B (acto NEPO), C (oración) mostradas; falta que elija.
- Gotas: Rubén NO quiere el amarillo → botón, contador y aviso de gotas en **azul claro** (#a6d8ff, número azul marino #0b2f66, gota #1f6fd6).
- Texto OG (KILLPIN): "Peleaste contra Kingpin, eres un OG. ¡Gracias por estar desde los inicios de rainn! +20 gotas" (recuadro "OG · Desde el inicio"). En la base: `supabase/migrations/20261203_aviso_og.sql` (aplicada el 3 dic).
- **ALAMBIQUE 1080 en escena (3 dic):** Tripo job `663d76a9-e3ab-4794-b9f0-3084d32e437f` → `escondite/alambique/alambique.glb` (texturas 2048/1024 + gltfpack, 1.6 MB) + `.json`. Reemplaza los 5 monitores del mezzanine: sección `tienda` ("Alambique 1080 · Tienda"), `make_tienda()` con `ALQ` (escala, giro −90°, letrero limpio "ALAMBIQUE 1080" encima del pintado, pantalla CRT animada con la paleta Hunter, lluvia animada de la nube al embudo, luz azul + roja; `window.alambiqueDestilar()` hace un chorro al comprar). Panel de la tienda: `parts/tienda.js` (`renderShop`) + `Gotas.catalogo()`; botón "Destilar" → `Gotas.comprar`. **"Los números" se movieron al final de Bio + universo.**
- Pendiente tienda: qué entrega cada compra (oración secreta, wallpaper, pase) — hoy solo marca "Tuyo ✓".
- **Entrar al ALAMBIQUE (3 dic):** la máquina tiembla (`mach` en `make_tienda`, `alambiqueEnter`) + suena `alambique/arranque.mp3` (Mirelo, job `777fdfce…`, 1 cr) con burbujas; a los 1.7 s la tienda se abre **a pantalla completa** (`body.shop-open`, grid de 2 columnas en PC). Mientras estás dentro: zumbido de máquina + burbujas + vapor sintetizados (`escMachine.hum`) y la música `alambique/musica.mp3` (jingle 50s vintage original, ElevenLabs Music v2.5, job `e0fc63b8…`, 8.72 cr) con la lluvia bajada. Al comprar: tiembla un poco + sonido corto.
- Cursor: con zoom/sección abierta vuelve la flecha normal (la mira se esconde).
- **Letrero del ALAMBIQUE 1080 (3 dic):** Rubén eligió la opción 2 (letrero de esmalte vintage años 50, job `5cbb9999-a2ae-4933-832e-2e3a675730ea`). `alambique/titulo.jpg` (con fondo amarillo) va en la ventana de título de la tienda. `alambique/letrero.webp` (recortado, transparente) va en la máquina 3D, sobre el letrero pintado, que salía ilegible (`ALQ.lw/ly`). Las 4 opciones costaron 3 cr.

- **Moodboard = revista (3 dic):** Rubén: "hagamos el moodboard una revista que esté por ahí tirada… tiene que ser visible". Sección nueva `revista` (`make_revista()`, en (4.0, -3.2) entre rainn y Lo que viene): revista abierta sobre 2 pallets con lámpara de pinza cálida, una página que el viento levanta cada pocos segundos, copias cerradas con la portada en el pallet y el piso. Al abrirla: pantalla completa (`body.mag-open`) con `parts/revista.js` (`renderMag`): doble página en PC, una página en celular; pasar con click, flechas ‹ ›, teclado ← → o deslizando; sonido de papel (`sfx("page")`). Páginas en `PAGES` (10: portada "rainn · MOODBOARD Nº 01", índice, La lluvia, La calle, Panamá de noche, Nepo, 1080, contraportada) con **fotos de prueba** de `assets/` copiadas a `escondite/revista/`. Falta: su moodboard real y el nombre de la revista. El muro del mapa quedó solo como "Manga". Fuente nueva: Instrument Serif (textos de revista).
- Manga: Rubén duda entre manga literal o usar la interfaz como "archivo de eras" (recomendado: archivo, con 1 viñeta por acto). No decidido.
- **JustDiego (5 dic):** se llama **JustDiego** (no "Diego"). Look elegido: envuelto en la **bandera 1080** como capucha + gorra beige con logo blanco, solo se le ve un ojo (foto `escondite/diego/justdiego-foto.jpg`, media_id `812fdd8e-96ff-4b60-9ddc-5d658a8312ec`). Primer intento de referencia `d6c249a6…` (`diego/justdiego-ref-a.png`) salió sin la foto de referencia: bandera con cruz nórdica y logo de marca en la gorra → no sirve. Rehecha con la foto + `tex/flag-1080.jpg` (media `29d30ec2…`): **job `d23c01c0-6a7e-4978-b339-cee87abfd3b6`** → `diego/justdiego-ref-b.png` (gorra sin marca, bandera 1080). 3D: Tripo job `e9d84f29-2532-44f3-8664-e3b0f3c2c31d` (37 cr) → `escondite/diego/justdiego.glb` + `.json` (mira hacia +x en el modelo; altura `DIEGO_H = 2.9`, a la escala de rainn). Rubén: "está cool", "más alto, coherente a rainn" y **la visera larga se queda** ("le da un toque").
- Misión: JustDiego "perdí mi teléfono, necesito saber si Sebs está bien" → encuentras el teléfono → en la pantalla, mensaje de Sebs: **"Sí viejo, ahí vamos. ¿Rainn sigue orando?"** → se lo llevas → +30 gotas.
- **Misión JustDiego en escena (6 dic):** `buildQuest()` en escondite.html. JustDiego de pie en (-5.5, -8.9) junto al rincón del sofá (respira + mira a los lados, luz propia, mira roja quieta flotando encima mientras te necesita). Teléfono viejo tipo candybar (código, sin marca, pantalla Hunter "1 MENSAJE · DE: SEBS") en el piso entre el sofá y la cama (-0.85, -8.75); vibra cada 6–10 s (sonido `sfx("buzz")` más fuerte si la cámara está cerca + brillo verde). Diálogos con el cuadro RPG (ahora genérico: `say(texto, opciones, siguiente)`, etiqueta con el nombre arriba, `startTalk`). Estados en localStorage `rainn-justdiego`: 0 → "Bro… ¿has visto mi teléfono?" / "Necesito saber si Sebs está bien." [Te ayudo a buscarlo | Ahorita no] → 1 (chip rosado "Busca el teléfono de JustDiego") → recoges el teléfono → 2 ("Llévale el teléfono…") → JustDiego lee "Sebs: «Sí viejo, ahí vamos. ¿Rainn sigue orando?»" → `Gotas.completar('diego_telefono')` (+30) → 3. Pendiente aplicar `supabase/migrations/20261206_justdiego.sql` (renombra la misión a JustDiego; el SQL desde aquí fue denegado).
- **Literas + inspeccionar (6 dic):** literas de metal en código (`buildBunk`, `BUNK` (6.3, -13.45), bajo el mezzanine al fondo, bombillo cálido). El teléfono está en la cama de abajo (`PHONE_AT` y .83). Teléfono en `makePhone(S)` (pantalla `draw(false|true|"msg")`). Al tocarlo: vista **Inspeccionar** a pantalla completa (`#insp`, segundo WebGLRenderer, se gira arrastrando) con el chat abierto de Sebs en la pantalla + recuadro con el mensaje → Guardar (estado 2) / Dejar. JustDiego: "¿Leíste lo que dijo Sebs?".
- **6 dic:** se quitó "Lo que viene" (bultos y sección). La bandera 1080 sigue **colgada de la baranda del mezzanine, sin palos** (Rubén: "que se vea que es tela, no le hagas palos"): tela amarrada en 4 nudos, se cae entre amarres, pliegues, dobladillo ondulado, textura de tejido, sin clearcoat (`userData.matte`), se mece con el viento (`tickHome`). El asiento de rainn: el modelo ya no trae caja → el bloque de concreto (2.2 × .7 × 1.05) queda siempre visible (antes se escondía al cargar y rainn flotaba).
- **Testing (6 dic):** `QUEST_TEST = true` en escondite.html → la misión de JustDiego se reinicia cada vez que se abre la página. **Poner en false antes del lanzamiento.**
- **Iluminación con personalidad (6 dic):** cada lámpara con su color (`LCOL`: tungsteno cálido en música/shows/bio/contacto/manga, frío en juego/tienda, fluorescente verdoso en colabs) + conos y charcos de luz del mismo tono; rayos de luna fríos entrando por las ventanas altas (se encienden con los relámpagos) + luz de luna al fondo; bombillo rojo de emergencia en la columna de la escalera que "respira"; etalonaje: sombras verde-azuladas, luces cálidas, un poco más de contraste. **ALAMBIQUE centrado** al borde del mezzanine (0, -13.25), un poco más grande (`ALQ.h 2.85`), sin barrote delante. Botón "Entrar" de gotas legible (texto azul marino).
- **ALAMBIQUE como atracción (6 dic):** el letrero vintage ahora va **grande detrás de la máquina** (2.5 de ancho, colgado de 2 cables, con su luz), ya no en el frente. Dos **flechas de marquesina** (`marquee({c: curva bezier, x, y, rz, s})` en `make_tienda`) como la foto que mandó Rubén, **NO simétricas** (Rubén): la izquierda cuelga larga y dobla abajo; la derecha más corta, hace un arco por arriba y entra de lado; las dos apuntan a la máquina, rojas con doble fila de bombillos que corren hacia abajo (3 materiales que rotan en `tick`), brazos a la baranda y luz roja. La tienda entera se agranda con `m.g.scale 1.14` (no tocar `ALQ.h`, que descuadra el letrero/pantalla). `VIEW.tienda = [5.2, 2.5, 2.3]`. Debug: `__esc.focus("tienda")`.
- **Luz en celular (6 dic):** Rubén prefiere la luz de la PC → en celular ahora se ve **igual que en PC**: las luces puntuales también se prenden en táctil (nivel 2; si baja de ~45 fps la calidad automática las apaga). Sombras siguen apagadas en táctil. Solo la viñeta es un poco más suave en celular (`uVig` .6). Se probó y se descartó subir exposición + luz de relleno ("me gusta más la de la computadora").

## Optimización (6 dic)
- Luces 41 → 31: quitadas las que casi no se notaban (luz del centro `hubLight`, brillitos del arcade/rockola/cámara/DJ/radio, placa y ranura roja de la tienda, luces de las flechas). Las variables siguen en el código pero sin `add` (los ticks no fallan). Los bombillos/pantallas brillan igual por el bloom.
- Tope de píxeles en `resize()`: máx. ~2.3 MP en PC y 1.5 MP en celular (pantallas retina/grandes ya no dibujan 4–5 MP).
- Texturas de relieve/brillo a 1024 (rainn, alambique, JustDiego), el color sigue a 2048: rainn 2.6 → 0.9 MB, descarga total 12 → 10 MB. Script: reescribe el buffer respetando `EXT_meshopt_compression` (NO usar `glbtex.write` con modelos de gltfpack: rompe el buffer de respaldo).
- **Manga = estación de computadoras (6 dic):** Rubén: el muro del mapa "más como una laptop o unas computadoras, que no sea muy chico". `make_mood()` ahora: escritorio de metal 3.4 m, CRT grande beige con MANGA.EXE (NEPO + mira quieta + actos I/II/III + barra de tareas con "Archivo: Bounty Hunter"), CRT chico con consola verde "cargando acto II", laptop abierta (consola + PROGRESO 02 en Mochiy), repisa con 2 CRT (mira "OBJETIVO FIJADO" y mapa "PTY · SECTOR 1080"), torre, teclado, cables, post-its, la misma lámpara. Pantallas en canvas con paleta Hunter, se redibujan 8 veces/s (`screens`, `toneMapped:false`). Sin luces nuevas. Etiqueta "Las computadoras". `VIEW.mood = [5.4, 2.3, 1.7]`. Ojo: la pantalla va .03 delante del marco (con .017 hacía z-fighting en rayas).
- **Manga = setup de 2 monitores (7 dic):** Rubén: "no soy fan de la pared… más como un set up con dos monitores", las pantallas sí le encantaron ("está durísimo"). Sin pared, sin repisa ni CRTs: escritorio negro 3.2 m con patas de metal y tira LED azul atrás, **2 monitores planos** en brazo/base (izq. MANGA.EXE, der. consola + PROGRESO 02), teclado mecánico con pad, mouse, torre en el piso con ventana azul, taza, audífonos, cables, lámpara de brazo prensada al escritorio (misma SpotLight). Pantalla a .05 delante del marco (menos hace z-fighting).
- **8 dic:** el setup del manga se movió al lugar del tablero de colaboraciones (`LAYOUT.mood = [10.2, -5.6]`, giro fijo `-.85` para que las pantallas den a la cámara principal, escala 1.3, hitbox con más margen `pad 1.2`). Antes estaba en la esquina oscura (-13.6, -9.4) escondido detrás del arcade y costaba hacerle click. **Colaboraciones quitado** (sección, `make_colabs`, tablero): Rubén lo quiere hacer de otra manera (pendiente qué). En celular vertical el setup queda fuera del encuadre inicial (se llega girando o con Secciones).
- **Computer (8 dic):** la sección `mood` ahora se llama **Computer** (obj "El setup"). Al entrar: pantalla completa (`body.pc-open`, `parts/pc.js` → `renderPC`) con los **dos monitores** en HTML (paleta Hunter); eliges uno y se agranda, "‹ Monitores" para volver. **Izquierdo = MANGA.EXE** (NEPO, mira quieta, actos, "Leer el manga →" a `historia/`). **Derecho = escritorio** con íconos en `ICONS` (cada uno abre una ventana): carpeta `rainn` (bio.txt, fotos, nepo_demo.wav, letras.txt — todo "Pronto"), `JUEGO.EXE` (otro juego, próximamente), `MISIÓN` (bloqueada), `notas.txt`, `Papelera`, + ventana PROGRESO 02. Idea de Rubén: ir agregando cosas al escritorio poco a poco (otro juego/misión, carpeta de rainn). Debug: `__esc.open("mood")`.
- **Setup 3D (8 dic):** Rubén eligió la ref C (tablones negros sobre bloques de concreto, 2 monitores viejos, lámpara de brazo; job `3a26154e…`, `escondite/setup/setup-ref-c.png`). Tripo job `9967e1bc-50ce-449b-be56-4670a6042a0d` (37 cr) → `escondite/setup/setup.glb` + `.json` (1.7 MB, `pack.py`). En `make_mood`: el modelo mira a +x (giro −90°, escala `SU.k` 2.9); las pantallas animadas van en coordenadas del modelo (medidas con rayos: centros z .075 / −.255, y .175, 0.28×0.18, .008 delante del vidrio). El escritorio en código (`fb`) queda solo de respaldo mientras carga. MANGA.EXE ahora es 512×328. Siguiente: POV con swipe entre los dos monitores.
- **Computer en POV (8 dic):** Rubén: "cuando le des a entrar haga un zoom a las pantallas, los actual models, y ahí interactúes". Ya no se abre el panel a pantalla completa: `pcPov` en escondite.html lleva la cámara frente al monitor izquierdo del modelo (`poseFor(k)`, distancia calculada para llenar la vista) y pega las pantallas HTML de `parts/pc.js` (`PC.mount(elL, elR, small)`) encima de los monitores 3D con una homografía `matrix3d` que se recalcula cada cuadro (`#pcpov .pcp-s`, 960×615 en PC, 600×384 en celular). Cambiar de monitor: deslizar, ← →, botones "◀ Manga / Escritorio ▶" o click en el otro monitor (se ve oscurecido). "‹ Salir" / Esc cierran. Las pantallas se registran en `window.escPC.screens` (0 = manga, 1 = escritorio). `renderPC` (panel viejo) queda solo si no hay WebGL.
- **Pantallas iguales antes y después de entrar (8 dic):** Rubén: "hay que match la imagen de antes de entrar con el interactive screen" + "no perdamos el Hunter x Hunter aesthetic". Los canvas de los monitores 3D (960×615, sin sRGB, color .86 para que el bloom no queme el amarillo) se pintan con `PC.paint(lado, ctx)`: monta el mismo HTML escondido, mide cada pieza y la dibuja en el canvas, así el monitor se ve idéntico a la pantalla interactiva. Se redibuja 1 vez/s (reloj). El escritorio volvió a tener la **consola verde** (`CONS`) y la nota **LAV.TXT** además de los íconos y PROGRESO. Si cambias el HTML de pc.js, revisa `paint()` (dibuja cada pieza a mano).
- **Escritorio con ventanas (9 dic):** en el monitor derecho (`parts/pc.js`, `wireDesk`) las ventanas se arrastran por su barra azul (rAF, coordenadas por la homografía inversa `_toLocal`), se apilan (la tocada pasa al frente), todas se cierran con × (incluida la consola) y se reabren desde **INICIO** o los íconos; pestañas en la barra de tareas. El estado persiste y el monitor 3D lo pinta igual (`PC.sig` cambia → repinta). Bug viejo: el parámetro `k` de `homo()` se pisaba (ahora `sk`).
- **Pistas la primera vez (9 dic):** Rubén: su hermana no vio que se podía deslizar. En el POV: flechas ‹ › en los bordes (laten en rosado la primera vez) + recuadro "TIP" (1: "Desliza o toca › para ver el otro monitor"; 2 al llegar al escritorio: "Arrastra las ventanas por su barra azul · toca un ícono para abrirlo"). Se guardan en localStorage `rainn-pc-tips` (bits 1 y 2) y no vuelven a salir. **9 dic, estilo Apple** (Rubén): en el centro un círculo de vidrio translúcido (`.pcp-gest`/`.pcp-dot`, backdrop-filter) que titila y se desliza de derecha a izquierda + pastilla de vidrio "Desliza para ver el otro monitor" (fuente del sistema). La pista del escritorio es una pastilla de vidrio abajo que se va sola a los 6 s. Lluvia bajada ~25% (g1 .052, g2 .165). **Deslizar en celular (9 dic):** antes no se podía deslizar encima de las ventanas (en el manga casi toda la pantalla es ventana) y el navegador cancelaba el gesto. Ahora solo la barra de las ventanas del escritorio y el menú INICIO no deslizan; `touch-action: pan-y` en el POV, `pointercancel` usa la última posición, umbral min(60px, 9% del ancho) y ×0.6 si es rápido; el click justo después de deslizar se ignora.
- **Manga encima del escondite (9 dic):** "Leer el manga →" ya no cambia de página: abre `historia/?embed` en un iframe a pantalla completa (`#mangaov`, `escManga.open/close`); el 3D se pausa mientras está abierto (`mangaView.on` en `frame()`) y al volver no recarga. "← Escondite" y Esc cierran (postMessage `{manga:"close"}`); al cerrar se pausan los videos del manga (`{manga:"pause"}`). Abierto directo sigue funcionando como página normal.
- **Música creepy del ALAMBIQUE (9 dic):** Rubén pidió algo más creepy con aura de máquina de zombies retro: solo cajita de música desafinada (jingle de feria viejo) + cinta gastada/crujido de vinilo + voz sutil estilo canción vieja; lenta, tono menor, 60 s en bucle. Los sonidos metálicos/burbujas van aparte (sintetizados), no en la música. ElevenLabs Music v2.5, job `c5053424-3fad-4714-82e2-4115f941e03a` (8.72 cr) → `alambique/musica-creepy.mp3` (en uso, `MUSIC.tienda`). La anterior sigue en `alambique/musica.mp3` por si se vuelve.
