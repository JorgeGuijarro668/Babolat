// Perfil × restaurantes → top 3 con platillo recomendado y razones.
import type { TasteProfile, Restaurant, Match, RestaurantValue, DecisionDrivers } from './types';
import { affinity, topAxes, AXIS_LABEL, distanceKm } from './flavor';

const DRIVER_TO_VALUE: Partial<Record<keyof DecisionDrivers, keyof RestaurantValue>> = {
  sabor: 'sabor', precio: 'precio', rapidez: 'rapidez', ambiente: 'ambiente',
};

// radioKm: hasta dónde se mueve esta persona normalmente. Más lejos casi no cuenta, aunque sea "el mejor".
export function match(p: TasteProfile, rs: Restaurant[], at?: { lat: number; lng: number }, n = 3, radioKm = 2): Match[] {
  const topDriver = (Object.entries(p.drivers) as [keyof DecisionDrivers, number][]).sort((a, b) => b[1] - a[1])[0][0];
  const todos = rs
    .map((r) => {
      const orden = (r.menu ?? []).map((d) => ({ d, s: affinity(p.flavor, d.flavor) })).sort((a, b) => b.s - a.s);
      const best = orden[0];
      const opciones = orden.slice(0, 3).map(({ d }) => {
        const lo = topAxes(d.flavor, 2).map((a) => AXIS_LABEL[a]);
        return { dishId: d.id, name: d.name, priceMXN: d.priceMXN, nota: lo.join(' y ') };
      });
      const flavorFit = best ? best.s : affinity(p.flavor, r.flavor);
      let valueFit = 0;
      for (const [drv, val] of Object.entries(DRIVER_TO_VALUE) as [keyof DecisionDrivers, keyof RestaurantValue][])
        valueFit += p.drivers[drv] * (r.value[val] / 5);
      const km = at ? distanceKm(at.lat, at.lng, r.lat, r.lng) : undefined;
      const cerca = km === undefined ? 1 : Math.exp(-km / radioKm);
      const fit = 0.72 * flavorFit + 0.28 * Math.min(1, valueFit / 0.9);
      const score = Math.round(100 * fit * (0.5 + 0.5 * cerca));

      const shared = best ? topAxes(p.flavor, 4).filter((a) => best.d.flavor[a] >= 3.5).map((a) => AXIS_LABEL[a]) : [];
      const aspect = DRIVER_TO_VALUE[topDriver] ?? 'sabor';
      const ev = r.valueEvidence.find((e) => e.positive !== false && e.aspect === aspect) ?? r.valueEvidence.find((e) => e.positive !== false);
      const reasons = [
        best
          ? `Va con lo que repites (${shared.length ? shared.join(', ') : 'tu paleta'}). Elige entre ${orden.slice(0, 3).map((o) => o.d.name).join(', ')}`
          : `Su menú es ${topAxes(r.flavor, 2).map((a) => AXIS_LABEL[a]).join(' y ')}`,
        ev ? `Tú decides por ${topDriver}; aquí lo eligen por ${ev.aspect}: ${ev.quote}` : `Tú decides por ${topDriver}`,
      ];
      if (km !== undefined) {
        // líder de su zona: el mejor en el aspecto que te importa entre los lugares a 2.5 km
        const vecinos = rs.filter((x) => distanceKm(r.lat, r.lng, x.lat, x.lng) <= 2.5);
        const lider = [...vecinos].sort((a, b) => b.value[aspect] - a.value[aspect])[0]?.id === r.id && vecinos.length > 1;
        reasons.push(`A ${km.toFixed(1)} km${lider ? ` · el mejor en ${aspect} de ${vecinos.length} lugares de su zona` : ''}`);
      }
      const m: Match = { personId: p.personId, restaurantId: r.id, score: Math.min(99, score), recommendedDishId: best?.d.id, reasons, tipo: 'para-ti', opciones };
      return { m, flavorFit, km, best };
    });
  const cerca = (x: { km?: number }) => !at || (x.km ?? 0) <= radioKm * 3;
  const paraTi = todos.filter(cerca).sort((a, b) => b.m.score - a.m.score).slice(0, n);
  // Flexibilidad: un lugar cercano y bien valorado que comparte algo contigo pero NO es lo de siempre.
  const cambio = todos
    .filter((x) => cerca(x) && !paraTi.includes(x) && x.flavorFit >= 0.55 && x.flavorFit < 0.75)
    .sort((a, b) => (b.m.score / (b.flavorFit || 1)) - (a.m.score / (a.flavorFit || 1)))[0];
  if (cambio) {
    const nuevo = cambio.best ? topAxes(cambio.best.d.flavor, 2).filter((a) => p.flavor[a] < 3).map((a) => AXIS_LABEL[a]) : [];
    cambio.m.tipo = 'para-cambiar';
    cambio.m.reasons = [
      `Para cambiar: ${cambio.best ? `${cambio.best.d.name}` : 'algo distinto'}${nuevo.length ? `, más ${nuevo.join(' y ')} de lo que sueles pedir` : ''}`,
      ...cambio.m.reasons.slice(1),
    ];
  }
  return [...paraTi.map((x) => x.m), ...(cambio ? [cambio.m] : [])];
}
