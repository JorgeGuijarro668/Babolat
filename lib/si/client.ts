// Único punto de contacto con un proveedor de modelo SI. Es RESPALDO: el producto funciona sin él (lib/sabor-local.ts).
// Orden: Azure OpenAI (créditos de Diego) → Anthropic (SI_API_KEY) → sin proveedor.
// Azure: AZURE_OPENAI_ENDPOINT (https://<recurso>.openai.azure.com), AZURE_OPENAI_KEY, AZURE_OPENAI_DEPLOYMENT, AZURE_OPENAI_API_VERSION (opcional).
export type SIImage = { mediaType: string; base64: string };

export const siDisponible = () => !!(process.env.AZURE_OPENAI_ENDPOINT && process.env.AZURE_OPENAI_KEY && process.env.AZURE_OPENAI_DEPLOYMENT) || !!process.env.SI_API_KEY;

export async function siJSON(prompt: string, images: SIImage[] = [], maxTokens = 4000): Promise<unknown> {
  const texto = prompt + '\n\nResponde SOLO con JSON válido, sin texto extra ni bloques de código.';
  let out: string;
  if (process.env.AZURE_OPENAI_ENDPOINT && process.env.AZURE_OPENAI_KEY && process.env.AZURE_OPENAI_DEPLOYMENT) {
    const base = process.env.AZURE_OPENAI_ENDPOINT.replace(/\/$/, '');
    const ver = process.env.AZURE_OPENAI_API_VERSION || '2024-10-21';
    const res = await fetch(`${base}/openai/deployments/${process.env.AZURE_OPENAI_DEPLOYMENT}/chat/completions?api-version=${ver}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'api-key': process.env.AZURE_OPENAI_KEY },
      body: JSON.stringify({
        max_tokens: maxTokens,
        response_format: { type: 'json_object' },
        messages: [{
          role: 'user',
          content: [
            ...images.map((i) => ({ type: 'image_url', image_url: { url: `data:${i.mediaType};base64,${i.base64}` } })),
            { type: 'text', text: texto },
          ],
        }],
      }),
    });
    if (!res.ok) throw new Error(`SI Azure ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const data = (await res.json()) as { choices: { message: { content: string } }[] };
    out = data.choices[0]?.message.content ?? '';
  } else if (process.env.SI_API_KEY) {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': process.env.SI_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({
        model: process.env.SI_MODEL || 'claude-sonnet-5-5',
        max_tokens: maxTokens,
        messages: [{
          role: 'user',
          content: [
            ...images.map((i) => ({ type: 'image', source: { type: 'base64', media_type: i.mediaType, data: i.base64 } })),
            { type: 'text', text: texto },
          ],
        }],
      }),
    });
    if (!res.ok) throw new Error(`SI ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const data = (await res.json()) as { content: { type: string; text?: string }[] };
    out = data.content.filter((c) => c.type === 'text').map((c) => c.text).join('');
  } else {
    throw new Error('Sin proveedor SI configurado');
  }
  const start = out.search(/[[{]/);
  const end = Math.max(out.lastIndexOf('}'), out.lastIndexOf(']'));
  return JSON.parse(out.slice(start, end + 1));
}
