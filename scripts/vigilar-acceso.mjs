// Vigilante en la compu de Diego: cada 60 s trae la rama paladar y avisa de correos nuevos en acceso/solicitudes.txt.
// Por cada línea "pendiente" escribe una entrada en docs/buzon.md para chatgpt (Codex), que la da de alta como
// usuario de prueba en Google Auth Platform y luego cambia "pendiente" por "listo" en el archivo y hace push.
// Uso: node scripts/vigilar-acceso.mjs
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, appendFileSync } from 'node:fs';

const avisados = new Set();
const hora = () => new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Chihuahua' });

function vuelta() {
  try { execSync('git pull --rebase --autostash -q origin paladar', { stdio: 'ignore' }); } catch {}
  if (!existsSync('acceso/solicitudes.txt')) return;
  for (const l of readFileSync('acceso/solicitudes.txt', 'utf8').split('\n')) {
    const [, correo, estado] = l.trim().split(' ');
    if (!correo || estado !== 'pendiente' || avisados.has(correo)) continue;
    avisados.add(correo);
    appendFileSync('docs/buzon.md', `- [ ] ${hora()} → chatgpt · ACCESO: agrega ${correo} como usuario de prueba (Google Cloud → paladar-oculto → Google Auth Platform → Público → Usuarios de prueba). Luego en acceso/solicitudes.txt cambia "pendiente" por "listo" en su línea, commit y push.\n`);
    console.log(`[${hora()}] nueva solicitud: ${correo}`);
  }
}

vuelta();
setInterval(vuelta, 60_000);
