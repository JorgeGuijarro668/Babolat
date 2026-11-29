// Recibo de correo (Uber Eats, Rappi, DiDi) → productos con precio pagado y descuento, SIN API.
// Busca líneas "1 x Producto $189.00"; si el correo no trae productos (caso real de Uber Eats), usa el pedido completo:
// lugar, total pagado y ahorro por promociones. El sabor sale del nombre del lugar (lib/sabor-local.ts).
import type { Dish } from '../types';
import { dishLocal } from '../sabor-local';

const NO_PRODUCTO = /(subtotal|total|env[ií]o|tarifa|propina|servicio|impuesto|iva|cargo|delivery|fee|tip|tax|pagaste|cobr|saldo|cr[eé]dito|uber one|membres|apple pay|google pay|visa|mastercard|amex|american express|tarjeta|card|efectivo|cash|payment|••)/i;
const DESCUENTO = /(promoci|descuento|oferta|cup[oó]n|ahorr|discount|promo|off\b)/i;
const PRECIO = /-?\s*(?:MX)?\$\s*-?\s*([\d.,]+)/;

const num = (s: string) => {
  const t = s.replace(/\s/g, '');
  const limpio = /,\d{2}$/.test(t) && !/\.\d{2}$/.test(t) ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, '');
  return Number(limpio);
};

export function restauranteDelAsunto(asunto: string): string | undefined {
  const m = asunto.match(/\b(?:con|with|from)\s+(.+?)\s*(?:$|[-–|·])/i) ?? asunto.match(/\bde\s+(?!uber|rappi|didi)(.+?)\s*(?:$|[-–|·])/i);
  return m?.[1]?.trim() || undefined;
}

export function productosDeRecibo(texto: string, fecha?: string, restaurante?: string, prefijo = 'r'): Dish[] {
  const lineas = texto.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const items: { nombre: string; cant: number; precio: number }[] = [];
  let descuento = 0;
  for (const l of lineas) {
    const p = l.match(PRECIO);
    if (!p) continue;
    const monto = num(p[1]);
    if (!isFinite(monto) || monto <= 0 || monto > 5000) continue;
    if (DESCUENTO.test(l) || /-\s*(?:MX)?\$|\$\s*-/.test(l)) { if (DESCUENTO.test(l)) descuento += monto; continue; }
    if (NO_PRODUCTO.test(l)) continue;
    const nombre = l.replace(PRECIO, '').replace(/^\s*(\d+)\s*[x×]?\s+/i, '').replace(/[•·|]+/g, ' ').trim();
    const cant = Number(l.match(/^\s*(\d+)\s*[x×]?\s+/i)?.[1] ?? 1);
    if (nombre.length < 3 || nombre.length > 80 || /^\d+$/.test(nombre)) continue;
    items.push({ nombre, cant: Math.min(cant, 10), precio: monto });
  }
  if (!items.length) {
    // Formato real de Uber Eats por correo: "Here's your receipt for <lugar>." + "Total MX$185.55" + "MX$83.68 Uber One savings and other promotions applied"
    const lugar = texto.match(/receipt for (.+?)\.\s*(?:\n|$)/i)?.[1] ?? texto.match(/recibo (?:de|para) (.+?)\.\s*(?:\n|$)/i)?.[1] ?? restaurante;
    const total = texto.match(/Total\s*(?:MX)?\$\s*([\d.,]+)/i)?.[1];
    if (!lugar || !total) return [];
    const ahorro = texto.match(/(?:MX)?\$\s*([\d.,]+)\s*\n?\s*[^\n]*(?:savings|promotions applied|ahorro|promoci)/i)?.[1];
    const limpio = lugar.replace(/\s*\([^)]*\)\s*$/, '').trim();
    const pagado = Math.round(num(total));
    const desc = ahorro ? Math.round(num(ahorro)) : 0;
    return [dishLocal(`${prefijo}-1`, limpio, { priceMXN: pagado + desc, pagadoMXN: pagado, descuentoMXN: desc, fecha, restaurantId: limpio })];
  }
  const bruto = items.reduce((s, i) => s + i.precio, 0) || 1;
  return items.map((it, i) => {
    const desc = Math.round((descuento * it.precio) / bruto);
    return dishLocal(`${prefijo}-${i + 1}`, it.nombre, {
      priceMXN: Math.round(it.precio / it.cant),
      pagadoMXN: Math.round((it.precio - desc) / it.cant),
      descuentoMXN: desc ? Math.round(desc / it.cant) : 0,
      fecha,
      restaurantId: restaurante,
    });
  });
}
