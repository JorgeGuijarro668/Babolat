// POST { correo } → pide acceso de Gmail para alguien que no es usuario de prueba de Google (p. ej. un juez).
// Agrega una línea a acceso/solicitudes.txt en la rama paladar vía la API de GitHub. En la compu de Diego,
// un vigilante (scripts/vigilar-acceso.mjs) detecta la línea y Codex la da de alta en Google Auth Platform.
// Requiere en Vercel: GITHUB_TOKEN (contents: write sobre el repo), GITHUB_REPO=JorgeGuijarro668/Babolat, GITHUB_BRANCH=paladar.
import { NextResponse } from 'next/server';

const RUTA = 'acceso/solicitudes.txt';

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { correo?: string };
  const correo = (body.correo ?? '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) || correo.length > 120) {
    return NextResponse.json({ error: 'Escribe un correo de Google válido' }, { status: 400 });
  }
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO || 'JorgeGuijarro668/Babolat';
  const rama = process.env.GITHUB_BRANCH || 'paladar';
  if (!token) return NextResponse.json({ error: 'Las solicitudes de acceso no están activas todavía' }, { status: 503 });

  const api = `https://api.github.com/repos/${repo}/contents/${RUTA}`;
  const h = { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'user-agent': 'paladar-oculto' };
  for (let intento = 0; intento < 3; intento++) {
    const actual = await fetch(`${api}?ref=${rama}`, { headers: h, cache: 'no-store' });
    let sha: string | undefined;
    let texto = '';
    if (actual.ok) {
      const j = (await actual.json()) as { sha: string; content: string };
      sha = j.sha;
      texto = Buffer.from(j.content, 'base64').toString('utf8');
    } else if (actual.status !== 404) {
      return NextResponse.json({ error: `GitHub ${actual.status}` }, { status: 502 });
    }
    if (texto.split('\n').some((l) => l.split(' ')[1] === correo)) return NextResponse.json({ ok: true, yaEstaba: true });
    texto += `${new Date().toISOString()} ${correo} pendiente\n`;
    const put = await fetch(api, {
      method: 'PUT',
      headers: { ...h, 'content-type': 'application/json' },
      body: JSON.stringify({ message: 'Solicitud de acceso a Gmail', content: Buffer.from(texto).toString('base64'), branch: rama, sha }),
    });
    if (put.ok) return NextResponse.json({ ok: true, mensaje: 'Listo. En unos minutos podrás conectar tu Gmail.' });
    if (put.status !== 409 && put.status !== 422) return NextResponse.json({ error: `GitHub ${put.status}` }, { status: 502 });
  }
  return NextResponse.json({ error: 'Intenta de nuevo en un momento' }, { status: 503 });
}
