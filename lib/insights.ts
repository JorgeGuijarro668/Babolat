// Comunidad × restaurante → RestaurantInsight: te eligen por, te dejan por, UN cambio con conteo.
// Lógica pura y explicable: cada número es un conteo de la comunidad o una cita de reseña.
import type { CommunityProfile, Restaurant, RestaurantInsight, FlavorVector } from './types';
import { affinity, distanceKm, topAxes, AXIS_LABEL } from './flavor';
import { ARQUETIPOS } from './arquetipos';
import { nearestArquetipo } from './perfil';

const COVERED = 0.8; // afinidad mínima para decir que el menú "atiende" a alguien
const RADIO_KM = 4;

const ZONA_KM = 2.5;
// Ejemplo de platillo según el giro del lugar: el cambio tiene que sonar posible en SU cocina.
const IDEAL: Record<string, Record<string, string>> = {
  italiana: { acidos: 'un carpaccio o crudo con limón', brasa: 'una pizza con carne a la leña', reconfort: 'una pasta cremosa al horno', fuego: 'una arrabbiata o pizza diavola', fresco: 'una ensalada con cítricos', dulce: 'un tiramisú o panna cotta' },
  carnes: { acidos: 'un tiradito o ceviche de entrada', reconfort: 'un puré o papa rellena de guarnición', fuego: 'una salsa macha para los cortes', fresco: 'una ensalada fresca con limón', dulce: 'un postre de la casa' },
  'cafetería': { acidos: 'una limonada o bebida cítrica', brasa: 'un sándwich con carne asada', reconfort: 'un chocolate caliente o pan relleno', fuego: 'un chilaquil o sándwich picante', fresco: 'un bowl de fruta o ensalada', dulce: 'un postre del día' },
  desayunos: { acidos: 'unos chilaquiles verdes con limón', brasa: 'unos huevos con arrachera', fuego: 'unos huevos divorciados bien picosos', fresco: 'un bowl de fruta y yogur', dulce: 'unos hot cakes de la casa' },
  hamburguesas: { acidos: 'una hamburguesa con pepinillos y salsa cítrica', reconfort: 'unas papas con queso', fuego: 'una hamburguesa con chiles toreados', fresco: 'una ensalada o wrap ligero', dulce: 'una malteada' },
  japonesa: { acidos: 'un ceviche nikkei o tiradito', brasa: 'un yakitori o res a la plancha', reconfort: 'un ramen cremoso', fuego: 'un rollo o ramen picante', fresco: 'un poke ligero', dulce: 'un mochi o postre' },
  mariscos: { brasa: 'un pescado zarandeado', reconfort: 'un caldo de mariscos', fuego: 'un aguachile negro bien picoso', dulce: 'un postre de la casa' },
  mexicana: { acidos: 'un aguachile o tostada de ceviche', brasa: 'una arrachera al carbón', reconfort: 'unas enchiladas suizas', fuego: 'un plato con salsa macha', fresco: 'una ensalada de nopales', dulce: 'un flan o churros' },
  tacos: { acidos: 'un taco de pescado con limón', reconfort: 'una gringa o quesadilla', fuego: 'una salsa de chile de árbol', fresco: 'un taco de nopal', dulce: 'un postre o agua dulce' },
  montados: { acidos: 'un montado con salsa verde y limón', reconfort: 'un montado con queso fundido', fuego: 'un montado con chiltepín', fresco: 'un montado ligero de pollo', dulce: 'un postre de la casa' },
};
const ejemplo = (cocina: string, id: string, def: string) => IDEAL[cocina]?.[id] ?? def;
 // la gente no cruza la ciudad: compites con quien está cerca

