// Tablero en vivo de Paladar Oculto. Sin dependencias.
// Uso: node tablero/server.mjs  →  http://localhost:4401
// Lee docs/buzon.md, docs/tareas.md, docs/bitacora.md, docs/decisiones.md, docs/ideas.md y docs/estado.md cada vez que la página pregunta (cada 5 s).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const leer = async (p) => { try { return await readFile(join(ROOT, p), 'utf8'); } catch { return ''; } };
const PORT = Number(process.env.PORT || 4401);

function buzon(md) {
  const items = [];
  for (const line of md.split('\n')) {
    const m = line.match(/^- \[([ x~!])\]\s*(\d{1,2}:\d{2})?\s*→\s*(\w+)\s*·\s*(.*)$/);
    if (m) { items.push({ estado: m[1], hora: m[2] || '', destino: m[3], texto: m[4], respuestas: [] }); continue; }
    const r = line.match(/^\s+↳\s*(\w+)\s*(\d{1,2}:\d{2})?:?\s*(.*)$/);
    if (r && items.length) items[items.length - 1].respuestas.push({ quien: r[1], hora: r[2] || '', texto: r[3] });
  }
  return items;
}
function tareas(md) {
  const out = [];
  let seccion = '';
  for (const line of md.split('\n')) {
    const h = line.match(/^##\s+(.*)/); if (h) { seccion = h[1]; continue; }
    const m = line.match(/^- \[([ x~r!])(?:\s+(\w+))?\]\s*(\w+)\s+(.*)$/);
    if (m) out.push({ seccion, estado: m[1], quien: m[2] || '', id: m[3], texto: m[4] });
  }
  return out;
}
const lineas = (md, n) => md.split('\n').filter((l) => /^\s*-\s|^\s+↳/.test(l)).slice(-n);

const server = createServer(async (req, res) => {
  if (req.url?.startsWith('/api')) {
    const [b, t, bi, d, i, e] = await Promise.all(['docs/buzon.md', 'docs/tareas.md', 'docs/bitacora.md', 'docs/decisiones.md', 'docs/ideas.md', 'docs/estado.md'].map(leer));
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
    res.end(JSON.stringify({ buzon: buzon(b), tareas: tareas(t), bitacora: lineas(bi, 25).reverse(), decisiones: lineas(d, 10).reverse(), ideas: lineas(i, 30), estado: e, ahora: new Date().toISOString() }));
    return;
  }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end(await readFile(join(ROOT, 'tablero/index.html'), 'utf8'));
});
server.listen(PORT, () => console.log(`Tablero en http://localhost:${PORT}`));
