// Único punto de contacto con el proveedor del modelo SI. Cambiar de proveedor = cambiar solo este archivo.
// Hoy: API de Messages de Anthropic (SI_API_KEY, SI_MODEL).
export type SIImage = { mediaType: string; base64: string };

export async function siJSON(prompt: string, images: SIImage[] = [], maxTokens = 4000): Promise<unknown> {
  const key = process.env.SI_API_KEY;
  if (!key) throw new Error('Falta SI_API_KEY');
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model: process.env.SI_MODEL || 'claude-sonnet-5-5',
      max_tokens: maxTokens,
      messages: [{
        role: 'user',
        content: [
          ...images.map((i) => ({ type: 'image', source: { type: 'base64', media_type: i.mediaType, data: i.base64 } })),
          { type: 'text', text: prompt + '\n\nResponde SOLO con JSON válido, sin texto extra ni bloques de código.' },
        ],
      }],
    }),
  });
  if (!res.ok) throw new Error(`SI ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = (await res.json()) as { content: { type: string; text?: string }[] };
  const text = data.content.filter((c) => c.type === 'text').map((c) => c.text).join('');
  const start = text.search(/[[{]/);
  const end = Math.max(text.lastIndexOf('}'), text.lastIndexOf(']'));
  return JSON.parse(text.slice(start, end + 1));
}
