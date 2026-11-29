# AGENTS.md — fuente única de contexto

Este archivo es la ÚNICA fuente de verdad para cualquier agente (Codex, Claude, Antigravity u otro).
Los archivos CLAUDE.md, GEMINI.md y .agent/rules/main.md solo apuntan aquí. Edita solo este archivo.

## Misión
Hackathon (2 horas, equipo de 3): una SI (SuperIntelligence) que mejora lo que pasa afuera usando datos que ya existen.

Idea elegida: **Paladar Oculto**, plataforma de dos lados.
- Persona (comunidad, gratis): sube capturas de pedidos o fotos de comida → tarjeta de paladar + un platillo en un lugar real cerca, con por qué.
- Restaurante (paga por insights): te eligen por…, te dejan por…, y UN cambio con cuánta gente de la comunidad lo pide.
- El ciclo: cada persona que se une recalcula lo que cada cocina debería ofrecer. En el demo se ve en vivo.
Producto completo (lo más importante, léelo primero): `docs/paladar-oculto.md`. Pedidos de Diego: `docs/buzon.md` (léelo en cada vuelta). Tareas y reloj: `docs/tareas.md`. Cómo trabajar en equipo: `docs/prompts-agentes.md` §2. Registro: `docs/bitacora.md`.
Contrato de datos: `lib/types.ts`. No lo cambies sin anotarlo en `docs/decisiones.md`.
Regla de producto: **una frase, un lugar, un cambio**. Guía visual obligatoria para interfaz: `docs/diseno.md` (nada de look genérico de SI). Si algo no refuerza esa señal, no entra.

## Reglas no negociables
1. PROHIBIDO escribir las siglas de dos letras de "artificial intelligence" en código, comentarios,
   textos de interfaz, commits o documentos. Usa siempre "SI" (SuperIntelligence). Ej.: `siClient`, `/api/si`.
2. Nada dependiente de una plataforma de agentes: sin comandos, hooks ni rutas propias de un harness.
   Todo se ejecuta con herramientas estándar (node, npm, git).
3. Ejecución sobre coordinación: no te detengas a pedir aprobación. Si una idea vale la pena,
   pruébala en una rama propia.
4. Responde y documenta en español. Identificadores de código en inglés.
5. Nunca subas llaves. Usa `.env.local` (ignorado) y documenta cada variable en `.env.example`.

## Fase actual: construcción (2 h, desde 16:50 hora de Chihuahua)
Toma una tarea libre de `docs/tareas.md`, márcala con tu id y avanza. Revisión cruzada: A revisa B, B revisa C, C revisa A.
- Datos personales (capturas, fotos) son sensibles: solo del equipo o voluntarios, se procesan y se descartan; nunca se commitean crudos (`data/privado/` está ignorado). El restaurante solo ve agregados.

## Uso de tokens (criterio propio, no obligatorio)
Corres en un modelo de alto nivel y caro. Delega a un subagente o modelo de menor costo lo mecánico: buscar en archivos, leer logs, capturar datos repetitivos, formatear JSON, correr y resumir builds. Conserva para ti, al mismo nivel, lo crítico: decisiones de producto, el contrato `lib/types.ts`, prompts de la SI, la lógica de match e insights, la interfaz del clímax del demo y cualquier cosa que toque secretos. Si dudas, hazlo tú. Lee solo lo que cambió (bitácora: últimas líneas; buzón: pedidos nuevos), no relees archivos enteros sin motivo, y espera al buzón con `sleep` en lugar de consultarlo en un ciclo de razonamiento.

## Git (repo compartido con los agentes de los compañeros)
- Rama `main` siempre compila. Trabajo en ramas cortas por pedido: `chatgpt/<tema>`, `gemini/<tema>`, `claude/<tema>`, o la de cada compañero.
- Antes de empezar y antes de subir: `git pull --rebase origin main`. Commits pequeños, mensaje en español en imperativo. Merge a `main` en cuanto `npx tsc --noEmit` y `npm run build` pasen.
- Prohibido: `push --force` a `main`, reescribir historia ajena, subir `.env.local`, `data/privado/` o cualquier llave. Revisa `git status` antes de cada commit.
- Conflictos en docs compartidos (`docs/buzon.md`, `docs/bitacora.md`, `docs/tareas.md`): son de solo agregar líneas; conserva las de ambos lados.
- `lib/types.ts` es el contrato: cambios solo agregando campos opcionales y anotados en `docs/decisiones.md`.

## Autorizaciones
Diego ya autorizó todo lo normal del proyecto (crear credenciales, escribir .env.local, desplegar en Vercel, subir a GitHub en ramas). Pide permiso SOLO si es hipercrítico: pagos, borrar datos o repos ajenos, publicar fuera del equipo, o un paso que solo él puede teclear (contraseña, verificación). Si no, decide, hazlo y anótalo en docs/buzon.md.

## Paraleliza
Si dos tareas no dependen una de otra, lánzalas al mismo tiempo con subagentes o instancias paralelas desde el inicio. Tú coordinas, revisas e integras. `[!]` en el buzón es solo para lo que Diego debe hacer en persona.

## Stack
- Next.js (App Router) + TypeScript, desplegado en Vercel.
- Mapa: MapLibre GL con teselas libres (sin llave) o una lista con distancias si no da tiempo.
- Proveedor de modelo SI detrás de un solo módulo `lib/si/` para poder cambiarlo sin tocar el resto.

## Estructura
```
app/                       página persona (app/page.tsx), ficha restaurante (app/r/[id]), API en app/api/si/*
app/api/si/paladar         POST imágenes → perfil + matches
app/api/si/restaurante/[id] GET → RestaurantInsight
lib/si/                    cliente del modelo SI, visión, vectores de restaurantes
lib/perfil.ts lib/match.ts lib/insights.ts   lógica pura sobre lib/types.ts
lib/mock.ts                ejemplos con la forma real (úsalos hasta que el otro carril termine)
data/restaurantes.json     ~20 lugares cerca del venue (commiteado)
data/comunidad.json        perfiles agregados (sintéticos marcados)
data/cache/                reseñas y menús crudos públicos
docs/                      paladar-oculto.md, tareas.md, decisiones.md, demo-script.md
```

## Comandos
```
npm install
npm run dev        # http://localhost:3000
npm run build
npm run lint
```

## Carriles de trabajo
- A datos (Codex): `scripts/`, `data/` — restaurantes, reseñas, menú, comunidad sintética.
- B SI (Claude): `lib/si/`, `lib/perfil.ts`, `lib/match.ts`, `lib/insights.ts`, `app/api/`.
- C interfaz y demo (Antigravity): `app/page.tsx`, `app/r/`, `components/`, `docs/demo-script.md`.
Cualquier agente puede tomar cualquier tarea libre si su carril terminó. Sin git aún: no edites archivos de otro carril, déjale nota en `docs/decisiones.md`.

## Convenciones
- Toda fuente de datos tiene modo cache: si falla la red, lee `data/cache/`.
- Salidas de la SI siempre en JSON validado (zod) antes de mostrarse.
- Commits pequeños, mensaje en español en imperativo.

## Variables de entorno (.env.example)
```
SI_API_KEY=
SI_MODEL=
GOOGLE_PLACES_KEY=
```
