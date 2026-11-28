# Paladar Oculto

> Tu forma de comer ya dice lo que buscas. La SI lo lee, te lleva al platillo correcto en un lugar real,
> y le dice al restaurante qué cambiar para que gente como tú llegue. Cada persona que se une mueve el menú de la calle.

## 1. De dónde sale (user intent y premisa)
- Premisa del hackathon: casi todo lo que hace la SI se queda en la pantalla; aquí la usamos para cambiar lo que pasa afuera.
- Lo que pasa afuera, en concreto, tiene dos caras:
  1. **Una persona camina a un lugar real y pide un platillo distinto** al que habría pedido. Come mejor, gasta mejor.
  2. **Una cocina real cambia algo**: un platillo, una porción, un precio, un horario. Porque ahora sabe quién la busca y por qué la deja.
- Los datos ya existen y nadie los cruza: tus pedidos y tus fotos (lo que haces), las reseñas y el menú (lo que el lugar ofrece y cómo lo viven).
  Hoy solo las apps de delivery ven la demanda, y no se la dan al restaurante chico. Nosotros se la damos.

## 2. La idea chica (lo único que mostramos)
Una persona sube 3 capturas de sus pedidos (de cualquier app) o 5 a 10 fotos de comida.

| Quién | Qué obtiene en 30 segundos | La señal (lo que no sabía) |
|---|---|---|
| **Persona** | Su tarjeta de paladar: arquetipo, 3 rasgos, qué la hace decidir (precio, sabor, distancia). Y **un platillo concreto en un lugar real cerca**, con por qué. | "Dices que te gusta lo picante, pero lo que repites es lo ácido y cítrico. Y decides por precio más que por distancia." |
| **Restaurante** | Su ficha: **te eligen por…**, **te dejan por…**, y **un solo cambio** con cuánta gente de la comunidad lo pide. | "38% de tu zona son Cazadores de ácidos; nada en tu menú pasa de 2/5 en ácido. Agrega un aguachile a $120 y entras en su radar." |

Regla de oro: **una frase, un lugar, un cambio**. Nada de dashboards llenos.

## 3. El momento del demo (el ciclo que se ve)
1. El juez sube sus capturas. En ~20 s aparece su tarjeta y su arquetipo.
2. Mapa: 3 lugares reales cerca del venue, cada uno con el platillo exacto y el porqué.
3. Toca un restaurante y cambiamos de lado: la vista del dueño.
4. **El contador de la comunidad acaba de subir en 1 y la recomendación al restaurante se recalcula frente a todos.**
   El juez ve que su gusto acaba de mover lo que esa cocina debería ofrecer. Ese es el ciclo de dos lados, en vivo.

Guion de 90 s en `docs/demo-script.md` (lo escribe el carril C al final).

## 4. Cómo funciona (mínimo)
- SI de visión: captura o foto → platillos → vector de sabor 0–5 (ácido, picante, umami, crujiente, cremoso, pesado…).
- Perfil: promedio ponderado (repetir pesa más) + impulsores de decisión (precio, sabor, distancia, rapidez) + arquetipo con nombre.
- Restaurante (precacheado, ~20 cerca del venue): vector de sabor del menú + vector de valor desde reseñas
  (sabor, precio, porción, rapidez, ambiente, servicio, consistencia) + citas textuales como evidencia.
- Match persona × restaurante: sabor afín + valor que coincide con sus impulsores → score y 2 razones.
- Comunidad: suma de perfiles (equipo + voluntarios + jueces). Contra cada restaurante calcula
  **demanda no atendida** (arquetipos cercanos que su menú no cubre) y **fugas** (aspectos con reseñas negativas) → 1 cambio con impacto estimado.
- Todo con explicación: cada número tiene una cita o un conteo detrás. Así se justifica con información de la gente.

