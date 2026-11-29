// Sabor SIN API: diccionario propio de platillos e ingredientes (norte de México y comida que se pide por app).
// Un nombre como "Combo Steak Montado con papas" suma los rasgos de cada palabra que reconoce. Gratis y explicable.
import type { Dish, FlavorVector, Technique } from './types';
import { fill } from './flavor';

type Regla = { f: Partial<FlavorVector>; cocina?: string; tecnica?: Technique; lleva: string };
const R = (lleva: string, f: Partial<FlavorVector>, cocina?: string, tecnica?: Technique): Regla => ({ f, cocina, tecnica, lleva });

// Orden: lo más específico primero. Las claves se buscan sin acentos y en minúsculas.
const DICCIONARIO: [string[], Regla][] = [
  [['mariscos', 'marisqueria', 'seafood'], R('mariscos frescos con limón y chile', { acido: 3.8, citrico: 3.8, picante: 3, umami: 3.2, temperatura: 1.6, pesado: 1.8 }, 'mariscos', 'crudo')],
  [['wings', 'wing'], R('alitas en salsa', { crujiente: 3.6, picante: 3.2, salado: 3.6, pesado: 3.6, acido: 2 }, 'alitas', 'frito')],
  [['starbucks', 'cafeteria', 'coffee'], R('café y bebidas dulces', { dulce: 3.4, lacteo: 3.6, amargo: 3, cremoso: 3 }, 'cafetería')],
  [['kampai', 'sushi', 'sushi bar'], R('rollos de sushi', { umami: 3.6, salado: 3.2, crujiente: 3, cremoso: 3, temperatura: 1.8 }, 'sushi')],
  [['five guys', 'smash', 'jack in the box', "carbon's", 'burger king', 'mcdonald', 'carls'], R('hamburguesa con papas', { umami: 4, salado: 3.8, pesado: 4.2, crujiente: 3, temperatura: 3.8 }, 'hamburguesas', 'asado')],
  [["chili's", 'chilis', 'applebee'], R('comida americana de cadena', { salado: 3.6, pesado: 4, umami: 3.6, crujiente: 3 }, 'americana', 'frito')],
  [['aguachile'], R('camarón crudo en limón y chile', { acido: 4.7, citrico: 4.5, picante: 4, temperatura: 0.8, pesado: 1.2 }, 'mariscos', 'crudo')],
  [['ceviche'], R('pescado curtido en limón', { acido: 4.4, citrico: 4.2, crujiente: 2.5, temperatura: 1, pesado: 1.2 }, 'mariscos', 'crudo')],
  [['coctel', 'campechana'], R('mariscos en salsa coctel', { acido: 3.4, dulce: 2.4, citrico: 3.2, temperatura: 0.8 }, 'mariscos', 'crudo')],
  [['tostada'], R('tortilla frita crujiente', { crujiente: 4.4 })],
  [['camaron', 'shrimp'], R('camarón', { umami: 3.2, salado: 2.6 }, 'mariscos')],
  [['pescado', 'mero', 'atun', 'salmon', 'fish'], R('pescado', { umami: 3, pesado: 2 }, 'mariscos')],
  [['pulpo', 'callo', 'marlin'], R('mariscos', { umami: 3.4, salado: 2.8 }, 'mariscos')],
  [['steak', 'arrachera', 'asada', 'rib eye', 'ribeye', 'sirloin', 'new york', 't-bone', 'filete de res'], R('carne de res a la parrilla', { ahumado: 4, umami: 4.4, salado: 3.4, pesado: 3.8, temperatura: 4.3 }, 'carnes', 'asado')],
  [['montado'], R('carne sobre tortilla o pan con queso', { pesado: 3.8, lacteo: 3, cremoso: 2.8 })],
  [['costilla', 'bbq', 'barbecue', 'brisket', 'ahumad'], R('carne ahumada con salsa dulce', { ahumado: 4.6, dulce: 3, umami: 4, pesado: 4.2, temperatura: 4.2 }, 'carnes', 'asado')],
  [['pastor', 'adobada', 'trompo'], R('cerdo adobado al trompo', { especiado: 3.8, picante: 2.8, dulce: 2.2, ahumado: 3, umami: 3.8, temperatura: 4.2 }, 'tacos', 'asado')],
  [['birria'], R('res en caldo de chiles', { umami: 4.4, especiado: 4, picante: 2.6, pesado: 3.8, temperatura: 4.6 }, 'mexicana', 'guisado')],
  [['barbacoa'], R('carne cocida lento', { umami: 4.2, salado: 3.2, pesado: 3.6, temperatura: 4.4 }, 'mexicana', 'guisado')],
  [['carnitas', 'chicharron'], R('cerdo frito en su grasa', { salado: 3.6, umami: 3.8, pesado: 4.2, crujiente: 3.2, temperatura: 4 }, 'tacos', 'frito')],
  [['chorizo'], R('chorizo', { especiado: 3.8, salado: 3.6, pesado: 3.8, picante: 2.4 })],
  [['chile colorado'], R('carne en chile colorado', { picante: 3, especiado: 3.6, umami: 3.8, pesado: 3.6, temperatura: 4.3 }, 'burritos', 'guisado')],
  [['deshebrada', 'machaca'], R('carne deshebrada', { umami: 3.8, salado: 3.4, pesado: 3.4, temperatura: 4.2 }, 'burritos', 'guisado')],
  [['burrito'], R('tortilla de harina rellena', { pesado: 3.8, temperatura: 4.2 }, 'burritos', 'guisado')],
  [['gringa', 'quesadilla', 'queso fundido', 'quesabirria'], R('tortilla con queso derretido', { lacteo: 4.4, cremoso: 3.8, pesado: 3.8, temperatura: 4.3 }, 'tacos')],
  [['taco'], R('tacos', { temperatura: 4, umami: 3.2 }, 'tacos')],
  [['enchilada'], R('tortillas bañadas en salsa', { pesado: 3.6, temperatura: 4.2, picante: 2.2 }, 'mexicana', 'horneado')],
  [['suiza'], R('salsa verde con crema y queso', { cremoso: 4.4, lacteo: 4.2, acido: 2.2 })],
  [['mole'], R('salsa de chiles y chocolate', { dulce: 3.2, especiado: 4, amargo: 2.4, pesado: 3.8, temperatura: 4.3 }, 'mexicana', 'guisado')],
  [['pozole', 'menudo'], R('caldo de maíz o pancita con chile', { umami: 4, picante: 2.4, temperatura: 4.8, pesado: 3.4, herbal: 2.4 }, 'mexicana', 'guisado')],
  [['caldo', 'sopa', 'consome', 'soup'], R('caldo caliente', { temperatura: 4.8, umami: 3.4, salado: 3, herbal: 2.4 }, undefined, 'guisado')],
  [['chilaquiles'], R('totopos en salsa con crema y queso', { crujiente: 3.4, picante: 2.6, acido: 2.4, lacteo: 3, pesado: 3.4, temperatura: 4 }, 'mexicana', 'frito')],
  [['chile relleno'], R('chile poblano capeado con queso', { lacteo: 3.6, pesado: 4, crujiente: 2.6, temperatura: 4.2 }, 'mexicana', 'frito')],
  [['tamal', 'tamales'], R('masa de maíz cocida al vapor', { pesado: 3.6, temperatura: 4, umami: 2.8 }, 'mexicana', 'guisado')],
  [['flauta', 'taquito'], R('tacos dorados', { crujiente: 4.2, pesado: 3.2 }, 'mexicana', 'frito')],
  [['sope', 'gordita', 'huarache'], R('masa gruesa con guiso', { pesado: 3.8, temperatura: 4.2 }, 'mexicana')],
  [['torta'], R('pan relleno', { pesado: 3.8, temperatura: 3.4 }, 'mexicana')],
  [['elote', 'esquite'], R('maíz con mayonesa, queso y chile', { dulce: 2.6, cremoso: 3.2, lacteo: 3, picante: 2.4, acido: 2.2 }, 'antojitos')],
  [['nachos'], R('totopos con queso', { crujiente: 4, lacteo: 3.8, salado: 3.6, pesado: 3.6 }, 'antojitos', 'frito')],
  [['ramen'], R('caldo con fideos', { umami: 4.6, salado: 3.8, temperatura: 4.7, pesado: 3.2 }, 'japonesa', 'guisado')],
  [['empanizado', 'tempura', 'crispy', 'capeado'], R('empanizado frito', { crujiente: 4.4, pesado: 3.6 }, undefined, 'frito')],
  [['philadelphia', 'queso crema', 'cream cheese'], R('queso crema', { cremoso: 4.2, lacteo: 4 })],
  [['sushi', 'rollo', 'roll', 'nigiri', 'maki'], R('arroz con pescado o mariscos', { umami: 3.6, salado: 3, temperatura: 1.6 }, 'sushi')],
  [['yakimeshi', 'arroz frito', 'fried rice', 'chaufa'], R('arroz salteado', { umami: 3.8, salado: 3.6, pesado: 3.4, temperatura: 4.2 }, 'asiática', 'frito')],
  [['teriyaki'], R('salsa dulce de soya', { dulce: 3.4, umami: 3.8, salado: 3.4 }, 'asiática')],
  [['orange chicken', 'kung pao', 'chow mein', 'pad thai', 'lo mein'], R('salteado asiático', { dulce: 3, umami: 3.8, salado: 3.4, picante: 2.2, temperatura: 4.2 }, 'asiática', 'frito')],
  [['gyoza', 'dumpling', 'wonton'], R('empanadita asiática', { umami: 3.6, crujiente: 3, temperatura: 4 }, 'asiática', 'frito')],
  [['curry', 'tikka', 'masala', 'vindaloo'], R('curry especiado', { especiado: 4.6, picante: 3.6, cremoso: 3, temperatura: 4.4 }, 'india', 'guisado')],
  [['pizza'], R('pizza', { lacteo: 4, salado: 3.6, pesado: 3.8, umami: 3.6, temperatura: 4 }, 'pizza', 'horneado')],
  [['pepperoni', 'salami'], R('embutido curado', { salado: 4, especiado: 3, pesado: 3.6 })],
  [['hamburguesa', 'burger'], R('hamburguesa', { umami: 4, salado: 3.6, pesado: 4.2, temperatura: 3.8 }, 'hamburguesas', 'asado')],
  [['tocino', 'bacon'], R('tocino', { salado: 4, ahumado: 3.6, pesado: 3.6, crujiente: 3 })],
  [['papas', 'fries', 'gajo'], R('papas fritas', { crujiente: 4, salado: 3.6, pesado: 3.4 }, undefined, 'frito')],
  [['alitas', 'wings', 'boneless'], R('pollo frito en salsa', { crujiente: 3.4, picante: 3, salado: 3.6, pesado: 3.6, acido: 2 }, 'alitas', 'frito')],
  [['buffalo', 'habanero', 'diabla', 'spicy', 'picante', 'chipotle', 'macha'], R('salsa picante', { picante: 4.2, especiado: 3 })],
  [['mango habanero', 'agridulce', 'sweet and sour'], R('salsa dulce y picante', { dulce: 3.6, picante: 3.4 })],
  [['pasta', 'spaghetti', 'fettuccine', 'penne', 'lasagna', 'lasana'], R('pasta', { pesado: 3.6, temperatura: 4.2, umami: 3 }, 'italiana', 'guisado')],
  [['alfredo', 'carbonara', 'cuatro quesos', 'cremosa', 'crema'], R('salsa cremosa', { cremoso: 4.4, lacteo: 4, pesado: 3.8 })],
  [['ensalada', 'salad', 'bowl', 'poke'], R('vegetales frescos', { herbal: 3.8, pesado: 1, temperatura: 1.2, crujiente: 3 }, 'saludable', 'crudo')],
  [['wrap'], R('tortilla enrollada fría', { herbal: 2.6, pesado: 2.4, temperatura: 2 }, 'saludable')],
  [['pollo', 'chicken'], R('pollo', { umami: 3, salado: 2.6 })],
  [['hotcake', 'pancake', 'waffle', 'french toast', 'pan frances'], R('desayuno dulce', { dulce: 4.2, lacteo: 2.6, pesado: 3.2, temperatura: 3.6 }, 'desayunos', 'horneado')],
  [['croissant', 'pan dulce', 'concha', 'bisquet'], R('pan horneado', { crujiente: 3, dulce: 2.6, lacteo: 2.6 }, 'cafetería', 'horneado')],
  [['cheesecake', 'pastel', 'cake', 'brownie', 'galleta', 'cookie', 'dona', 'donut', 'churro', 'flan', 'pay de', 'postre', 'helado', 'nieve', 'ice cream'], R('postre', { dulce: 4.6, lacteo: 3.4, cremoso: 3.4, pesado: 3 }, 'postres', 'horneado')],
  [['malteada', 'frappe', 'milkshake', 'smoothie licuado'], R('bebida fría dulce', { dulce: 4.2, lacteo: 4, cremoso: 3.6, temperatura: 0.4 }, 'bebidas')],
  [['latte', 'capuchino', 'cappuccino', 'americano', 'cafe', 'coffee', 'espresso', 'mocha'], R('café', { amargo: 3.6, temperatura: 4.2, lacteo: 2 }, 'cafetería')],
  [['limonada', 'naranjada', 'jamaica', 'horchata', 'agua de'], R('agua fresca', { dulce: 3.4, citrico: 2.4, temperatura: 0.6 }, 'bebidas')],
  [['limon', 'lima', 'citric'], R('limón', { acido: 3.6, citrico: 4 })],
  [['ajo', 'garlic'], R('ajo', { umami: 3.2, herbal: 2 })],
  [['cilantro', 'hierbas', 'pesto', 'albahaca'], R('hierbas frescas', { herbal: 4 })],
];

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export function saborLocal(nombre: string): { flavor: FlavorVector; cocina: string; tecnica: Technique; lleva: string[]; reconocido: boolean } {
  const n = ` ${norm(nombre)} `;
  const hits = DICCIONARIO.filter(([keys]) => keys.some((k) => n.includes(norm(k))));
  const flavor = fill({});
  for (const [, r] of hits) for (const [ax, v] of Object.entries(r.f) as [keyof FlavorVector, number][]) flavor[ax] = Math.max(flavor[ax], v);
  return {
    flavor,
    cocina: hits.find(([, r]) => r.cocina)?.[1].cocina ?? 'otra',
    tecnica: hits.find(([, r]) => r.tecnica)?.[1].tecnica ?? 'otro',
    lleva: [...new Set(hits.map(([, r]) => r.lleva))].slice(0, 3),
    reconocido: hits.length > 0,
  };
}

export function dishLocal(id: string, nombre: string, extra: Partial<Dish> = {}): Dish {
  const s = saborLocal(nombre);
  return { id, name: nombre, cuisine: s.cocina, technique: s.tecnica, flavor: s.flavor, interpretacion: s.reconocido ? s.lleva.join(', ') : undefined, ...extra };
}
