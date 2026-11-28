# Taste Match (borrador, pendiente de confirmar)

Match de dos lados: por qué decide una persona × por qué la gente elige cada restaurante.

## Vectores
- Platillo (0–5): dulce, salado, ácido, amargo, umami, picante · crujiente, cremoso, pesado, temperatura ·
  técnica (crudo, frito, asado, guisado, horneado) · aromas (cítrico, ahumado, herbal, especiado, lácteo) ·
  proteína y base. Lo llena la SI desde nombre, descripción o foto, con esquema JSON fijo.
- Persona: promedio ponderado (repetición y recencia) de platillos pedidos o fotografiados + impulsores de
  decisión (precio, distancia, hora, ocasión) desde tickets y EXIF. Preferencia dentro de cocina = desviación
  contra el promedio de esa cocina.
- Restaurante: vector de sabor del menú + vector de valor (sabor, precio, porción, rapidez, ambiente, servicio,
  consistencia) extraído por la SI de reseñas (Google Places) y precios.

## Demo
Historial del equipo → tarjeta de perfil con nombre ("Cazador de ácidos") → mapa de lugares conectados →
3 recomendaciones con % de match y la razón → vista del restaurante: "te eligen por porción, no por sabor".

## Carriles (4 h)
- A Datos: exportación o recibos de Uber Eats del equipo, EXIF de fotos, Google Places (detalles + reseñas).
- B SI: vectorizar platillos y reseñas con esquema fijo, perfil, match y explicación.
- C Interfaz: tarjeta compartible, mapa/grafo, ficha de restaurante.

## Riesgos
- Places API trae pocas reseñas por lugar (verificar; creo que ~5).
- Sin API pública de Uber Eats: precargar datos propios.
- Datos sensibles: procesar localmente, solo datos del equipo o voluntarios.
