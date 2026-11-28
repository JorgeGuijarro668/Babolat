// Lado persona. POST imágenes o correos (.eml/.html) → platillos descifrados + perfil + top 3 + restaurante "sin ti".
// Sin SI_API_KEY, sin archivos o con ?ejemplo=1 usa pedidos de ejemplo (la lógica de perfil y match es la real).
import { NextResponse } from 'next/server';
import { dishesFromImages } from '@/lib/si/vision';
import { htmlATexto } from '@/lib/correo/gmail';
import { analizar } from '@/lib/analizar';
import { ejemploPlatillos } from '@/lib/data';
import type { Dish } from '@/lib/types';

export const maxDuration = 60;

export async function POST(req: Request) {
  const form = await req.formData().catch(() => new FormData());
  const files = form.getAll('imagenes').filter((f): f is File => f instanceof File);
  const forzarEjemplo = new URL(req.url).searchParams.has('ejemplo');

  let dishes: Dish[] = ejemploPlatillos;
  let ejemplo = true;
  let error: string | undefined;
  if (!forzarEjemplo && files.length && process.env.SI_API_KEY) {
    try {
      const esTexto = (f: File) => /\.(eml|html?|txt)$/i.test(f.name) || f.type.startsWith('text/') || f.type === 'message/rfc822';
      const images = await Promise.all(
        files.filter((f) => !esTexto(f)).slice(0, 10).map(async (f) => ({ mediaType: f.type || 'image/jpeg', base64: Buffer.from(await f.arrayBuffer()).toString('base64') })),
      );
      const textos = await Promise.all(files.filter(esTexto).slice(0, 20).map(async (f) => htmlATexto(await f.text())));
      dishes = await dishesFromImages(images, textos); // nada se guarda: solo queda el vector
      ejemplo = false;
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    }
  }

  return NextResponse.json({ ...analizar(ejemplo ? 'ejemplo' : `p-${Date.now()}`, dishes), ejemplo, error });
}
