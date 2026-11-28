// Genera datos SINTÉTICOS de demo (marcados synthetic: true) mientras no hay Places ni capturas reales.
// Uso: node scripts/sintetizar.mjs  → data/restaurantes.json y data/comunidad.json
// Carril A los reemplaza con lugares reales; la forma es la de lib/types.ts.
import { writeFileSync } from 'node:fs';

const AXES = ['dulce','salado','acido','amargo','umami','picante','crujiente','cremoso','pesado','temperatura','citrico','ahumado','herbal','especiado','lacteo'];
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const jit = (x, s = 0.6) => Math.max(0, Math.min(5, Math.round((x + (rnd() - 0.5) * 2 * s) * 10) / 10));
const fill = (o, base = 1) => Object.fromEntries(AXES.map((a) => [a, jit(o[a] ?? base, 0.3)]));
const mean = (vs) => Object.fromEntries(AXES.map((a) => [a, Math.round((vs.reduce((s, v) => s + v[a], 0) / vs.length) * 10) / 10]));

// Centro de Chihuahua (referencia del venue; cámbialo en VENUE si el evento está en otro punto)
const VENUE = { lat: 28.6353, lng: -106.0889 };
const near = (km) => ({ lat: VENUE.lat + (rnd() - 0.5) * km / 55, lng: VENUE.lng + (rnd() - 0.5) * km / 50 });

const D = (name, cuisine, priceMXN, technique, f) => ({ name, cuisine, priceMXN, technique, flavor: fill(f) });

