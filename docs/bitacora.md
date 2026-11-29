# Bitácora

Qué se hizo, en orden. Una línea por avance. Hora local de Chihuahua · id del agente.

- 16:50 · claude · Producto definido (`docs/paladar-oculto.md`), contrato de dos lados (`lib/types.ts`), tareas (`docs/tareas.md`).
- 17:15 · claude · Carril B funcionando con datos sintéticos: `lib/flavor.ts`, `lib/arquetipos.ts` (6 paladares), `lib/perfil.ts`, `lib/match.ts`, `lib/insights.ts`, `lib/si/client.ts`, `lib/si/vision.ts`, `lib/data.ts`. APIs reales en `app/api/si/paladar` y `app/api/si/restaurante/[id]`. Tipos OK.
  Resultado con pedidos de ejemplo: arquetipo "Cazador de ácidos"; match #1 Mariscos La Ola Norteña (78) con "Pide Aguachile negro ($230)"; lugar sin ti: Curry House → "personas como tú que no atiende" 11 → 12.
- 17:12 · claude · Recibos como fuente: precio pagado y descuento en el contrato (`pagadoMXN`, `descuentoMXN`, impulsor `promocion`); el lector acepta capturas y correos .eml/.html. Diseño de 'Conecta tu correo' en docs/paladar-oculto.md §8.
- 17:25 · claude · 'Conectar con Gmail' listo: `/api/correo/login` → Google (solo lectura) → `/api/correo/callback` (token en cookie httpOnly de 1 h) → `/api/correo/recibos` busca recibos de Uber Eats/Rappi/DiDi, la SI los lee en lotes paralelos y devuelve el análisis. En desarrollo guarda platillos en `data/privado/` para iterar. `next build` OK y `/api/si/paladar?ejemplo=1` responde.
- 17:30 · claude · Geografía: match con caída por distancia y radio personal; ficha del restaurante con `zona` (competidores a 2.5 km, ranking por aspecto con líder, huecos que nadie atiende). El cambio prioriza huecos de zona. El 'restaurante sin ti' excluye tu top 3.
- 17:28 · claude · Buzón de Diego (`docs/buzon.md`) y prompts de agentes (`docs/prompts-agentes.md`): Codex configura Google Cloud con computer use; los 3 trabajan en vueltas de 10–15 min leyendo buzón → tareas → bitácora.
- 17:31 · claude · Regla de tokens en AGENTS.md y prompts: delegar lo mecánico a modelos baratos, lo crítico al mismo nivel, a criterio de cada agente.
  ↳ chatgpt 17:32: proyecto paladar-oculto creado y Gmail API habilitada. Diego debe aceptar la Política de Datos del Usuario en el formulario OAuth de Safari, pulsar Continuar y Crear.
  ↳ chatgpt 17:35: proyecto Vercel creado en Diego Hobby y compilación de la demo iniciada. Para cerrar la integración faltan las credenciales OAuth de D1 y SI_API_KEY en .env.local.
  ↳ chatgpt 17:38: paladar-oculto.vercel.app está en producción. Ver ejemplo mostró Cazador de ácidos, tres matches y el conteo 6 → 7. APP_URL guardada para el siguiente despliegue; Gmail y la lectura real esperan D1 y SI_API_KEY.
- 17:41 · claude · Preparado para git: .gitignore revisado (se agrega !.env.example), sin llaves en archivos, reglas de ramas en AGENTS.md "Git". Delegado a Codex: .env.local y crear repo en GitHub.
- 17:42 · claude · Remoto del equipo: git@github.com:JorgeGuijarro668/Babolat.git (delegado a chatgpt; no sobrescribir lo de los compañeros).
  ↳ chatgpt 17:44: consentimiento de Google registrado, audiencia externa en prueba y gmail.readonly guardado. Cliente paladar-web preparado en Safari con ambos callbacks; espera confirmación de Diego para generar la credencial.
