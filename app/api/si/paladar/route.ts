// Lado persona. POST imágenes o correos (.eml/.html) → platillos descifrados + perfil + top 3 + restaurante "sin ti".
// Correos se leen SIN API. Imágenes solo con proveedor SI. Sin archivos o con ?ejemplo=1 usa pedidos de ejemplo.
import { NextResponse } from 'next/server';
import { dishesFromImages } from '@/lib/si/vision';
import { htmlATexto } from '@/lib/correo/gmail';
import { productosDeRecibo } from '@/lib/correo/recibo';
import { siDisponible } from '@/lib/si/client';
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
  if (!forzarEjemplo && files.length) {
    try {
      const esTexto = (f: File) => /\.(eml|html?|txt)$/i.test(f.name) || f.type.startsWith('text/') || f.type === 'message/rfc822';
      // Correos: sin API
      const textos = await Promise.all(files.filter(esTexto).slice(0, 40).map(async (f) => htmlATexto(await f.text())));
      const locales = textos.flatMap((t, i) => productosDeRecibo(t, undefined, undefined, `f${i + 1}`));
      // Imágenes: solo con proveedor SI (respaldo)
      const imgs = files.filter((f) => !esTexto(f)).slice(0, 10);
      let deImagen: Dish[] = [];
      if (imgs.length && siDisponible()) {
        const images = await Promise.all(imgs.map(async (f) => ({ mediaType: f.type || 'image/jpeg', base64: Buffer.from(await f.arrayBuffer()).toString('base64') })));
        deImagen = await dishesFromImages(images);
      } else if (imgs.length) {
        error = 'Las capturas necesitan el respaldo SI; usa Gmail o archivos de correo.';
      }
      if (locales.length + deImagen.length) {
        dishes = [...locales, ...deImagen];
        ejemplo = false;
      }
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    }
  }

  return NextResponse.json({ ...analizar(ejemplo ? 'ejemplo' : `p-${Date.now()}`, dishes), ejemplo, error });
}
