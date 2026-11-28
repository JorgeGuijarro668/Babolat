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

export type AnalisisRespuesta = {
  dishes: Dish[];
  perfil: TasteProfile;
  restaurantes: Restaurant[];
  matches: Match[];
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

const STORAGE_KEY = 'paladar_oculto_sesion_v1';

export function guardarSesionPaladar(data: AnalisisRespuesta) {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignorar errores de cuota en modo privado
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

export const ETIQUETA_SABOR: Record<keyof FlavorVector, string> = {
  dulce: 'Dulce',
  salado: 'Salado',
  acido: 'Ácido',
  amargo: 'Amargo',
  umami: 'Umami',
  picante: 'Picante',
  crujiente: 'Crujiente',
  cremoso: 'Cremoso',
  pesado: 'Contundente',
  temperatura: 'Caliente',
  citrico: 'Cítrico',
  ahumado: 'Ahumado',
  herbal: 'Herbal',
  especiado: 'Especiado',
  lacteo: 'Lácteo',
};

export const ETIQUETA_IMPULSOR: Record<keyof DecisionDrivers, string> = {
  sabor: 'Sabor',
  precio: 'Precio',
  distancia: 'Cercanía',
  rapidez: 'Rapidez',
  ambiente: 'Ambiente',
  novedad: 'Novedad',
  promocion: 'Promociones',
};

export const ETIQUETA_ASPECTO: Record<keyof RestaurantValue, string> = {
  sabor: 'Sabor',
  precio: 'Precio',
  porcion: 'Porción',
  rapidez: 'Rapidez',
  ambiente: 'Ambiente',
  servicio: 'Servicio',
  consistencia: 'Consistencia',
};

const EJES_SABOR: (keyof FlavorVector)[] = [
  'dulce',
  'acido',
  'amargo',
  'umami',
  'picante',
  'crujiente',
  'cremoso',
  'pesado',
  'citrico',
  'ahumado',
  'herbal',
  'especiado',
  'lacteo',
];

export function obtenerTresRasgos(flavor: FlavorVector): { key: keyof FlavorVector; label: string; valor: number }[] {
  return [...EJES_SABOR]
    .sort((a, b) => flavor[b] - flavor[a])
    .slice(0, 3)
    .map((key) => ({
      key,
      label: ETIQUETA_SABOR[key],
      valor: Math.round(flavor[key] * 10) / 10,
    }));
}

export function obtenerImpulsoresTop(drivers: DecisionDrivers, n = 4) {
  return (Object.entries(drivers) as [keyof DecisionDrivers, number][])
    .filter(([, peso]) => peso >= 0.06)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([key, peso]) => ({
      key,
      label: ETIQUETA_IMPULSOR[key],
      porcentaje: Math.round(peso * 100),
    }));
}

export function distanciaKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const rad = (x: number) => (x * Math.PI) / 180;
  const R = 6371;
  const a =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
