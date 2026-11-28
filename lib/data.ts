// Acceso a los datos de demo (commiteados). Carril A puede cambiar el origen sin tocar a quien los usa.
import type { Restaurant, CommunityProfile, Dish } from './types';
import restaurantes from '../data/restaurantes.json';
import comunidad from '../data/comunidad.json';
import { fill } from './flavor';

export const VENUE = { lat: 28.6353, lng: -106.0889 };
export const getRestaurantes = () => restaurantes as unknown as Restaurant[];
export const getRestaurante = (id: string) => getRestaurantes().find((r) => r.id === id);
export const getComunidad = () => comunidad as unknown as CommunityProfile[];

// Pedidos de ejemplo cuando no hay SI_API_KEY o el usuario pulsa "Ver ejemplo".
export const ejemploPlatillos: Dish[] = [
  { id: 'e1', name: 'Aguachile verde', cuisine: 'mariscos', priceMXN: 210, pagadoMXN: 158, descuentoMXN: 52, technique: 'crudo', flavor: fill({ acido: 4.7, citrico: 4.5, picante: 3.8, crujiente: 2.6, temperatura: 1, pesado: 1.2 }) },
  { id: 'e2', name: 'Tostada de atún', cuisine: 'mariscos', priceMXN: 120, technique: 'crudo', flavor: fill({ acido: 3.8, citrico: 3.6, crujiente: 4.4, umami: 3.4, temperatura: 1.2, pesado: 1.4 }) },
  { id: 'e3', name: 'Aguachile verde', cuisine: 'mariscos', priceMXN: 210, pagadoMXN: 158, descuentoMXN: 52, technique: 'crudo', flavor: fill({ acido: 4.7, citrico: 4.5, picante: 3.8, crujiente: 2.6, temperatura: 1, pesado: 1.2 }) },
  { id: 'e4', name: 'Tacos de pescado', cuisine: 'tacos', priceMXN: 95, pagadoMXN: 95, descuentoMXN: 0, technique: 'frito', flavor: fill({ crujiente: 4.2, citrico: 3, acido: 2.8, pesado: 2.6, temperatura: 3.4 }) },
  { id: 'e5', name: 'Ramen picante', cuisine: 'japonesa', priceMXN: 205, pagadoMXN: 154, descuentoMXN: 51, technique: 'guisado', flavor: fill({ umami: 4.5, picante: 4.2, temperatura: 4.6, pesado: 3.4, especiado: 3.2 }) },
  { id: 'e6', name: 'Ensalada thai', cuisine: 'saludable', priceMXN: 150, pagadoMXN: 150, descuentoMXN: 0, technique: 'crudo', flavor: fill({ acido: 3.6, citrico: 4, herbal: 4, crujiente: 3.4, picante: 2.6, pesado: 0.8, temperatura: 1 }) },
];
