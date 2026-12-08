# Secret Santa familiar (amigo secreto)

Web app inspired by drawnames.com for a family gift exchange: organizer creates a draw, each person gets a secret link (no login), sees who they give to, the USD price limit, gift category ideas and the recipient's wishlist.
Stack: Next.js (App Router) on Vercel + Upstash Redis (Vercel Marketplace). UI in Spanish.

## Specs

- S1 — Deploy and share: "El objetivo es desplegarla y pasarla a mi familia para haver un intercambii de regalos entre familia." Deploy target: "Vercel".
- S2 — Easy for older people: "el objetivo es que sea facil de usar y entebder, para que lo usen gente mayor que no esta acostumbrada a la tecnologiia"
- S3 — No login: "por que si podemos evitar un login seria lo mejor, pero si es necesario que sea unk simple."
- S4 — Categories, not products: "no quiero que haya regalo de amazon, lo suyo seria buscar mas buen categorias d eregalos, no productos esoecificos."
- S5 — Price limit: "Lo que si debe haber tambien es un limite de precio de regalo" — currency: "monto solo en dolares".
- S6 — Wishlist: each person can leave a wishlist that the person giving to them sees ("Sí, con un backend chico").
- S7 — Exclusions: "Sí, poder marcar parejas/excluidos".
- S8 — Neutral Spanish: "todo el texto debe estar en espanol neutro, como se usa en Ecuador".
- S10 — Responsive: "No enteindo por que la interfaz esta coo para usarla solo desde un telefono celular. Podemos hacerla responsive?" (screenshot: wishlist checkboxes stretched full width, labels pushed out).
- S11 — Subcategories: "dentro de las categorias, crees que es buena idea poner subcategorias? por ejemplo en tecnologia audifonos, un mouse, un mouse pad, cosas asi? ... en la lista de deseo apra escoger sedeberia cambair el diseno para que se vea primero la categoria grande y al desplegarlo se vean las subcategorias. Y la persona que ve la lsita, que solo vea las subcateogrias como se muestran actualmetne las categorias".
- S9 — Wishlist categories: "Para tema de ver que regalo quere, podmeos agregar no solo texto plano a manera de lsita, si no tambien poder sellecionar categorias, Parecido a las ideas de Regalo que esta ahroa, pero solo con categorias".

## Tasks

- T1 [S7] Scaffold Next.js + draw algorithm with exclusions and tests — inline — commit: eb996ed ✅
- T2 [S3,S5,S6,S7] Storage (Upstash Redis, in-memory for local dev/tests) + event service: create/draw, participant view, wishlist, organizer status, with tests — inline — commit: f783b9b ✅
- T3 [S2,S3,S4,S5,S6,S7] UI: create page, organizer page (WhatsApp share links), participant page (reveal, budget, categories, wishlist) — inline — commit: 34360de ✅
- T4 [S1] README with Vercel + Upstash deploy steps; build check — inline — commit: (this commit) ✅