const R = [
  { name: 'Mariscos La Ola Norteña', cuisine: 'mariscos', priceLevel: 2, value: { sabor: 4.6, precio: 3.4, porcion: 4.2, rapidez: 2.4, ambiente: 3, servicio: 3.5, consistencia: 4 },
    ev: [['sabor', 'El aguachile negro es lo mejor de la ciudad', true], ['porcion', 'Porciones enormes para compartir', true], ['rapidez', 'Un sábado tardaron 45 minutos', false], ['precio', 'No hay nada para uno solo, todo es para dos', false]],
    menu: [D('Aguachile negro', 'mariscos', 230, 'crudo', { acido: 4.6, citrico: 4.4, picante: 4, crujiente: 2.5, temperatura: 1 }), D('Tostada de ceviche', 'mariscos', 95, 'crudo', { acido: 4.2, citrico: 4, crujiente: 4.2, temperatura: 1.2 }), D('Coctel de camarón', 'mariscos', 180, 'crudo', { acido: 3.6, dulce: 2.4, citrico: 3.5, temperatura: 1 })] },
  { name: 'Asadero Don Chuy', cuisine: 'carnes', priceLevel: 3, value: { sabor: 4.5, precio: 2.8, porcion: 4.5, rapidez: 3.2, ambiente: 4, servicio: 4, consistencia: 4.2 },
    ev: [['sabor', 'La arrachera al carbón sabe a domingo', true], ['ambiente', 'Ideal para ir en familia', true], ['precio', 'Caro para entre semana', false], ['ambiente', 'No hay nada ligero, todo es carne y queso', false]],
    menu: [D('Arrachera al carbón', 'carnes', 320, 'asado', { ahumado: 4.6, umami: 4.4, salado: 3.6, pesado: 4, temperatura: 4.3 }), D('Queso fundido con chorizo', 'carnes', 160, 'horneado', { lacteo: 4.6, cremoso: 4.2, pesado: 4.5, salado: 3.8, temperatura: 4.4 }), D('Costilla BBQ', 'carnes', 290, 'asado', { ahumado: 4.4, dulce: 3, umami: 4, pesado: 4.4, temperatura: 4.2 })] },
  { name: 'Ramen Tsuki', cuisine: 'japonesa', priceLevel: 2, value: { sabor: 4.3, precio: 3.3, porcion: 3.6, rapidez: 3.8, ambiente: 3.8, servicio: 3.6, consistencia: 3.4 },
    ev: [['sabor', 'El tonkotsu picante está muy bien logrado', true], ['rapidez', 'Sale rapidísimo', true], ['consistencia', 'Un día perfecto, otro día el caldo salado', false]],
    menu: [D('Tonkotsu picante', 'japonesa', 210, 'guisado', { umami: 4.7, picante: 4.2, salado: 3.8, pesado: 3.6, temperatura: 4.6, especiado: 3.4 }), D('Gyozas', 'japonesa', 110, 'frito', { umami: 3.6, crujiente: 3.8, salado: 3.2, temperatura: 4 }), D('Ramen shoyu', 'japonesa', 190, 'guisado', { umami: 4.4, salado: 4, temperatura: 4.6, pesado: 3 })] },
  { name: 'Tacos El Güero', cuisine: 'tacos', priceLevel: 1, value: { sabor: 4.4, precio: 4.7, porcion: 3.8, rapidez: 4.5, ambiente: 2.4, servicio: 3.4, consistencia: 4.3 },
    ev: [['precio', 'Barato y siempre lleno', true], ['rapidez', 'En cinco minutos ya estás comiendo', true], ['ambiente', 'Solo para llevar, no hay dónde sentarse', false]],
    menu: [D('Taco de adobada', 'tacos', 28, 'asado', { ahumado: 3.4, especiado: 3.8, picante: 3, dulce: 2.4, umami: 3.8, temperatura: 4.2 }), D('Taco de asada', 'tacos', 30, 'asado', { ahumado: 3.8, umami: 4, salado: 3.6, temperatura: 4.2 }), D('Gringa', 'tacos', 65, 'asado', { lacteo: 4, cremoso: 3.6, pesado: 3.8, umami: 3.6, temperatura: 4.3 })] },
  { name: 'Verde Bowl', cuisine: 'saludable', priceLevel: 2, value: { sabor: 3.8, precio: 3, porcion: 3, rapidez: 4, ambiente: 4.2, servicio: 4, consistencia: 4.2 },
    ev: [['ambiente', 'Bonito para trabajar', true], ['consistencia', 'Siempre igual de fresco', true], ['sabor', 'Le falta sabor, todo es muy plano', false], ['porcion', 'Te quedas con hambre', false]],
    menu: [D('Bowl de pollo y quinoa', 'saludable', 175, 'otro', { herbal: 4, pesado: 1, temperatura: 1.6, citrico: 2.4, crujiente: 2.6 }), D('Ensalada mediterránea', 'saludable', 160, 'crudo', { herbal: 4.4, acido: 2.6, lacteo: 2, pesado: 0.8, temperatura: 1 }), D('Smoothie verde', 'saludable', 85, 'otro', { herbal: 3.6, dulce: 2.6, temperatura: 0.6, pesado: 0.6 })] },
  { name: 'La Cocina de Mamá Tere', cuisine: 'mexicana', priceLevel: 1, value: { sabor: 4.5, precio: 4.3, porcion: 4.4, rapidez: 3.4, ambiente: 3.2, servicio: 4.4, consistencia: 4 },
    ev: [['sabor', 'Sabe a comida de casa', true], ['servicio', 'Te atienden como familia', true], ['rapidez', 'Se acaba la comida corrida a las 3', false]],
    menu: [D('Enchiladas suizas', 'mexicana', 140, 'horneado', { cremoso: 4.4, lacteo: 4.2, pesado: 4, acido: 2, temperatura: 4.3 }), D('Caldo de res', 'mexicana', 130, 'guisado', { umami: 4, salado: 3.4, temperatura: 4.8, herbal: 2.6, pesado: 3.4 }), D('Chile relleno', 'mexicana', 120, 'frito', { lacteo: 3.6, pesado: 4, picante: 2.4, crujiente: 2.6, temperatura: 4.2 })] },
  { name: 'Curry House Chihuahua', cuisine: 'india', priceLevel: 2, value: { sabor: 4.2, precio: 3.4, porcion: 3.8, rapidez: 3, ambiente: 3.4, servicio: 3.6, consistencia: 3.6 },
    ev: [['sabor', 'Por fin un curry que sí pica', true], ['servicio', 'El servicio es lento y confuso', false]],
    menu: [D('Curry vindaloo', 'india', 195, 'guisado', { picante: 4.8, especiado: 4.7, umami: 3.6, temperatura: 4.4, pesado: 3.6 }), D('Butter chicken', 'india', 205, 'guisado', { cremoso: 4.4, lacteo: 4, especiado: 3.6, dulce: 2.4, temperatura: 4.4 }), D('Samosas', 'india', 90, 'frito', { crujiente: 4.2, especiado: 3.8, pesado: 3, temperatura: 4 })] },
  { name: 'Café Postre Lunar', cuisine: 'cafetería', priceLevel: 2, value: { sabor: 4, precio: 3.2, porcion: 3.4, rapidez: 3.8, ambiente: 4.5, servicio: 4, consistencia: 3.8 },
    ev: [['ambiente', 'El lugar más bonito para una cita', true], ['sabor', 'El cheesecake de guayaba es adictivo', true], ['precio', 'Caro para lo que es', false]],
    menu: [D('Cheesecake de guayaba', 'cafetería', 95, 'horneado', { dulce: 4.6, lacteo: 4.2, cremoso: 4.3, acido: 1.6, temperatura: 1.4 }), D('Latte de cajeta', 'cafetería', 75, 'otro', { dulce: 4.2, lacteo: 4.4, cremoso: 3.6, amargo: 2, temperatura: 4 }), D('Croissant de jamón', 'cafetería', 85, 'horneado', { salado: 3.4, crujiente: 3.6, lacteo: 3, pesado: 2.8, temperatura: 3 })] },
  { name: 'Burritos La Frontera', cuisine: 'burritos', priceLevel: 1, value: { sabor: 4.1, precio: 4.6, porcion: 4.3, rapidez: 4.4, ambiente: 2.2, servicio: 3.2, consistencia: 4 },
    ev: [['precio', 'Dos burritos y quedas lleno por 80 pesos', true], ['sabor', 'El de chile colorado es el clásico', true], ['consistencia', 'A veces vienen fríos', false]],
    menu: [D('Burrito de chile colorado', 'burritos', 40, 'guisado', { picante: 3, especiado: 3.4, umami: 3.8, pesado: 3.8, temperatura: 4.2 }), D('Burrito de deshebrada', 'burritos', 40, 'guisado', { umami: 3.8, salado: 3.4, pesado: 3.6, temperatura: 4.2 }), D('Burrito de frijol con queso', 'burritos', 35, 'guisado', { lacteo: 3.6, cremoso: 3.4, pesado: 4, temperatura: 4 })] },
  { name: 'Sushi Kaze', cuisine: 'sushi', priceLevel: 2, value: { sabor: 3.8, precio: 3.6, porcion: 3.8, rapidez: 3.6, ambiente: 3.4, servicio: 3.4, consistencia: 3.2 },
    ev: [['porcion', 'Rollos grandes y bien servidos', true], ['sabor', 'Todo está empanizado y con queso crema', false], ['consistencia', 'El arroz a veces viene duro', false]],
    menu: [D('Rollo empanizado', 'sushi', 160, 'frito', { crujiente: 4.2, lacteo: 3.8, cremoso: 3.8, pesado: 3.8, dulce: 2.6, temperatura: 3 }), D('Rollo de camarón tempura', 'sushi', 170, 'frito', { crujiente: 4.4, pesado: 3.6, dulce: 2.8, cremoso: 3, temperatura: 3 }), D('Yakimeshi', 'sushi', 130, 'frito', { umami: 3.8, salado: 3.6, pesado: 3.6, temperatura: 4.2 })] },
];

