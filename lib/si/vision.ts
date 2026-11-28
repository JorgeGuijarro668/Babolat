// Capturas de pedidos (cualquier app) o fotos de comida → Dish[] con vector de sabor, validado con zod.
import { z } from 'zod';
import type { Dish } from '../types';
import { AXES } from '../flavor';
import { siJSON, type SIImage } from './client';

const score = z.coerce.number().min(0).max(5);
const FlavorSchema = z.object(Object.fromEntries(AXES.map((a) => [a, score])) as Record<(typeof AXES)[number], typeof score>);
const DishSchema = z.object({
  name: z.string(),
  restaurant: z.string().optional().nullable(),
  cuisine: z.string(),
  priceMXN: z.coerce.number().optional().nullable(),
  pagadoMXN: z.coerce.number().optional().nullable(),
  descuentoMXN: z.coerce.number().optional().nullable(),
  technique: z.enum(['crudo', 'frito', 'asado', 'guisado', 'horneado', 'otro']).catch('otro'),
  protein: z.string().optional().nullable(),
  base: z.string().optional().nullable(),
  interpretacion: z.string().optional().nullable(),
  fecha: z.string().optional().nullable(),
  flavor: FlavorSchema,
});
const OutSchema = z.object({ dishes: z.array(DishSchema) });

const PROMPT = `Eres un catador experto. Recibes recibos de pedidos de comida (capturas de "Ver recibo", correos de recibo de Uber Eats, Rappi, DiDi Food u otra), capturas de la lista de pedidos, o fotos de platillos.
En un recibo cada producto es un platillo: usa su precio de lista en priceMXN y, si hay promoción o descuento, reparte el descuento entre los productos en descuentoMXN y pon lo pagado en pagadoMXN (sin envío ni propina).
1. Extrae CADA pedido o platillo visible. Las listas de pedidos suelen mostrar solo un nombre corto ("Combo Steak Montado") más restaurante, precio y fecha.
   Descífralo: en "interpretacion" escribe en 3 a 6 palabras qué lleva probablemente según el nombre y el tipo de restaurante ("carne a la plancha, queso, papas").
   Si un pedido dice solo el restaurante, infiere su platillo más probable y agrega "(probable)" al nombre. Si el mismo pedido aparece varias veces, repítelo: repetir es señal.
2. Para cada uno estima su perfil sensorial de 0 a 5 en: ${AXES.join(', ')}.
   pesado: 0 ligero, 5 muy pesado. temperatura: 0 frío, 5 caliente. Usa el plato típico en el norte de México como referencia.
3. cuisine en español y en minúsculas (mariscos, tacos, sushi, carnes, mexicana, japonesa, saludable, cafetería, pizza, hamburguesas...).
4. Si se ve el precio, ponlo en priceMXN (número). Si se ve el restaurante, ponlo en restaurant.
Formato: {"dishes":[{"name":"","restaurant":"","cuisine":"","priceMXN":0,"pagadoMXN":0,"descuentoMXN":0,"technique":"crudo|frito|asado|guisado|horneado|otro","protein":"","base":"","interpretacion":"","fecha":"","flavor":{${AXES.map((a) => `"${a}":0`).join(',')}}}]}`;

export async function dishesFromImages(images: SIImage[], textos: string[] = []): Promise<Dish[]> {
  const extra = textos.length ? `\n\nRecibos en texto (correos). Si un correo NO es un recibo de un pedido de comida (promoción, encuesta, viaje), ignóralo. Usa la fecha del correo en "fecha" (ISO).\n${textos.map((t, i) => `--- recibo ${i + 1} ---\n${t.slice(0, 6000)}`).join('\n')}` : '';
  const raw = await siJSON(PROMPT + extra, images);
  const out = OutSchema.parse(raw);
  return out.dishes.map((d, i) => ({
    id: `d${i + 1}`,
    name: d.name,
    cuisine: d.cuisine.toLowerCase(),
    priceMXN: d.priceMXN ?? undefined,
    pagadoMXN: d.pagadoMXN ?? undefined,
    descuentoMXN: d.descuentoMXN ?? undefined,
    technique: d.technique,
    protein: d.protein ?? undefined,
    base: d.base ?? undefined,
    interpretacion: d.interpretacion ?? undefined,
    fecha: d.fecha ?? undefined,
    restaurantId: d.restaurant ?? undefined,
    flavor: d.flavor,
  }));
}

// Muchos recibos de correo: en lotes paralelos para que 40 recibos tarden lo que tarda uno.
export async function dishesFromRecibos(recibos: { fecha: string; texto: string }[], lote = 6): Promise<Dish[]> {
  const grupos: { fecha: string; texto: string }[][] = [];
  for (let i = 0; i < recibos.length; i += lote) grupos.push(recibos.slice(i, i + lote));
  const res = await Promise.all(
    grupos.map((g) =>
      dishesFromImages([], g.map((r) => `fecha del correo: ${r.fecha}\n${r.texto}`)).catch(() => [] as Dish[]),
    ),
  );
  return res.flat().map((d, i) => ({ ...d, id: `d${i + 1}` }));
}
