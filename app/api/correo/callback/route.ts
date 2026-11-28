// Google regresa aquí. Guardamos el token SOLO en una cookie httpOnly de una hora; no se escribe en ningún lado.
import { NextResponse, type NextRequest } from 'next/server';
import { exchangeCode } from '@/lib/correo/gmail';

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  if (!code || !state || state !== req.cookies.get('correo_state')?.value) return NextResponse.redirect(new URL('/?correo=error', url));
  const token = await exchangeCode(code);
  const res = NextResponse.redirect(new URL('/?correo=1', url));
  res.cookies.set('correo_token', token, { httpOnly: true, sameSite: 'lax', maxAge: 3600, path: '/' });
  res.cookies.delete('correo_state');
  return res;
}
