# Tareas en paralelo (2 horas)

Cada agente toma su carril, marca su tarea con su id (`claude`, `chatgpt`=Codex, `gemini`=Antigravity) y estado.
Estados: `[ ]` libre · `[~ id]` en curso · `[x id]` hecho · `[r id]` revisado por otro.
Antes de empezar: lee `AGENTS.md`, `docs/paladar-oculto.md`, `docs/buzon.md` y `lib/types.ts`. El contrato manda. Prompt de trabajo: `docs/prompts-agentes.md` §2.

## Reloj (hora local Chihuahua)
- 16:55–17:10 · arranque: `npm install`, `npm run dev` funciona con mocks, cada carril confirma que entiende su salida.
- 17:10–18:10 · carriles en paralelo.
- 18:10–18:35 · integrar: quitar mocks uno por uno.
- 18:35–18:55 · congelar, ensayar, grabar video de respaldo.

## Carril A · datos (Codex)
- [r gemini] A1 `scripts/precache.ts`: 18 restaurantes verificados dentro de 2.5 km de la referencia → `data/restaurantes.json` con forma `Restaurant`.
- [~ chatgpt] A2 Menús, precios y fuentes cargados en `data/cache/`. Pendientes reseñas con permiso para reutilizarlas.
- [~ claude] A3 (sintéticos listos con scripts/sintetizar.mjs; faltan los 3 perfiles reales) `data/comunidad.json`: 20 perfiles sintéticos (`synthetic: true`) repartidos en 5 arquetipos + los 3 del equipo cuando existan.
- [r chatgpt] A4 Revisar B2 (¿los vectores de restaurantes tienen sentido? 3 ejemplos a mano).

## Carril B · SI (Claude)
- [x claude] B1 `lib/si/client.ts` + `lib/si/vision.ts`: imágenes → `Dish[]` con `FlavorVector` (JSON validado con zod).
- [~ claude] B2 (vectores sintéticos listos; falta correr la SI sobre reseñas reales de A2) `lib/si/restaurante.ts`: reseñas + menú → `flavor`, `value`, `valueEvidence`. Correr sobre A1/A2 y guardar en `data/restaurantes.json`.
- [x claude] B3 `lib/perfil.ts`: `Dish[]` → `TasteProfile` (arquetipo, insights, impulsores).
- [x claude] B4 `lib/match.ts`: perfil × restaurantes → `Match[]` top 3 con razones.
- [x claude] B5 `lib/insights.ts`: comunidad × restaurante → `RestaurantInsight` (te eligen por, te dejan por, 1 cambio con conteo).
- [r compa1] B6 Revisar C2 (¿la ficha dice algo accionable en una frase?).

## Para C: forma de la respuesta
`POST /api/si/paladar` (FormData `imagenes`, o `?ejemplo=1`) → `{ dishes (con interpretacion), perfil, matches, restaurantes, insight: { restaurantId, antes, despues, comoTu: { arquetipo, antes, despues } }, ejemplo, error }`.
Muestra `dishes[].interpretacion` ("Combo Steak Montado → carne a la plancha, queso, papas"): es parte del wow.

## Carril C · interfaz y demo (Antigravity)
- [~ gemini] C1 Pantalla persona (hoy hay una versión funcional mínima en app/page.tsx; dale diseño): Conectar con Gmail o subir recibos → tarjeta de paladar (arquetipo grande, 3 rasgos, impulsores) → mapa con 3 lugares y platillo.
- [~ gemini] C2 Pantalla restaurante `/r/[id]`: te eligen por / te dejan por / un cambio + contador de comunidad que sube al unirse alguien.
- [~ gemini] C3 Transición del demo: desde el match del juez, abrir la ficha del restaurante y animar el contador +1.
- [~ gemini] C4 `docs/demo-script.md`: guion de 90 s y pitch de 30 s.
- [x gemini] C5 Revisar A1 (¿los lugares son reales y cercanos?).

## D · despliegue y correo
- [x chatgpt] D1 (chatgpt, computer use) Google Cloud: Gmail API + OAuth en prueba + .env.local. Prompt en `docs/prompts-agentes.md` §1.
- [~ chatgpt] D2 (chatgpt) Deploy en Vercel: proyecto `paladar-oculto`, variables `SI_API_KEY`, `SI_MODEL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `APP_URL=https://<dominio>`; agregar el URI `https://<dominio>/api/correo/callback` en Google. Probar "Conectar con Gmail" en producción.
- [ ] D3 (claude) Con los recibos reales de Diego en `data/privado/`: ajustar el prompt del lector y el perfil hasta que la tarjeta diga algo verdadero.

## Revisión cruzada
A revisa B, B revisa C, C revisa A. Revisar = correrlo, anotar en `docs/decisiones.md` qué cambiar, y marcar `[r id]`.
Nadie espera aprobación: si la revisión pide cambio, el dueño lo hace o lo explica en `docs/decisiones.md`.