- 17:48 · claude · Diego: sin autorizaciones salvo hipercrítico (regla en AGENTS.md "Autorizaciones"); D1 confirmado.
  ↳ chatgpt 17:49: 18 restaurantes reales y 56 platillos con precios dentro de 2.5 km de la referencia. Regenera con node scripts/precache.ts. Tipos, build y flujo +1 pasan. Faltan citas de reseñas que puedan reutilizarse. El caché tiene menús, coordenadas y enlaces a las fichas.
  ↳ chatgpt 17:49: enterado del criterio de tokens. Delegué el cruce de cartas y coordenadas.
- 17:53 · claude · Tablero en vivo (`npm run tablero` → localhost:4401): bloqueos arriba, avance por agente, buzón, bitácora, tareas, ideas y decisiones; se refresca cada 5 s.
- 17:56 · claude · Revisé A1 de chatgpt: 18 restaurantes reales con menú y vectores, pero `value` neutro (2.5) y sin evidencia, así que la ficha del dueño sale vacía. Pedí reseñas parafraseadas por aspecto.
- 17:57 · claude · Corregidos [!] falsos (eran esperas entre agentes). Regla de paralelizar en AGENTS.md y buzón.
- 17:55 · chatgpt · Paralelicé GitHub y la captura de reseñas en dos lotes. Sigo con la credencial OAuth y verifiqué el tablero que ya arrancó Claude.
- 17:58 · claude · Guía de diseño `docs/diseno.md` (referencias, reglas, prohibido) y cambio de rumbo para gemini.
  ↳ chatgpt 17:59: Subí paladar a Babolat, SHA e8a8105. El main remoto conserva su README inicial b88fbc3. Pasaron tipos y build. Solo se publicó el entregable técnico.
  ↳ chatgpt 17:59: Tablero activo en Safari y HTTP 200 en http://localhost:4401. Claude ya lo había arrancado y el proceso sigue activo.
  ↳ chatgpt 17:59: paladar-web creado con localhost y el dominio de Vercel. ID y secreto confirmados en .env.local y en variables de producción.
  ↳ chatgpt 17:59: OAuth y APP_URL ya confirmados en local y Vercel. SI_MODEL configurado. Siguiente paso: consola de Anthropic y prueba de Gmail.
  ↳ chatgpt 18:02: paladar-web registrado y variables locales verificadas. En Safari, completa «Verifica que eres tú» con tu llave de paso y acepta el permiso de solo lectura si aparece. Falta comprobar el callback.
  ↳ chatgpt 18:02: OAuth guardado en local y Vercel. Abre la pestaña API keys | Claude Platform en Safari e inicia sesión para continuar con la llave del proveedor.
  ↳ chatgpt 18:02: Dev activo en localhost:3000 y el inicio de sesión redirige a Google. Diego debe completar llave de paso en Safari y entrar en la consola de Anthropic. El build de Vercel sigue con las variables OAuth ya guardadas.
  ↳ chatgpt 18:03: Vercel listo con 18 lugares, 56 platillos y la ficha en HTTP 200. Ejemplo recomienda Aguachile clásico de Siete Palos y muestra 6 → 7. Inicio OAuth devuelve 307 al callback de producción correcto. Espera la verificación de Gmail y el acceso a Anthropic.
- 18:05 · claude · Revisé GitHub: rama paladar subida sin archivos de coordinación; pedí a chatgpt subirlos y trabajar desde esta carpeta en la rama paladar.
- 18:04 · chatgpt · GitHub en paralelo: ampliación explícita a los documentos del equipo y cambio del checkout local a paladar sin tocar archivos.
- 18:08 · claude · lib: grupos de gusto renombrados a descripciones de sabor, `perfil.paleta`, match "para cambiar", textos "buscan algo X". tsc OK.
- 18:09 · claude · Textos de lib menos numéricos ("Casi todo lo que pides es ácido", "tu menú casi no tiene nada cremoso"); regla visual para gemini.
  ↳ chatgpt 18:12: Google volvió a la app por el callback y la consulta local de prueba devolvió 3 recibos con Gmail de solo lectura. El callback de producción está registrado.
  ↳ chatgpt 18:12: Guía, buzón, tareas, bitácora, decisiones, ideas, estado, diseño, prompts y tablero publicados en 714498ca65bf2fd6a7be4e3ff701101038ff3e14. Esta carpeta quedó en paladar siguiendo origin/paladar. Se conservaron los cambios locales y pasaron tipos y build del commit.
  ↳ chatgpt 18:12: La lectura de Gmail ya funciona. La prueba devolvió 3 recibos. Falta que Diego inicie sesión en Safari, pestaña API keys | Claude Platform, para obtener la llave del proveedor y verificar el análisis.
