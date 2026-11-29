# Guía de diseño (Diego, 17:58): bonito, limpio, conciso, para gente normal

Lo va a ver gente normal, no técnica. Tiene que parecer una app de comida que querrías usar, no "otro demo de SI".

## Referencias para buscar inspiración (míralas antes de diseñar)
- Resy, The Infatuation, Eater: comida con tipografía editorial y mucho aire.
- Resúmenes anuales de música (formato tarjeta compartible): un dato grande por pantalla.
- Apple Health / Apple Fitness: números grandes, poco texto, jerarquía clara.
- Revistas impresas (Kinfolk, Monocle): papel cálido, serif grande, márcenes generosos.

## Reglas
1. Una idea por pantalla. Un número o una frase grande; lo demás pequeño. Si una pantalla necesita párrafos, sobra algo.
2. Paleta cálida de papel: fondo crema o blanco roto, texto casi negro, UN color de acento (chile, tomate o aguacate). Nada más.
3. Tipografía: una serif con carácter para titulares (Fraunces, Instrument Serif o similar) + una sans sobria para el resto. Tamaños grandes y pocos pesos.
4. Lenguaje humano, en segunda persona, corto: "Pide el aguachile negro en La Ola, a 1.2 km". Nunca "vector", "perfil sensorial", "algoritmo", "score", "análisis con SI", "insights".
5. El crédito a la SI va UNA sola vez y discreto ("leímos tus recibos"); no en cada tarjeta.
6. El +1 es el clímax: un número grande que cambia con una animación sobria (contar de 6 a 7), sin confeti.

## Prohibido (sabor a demo de SI)
- Degradados morados o azul eléctrico, fondos oscuros con neón, glassmorphism, sombras brillosas.
- Íconos de chispas o estrellitas mágicas, emojis decorativos, robots, "powered by".
- Tarjetas idénticas en rejilla con ícono + título + texto; badges por todos lados.
- Barras de progreso y gráficas de radar del vector de sabor (a la gente no le dicen nada).
- Textos de relleno tipo "Descubre tu verdadero yo culinario con el poder de la inteligencia…".

## Skills e insumos
Antes de diseñar busca skills o guías de diseño frontend que eviten el look genérico de SI. Por ejemplo, la skill `frontend-design` del repositorio público `anthropics/skills` en GitHub, que trata justo de evitar ese estilo. Úsala como guía si tu entorno puede leerla.
Revisa a ancho de teléfono primero: el juez lo verá en su celular.

## No catalogar (Diego 18:05)
Nunca digas "eres X" ni pongas etiquetas de personalidad. Muestra la paleta de sabor de la persona, sus recomendaciones y una opción "para cambiar". La gente valora la flexibilidad y el cambio.

## Gráfico antes que numérico (Diego 18:07)
Es un usuario normal: lo gráfico es bonito, los números cansan. Piensa siempre en quién es (alguien con hambre, en su celular) y qué quiere (saber qué pedir y dónde, en segundos).
- La paleta de sabor es una paleta de COLORES o formas (manchas, franjas o círculos cuyo tamaño es el valor), con la palabra del sabor. Sin "3.8", sin escalas 0–5, sin porcentajes.
- Distancias como "a 5 min caminando" o un punto en un mini mapa, no "1.2 km" si se puede evitar.
- Del lado del dueño: un mapa o íconos de personas para la demanda ("11 vecinos buscan algo cremoso") y un antes/después visual del +1. El único número grande permitido es el contador.
- Calificaciones y rankings como posición visual (1º de 4 en tu cuadra), no tablas.
