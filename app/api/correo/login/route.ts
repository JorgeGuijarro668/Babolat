// "Conectar con Gmail": manda a Google con permiso de solo lectura.
import { NextResponse } from 'next/server';
import { authUrl } from '@/lib/correo/gmail';

export async function GET() {
  if (!process.env.GOOGLE_CLIENT_ID) return NextResponse.json({ error: 'Falta GOOGLE_CLIENT_ID en .env.local' }, { status: 500 });
  const state = crypto.randomUUID();
  const res = NextResponse.redirect(authUrl(state));
  res.cookies.set('correo_state', state, { httpOnly: true, sameSite: 'lax', maxAge: 600, path: '/' });
  return res;
}
