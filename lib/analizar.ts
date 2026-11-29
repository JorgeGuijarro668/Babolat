// Platillos → todo lo que el demo muestra: perfil, top 3, y el restaurante cercano que hoy no te atiende (+1 en vivo).
import type { Dish } from './types';
import { buildProfile, toCommunity } from './perfil';
import { match } from './match';
import { restaurantInsight } from './insights';
import { getRestaurantes, getComunidad, VENUE } from './data';
import { affinity, distanceKm } from './flavor';

export function analizar(personId: string, dishes: Dish[]) {
  const perfil = buildProfile(personId, dishes);
  const restaurantes = getRestaurantes();
  const matches = match(perfil, restaurantes, VENUE);
  const comunidad = getComunidad();
  const yo = toCommunity(perfil, VENUE.lat, VENUE.lng);
  const sinTi = restaurantes
    .filter((r) => !matches.some((m) => m.restaurantId === r.id))
    .map((r) => ({ r, s: Math.max(0, ...(r.menu ?? []).map((d) => affinity(perfil.flavor, d.flavor))), km: distanceKm(VENUE.lat, VENUE.lng, r.lat, r.lng) }))
    .filter((x) => x.s < 0.8)
    .sort((a, b) => a.km - b.km)[0]?.r;
  let insight;
  if (sinTi) {
    const antes = restaurantInsight(sinTi, comunidad, restaurantes);
    const despues = restaurantInsight(sinTi, [...comunidad, yo], restaurantes, perfil.archetype);
    const cuenta = (i: typeof antes) => i.demandaNoAtendida.find((d) => d.archetype === perfil.archetype)?.personas ?? 0;
    insight = { restaurantId: sinTi.id, antes, despues, comoTu: { arquetipo: perfil.archetype, antes: cuenta(antes), despues: cuenta(despues) } };
  }
  return { dishes, perfil, matches, restaurantes, insight };
}