## 5. Cómo cambia a gran escala
- **Personas**: menos comidas malas, menos gasto en lo que no te gusta, descubrir lugares chicos que sí son para ti.
- **Restaurantes chicos**: datos de demanda que hoy solo tienen las cadenas y las apps. Saben qué cambiar con evidencia, no con intuición.
- **La ciudad**: el mapa de paladares por colonia dice qué falta en cada zona. Dónde abrir, qué platillo lanzar, qué sobra (menos desperdicio).
- **Modelo de negocio**: gratis para la persona (la comunidad). El restaurante paga por insights (suscripción mensual por ficha y alertas de tendencia).
  Más gente → mejores insights → mejores restaurantes → más gente. Se retroalimenta.

## 6. Privacidad
Las capturas y fotos se procesan y se descartan; solo queda el vector y el arquetipo. El restaurante ve agregados (porcentajes y conteos de 5+ personas), nunca a una persona.
Datos crudos del equipo en `data/privado/` (ignorado por git).

## 7. Riesgos y plan B
- Visión lenta o falla → botón "Ver ejemplo" con perfil mock (ya existe).
- Places sin llave o sin red → `data/restaurantes.json` precacheado y commiteado.
- Pocas reseñas por lugar (Places da ~5) → complementar con el menú; el cambio sugerido viene sobre todo de demanda no atendida.
- Comunidad chica en el demo → sembrar con los 3 perfiles del equipo + 20 perfiles sintéticos marcados como tales.

## 8. De dónde salen los pedidos (decidido 17:10)
- **La señal está en el recibo, no en la lista.** La lista no trae precio pagado ni descuento. El recibo trae producto por producto, precio de lista, promoción, envío y propina.
  Eso habilita el impulsor `promocion`: "3 de 5 productos los pediste con promoción ($155 de descuento)". Para el restaurante: "tu clientela llega por promo, no por sabor".
- **Hoy (demo):** capturas de "Ver recibo" en la app, o archivos de correo `.eml`/`.html` de los recibos. El mismo lector SI acepta ambos. Si solo hay lista, la SI descifra el nombre ("Combo Steak Montado → carne a la plancha, queso, papas").
- **Descarga oficial:** el portal de privacidad de Uber entrega un archivo con todos los pedidos (tarda horas o días). Legítimo, útil para usuarios constantes.
- **Producto a escala: "Conecta tu correo".**
  1. Permiso de solo lectura y una búsqueda fija: solo remitentes de recibos de comida (Uber Eats, Rappi, DiDi Food).
  2. El recibo se lee en tu dispositivo; antes de procesar ves la lista exacta de correos que se van a leer.
  3. Solo sale el vector de sabor y gasto, nunca el correo. Botón para borrar todo.
  4. Nota honesta: el permiso de lectura de Gmail es sensible y pide verificación de Google para producción. Es tema de lanzamiento, no del demo.
- **No scrapeamos cuentas de delivery**: no hay API, pide tu sesión, viola términos y se rompe.

## 9. Geografía: cada lugar vive en su ecosistema (decidido 17:15)
- **Persona:** nadie cruza la ciudad por "el mejor". El match multiplica el ajuste de sabor y valor por una caída con la distancia (`exp(-km/radio)`, radio personal 3 km por defecto) y descarta lo que está a más de 2.5 radios. La razón dice "el mejor en precio de 4 lugares de su zona", no "el mejor de Chihuahua".
- **Restaurante:** su competencia es su zona (2.5 km). La ficha trae:
  - `zona.ranking`: su posición en cada aspecto contra sus vecinos y quién lidera ("#4/4 en rapidez, líder: Café Postre Lunar").
  - `zona.huecos`: paladares que **nadie** en la zona atiende. Ese es el cambio con más valor: clientes que no hay que robarle a nadie.
  - El cambio sugerido prioriza esos huecos: "9 de ellas no tienen opción en 2.5 km a la redonda".
- **A escala:** el mapa de huecos por zona dice dónde abrir, qué lanzar y dónde sobra oferta.
