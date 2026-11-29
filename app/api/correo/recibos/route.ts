// GET → busca recibos de comida en tu Gmail y los lee SIN API (lib/correo/recibo.ts + lib/sabor-local.ts).
// Solo si un recibo no se pudo leer y hay proveedor SI configurado, ese recibo va al modelo como respaldo.
// ?solo=lista devuelve solo qué correos se leerían. En desarrollo guarda platillos en data/privado/ (ignorado por git).
import { NextResponse, type NextRequest } from 'next/server';
import { mkdir, writeFile } from 'node:fs/promises';
import { buscarRecibos } from '@/lib/correo/gmail';
import { productosDeRecibo, restauranteDelAsunto } from '@/lib/correo/recibo';
import { siDisponible } from '@/lib/si/client';
import { dishesFromRecibos } from '@/lib/si/vision';
import { analizar } from '@/lib/analizar';
import type { Dish } from '@/lib/types';

export const maxDuration = 60;

export async function GET(req: NextRequest) {
  const token = req.cookies.get('correo_token')?.value;
  if (!token) return NextResponse.json({ error: 'Conecta tu correo primero', login: '/api/correo/login' }, { status: 401 });
  const url = new URL(req.url);
  const max = Math.min(Number(url.searchParams.get('max') ?? 40), 100);
  try {
    const recibos = await buscarRecibos(token, max);
    const lista = recibos.map(({ id, fecha, asunto, remitente }) => ({ id, fecha, asunto, remitente }));
    if (url.searchParams.get('solo') === 'lista') return NextResponse.json({ recibos: lista });

    const dishes: Dish[] = [];
    const sinLeer: typeof recibos = [];
    const vistos = new Map<string, number>(); // un pedido puede llegar dos veces (recibo y propina): queda el más completo
    recibos.forEach((r, i) => {
      const ps = productosDeRecibo(r.texto, r.fecha, restauranteDelAsunto(r.asunto), `r${i + 1}`).filter((d) => (d.pagadoMXN ?? 999) >= 40);
      if (!ps.length) { if (!/receipt|recibo/i.test(r.texto)) sinLeer.push(r); return; }
      const clave = `${ps[0].restaurantId ?? ''}|${(r.fecha || '').slice(0, 10)}`;
      const previo = vistos.get(clave);
      if (previo !== undefined) {
        if ((dishes[previo].pagadoMXN ?? 0) < (ps[0].pagadoMXN ?? 0)) dishes[previo] = ps[0];
        return;
      }
      vistos.set(clave, dishes.length);
      dishes.push(...ps);
    });
    let respaldo = 0;
    if (sinLeer.length && siDisponible()) {
      const extra = await dishesFromRecibos(sinLeer).catch(() => []);
      respaldo = extra.length;
      dishes.push(...extra.map((d, i) => ({ ...d, id: `si-${i + 1}` })));
    }

    if (process.env.NODE_ENV === 'development') {
      await mkdir('data/privado', { recursive: true });
      await writeFile(`data/privado/platillos-${Date.now()}.json`, JSON.stringify({ recibos: lista, dishes }, null, 2));
    }
    return NextResponse.json({
      ...analizar(`correo-${Date.now()}`, dishes),
      recibos: lista,
      lectura: { local: dishes.length - respaldo, respaldoSI: respaldo, recibosSinLeer: sinLeer.length - (respaldo ? sinLeer.length : 0) },
      ejemplo: false,
    });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
