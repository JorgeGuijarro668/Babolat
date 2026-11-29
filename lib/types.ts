// Contrato compartido entre carriles. Cambios: avisa a los otros dos.
// Escalas 0–5 salvo que se indique.

export type FlavorVector = {
  dulce: number; salado: number; acido: number; amargo: number; umami: number; picante: number;
  crujiente: number; cremoso: number; pesado: number; // 0 ligero, 5 pesado
  temperatura: number; // 0 frío, 5 caliente
  citrico: number; ahumado: number; herbal: number; especiado: number; lacteo: number;
};

export type Technique = 'crudo' | 'frito' | 'asado' | 'guisado' | 'horneado' | 'otro';

export type Dish = {
  id: string;
  name: string;
  restaurantId?: string;
  cuisine: string; // "mariscos", "tacos", "sushi"...
  priceMXN?: number; // precio de lista del producto
  pagadoMXN?: number; // lo que realmente pagó por ese producto (recibo)
  descuentoMXN?: number; // promoción aplicada, si la hubo
  technique: Technique;
  protein?: string; // "camarón", "res"...
  base?: string; // "maíz", "arroz"...
  flavor: FlavorVector; // lo llena la SI
  interpretacion?: string; // cómo la SI descifró el nombre: "carne a la plancha, queso, papas"
  fecha?: string; // si se ve en la captura
};

export type Visit = {
  // un pedido o una foto con ubicación
  id: string;
  source: 'captura' | 'foto';
  at: string; // ISO
  lat?: number; lng?: number;
  restaurantId?: string;
  dishIds: string[];
  totalMXN?: number;
  distanceKm?: number;
};

export type DecisionDrivers = {
  // peso 0–1 de cada impulsor, suman ~1
  sabor: number; precio: number; distancia: number; rapidez: number; ambiente: number; novedad: number;
  promocion: number; // cuánto pesan las promociones en lo que pide
};

export type TasteProfile = {
  personId: string;
  archetype: string; // gusto dominante en palabras ("ácido y cítrico"). NO mostrar como etiqueta de la persona
  paleta?: { eje: keyof FlavorVector; label: string; valor: number }[]; // su paleta de sabor, de mayor a menor
  flavor: FlavorVector; // promedio ponderado
  byCuisine: Record<string, { flavor: FlavorVector; deltaVsCuisine: Partial<FlavorVector>; count: number }>;
  drivers: DecisionDrivers;
  insights: string[]; // frases cortas para la tarjeta
  painPoints?: PersonPainPoint[];
};

export type RestaurantValue = {
  // por qué la gente elige este lugar, sacado de reseñas y menú
  sabor: number; precio: number; porcion: number; rapidez: number; ambiente: number; servicio: number; consistencia: number;
};

export type Restaurant = {
  id: string; // Google place_id
  name: string;
  lat: number; lng: number;
  cuisine: string;
  priceLevel?: number; // 0–4 de Places
  flavor: FlavorVector; // promedio del menú
  value: RestaurantValue;
  valueEvidence: { aspect: keyof RestaurantValue; quote: string; positive?: boolean }[]; // citas de reseñas
  menu?: Dish[]; // platillos con vector de sabor
  synthetic?: boolean; // true = datos sintéticos de demo, se reemplazan con Places
};

export type Match = {
  personId: string;
  restaurantId: string;
  score: number; // 0–100
  recommendedDishId?: string;
  reasons: string[]; // "tú decides por ácido y precio; aquí lo eligen por sabor"
  tipo?: 'para-ti' | 'para-cambiar'; // para-cambiar = sal de tu rutina sin alejarte de tu gusto
  opciones?: { dishId: string; name: string; priceMXN?: number; nota: string }[]; // 3 opciones para elegir, no una orden
};

// ---- Dos lados: comunidad e insights para restaurantes ----

export type CommunityProfile = {
  // lo único que se guarda de una persona: vector y arquetipo, nunca imágenes
  personId: string;
  archetype: string;
  flavor: FlavorVector;
  drivers: DecisionDrivers;
  lat?: number; lng?: number; // zona aproximada
  synthetic?: boolean; // perfiles sembrados para el demo
};

export type PersonPainPoint = {
  // lo que le falla a la persona al comer hoy
  titulo: string; // "Pagas de más por porciones que no terminas"
  evidencia: string; // "4 de 9 pedidos fueron combos grandes"
};

export type RestaurantChange = {
  titulo: string; // "Agrega un aguachile a $120"
  porque: string; // "nada en tu menú pasa de 2/5 en ácido"
  personasQueLoPiden: number; // conteo en la comunidad cercana
  porcentajeComunidad: number; // 0–100
  significado?: string; // qué quiere decir ese sabor en palabras de cocina: "limón, tomatillo, vinagre, frutas cítricas"
  ejemplos?: string[]; // 3 platillos concretos que podría hacer SU cocina, con precio
  accion?: string; // el paso concreto: "Ponlo 2 semanas como especial y cuenta cuántos lo piden"
};

export type RestaurantInsight = {
  restaurantId: string;
  teEligenPor: { aspect: keyof RestaurantValue; quote: string }[]; // fortalezas con cita
  teDejanPor: { aspect: keyof RestaurantValue; quote: string }[]; // pain points con cita
  demandaNoAtendida: { archetype: string; personas: number; porcentaje: number; falta: Partial<FlavorVector> }[];
  cambio: RestaurantChange; // UNO solo, el de más impacto
  comunidadTotal: number; // perfiles considerados
  zona: ZonaInsight; // su ecosistema geográfico
};

export type ZonaInsight = {
  radioKm: number;
  competidores: { id: string; name: string; km: number; cuisine: string }[];
  ranking: { aspect: keyof RestaurantValue; posicion: number; de: number; lider: string }[]; // 1 = líder de la zona
  huecos: { archetype: string; personas: number }[]; // paladares que NADIE en la zona atiende
};
