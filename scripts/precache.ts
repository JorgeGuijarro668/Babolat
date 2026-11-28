// Reconstruye el catálogo con fuentes públicas verificadas. Uso: node scripts/precache.ts
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { z } from 'zod';
import type { Restaurant, RestaurantValue } from '../lib/types';

const { AXES, distanceKm, fill, weightedMean } = await import(
  new URL('../lib/flavor.ts', import.meta.url).href
) as typeof import('../lib/flavor');

const withinScale = z.number().min(0).max(5);
const flavorShape = Object.fromEntries(AXES.map((axis) => [axis, withinScale.optional()]));
const menuItem = z.object({
  name: z.string().min(1),
  priceMXN: z.number().positive().finite(),
  technique: z.enum(['crudo', 'frito', 'asado', 'guisado', 'horneado', 'otro']),
  flavor: z.object(flavorShape).strict(),
});

const values = [
  'sabor', 'precio', 'porcion', 'rapidez', 'ambiente', 'servicio', 'consistencia',
] as const satisfies readonly (keyof RestaurantValue)[];
const review = z.object({
  aspect: z.enum(values),
  quote: z.string().min(1),
  positive: z.boolean(),
});

const restaurantSource = z.object({
  id: z.string().regex(/^[\w-]+$/),
  name: z.string().min(1),
  address: z.string().min(1),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  cuisine: z.string().min(1),
  locationUrl: z.string().url(),
  mapsUrl: z.string().url(),
  menuUrl: z.string().url(),
  priceSource: z.enum(['carta', 'entrega']),
  menu: z.array(menuItem).min(3),
  reviews: z.array(review.extend({ sourceUrl: z.string().url() })).max(5),
});

const sourceSchema = z.object({
  reference: z.object({ lat: z.number(), lng: z.number(), radiusKm: z.number().positive() }),
  restaurants: z.array(restaurantSource).min(3),
});

const source = new URL('../data/cache/restaurantes-chihuahua.json', import.meta.url);
const target = new URL('../data/restaurantes.json', import.meta.url);
const { reference, restaurants } = sourceSchema.parse(JSON.parse(readFileSync(source, 'utf8')));
const ids = new Set<string>();

const output: Restaurant[] = restaurants.map((entry) => {
  const { id, name, lat, lng, cuisine } = entry;
  if (ids.has(id)) throw new Error(`Sucursal duplicada: ${id}`);
  ids.add(id);
  if (distanceKm(reference.lat, reference.lng, lat, lng) > reference.radiusKm) {
    throw new Error(`Sucursal fuera del radio: ${name}`);
  }

  const menu = entry.menu.map((dish, index) => ({
    ...dish,
    id: `${id}-p${index + 1}`,
    restaurantId: id,
    cuisine,
    flavor: fill(dish.flavor),
  }));
  const flavor = weightedMean(menu.map((dish) => ({ v: dish.flavor, w: 1 })));
  const prices = menu.map((dish) => dish.priceMXN).sort((a, b) => a - b);
  const median = (prices[Math.floor((prices.length - 1) / 2)] + prices[Math.floor(prices.length / 2)]) / 2;
  const priceScore = median <= 90 ? 5 : median <= 150 ? 4 : median <= 225 ? 3 : median <= 325 ? 2 : 1;
  const value: RestaurantValue = { sabor: 2.5, precio: priceScore, porcion: 2.5, rapidez: 2.5,
    ambiente: 2.5, servicio: 2.5, consistencia: 2.5 };
  const valueEvidence = entry.reviews.map(({ aspect, quote, positive }) => ({ aspect, quote, positive }));
  return { id, name, lat, lng, cuisine, flavor, value, valueEvidence, menu, synthetic: false };
});

const temporary = new URL(`.restaurantes-${process.pid}.json`, target);
writeFileSync(temporary, JSON.stringify(output, null, 2) + '\n');
renameSync(temporary, target);
console.log(`${output.length} restaurantes y ${output.reduce((count, r) => count + (r.menu?.length ?? 0), 0)} platillos`);
