import type {
  TasteProfile,
  Restaurant,
  Match,
  Dish,
  RestaurantInsight,
  FlavorVector,
  DecisionDrivers,
  RestaurantValue,
} from '@/lib/types';

export type PerfilConPaleta = TasteProfile & {
  paleta?: { eje: keyof FlavorVector; label: string; valor: number }[];
};

export type MatchConTipo = Match & {
  tipo?: 'para-ti' | 'para-cambiar';
  opciones?: { dishId: string; name: string; priceMXN?: number; nota: string }[];
};

export type AnalisisRespuesta = {
  dishes: Dish[];
  perfil: PerfilConPaleta;
  restaurantes: Restaurant[];
  matches: MatchConTipo[];
  insight?: {
    restaurantId: string;
    antes: RestaurantInsight;
    despues: RestaurantInsight;
    comoTu: { arquetipo: string; antes: number; despues: number };
  };
  recibos?: { id: string; fecha: string; asunto: string; remitente?: string }[];
  ejemplo?: boolean;
  error?: string;
};

export const VENUE_COORD = { lat: 28.6353, lng: -106.0889 };

const STORAGE_KEY = 'paladar_oculto_sesion_v3';

export function guardarSesionPaladar(data: AnalisisRespuesta) {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignorar errores de cuota
  }
}

export function leerSesionPaladar(): AnalisisRespuesta | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AnalisisRespuesta;
  } catch {
    return null;
  }
}

export const PALABRA_SABOR: Record<keyof FlavorVector, string> = {
  dulce: 'dulce',
  salado: 'salado',
  acido: 'ácido',
  amargo: 'amargo',
  umami: 'intenso',
  picante: 'picante',
  crujiente: 'crujiente',
  cremoso: 'cremoso',
  pesado: 'llenador',
  temperatura: 'caliente',
  citrico: 'cítrico',
  ahumado: 'ahumado',
  herbal: 'fresco',
  especiado: 'especiado',
  lacteo: 'lácteo',
};

export const COLOR_SABOR: Record<keyof FlavorVector, string> = {
  acido: '#7A9A32',
  citrico: '#E09F24',
  picante: '#C8371D',
  crujiente: '#C6843E',
  ahumado: '#4E4039',
  umami: '#7D4938',
  cremoso: '#DFC9A6',
  dulce: '#BA643C',
  herbal: '#497A54',
  especiado: '#9C4B2B',
  lacteo: '#D8CEBE',
  pesado: '#6E5645',
  amargo: '#5B5349',
  salado: '#A89B8C',
  temperatura: '#B85233',
};

export const PALABRA_IMPULSOR: Record<keyof DecisionDrivers, string> = {
  sabor: 'el sabor',
  precio: 'cuidar lo que gastas',
  distancia: 'que quede cerca',
  rapidez: 'que salga rápido',
  ambiente: 'el lugar',
  novedad: 'probar cosas nuevas',
  promocion: 'las promociones',
};

export const PALABRA_ASPECTO: Record<keyof RestaurantValue, string> = {
  sabor: 'sabor',
  precio: 'precio',
  porcion: 'porciones',
  rapidez: 'rapidez',
  ambiente: 'ambiente',
  servicio: 'trato',
  consistencia: 'consistencia',
};

const EJES_VISIBLES: (keyof FlavorVector)[] = [
  'acido',
  'citrico',
  'picante',
  'crujiente',
  'ahumado',
  'umami',
  'cremoso',
  'dulce',
  'herbal',
  'especiado',
  'lacteo',
  'pesado',
];

export function tresRasgosHumanos(flavor: FlavorVector): string[] {
  return [...EJES_VISIBLES]
    .sort((a, b) => flavor[b] - flavor[a])
    .slice(0, 3)
    .map((k) => PALABRA_SABOR[k]);
}

export function fraseHumanaPaladar(perfil: TasteProfile): string {
  const [r1, r2, r3] = tresRasgosHumanos(perfil.flavor);
  const driversOrden = (Object.entries(perfil.drivers) as [keyof DecisionDrivers, number][]).sort(
    (a, b) => b[1] - a[1],
  );
  const d1 = PALABRA_IMPULSOR[driversOrden[0][0]];
  const d2 = PALABRA_IMPULSOR[driversOrden[1][0]];
  return `Casi siempre vuelves a lo ${r1}, ${r2} y ${r3}. Cuando pides, pesa más ${d1} y ${d2}.`;
}

export function limpiarCita(quote: string): string {
  return quote
    .replace(/\s*\(reseña sintética\)/gi, '')
    .replace(/\s*\(resumen de reseñas en Google Maps\)/gi, '')
    .replace(/^[“"]+|[”"]+$/g, '')
    .trim();
}

export function distanciaKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const rad = (x: number) => (x * Math.PI) / 180;
  const R = 6371;
  const a =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export function tiempoCaminando(km: number): string {
  const minPie = Math.max(2, Math.round(km * 12));
  if (minPie <= 22) return `a ${minPie} min caminando`;
  const minAuto = Math.max(5, Math.round(km * 3.2));
  return `a ${minAuto} min de aquí`;
}

export function limpiarNumerosTecnicos(texto: string): string {
  return texto
    .replace(
      /\b\d+\s+de\s+\d+\s+personas cerca son\s+[“"]([^”"\n]+)[”"]\s+y\s+/gi,
      'Muchos vecinos de tu cuadra buscan algo $1 y ',
    )
    .replace(/\b\d+\s+de\s+\d+\s+personas cerca buscan\b/gi, 'Tus vecinos cercanos buscan')
    .replace(
      /\b\d+\s+de\s+\d+\s+personas cerca son\s+([^.\n;]+?)\s+y\s+(?=nada\b|tu\b)/gi,
      'Muchos vecinos de tu cuadra buscan algo $1 y ',
    )
    .replace(
      /\b\d+\s+de\s+\d+\s+personas cerca son\s+[“"]?([^”".\n;]+)[”"]?/gi,
      'Muchos vecinos de tu cuadra buscan algo $1',
    )
    .replace(/;\s*\d+\s+de ellas no tienen opción/gi, ', y varios no tienen ninguna opción')
    .replace(/nada en tu menú pasa de [0-9.]+\/5 en /gi, 'tu carta casi no tiene nada ')
    .replace(/en [0-9.]+ km a la redonda/gi, 'en toda tu cuadra')
    .replace(/\s*(?:a\s*)?~?\$\d+(?:[.,]\d+)?/g, '')
    .trim();
}