// foco: gusto (nombre de grupo) de quien acaba de unirse. Si su grupo no está atendido, el cambio se calcula para ganarlo a él y a los que son como él.
export function restaurantInsight(r: Restaurant, comunidad: CommunityProfile[], todos: Restaurant[] = [], foco?: string): RestaurantInsight {
  const competidores = todos
    .filter((x) => x.id !== r.id)
    .map((x) => ({ x, km: distanceKm(r.lat, r.lng, x.lat, x.lng) }))
    .filter((c) => c.km <= ZONA_KM)
    .sort((a, b) => a.km - b.km);
  const zonaMenus = [r, ...competidores.map((c) => c.x)].flatMap((x) => (x.menu?.length ? x.menu.map((d) => d.flavor) : [x.flavor]));
  const atendidoEnZona = (v: FlavorVector) => Math.max(...zonaMenus.map((m) => affinity(v, m))) >= COVERED;
  const cerca = comunidad.filter((c) => c.lat === undefined || c.lng === undefined || distanceKm(c.lat, c.lng, r.lat, r.lng) <= RADIO_KM);
  const total = cerca.length;
  const menu = r.menu?.length ? r.menu.map((d) => d.flavor) : [r.flavor];
  const atendido = (v: FlavorVector) => Math.max(...menu.map((m) => affinity(v, m))) >= COVERED;
  const maxAxis = (ax: keyof FlavorVector) => Math.round(Math.max(...menu.map((m) => m[ax])) * 10) / 10;

  const dishes = r.menu ?? [];
  const grupos = ARQUETIPOS.map((a) => {
    const gente = cerca.filter((c) => nearestArquetipo(c.flavor).id === a.id);
    // el platillo propio más cercano a ese paladar: el cambio es adaptarlo, no cambiar de giro
    const base = dishes.map((d) => ({ d, s: affinity(d.flavor, a.centroide) })).sort((x, y) => y.s - x.s)[0];
    const noAtendidos = gente.filter((c) => !atendido(c.flavor)).length;
    const huecoZona = gente.filter((c) => !atendidoEnZona(c.flavor)).length;
    // si nadie en la zona los atiende, ganarlos vale más (no hay a quién robárselos)
    return { a, gente: gente.length, noAtendidos, huecoZona, base, prioridad: (noAtendidos + 0.5 * huecoZona) * (0.5 + (base?.s ?? 0.5)) };
  })
    .filter((g) => g.noAtendidos > 0)
    .sort((x, y) => y.prioridad - x.prioridad);

  const demandaNoAtendida = grupos.map((g) => {
    const falta: Partial<FlavorVector> = {};
    for (const ax of topAxes(g.a.centroide, 3)) falta[ax] = Math.round((g.a.centroide[ax] - maxAxis(ax)) * 10) / 10;
    return { archetype: g.a.nombre, personas: g.noAtendidos, porcentaje: pct(g.noAtendidos, total), falta };
  });

  const precios = (r.menu ?? []).map((d) => d.priceMXN).filter((p): p is number => !!p).sort((a, b) => a - b);
  const precio = precios.length ? Math.round(precios[Math.floor(precios.length / 2)] / 10) * 10 : 150;
  const fortalezas = r.valueEvidence.filter((e) => e.positive !== false);
  const fugas = r.valueEvidence.filter((e) => e.positive === false);
  const top = (foco && grupos.find((g) => g.a.nombre === foco)) || grupos[0];

  let cambio: RestaurantInsight['cambio'];
  if (top) {
    const ejes = topAxes(top.a.centroide, 2);
    const eje = ejes[0];
    const etiqueta = ejes.map((e) => AXIS_LABEL[e]).join(' y ');
    cambio = {
      titulo: top.base && top.base.s >= 0.7
        ? `Haz una versión más ${etiqueta} de tu ${top.base.d.name}${top.base.d.priceMXN ? ` a ~$${top.base.d.priceMXN}` : ''}`
        : `Suma a tu menú algo ${etiqueta}, como ${ejemplo(r.cuisine, top.a.id, top.a.platilloIdeal)}, a ~$${precio}`,
      porque: `${top.noAtendidos} de ${total} personas cerca buscan algo ${top.a.nombre} y tu menú casi no tiene nada ${AXIS_LABEL[eje]}${top.huecoZona ? `; ${top.huecoZona} de ellas no tienen opción en ${ZONA_KM} km a la redonda` : ''}. Algo como ${ejemplo(r.cuisine, top.a.id, top.a.platilloIdeal)}.`,
      personasQueLoPiden: top.noAtendidos,
      porcentajeComunidad: pct(top.noAtendidos, total),
    };
  } else if (fugas[0]) {
    cambio = { titulo: `Arregla ${fugas[0].aspect}`, porque: `Es de lo que más se queja la gente: ${fugas[0].quote}`, personasQueLoPiden: 0, porcentajeComunidad: 0 };
  } else {
    cambio = { titulo: 'Tu menú ya cubre a tu zona', porque: 'Cuida la consistencia', personasQueLoPiden: 0, porcentajeComunidad: 0 };
  }

  return {
    restaurantId: r.id,
    teEligenPor: fortalezas.slice(0, 2).map(({ aspect, quote }) => ({ aspect, quote })),
    teDejanPor: fugas.slice(0, 2).map(({ aspect, quote }) => ({ aspect, quote })),
    demandaNoAtendida,
    cambio,
    comunidadTotal: total,
    zona: {
      radioKm: ZONA_KM,
      competidores: competidores.map((c) => ({ id: c.x.id, name: c.x.name, km: Math.round(c.km * 10) / 10, cuisine: c.x.cuisine })),
      ranking: (Object.keys(r.value) as (keyof Restaurant['value'])[]).map((aspect) => {
        const orden = [r, ...competidores.map((c) => c.x)].sort((a, b) => b.value[aspect] - a.value[aspect]);
        return { aspect, posicion: orden.findIndex((x) => x.id === r.id) + 1, de: orden.length, lider: orden[0].name };
      }),
      huecos: grupos.filter((g) => g.huecoZona > 0).map((g) => ({ archetype: g.a.nombre, personas: g.huecoZona })),
    },
  };
}

const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
