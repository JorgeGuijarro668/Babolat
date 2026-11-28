// Perfil × restaurantes → top 3 con platillo recomendado y razones.
import type { TasteProfile, Restaurant, Match, RestaurantValue, DecisionDrivers } from './types';
import { affinity, topAxes, AXIS_LABEL, distanceKm } from './flavor';

const DRIVER_TO_VALUE: Partial<Record<keyof DecisionDrivers, keyof RestaurantValue>> = {
  sabor: 'sabor', precio: 'precio', rapidez: 'rapidez', ambiente: 'ambiente',
};

// radioKm: hasta dónde se mueve esta persona normalmente. Más lejos casi no cuenta, aunque sea "el mejor".
export function match(p: TasteProfile, rs: Restaurant[], at?: { lat: number; lng: number }, n = 3, radioKm = 3): Match[] {
  const topDriver = (Object.entries(p.drivers) as [keyof DecisionDrivers, number][]).sort((a, b) => b[1] - a[1])[0][0];
  return rs
    .map((r) => {
      const best = (r.menu ?? []).map((d) => ({ d, s: affinity(p.flavor, d.flavor) })).sort((a, b) => b.s - a.s)[0];
      const flavorFit = best ? best.s : affinity(p.flavor, r.flavor);
      let valueFit = 0;
      for (const [drv, val] of Object.entries(DRIVER_TO_VALUE) as [keyof DecisionDrivers, keyof RestaurantValue][])
        valueFit += p.drivers[drv] * (r.value[val] / 5);
      const km = at ? distanceKm(at.lat, at.lng, r.lat, r.lng) : undefined;
      const cerca = km === undefined ? 1 : Math.exp(-km / radioKm);
      const fit = 0.72 * flavorFit + 0.28 * Math.min(1, valueFit / 0.9);
      const score = Math.round(100 * fit * (0.55 + 0.45 * cerca));

      const shared = best ? topAxes(p.flavor, 4).filter((a) => best.d.flavor[a] >= 3.5).map((a) => AXIS_LABEL[a]) : [];
      const aspect = DRIVER_TO_VALUE[topDriver] ?? 'sabor';
      const ev = r.valueEvidence.find((e) => e.positive !== false && e.aspect === aspect) ?? r.valueEvidence.find((e) => e.positive !== false);
      const reasons = [
        best
          ? `Pide ${best.d.name}${best.d.priceMXN ? ` ($${best.d.priceMXN})` : ''}: ${shared.length ? shared.join(', ') : 'cerca de tu perfil'}, como lo que repites`
          : `Su menú es ${topAxes(r.flavor, 2).map((a) => AXIS_LABEL[a]).join(' y ')}`,
        ev ? `Tú decides por ${topDriver}; aquí lo eligen por ${ev.aspect}: ${ev.quote}` : `Tú decides por ${topDriver}`,
      ];
      if (km !== undefined) {
        // líder de su zona: el mejor en el aspecto que te importa entre los lugares a 2.5 km
        const vecinos = rs.filter((x) => distanceKm(r.lat, r.lng, x.lat, x.lng) <= 2.5);
        const lider = [...vecinos].sort((a, b) => b.value[aspect] - a.value[aspect])[0]?.id === r.id && vecinos.length > 1;
        reasons.push(`A ${km.toFixed(1)} km${lider ? ` · el mejor en ${aspect} de ${vecinos.length} lugares de su zona` : ''}`);
      }
      const m: Match = { personId: p.personId, restaurantId: r.id, score: Math.min(99, score), recommendedDishId: best?.d.id, reasons };
      return m;
    })
    .filter((m) => !at || distanceKm(at.lat, at.lng, rs.find((r) => r.id === m.restaurantId)!.lat, rs.find((r) => r.id === m.restaurantId)!.lng) <= radioKm * 2.5)
    .sort((a, b) => b.score - a.score)
    .slice(0, n);
}