const restaurantes = R.map((r, i) => {
  const id = `sint-${i + 1}`;
  const menu = r.menu.map((d, j) => ({ ...d, id: `${id}-p${j + 1}`, restaurantId: id }));
  return { id, name: r.name, ...near(5), cuisine: r.cuisine, priceLevel: r.priceLevel, flavor: mean(menu.map((d) => d.flavor)), value: r.value,
    valueEvidence: r.ev.map(([aspect, quote, positive]) => ({ aspect, quote: `“${quote}” (reseña sintética)`, positive })), menu, synthetic: true };
});

// Comunidad sembrada: mezcla de arquetipos (centroides copiados de lib/arquetipos.ts)
const C = {
  'Cazador de ácidos': [{ acido: 4.5, citrico: 4.3, crujiente: 3.6, picante: 3.2, pesado: 1.2, temperatura: 1.2, cremoso: 0.8 }, 24],
  'Devoto de la brasa': [{ ahumado: 4.5, umami: 4.3, salado: 3.5, pesado: 3.8, temperatura: 4.2, citrico: 0.8 }, 26],
  'Buscador de reconfort': [{ cremoso: 4.4, lacteo: 4, pesado: 4.2, temperatura: 4.4, salado: 3, acido: 0.8 }, 22],
  'Explorador del picante': [{ picante: 4.7, especiado: 4.3, umami: 3.4, temperatura: 3.8, dulce: 1 }, 14],
  'Ligero y fresco': [{ herbal: 4.3, pesado: 0.8, temperatura: 1.2, citrico: 3.3, acido: 2.8, crujiente: 3, lacteo: 0.6 }, 25],
  'Antojo dulce': [{ dulce: 4.6, lacteo: 3.6, cremoso: 3.6, pesado: 3, picante: 0.4, acido: 0.8 }, 11],
};
const comunidad = [];
for (const [archetype, [c, n]] of Object.entries(C))
  for (let k = 0; k < n; k++) {
    const flavor = Object.fromEntries(AXES.map((a) => [a, jit(c[a] ?? 1, 0.7)]));
    const precio = Math.round((0.1 + rnd() * 0.3) * 100) / 100;
    comunidad.push({ personId: `sint-p${comunidad.length + 1}`, archetype, flavor, ...near(5),
      drivers: { sabor: Math.round((0.9 - precio - 0.25) * 100) / 100, precio, distancia: 0.1, rapidez: 0.08, ambiente: 0.05, novedad: 0.02, promocion: Math.round(rnd() * 0.3 * 100) / 100 }, synthetic: true });
  }

writeFileSync(new URL('../data/restaurantes.json', import.meta.url), JSON.stringify(restaurantes, null, 2));
writeFileSync(new URL('../data/comunidad.json', import.meta.url), JSON.stringify(comunidad, null, 2));
console.log(`restaurantes: ${restaurantes.length}, comunidad: ${comunidad.length}`);
