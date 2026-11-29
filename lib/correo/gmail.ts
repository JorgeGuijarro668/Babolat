// Gmail de solo lectura vía OAuth (sin dependencias). Busca SOLO recibos de apps de comida y devuelve su texto.
// Variables: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, APP_URL (http://localhost:3000), CORREO_QUERY (opcional).
const SCOPE = 'https://www.googleapis.com/auth/gmail.readonly';
export const DEFAULT_QUERY =
  '((from:uber.com (subject:"order with Uber Eats" OR subject:"pedido con Uber Eats" OR subject:"pedido de Uber Eats")) OR (from:rappi.com subject:(pedido OR recibo)) OR (from:didiglobal.com subject:(pedido OR recibo))) newer_than:2y';

const redirectUri = () => `${process.env.APP_URL || 'http://localhost:3000'}/api/correo/callback`;

export function authUrl(state: string) {
  const p = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID ?? '',
    redirect_uri: redirectUri(),
    response_type: 'code',
    scope: SCOPE,
    access_type: 'online',
    prompt: 'consent',
    state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${p}`;
}

export async function exchangeCode(code: string): Promise<string> {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID ?? '',
      client_secret: process.env.GOOGLE_CLIENT_SECRET ?? '',
      redirect_uri: redirectUri(),
      grant_type: 'authorization_code',
    }),
  });
  if (!res.ok) throw new Error(`Google token ${res.status}: ${await res.text()}`);
  return ((await res.json()) as { access_token: string }).access_token;
}

type Part = { mimeType?: string; body?: { data?: string }; parts?: Part[] };
type Msg = { id: string; internalDate?: string; payload?: Part & { headers?: { name: string; value: string }[] } };

export type Recibo = { id: string; fecha: string; asunto: string; remitente: string; texto: string };

export async function buscarRecibos(token: string, max = 40, q = process.env.CORREO_QUERY || DEFAULT_QUERY): Promise<Recibo[]> {
  const g = async <T,>(path: string): Promise<T> => {
    const r = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/${path}`, { headers: { authorization: `Bearer ${token}` } });
    if (!r.ok) throw new Error(`Gmail ${r.status}: ${(await r.text()).slice(0, 200)}`);
    return r.json() as Promise<T>;
  };
  const list = await g<{ messages?: { id: string }[] }>(`messages?maxResults=${max}&q=${encodeURIComponent(q)}`);
  const ids = (list.messages ?? []).map((m) => m.id);
  const msgs: Msg[] = [];
  for (let i = 0; i < ids.length; i += 10) msgs.push(...(await Promise.all(ids.slice(i, i + 10).map((id) => g<Msg>(`messages/${id}?format=full`)))));
  return msgs.map((m) => {
    const h = (n: string) => m.payload?.headers?.find((x) => x.name.toLowerCase() === n)?.value ?? '';
    return {
      id: m.id,
      fecha: m.internalDate ? new Date(Number(m.internalDate)).toISOString() : '',
      asunto: h('subject'),
      remitente: h('from'),
      texto: htmlATexto(cuerpo(m.payload)),
    };
  });
}

function cuerpo(p?: Part): string {
  if (!p) return '';
  if (p.mimeType === 'text/html' && p.body?.data) return b64(p.body.data);
  const html = p.parts?.map(cuerpo).find((x) => x);
  if (html) return html;
  if (p.mimeType === 'text/plain' && p.body?.data) return b64(p.body.data);
  return '';
}
const b64 = (s: string) => Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');

export function htmlATexto(raw: string) {
  return raw
    .replace(/=\r?\n/g, '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<br\s*\/?>|<\/(p|div|tr|li|h\d)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
}
