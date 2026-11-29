'use client';

import { useState } from 'react';

export function PedirAcceso() {
  const [abierto, setAbierto] = useState(false);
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
        setRespuesta({ texto: data.error ?? 'No pudimos registrar tu solicitud ahora.', esError: true });
      } else if (data.yaEstaba) {
        setRespuesta({
          texto: 'Ese correo ya está en la lista. Prueba conectar tu Gmail en un momento.',
          esError: false,
        });
      } else {
        setRespuesta({
          texto: data.mensaje ?? 'Listo. En unos minutos podrás conectar tu Gmail.',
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
        Pedir acceso con tu correo
      </button>
    );
  }

  return (
    <form
      onSubmit={(e) => void enviar(e)}
      style={{
        marginTop: 14,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        maxWidth: 420,
      }}
    >
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <input
          type="email"
          required
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          placeholder="tu.correo@gmail.com"
          aria-label="Tu correo de Gmail"
          style={{
            flex: '1 1 210px',
            minHeight: 42,
            padding: '9px 14px',
            borderRadius: 999,
            border: '1px solid var(--rule)',
            background: 'var(--card)',
            color: 'var(--ink)',
            fontFamily: 'inherit',
            fontSize: '0.92rem',
            outline: 'none',
          }}
        />
        <button
          type="submit"
          disabled={enviando}
          style={{
            minHeight: 42,
            padding: '9px 18px',
            borderRadius: 999,
            border: '1px solid var(--ink)',
            background: 'var(--ink)',
            color: '#fffdfa',
            fontWeight: 600,
            fontSize: '0.9rem',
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