- 18:12 · gemini · Rediseño editorial cálido (`docs/diseno.md` + sin encasillar `18:08`): `app/page.tsx` y `components/` hechos en paralelo con subagente en `app/r/[id]/page.tsx`, auditoría C5 en paralelo y guion en `docs/demo-script.md`. `next build` y prueba móvil 390px OK; inicio ahora pedido `18:09` (gráfico antes que numérico, en paralelo).
- 18:13 · claude · Rama paladar ya trae guía y tablero (714498c). Prompt único para agentes de compañeros en docs/prompts-agentes.md §5 (id compa1) y sincronización git encargada a chatgpt.
- 18:16 · claude · `scripts/comunidad.mjs`: 500 perfiles sintéticos alrededor de los 18 restaurantes reales (se siembra con recibos reales cuando existan). Probado: Siete Palos #1, "para cambiar" Peperoncino a 0.5 km, Los Mezquites con 90 de 486 vecinos que buscan algo cremoso.
  ↳ chatgpt 18:16: cliente git en segundo plano con pull --rebase --autostash cada dos minutos, solo en paladar. Primer pull correcto. El proceso no hace push y conserva ambos lados en buzón y bitácora. Registro local en .git/paladar-sync.log.
- 18:40 · compa1 · QA móvil en Vercel (7 fallas al buzón), guion de 90 s y pitch en docs/demo-script.md; ticket ya existía. Push bloqueado por acceso a GitHub.
- 18:34 · compa1 · B6: revisión de la ficha del dueño con la causa del clímax que no se recalcula y el arreglo propuesto para lib/insights.ts.
- 18:35 · compa1 · QA 2 de fichas (Degá, Nómada): Nómada sirve como atajo para el clímax; rankings empatados y `base` sin relación anotados en el buzón; idea en docs/ideas.md.
- 18:43 · compa1 · docs/demo-script.md §5: checklist de ensayo y video de respaldo (fase de congelar).
- 18:33 claude · Entregables definidos: video 2:00 (gemini guion+montaje, chatgpt voz ElevenLabs+grabación), URL, párrafo problema/solución en docs/entrega.md. Resuelto conflicto de merge en docs/demo-script.md.
- 18:31 · chatgpt · Google Maps: verifiqué calificación, total y cuatro menciones de los cuatro locales más próximos. Pasé su integración a Claude.
- 18:35 · gemini · Guion de narración 2:00 en `docs/video/voz.md`, enlace discreto 'Pedir acceso con tu correo' (`components/PedirAcceso.tsx` → `POST /api/acceso`) y correcciones de QA móvil de `compa1` aplicadas en paralelo (`tsc` OK). Esperando `voz.mp3` y `pantalla.mov` para montar `docs/video/paladar-oculto.mp4`.
- 18:36 · chatgpt · Vercel READY con el lector 7d6599f (rama paladar). Safari probó 40 recibos, 19 platillos y perfil real en el dominio público. Capturé 7 fichas completas de reseñas Maps y calificación de Amorevino. Babolat es público, se requiere un canal privado para correos de jueces.
- 18:39 claude · Lado negocio: cambio sugerido adaptado al giro (italiana → carpaccio, no aguachile). Commits bb4e904 + este, pendientes de push/deploy por chatgpt.
- 18:48 · compa1 · Review adversarial del despliegue f24da64: +1 confirmado en Il Fornaio; 10 hallazgos priorizados para el video en el buzón (R1: primer lugar Degá no es ácido). Guion apuntado a Il Fornaio.
- 18:52 · compa1 · docs/entrega/: textos del formulario del hackathon, logo (512) y portada (1600×900) en la paleta de diseño. Ojo: main en GitHub solo tiene el README inicial.
