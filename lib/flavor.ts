// Utilidades del vector de sabor. Lógica pura, sin red.
import type { FlavorVector } from './types';

export const AXES = ['dulce','salado','acido','amargo','umami','picante','crujiente','cremoso','pesado','temperatura','citrico','ahumado','herbal','especiado','lacteo'] as const satisfies readonly (keyof FlavorVector)[];

export const AXIS_LABEL: Record<keyof FlavorVector, string> = {
  dulce: 'dulce', salado: 'salado', acido: 'ácido', amargo: 'amargo', umami: 'umami', picante: 'picante',
  crujiente: 'crujiente', cremoso: 'cremoso', pesado: 'contundente', temperatura: 'caliente', citrico: 'cítrico',
  ahumado: 'ahumado', herbal: 'herbal', especiado: 'especiado', lacteo: 'lácteo',
};

export const zero = (): FlavorVector => Object.fromEntries(AXES.map((a) => [a, 0])) as FlavorVector;
export const fill = (o: Partial<FlavorVector>, base = 1): FlavorVector => ({ ...Object.fromEntries(AXES.map((a) => [a, base])), ...o }) as FlavorVector;

export function weightedMean(items: { v: FlavorVector; w: number }[]): FlavorVector {
  const out = zero();
  const tw = items.reduce((s, i) => s + i.w, 0) || 1;
  for (const { v, w } of items) for (const a of AXES) out[a] += (v[a] * w) / tw;
  for (const a of AXES) out[a] = Math.round(out[a] * 10) / 10;
  return out;
}

export function cosine(x: FlavorVector, y: FlavorVector): number {
  let d = 0, nx = 0, ny = 0;
  for (const a of AXES) { d += x[a] * y[a]; nx += x[a] ** 2; ny += y[a] ** 2; }
  return nx && ny ? d / Math.sqrt(nx * ny) : 0;
}

// Similitud que castiga diferencias absolutas (cosine solo ve forma). 0–1.
export function affinity(x: FlavorVector, y: FlavorVector): number {
  let dist = 0;
  for (const a of AXES) dist += (x[a] - y[a]) ** 2;
  const euclid = 1 - Math.sqrt(dist) / Math.sqrt(AXES.length * 25);
  return 0.5 * cosine(x, y) + 0.5 * euclid;
}

export function topAxes(v: FlavorVector, n = 3, exclude: (keyof FlavorVector)[] = ['temperatura', 'salado']) {
  return AXES.filter((a) => !exclude.includes(a)).sort((a, b) => v[b] - v[a]).slice(0, n);
}

export function delta(x: FlavorVector, y: FlavorVector): Partial<FlavorVector> {
  const out: Partial<FlavorVector> = {};
  for (const a of AXES) { const d = Math.round((x[a] - y[a]) * 10) / 10; if (Math.abs(d) >= 0.8) out[a] = d; }
  return out;
}

export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const r = (x: number) => (x * Math.PI) / 180, R = 6371;
  const a = Math.sin(r(lat2 - lat1) / 2) ** 2 + Math.cos(r(lat1)) * Math.cos(r(lat2)) * Math.sin(r(lng2 - lng1) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