- T5 [S8] Neutral Ecuadorian Spanish (tú, es-EC formatting) — inline — commit: d7fbd90 ✅
- T6 [S9] Wishlist: selectable gift categories (emoji + title only) plus optional text; giver sees them — inline — commit: (this commit) ✅
- T7 [S10] Responsive layout (wider container, multi-column on md/lg) + fix checkbox sizing — inline — commit: (this commit) ✅
- T8 [S4,S9] Remove "Ideas de regalo"; category list: removed Algo rico/Recuerdos/Una experiencia, kept Hecho a mano, added Tecnología/Juguetes/Herramientas — inline — commit: (this commit) ✅
- T9 [S9] Wishlist text is primary ("¿Qué te gustaría recibir?"), categories become small optional chips; giver sees text first — inline — commit: (this commit) ✅
- T10 [S2] Christmas theme on all screens: twinkling light garland, gentle snow (off with reduced motion), candy-cane card stripes, red/green headings, raised buttons, reveal animation — inline — commit: (this commit) ✅
- T11 [S2] Illustrated SVG Christmas stickers (no Santa) in the page margins; content max 1200px; hidden on phones; 🎅 replaced by 🎄 — inline — commit: (this commit) ✅
- T12 [S2] All cards use the soft pastel (white → #fef2f2) background of the reveal card instead of plain white — inline — commit: (this commit) ✅
- T13 [S2] Cards use a solid pastel (#fef4f4) instead of a gradient, so tall cards look even — inline — commit: (this commit) ✅
- T14 [S2] Sticker animations: faster and varied per sticker (spin: snowflake/star; bounce: gift/gingerbread/lollipop; ring: bell; sway: candy cane/stocking; float: ornament/holly/tree) — inline — commit: (this commit) ✅
- T15 [S2] Tree gets a livelier dance animation; 3 big stickers (ornament, gift, star) straddle the card edges, half hidden, on screens ≥1600px — inline — commit: (this commit) ✅
- T16 [S2] Removed small duplicates of the big stickers (ornament, gift, star); big ones scattered irregularly behind the content (≥1024px), none in the header band — inline — commit: (this commit) ✅
- T17 [S11] Subcategories (5–7 per category, generic kinds, no brands); wishlist picks subcategories inside expandable categories (open one spans full row, count badge, opens if it has picks); giver sees only subcategory chips; wishlist field renamed categories→items — inline — commit: (this commit) ✅

## Log

- L1 (user, verbatim): "quiero clonar o reproducti una pagina parecida a esta https://www.drawnames.com/. El objetivo es desplegarla y pasarla a mi familia para haver un intercambii de regalos entre familia. el objetivo es que sea facil de usar y entebder, para que lo usen gente mayor que no esta acostumbrada a la tecnologiia, por que si podemos evitar un login seria lo mejor, pero si es necesario que sea unk simple. tambien, no quiero que haya regalo de amazon, lo suyo seria buscar mas buen categorias d eregalos, no productos esoecificos. Lo que si debe haber tambien es un limite de precio de regalo"
- L2 (user decisions): wishlist → "Sí, con un backend chico"; exclusions → "Sí, poder marcar parejas/excluidos"; deploy → "Vercel"; price → "monto solo en dolares".
- L3 (decision): no login; per-person secret links (random tokens) shared by WhatsApp; organizer link shows who opened their link but never the assignments. Minimum 3 participants (with 2 there is no secret); duplicate names rejected (people identify themselves by name).
- L4 (evidence): 25 unit tests pass; `next build` + `tsc` clean; browser E2E on `next dev` (memory store): <3 names shows "Se necesitan al menos 3 personas." keeping fields; draw with Ana–Beto exclusion → organizer page; WhatsApp message carries the personal link; participant sees no receiver until tapping reveal; wishlist saved; organizer shows "✅ Ya lo vio" and "📝 Escribió su lista de deseos"; invalid token shows friendly message. Not verified: real Upstash Redis (needs user's Vercel account).
- L5 (independent verify, risk item 2): S3 PASS, S6 PASS, S7 FAIL — D1: backtracking draw hung on impossible large setups (11+ people, one excluded from all), also a DoS vector via the public action. Fixed with Kuhn bipartite matching over shuffled orders; RED observed (test killed at 20s), GREEN 27/27; 50-person impossible case fails in ~10 ms.
- L6 (native review review-eabe4d0964638719, range eb996ed..24845b7): R3-001 CRITICAL (exclusion silently dropped after renaming a person) fixed in 24845b7 (index-based pairs + half-filled pairs rejected), browser-verified; approved and acknowledged. Advisory R1-002 addressed in docs/organizer warning; R1-001 (no TTL / rate limit on public create) left as follow-up.
- L7 (user, verbatim): "Primero, todo el texto debe estar en espanol neutro, como se usa en Ecuador"
- L8 (user, verbatim): "Para tema de ver que regalo quere, podmeos agregar no solo texto plano a manera de lsita, si no tambien poder sellecionar categorias, Parecido a las ideas de Regalo que esta ahroa, pero solo con categorias"
- L9 (user, verbatim): "Esta mal, No enteindo por que la interfaz esta coo para usarla solo desde un telefono celular. Podemos hacerla responsive? para arreglar cosas como estas" + screenshot. Root cause: global `input {width:100%}` also hit checkboxes and, unlayered, overrode Tailwind utilities.
- L10 (user, verbatim): "Quitemos la secion de IDeas de regalo. Y revisa bien las cateogria sque pusiste, el tema de una experiencia o algo rico, recuerdos, no vienen a cuenta"
- L11 (user decisions): "Hecho a mano" → "No, dejarla"; add → Tecnología, Juguetes (para niños), Herramientas.
- L12 (user, verbatim): "Si, quiero que la lista sea lo principal, y que las categorias sean un exra, asi que las tajetas de las categorias hazlas mas peuqenas"
- L13 (user, verbatim): "Si, quiero el tema mas navideno, o veo muy sobrio y sin vida, en todas las pantlaas"
- L14 (user, verbatim): "Esta mejor, talv vez agregar en el fondo stickers de navidad, tipo dulces o cosas asi, nada de papa noels"
- L15 (user, verbatim): "por sticker me refiero a tipo imagene no siticker tipo emojis cutres"
- L16 (user, verbatim): "Las tarjetas donde sale el conenido de fondo blanco no me gustan, el color pastel bajito que usa la tarjeta de Le regalas a, por ejemplo esta muhco mejor"
- L17 (user, verbatim): "En la tarjeta grande de la lista de deseos no pongas degradado, se nota mucho que arriba esta blanco y abajo rojo, prefiero que el colo rse note inu   poco mas consistente"
- L18 (user, verbatim): "Noto que los sticker se mueven de vez en cuando, haz que se muevan un poco mas seguido y con animacion distintas, que alguno bootne otros que giren (como el como de nieve o la estrella) cosas asi"
- L19 (user, verbatim): "me gusta, pero veo que el arbol no se mueve mucho, dal euna animacion un poc mas movida. Tambine, no se si poidmeos agregar algun sticker en el fondo un poco mas grande que quede de fondo medio tapado entre las tarjetas"
- L20 (user, verbatim): "los que hiciste grandes quitalos de ser pequenos. Y muevelos un poc mas randomizados por el fondo, el unico detalle sera que los sticker rojos no este arriba por que tapoarian el texto en rojo del titulo, de momento ese seria unico limite"
- L21 (user, verbatim): "ok, dentro de las categorias, crees que es buena idea poner subcategorias? por ejemplo en tecnologia audifonos, un mouse, un mouse pad, cosas asi? no se de las oras categorias, pero estoy seguro que todos pueden tener sub categorias. Para implementar eso, en la lista de deseo apra escoger sedeberia cambair el diseno para que se vea primero la categoria grande y al desplegarlo se vean las subcategorias. Y la persona que ve la lsita, que solo vea las subcateogrias como se muestran actualmetne las categorias"
- L22 (user, verbatim): "quita el (para nino) de jueguetes" → done in 1d51e44.
- L23 (user, verbatim): "queiro que el texto de ejemplo que esta en el input de que te gustaria recibir, diga algo un poco mas descriptivo, tipo indicaciones de como suar las categorias o si queiren algo especifico poner un link o donde encontrarlo"
- L24 (user, verbatim): "Lo que queda de esto, diria qu eel boton de Ver a quien le regalo debe ser un poco mejor descrito y que resalte mas, para que sepan que debn clickear ahi, ahora mismo no es tan intuitivo"
- L25 (user, verbatim): "Pon esa tarjeta arriba, y la de precio maximo abajo. Tambine quita el texto en negro que pusiste de 'Toca el botón rojo de abajo para ver el nombre de la persona a la que le vas a dar el regalo.' o cambia el texto del boton, los dos son muy repetitivos ahora mismo"
- L26 (user, verbatim): "Cambia el texto por 'para ver quein es tu amigo secreto'" → button; then "SI, cambia por amigo secreto en toda la app" → all UI, metadata, WhatsApp message, README, package name.
