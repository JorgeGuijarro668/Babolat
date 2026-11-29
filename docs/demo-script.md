# Guion de demo: Paladar Oculto

Regla de la voz: segunda persona, frases cortas, cero jerga. Nunca "eres tal cosa": hablamos de tu paleta de sabor y de "vecinos que buscan algo ácido". El crédito a la SI va una sola vez y discreto: "leímos tus recibos".

## 1. Pitch de 30 s

Piensa en lo último que pediste a domicilio. Esa comida ya dice lo que buscas, pero nadie te lo cuenta. Nosotros leemos tus recibos y te mostramos tu paleta de sabor, con un platillo exacto en un lugar real a cinco minutos caminando. Y del otro lado, el dueño de ese lugar ve qué cambio pedirían gente como tú. Cada persona que se une mueve lo que se cocina en tu calle.

## 2. Guion de 90 s

| Tiempo | Qué se dice (textual) | Qué se toca en pantalla |
|---|---|---|
| 0:00-0:10 | "Todos pedimos comida a diario y nadie le dice nada de eso a los restaurantes chicos. Hoy te lo mostramos con tus propios recibos." | Pantalla de inicio en el celular del juez, limpia, una sola frase. |
| 0:10-0:25 | "Sube un par de recibos de lo que pediste. Si no los traes a la mano, toca Ver ejemplo y listo." | El juez sube capturas o toca "Ver ejemplo". Espera de unos 20 s con una frase corta de carga. |
| 0:25-0:40 | "Esta es tu paleta de sabor. Mira cuánto ácido y cuánto crujiente buscas sin darte cuenta. Sin números, solo colores." | Aparece la paleta de manchas de color con la palabra de cada sabor. No decir cifras ni etiquetas de persona. |
| 0:40-0:55 | "Y esto es lo que te toca pedir: el aguachile clásico en Siete Palos. Va directo con lo ácido y cítrico que más disfrutas." | Se muestra el platillo, el lugar y el tiempo caminando; mini mapa con tres lugares. |
| 0:55-1:05 | "¿Quieres algo distinto hoy? Abajo tienes Para cambiar: un fettuccine chipotle con camarón a 6 minutos, más cremoso de lo que sueles pedir." | Baja hasta "Para cambiar". Mostrar flexibilidad: nadie te encasilla. |
| 1:05-1:15 | "Ahora cambiamos de lado. Toca el restaurante y mira lo que ve su dueño: por qué lo eligen, por qué lo dejan y un solo cambio." | Toca el restaurante; vista del dueño con tres bloques: te eligen por, te dejan por, un cambio. Íconos de personas: "vecinos que buscan algo ácido y cítrico". |
| 1:15-1:25 | "Fíjate en este número. Acabas de unirte: este número acaba de subir en uno... y la recomendación se recalcula, frente a ti." | Clímax: el contador sube en 1 con animación sobria (en Il Fornaio, vecinos que buscan algo ácido y cítrico; el cambio salta de "herbal" a "ácido y cítrico"), sin confeti; el antes/después del cambio se actualiza. |
| 1:25-1:30 | "Esto, en una ciudad: restaurantes chicos con datos de demanda que hoy solo tienen las apps, y un mapa de huecos por zona que dice qué falta y dónde. Gratis para ti; el restaurante es quien paga." | Pausa en la ficha del dueño; sin tocar nada. Cerrar mirando al jurado. |

Notas de ritmo: si el juez tarda, recorta la frase de 0:00-0:10. El clímax (1:15-1:25) nunca se recorta. Prueba antes con el celular del juez, a ancho de teléfono.

## 3. Plan B

- Red lenta o lectura que no termina en 20 s: tocar "Ver ejemplo" sin disculparse y seguir el guion igual. Decir: "Para no hacerte esperar, usemos un caso de ejemplo; es la misma lectura."
- Sin red: la app carga los restaurantes guardados en el repo (`data/restaurantes.json`) y el ejemplo guardado; el guion no cambia.
- Falla el celular o la proyección: reproducir el video de respaldo (grabado de principio a fin, con el +1 en vivo) y narrar encima el mismo guion.
- Falla el contador en vivo: tocar "Repetir +1" en la ficha del dueño; vuelve a animar la suma.
- Ten abiertas tres cosas antes de subir: la app desplegada, la app local y el video de respaldo.

## 4. Preguntas probables del jurado

- **¿Qué pasa con la privacidad de mis recibos?** Se leen, se procesan y se descartan; solo queda tu paleta, y el restaurante ve únicamente agregados de 5 personas o más, nunca a una persona.
- **¿Por qué no scrapean las apps de delivery?** No tienen API, piden tu sesión, violan sus términos y se rompen; por eso leemos el recibo que tú nos das, o más adelante solo los correos de recibos con tu permiso y tu vista previa.
- **¿De dónde salen los datos de los restaurantes?** De información pública: sus menús y reseñas, y datos de lugares guardados para la zona del demo.
- **¿Cómo ganan dinero?** La persona entra gratis; el restaurante paga una suscripción mensual por su ficha y por alertas de tendencia de su zona.
- **¿Y si la comunidad es muy chica?** Sembramos vecinos sintéticos marcados como tales alrededor de 18 lugares reales; la recomendación al dueño solo aparece con grupos de 5 o más, y cada persona que se une la mejora.
- **¿Qué cambia afuera, de verdad?** Tú caminas a un lugar real y pides algo distinto; y esa cocina cambia un platillo, un precio o un horario con evidencia de sus vecinos.

## 5. Ensayo (checklist de 5 minutos antes de subir)

Ruta exacta, a ancho de teléfono:
1. `https://paladar-oculto.vercel.app` → "Ver un ejemplo". Debe aparecer "Te tira lo ácido y cítrico" y la paleta de círculos de colores.
2. Baja hasta "Qué pedir hoy" (aguachile clásico en Siete Palos) y luego hasta "Para cambiar" (fettuccine en Peperoncino).
3. "Ver la ficha de …" → vista del dueño con `?sumar=1`. El número grande debe subir en 1 con animación.
4. El ejemplo lleva a Il Fornaio (`/r/il-fornaio-mirador?sumar=1`): el número pasa a 6 y el cambio salta de "herbal" a "ácido y cítrico" con la etiqueta "acaba de moverse con este +1". Además tiene reseñas reales en "Te eligen por / Te dejan por".
5. "Repetir +1" funciona como plan B del clímax.

Antes de subir:
- Usa una pestaña privada (evita la sesión guardada de antes) y deja cargados el ejemplo y la ficha de Il Fornaio, para no esperar la red.
- Celular con brillo alto, sin notificaciones, rotación bloqueada.
- Ensaya en voz alta con cronómetro: el clímax empieza a más tardar en 1:15.
- Video de respaldo: graba la pantalla del celular recorriendo los pasos 1 a 4 (unos 60 s, sin audio) y déjalo abierto en la galería.

No digas en el escenario: "vector", "score", "algoritmo", "insights", "eres un…". Di "tu paleta de sabor", "vecinos que buscan algo ácido".
