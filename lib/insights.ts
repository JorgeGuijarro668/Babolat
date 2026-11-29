// Comunidad × restaurante → RestaurantInsight: te eligen por, te dejan por, UN cambio con conteo.
// Lógica pura y explicable: cada número es un conteo de la comunidad o una cita de reseña.
import type { CommunityProfile, Restaurant, RestaurantInsight, FlavorVector } from './types';
import { affinity, distanceKm, topAxes, AXIS_LABEL } from './flavor';
import { ARQUETIPOS } from './arquetipos';
import { nearestArquetipo } from './perfil';

const COVERED = 0.8; // afinidad mínima para decir que el menú "atiende" a alguien
const RADIO_KM = 4;

const ZONA_KM = 2.5;
// Ejemplos concretos según el giro: el cambio tiene que sonar posible en SU cocina y con SU rango de precio.
// Cada entrada: [platillo, precio aproximado en MXN].
type Ej = [string, number][];
const IDEAL: Record<string, Partial<Record<string, Ej>>> = {
  italiana: {
    acidos: [['Carpaccio de res con limón y alcaparras', 210], ['Crudo de pescado con cítricos', 230], ['Ensalada caprese con vinagreta de limón', 170]],
    brasa: [['Pizza con arrachera y cebolla asada', 260], ['Pollo a la leña con romero', 240], ['Berenjena asada con parmesano', 180]],
    reconfort: [['Lasaña de la casa', 220], ['Pasta Alfredo con pollo', 210], ['Sopa minestrone', 140]],
    fuego: [['Pasta arrabbiata', 190], ['Pizza diavola con chile', 240], ['Camarones al ajillo picante', 260]],
    fresco: [['Ensalada de arúgula con cítricos', 160], ['Bowl de pasta fría con verduras', 170], ['Burrata con jitomate', 200]],
    dulce: [['Tiramisú', 110], ['Panna cotta con frutos rojos', 100], ['Affogato', 80]],
  },
  carnes: {
    acidos: [['Tiradito de pescado de entrada', 190], ['Ensalada de nopal con limón', 120], ['Chimichurri cítrico para los cortes', 40]],
    reconfort: [['Papa rellena de queso', 110], ['Frijoles charros', 80], ['Puré de papa con mantequilla', 70]],
    fuego: [['Salsa macha de la casa', 30], ['Chiles toreados con limón', 50], ['Costilla en adobo picante', 280]],
    fresco: [['Ensalada fresca con limón', 120], ['Verduras asadas', 110], ['Agua fresca de pepino con limón', 45]],
    dulce: [['Flan napolitano', 80], ['Pastel de elote', 85], ['Crepa de cajeta', 95]],
  },
  'cafetería': {
    acidos: [['Limonada mineral con hierbabuena', 60], ['Té frío de jamaica y limón', 55], ['Tostada de aguacate con limón', 110]],
    brasa: [['Sándwich de arrachera', 150], ['Bagel con pollo asado', 130], ['Panini de pavo a la plancha', 120]],
    reconfort: [['Chocolate caliente', 65], ['Croissant relleno de jamón y queso', 90], ['Avena caliente con plátano', 80]],
    fuego: [['Chilaquiles con salsa roja', 120], ['Sándwich con chipotle', 120], ['Molletes con pico de gallo picante', 95]],
    fresco: [['Bowl de fruta con yogur', 90], ['Ensalada de pollo', 130], ['Smoothie verde', 75]],
    dulce: [['Pastel del día', 75], ['Galleta grande de chocolate', 45], ['Frappé de cajeta', 85]],
  },
  desayunos: {
    acidos: [['Chilaquiles verdes con limón', 130], ['Huevos con salsa de tomatillo', 110], ['Jugo de toronja natural', 50]],
    brasa: [['Huevos con arrachera', 160], ['Machaca con huevo', 140], ['Omelette con chorizo asado', 130]],
    fuego: [['Huevos divorciados bien picosos', 115], ['Chilaquiles con chile de árbol', 125], ['Enfrijoladas con chipotle', 110]],
    fresco: [['Bowl de fruta y yogur', 90], ['Omelette de claras con espinaca', 120], ['Tostada de aguacate', 100]],
    dulce: [['Hot cakes de la casa', 110], ['Pan francés con frutos rojos', 120], ['Waffle con cajeta', 115]],
  },
  hamburguesas: {
    acidos: [['Hamburguesa con pepinillos y salsa de limón', 170], ['Alitas al limón con pimienta', 150], ['Ensalada de col con vinagre', 50]],
    reconfort: [['Papas con queso y tocino', 95], ['Mac and cheese', 90], ['Hamburguesa doble con queso fundido', 190]],
    fuego: [['Hamburguesa con chiles toreados', 170], ['Alitas búfalo picantes', 150], ['Papas con jalapeño', 85]],
    fresco: [['Wrap de pollo con lechuga', 130], ['Hamburguesa en lechuga', 160], ['Ensalada con pollo a la parrilla', 140]],
    dulce: [['Malteada de vainilla', 80], ['Brownie con helado', 85], ['Malteada de cajeta', 85]],
  },
  japonesa: {
    acidos: [['Ceviche nikkei', 190], ['Tiradito con ponzu', 210], ['Ensalada de pepino con vinagre de arroz', 90]],
    brasa: [['Yakitori de pollo', 140], ['Res teriyaki a la plancha', 210], ['Salmón a la parrilla', 230]],
    reconfort: [['Ramen de cerdo cremoso', 200], ['Arroz frito con huevo', 140], ['Sopa miso con tofu', 80]],
    fuego: [['Rollo spicy tuna', 180], ['Ramen picante', 210], ['Edamames con chile', 85]],
    fresco: [['Poke de atún', 190], ['Ensalada de alga', 95], ['Sashimi', 220]],
    dulce: [['Mochi de helado', 80], ['Tempura de plátano', 90], ['Té matcha dulce', 70]],
  },
  mariscos: {
    brasa: [['Pescado zarandeado', 280], ['Camarones a la parrilla', 260], ['Pulpo asado', 300]],
    reconfort: [['Caldo de mariscos', 210], ['Camarones a la crema', 240], ['Arroz con mariscos', 220]],
    fuego: [['Aguachile negro bien picoso', 230], ['Camarones a la diabla', 240], ['Tostada con salsa macha', 90]],
    dulce: [['Pay de limón', 70], ['Flan', 70], ['Agua de coco con piña', 50]],
  },
  mexicana: {
    acidos: [['Aguachile verde', 220], ['Tostada de ceviche', 90], ['Sopa de lima', 120]],
    brasa: [['Arrachera al carbón', 260], ['Costillas a la brasa', 250], ['Cebollitas y nopales asados', 70]],
    reconfort: [['Enchiladas suizas', 160], ['Caldo tlalpeño', 130], ['Chile relleno de queso', 150]],
    fuego: [['Enchiladas con salsa macha', 160], ['Tacos de chile de árbol', 120], ['Mole picante', 190]],
    fresco: [['Ensalada de nopales', 90], ['Tostada de atún fresco', 110], ['Agua de pepino con limón', 40]],
    dulce: [['Flan napolitano', 70], ['Churros con cajeta', 75], ['Pastel de tres leches', 80]],
  },
  tacos: {
    acidos: [['Taco de pescado con limón y col', 45], ['Salsa verde cruda con tomatillo', 20], ['Taco de camarón con pico de gallo', 55]],
    reconfort: [['Gringa de pastor', 70], ['Quesadilla con queso fundido', 50], ['Caldo de res', 110]],
    fuego: [['Salsa de chile de árbol', 20], ['Taco de chorizo con habanero', 40], ['Costra de queso con jalapeño', 60]],
    fresco: [['Taco de nopal asado', 30], ['Taco de pollo con lechuga', 35], ['Agua de pepino', 30]],
    dulce: [['Agua de horchata', 30], ['Pastel de elote', 50], ['Churros', 45]],
  },
  montados: {
    acidos: [['Montado con salsa verde y limón', 120], ['Montado de pollo con pico de gallo', 115], ['Ensalada de col con limón', 40]],
    reconfort: [['Montado con queso fundido extra', 130], ['Papas con queso', 70], ['Frijoles charros', 50]],
    fuego: [['Montado con chiltepín', 125], ['Salsa de chile pasado', 20], ['Montado de chorizo picante', 125]],
    fresco: [['Montado ligero de pollo', 110], ['Ensalada de nopal', 60], ['Agua de pepino con limón', 30]],
    dulce: [['Flan de la casa', 50], ['Agua de horchata', 30], ['Empanada de cajeta', 40]],
  },
};
// Qué quiere decir cada gusto, en palabras de cocina (nadie piensa en "ejes de sabor")
const SIGNIFICA: Record<string, string> = {
  acidos: 'Limón, tomatillo, vinagre y frutas cítricas: platillos frescos que "despiertan" la boca.',
  brasa: 'Carbón, leña o plancha muy caliente: carne o verdura con dorado y sabor a humo.',
  reconfort: 'Queso, crema, caldos y salsas suaves: comida caliente y abundante.',
  fuego: 'Chiles de verdad (árbol, habanero, chiltepín, macha): que pique y se note.',
  fresco: 'Verdura cruda, hierbas, porciones ligeras y frías.',
  dulce: 'Postres, bebidas dulces o un final dulce después de comer.',
};
const ejemplosDe = (cocina: string, id: string): Ej => IDEAL[cocina]?.[id] ?? IDEAL.mexicana[id] ?? [];
const ejemplo = (cocina: string, id: string, def: string) => ejemplosDe(cocina, id)[0]?.[0].toLowerCase() ?? def;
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
      significado: SIGNIFICA[top.a.id],
      ejemplos: ejemplosDe(r.cuisine, top.a.id).map(([n, p]) => `${n} · ~$${p}`),
      accion: `Elige uno, ponlo dos semanas como especial y cuenta cuántos lo piden. Si funciona, que se quede en el menú.`,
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
