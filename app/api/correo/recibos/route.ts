// GET → busca recibos de comida en tu Gmail, la SI los descifra y devuelve el análisis completo.
// ?solo=lista devuelve solo qué correos se leerían (para mostrarlos antes de procesar).
// En desarrollo guarda los platillos en data/privado/ (ignorado por git) para iterar sin volver a llamar a Gmail ni a la SI.
import { NextResponse, type NextRequest } from 'next/server';
import { mkdir, writeFile } from 'node:fs/promises';
import { buscarRecibos } from '@/lib/correo/gmail';
import { dishesFromRecibos } from '@/lib/si/vision';
import { analizar } from '@/lib/analizar';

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
    if (!process.env.SI_API_KEY) return NextResponse.json({ error: 'Falta SI_API_KEY', recibos: lista }, { status: 500 });

    const dishes = await dishesFromRecibos(recibos);
    if (process.env.NODE_ENV === 'development') {
      await mkdir('data/privado', { recursive: true });
      await writeFile(`data/privado/platillos-${Date.now()}.json`, JSON.stringify({ recibos: lista, dishes }, null, 2));
    }
    return NextResponse.json({ ...analizar(`correo-${Date.now()}`, dishes), recibos: lista, ejemplo: false });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
