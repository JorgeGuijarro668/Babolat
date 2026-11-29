'use client';

import { useState } from 'react';

export function PedirAcceso({ compacto = false }: { compacto?: boolean }) {
  const [abierto, setAbierto] = useState(!compacto);
  const [correo, setCorreo] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [respuesta, setRespuesta] = useState<{ texto: string; esError: boolean } | null>(null);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (!correo.trim()) return;
    setEnviando(true);
    setRespuesta(null);
    try {
      const r = await fetch('/api/acceso', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo: correo.trim() }),
      });
      const data = (await r.json()) as {
        ok?: boolean;
        mensaje?: string;
        yaEstaba?: boolean;
        error?: string;
      };
      if (!r.ok || data.error) {
        setRespuesta({
          texto: data.error ?? 'No pudimos registrar tu correo ahora.',
          esError: true,
        });
      } else if (data.yaEstaba) {
        setRespuesta({
          texto: 'Ya estaba registrado. Te avisamos en ~2 min; luego toca Conectar con Gmail.',
          esError: false,
        });
      } else {
        setRespuesta({
          texto: 'Te avisamos en ~2 min; luego toca Conectar con Gmail.',
          esError: false,
        });
        setCorreo('');
      }
    } catch {
      setRespuesta({ texto: 'No pudimos enviar la solicitud en este momento.', esError: true });
    } finally {
      setEnviando(false);
    }
  }

  if (!abierto) {
    return (
      <button type="button" className="ed-link-muted" onClick={() => setAbierto(true)}>
        ¿No tienes acceso? Escribe tu correo
      </button>
    );
  }

  return (
    <form
      onSubmit={(e) => void enviar(e)}
      style={{
        display: 'grid',
        gap: 8,
        width: '100%',
      }}
    >
      <label
        htmlFor="pedir-acceso-correo"
        style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--ink)' }}
      >
        ¿No tienes acceso? Escribe tu correo
      </label>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <input
          id="pedir-acceso-correo"
          type="email"
          required
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          placeholder="tu.correo@gmail.com"
          style={{
            flex: '1 1 200px',
            minHeight: 44,
            padding: '10px 14px',
            borderRadius: 999,
            border: '1px solid var(--rule)',
            background: '#ffffff',
            color: 'var(--ink)',
            fontFamily: 'inherit',
            fontSize: '0.94rem',
            outline: 'none',
          }}
        />
        <button
          type="submit"
          disabled={enviando}
          style={{
            minHeight: 44,
            padding: '10px 18px',
            borderRadius: 999,
            border: '1px solid var(--ink)',
            background: 'var(--ink)',
            color: '#fffdfa',
            fontWeight: 600,
            fontSize: '0.9rem',
            whiteSpace: 'nowrap',
          }}
        >
          {enviando ? 'Enviando…' : 'Pedir acceso'}
        </button>
      </div>

      {respuesta && (
        <p
          style={{
            margin: 0,
            fontSize: '0.86rem',
            color: respuesta.esError ? 'var(--chile)' : 'var(--ink)',
          }}
        >
          {respuesta.texto}
        </p>
      )}
    </form>
  );
}
