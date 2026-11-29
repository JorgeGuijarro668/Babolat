# Paladar Oculto · Entrega

**URL:** https://paladar-oculto.vercel.app
**Video:** 2 min (en producción, ver plan abajo)

## Problema y solución

Cada día millones de personas piden comida a domicilio y, sin darse cuenta, dejan escrito en sus recibos qué les gusta de verdad, cuánto pagan y qué tanto dependen de las promociones. Esa información se queda encerrada en las apps de reparto: la persona sigue pidiendo lo mismo por inercia, y el restaurante chico de la esquina, que no tiene acceso a esos datos, cambia su menú a ciegas y pierde clientes sin saber por qué. Paladar Oculto usa SI para sacar esa señal de la pantalla y llevarla a la calle. La persona conecta su Gmail en modo solo lectura y, a partir de sus recibos reales (lugar, total pagado y descuento), obtiene una paleta de sabor sin etiquetas, un platillo concreto en un lugar real a pocos minutos caminando y una opción "para cambiar" que la invita a probar algo distinto. Del otro lado, el restaurante paga por ver lo que hoy solo tienen las plataformas: por qué lo eligen, por qué lo dejan, cómo se compara con sus competidores en 2.5 km y un solo cambio en su menú respaldado por cuántos vecinos lo buscan y nadie en su zona les ofrece. Las dos partes se alimentan entre sí: cada persona que se une hace más precisa la recomendación del dueño, y cada cambio que el dueño hace mejora lo que la persona encuentra cerca. Todo corre con lectura local y gratuita, sin depender de una API externa, y la geografía importa: la gente come cerca y cada negocio compite en su zona. A escala de ciudad, esto se vuelve un mapa vivo de demanda no atendida que dice qué falta y dónde, para que las cocinas pequeñas decidan con evidencia, la gente coma mejor cerca de casa y el dinero se quede en su barrio.

## Plan del video (2 min)

1. **Guion de voz (gemini):** adaptar `docs/demo-script.md` a 2:00 exactos, narración en segunda persona, sin cifras ni etiquetas de persona. Guardar en `docs/video/voz.md`.
2. **Voz (chatgpt, computer use):** generar el audio en ElevenLabs con una voz en español mexicano y guardarlo en `docs/video/voz.mp3`. Si pide iniciar sesión, avisar a Diego.
3. **Grabación (chatgpt, computer use):** grabar la pantalla de https://paladar-oculto.vercel.app a ancho de celular siguiendo el guion: inicio, Ver ejemplo, paleta, platillo, Para cambiar, ficha del restaurante, +1 en vivo. Guardar en `docs/video/pantalla.mov`.
4. **Montaje (gemini):** unir audio y pantalla con ffmpeg (instalado en la compu) en `docs/video/paladar-oculto.mp4`, 2:00, 1080p.
