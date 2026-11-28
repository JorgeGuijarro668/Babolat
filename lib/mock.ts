// Ejemplo con la forma real del contrato (lib/types.ts). Úsalo mientras los otros carriles terminan.
import type { TasteProfile, Restaurant, Match, RestaurantInsight } from './types';

const v = (o: Partial<Record<string, number>>) => ({ dulce: 1, salado: 2, acido: 2, amargo: 0, umami: 2, picante: 1, crujiente: 2, cremoso: 1, pesado: 2, temperatura: 3, citrico: 1, ahumado: 1, herbal: 1, especiado: 1, lacteo: 1, ...o }) as TasteProfile['flavor'];

export const mockPerfil: TasteProfile = {
  personId: 'demo',
  archetype: 'Cazador de ácidos',
  flavor: v({ acido: 4.6, picante: 3.8, crujiente: 3.9, citrico: 4.2 }),
  byCuisine: { mariscos: { flavor: v({ acido: 4.8 }), deltaVsCuisine: { acido: 1.3, picante: 1.1 }, count: 9 } },
  drivers: { sabor: 0.45, precio: 0.3, distancia: 0.15, rapidez: 0.05, ambiente: 0.03, novedad: 0.02, promocion: 0 },
  painPoints: [{ titulo: 'Pagas de más por porciones que no terminas', evidencia: '4 de 9 pedidos fueron combos grandes (ejemplo)' }],
  insights: ['El 79 % de lo que comes es ácido + crujiente', 'En mariscos prefieres aguachile a ceviche', 'Decides por sabor, luego por precio'],
};

export const mockRestaurantes: Restaurant[] = [
  { id: 'demo-1', name: 'Mariscos El Ejemplo', lat: 28.6353, lng: -106.0889, cuisine: 'mariscos', priceLevel: 2,
    flavor: v({ acido: 4.5, picante: 3.5, citrico: 4 }),
    value: { sabor: 4.6, precio: 3.2, porcion: 4.1, rapidez: 2.5, ambiente: 2.8, servicio: 3.4, consistencia: 4 },
    valueEvidence: [{ aspect: 'sabor', quote: '“El aguachile negro es otro nivel” (reseña de ejemplo)' }] },
];

export const mockMatches: Match[] = [
  { personId: 'demo', restaurantId: 'demo-1', score: 91, reasons: ['Tú decides por ácido y precio', 'Aquí lo eligen por sabor (80 % de las menciones)'] },
];

export const mockInsight: RestaurantInsight = {
  restaurantId: 'demo-1',
  teEligenPor: [{ aspect: 'sabor', quote: '“El aguachile negro es otro nivel” (reseña de ejemplo)' }],
  teDejanPor: [{ aspect: 'rapidez', quote: '“Tardaron 40 minutos un sábado” (reseña de ejemplo)' }],
  demandaNoAtendida: [{ archetype: 'Ligero y fresco', personas: 5, porcentaje: 22, falta: { pesado: 1, citrico: 4 } }],
  cambio: { titulo: 'Agrega una porción chica de aguachile a $90', porque: 'El 22 % de la comunidad cercana busca ligero y cítrico y tu porción mínima es grande', personasQueLoPiden: 5, porcentajeComunidad: 22 },
  comunidadTotal: 23,
  zona: { radioKm: 2.5, competidores: [], ranking: [], huecos: [] },
};
