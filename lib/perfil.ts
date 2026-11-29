// Dish[] + Visit[] → TasteProfile. Lógica pura: la SI solo pone el vector a cada platillo.
import type { Dish, Visit, TasteProfile, DecisionDrivers, FlavorVector, CommunityProfile } from './types';
import { weightedMean, affinity, topAxes, delta, AXIS_LABEL } from './flavor';
import { ARQUETIPOS } from './arquetipos';

export function nearestArquetipo(v: FlavorVector) {
  return ARQUETIPOS.map((a) => ({ a, s: affinity(v, a.centroide) })).sort((x, y) => y.s - x.s)[0].a;
}

export function buildProfile(personId: string, dishes: Dish[], visits: Visit[] = []): TasteProfile {
  // repetir un platillo pesa más; lo reciente (primero en la lista) pesa más
  const count = new Map<string, number>();
  for (const d of dishes) count.set(d.name.toLowerCase(), (count.get(d.name.toLowerCase()) ?? 0) + 1);
  const flavor = weightedMean(
    dishes.map((d, i) => ({ v: d.flavor, w: (count.get(d.name.toLowerCase()) ?? 1) * (1 + (0.5 * (dishes.length - i)) / dishes.length) })),
  );

  const byCuisine: TasteProfile['byCuisine'] = {};
  const cuisines = [...new Set(dishes.map((d) => d.cuisine))];
  for (const c of cuisines) {
    const ds = dishes.filter((d) => d.cuisine === c);
    const fc = weightedMean(ds.map((d) => ({ v: d.flavor, w: 1 })));
    byCuisine[c] = { flavor: fc, deltaVsCuisine: delta(fc, flavor), count: ds.length };
  }

  const drivers = inferDrivers(dishes, visits);
  const arq = nearestArquetipo(flavor);
  const tops = topAxes(flavor, 3);
  const fav = [...cuisines].sort((a, b) => byCuisine[b].count - byCuisine[a].count)[0];
  const driverTop = (Object.entries(drivers) as [keyof DecisionDrivers, number][]).sort((a, b) => b[1] - a[1]);
  const conRasgo = dishes.filter((d) => d.flavor[tops[0]] >= 3.5).length;
  const recibos = conRecibo(dishes);
  const promos = recibos.filter((d) => (d.descuentoMXN ?? 0) > 0);
  const ahorro = promos.reduce((s, d) => s + (d.descuentoMXN ?? 0), 0);

  return {
    personId,
    archetype: arq.nombre,
    flavor,
    byCuisine,
    drivers,
    paleta: topAxes(flavor, 6).map((eje) => ({ eje, label: AXIS_LABEL[eje], valor: flavor[eje] })),
    insights: [
      `Casi todo lo que pides es ${AXIS_LABEL[tops[0]]}`,
      `Tu paladar: ${tops.map((a) => AXIS_LABEL[a]).join(', ')}`,
      fav ? `Tu cocina más repetida: ${fav} (${byCuisine[fav].count} de ${dishes.length})` : 'Sube más pedidos para afinar',
      `Decides primero por ${DL[driverTop[0][0]]}, luego por ${DL[driverTop[1][0]]}`,
      ...(recibos.length ? [`${promos.length} de ${recibos.length} productos los pediste con promoción ($${Math.round(ahorro)} de descuento)`] : []),
    ],
  };
}

function inferDrivers(dishes: Dish[], visits: Visit[]): DecisionDrivers {
  const prices = dishes.map((d) => d.pagadoMXN ?? d.priceMXN).filter((p): p is number => typeof p === 'number');
  const avg = prices.length ? prices.reduce((a, b) => a + b, 0) / prices.length : 180;
  const precio = avg < 140 ? 0.35 : avg < 220 ? 0.22 : 0.1; // gasto bajo: el precio pesa más
  const dist = visits.map((v) => v.distanceKm).filter((x): x is number => typeof x === 'number');
  const distancia = dist.length && dist.reduce((a, b) => a + b, 0) / dist.length < 2 ? 0.2 : 0.1;
  const lugares = new Set(dishes.map((d) => d.restaurantId ?? d.cuisine)).size;
  const novedad = lugares / Math.max(dishes.length, 1) > 0.6 ? 0.15 : 0.05;
  const rapidez = 0.08;
  const ambiente = 0.05;
  const promocion = round(0.3 * promoShare(dishes)); // si casi todo lo pides con promo, la promo decide
  const sabor = Math.max(0.1, 1 - precio - distancia - novedad - rapidez - ambiente - promocion);
  return { sabor: round(sabor), precio, distancia, rapidez, ambiente, novedad, promocion };
}
const round = (x: number) => Math.round(x * 100) / 100;
const conRecibo = (ds: Dish[]) => ds.filter((d) => d.pagadoMXN !== undefined || d.descuentoMXN !== undefined);
const promoShare = (ds: Dish[]) => { const r = conRecibo(ds); return r.length ? r.filter((d) => (d.descuentoMXN ?? 0) > 0).length / r.length : 0; };

export function toCommunity(p: TasteProfile, lat?: number, lng?: number): CommunityProfile {
  return { personId: p.personId, archetype: p.archetype, flavor: p.flavor, drivers: p.drivers, lat, lng };
}

const DL: Record<keyof DecisionDrivers, string> = { sabor: "sabor", precio: "precio", distancia: "cercanía", rapidez: "rapidez", ambiente: "ambiente", novedad: "novedad", promocion: "promociones" };
