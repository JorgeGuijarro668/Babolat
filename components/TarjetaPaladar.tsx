'use client';

import type { TasteProfile } from '@/lib/types';
import { obtenerTresRasgos, obtenerImpulsoresTop } from './paladar-helpers';

type Props = {
  perfil: TasteProfile;
  totalPlatillos: number;
  totalRecibos?: number;
  esEjemplo?: boolean;
};

export function TarjetaPaladar({ perfil, totalPlatillos, totalRecibos, esEjemplo }: Props) {
  const rasgos = obtenerTresRasgos(perfil.flavor);
  const impulsores = obtenerImpulsoresTop(perfil.drivers, 4);
  const frasePrincipal = perfil.insights[0] ?? 'Tu historial revela un patrón claro de sabor.';
  const restoInsights = perfil.insights.slice(1);

  return (
    <article className="po-taste-card">
      <div>
        <div className="po-archetype-badge">
          <span>● TARJETA DE PALADAR · LEÍDA POR LA SI</span>
          {esEjemplo ? (
            <span style={{ background: 'rgba(255,255,255,0.14)', padding: '2px 8px', borderRadius: 999, color: '#fff' }}>
              DEMO
            </span>
          ) : null}
        </div>
        <h2 className="po-archetype-name">{perfil.archetype}</h2>
        <div style={{ fontSize: '0.82rem', color: '#bfb4a8', marginTop: 6 }}>
          Basado en {totalPlatillos} platillos analizados
          {totalRecibos ? ` de ${totalRecibos} recibos verificados` : ''}
        </div>
      </div>

      <div className="po-one-phrase">
        <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.09em', color: '#f4b79f', fontWeight: 700, marginBottom: 4 }}>
          La señal que no veías
        </div>
        “{frasePrincipal}.”
      </div>

      <div>
        <div style={{ fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.09em', color: '#bfb4a8', fontWeight: 700, marginBottom: 10 }}>
          Tus 3 rasgos dominantes (escala 0–5)
        </div>
        <div className="po-traits-row">
          {rasgos.map((r) => (
            <div key={r.key} className="po-trait-box">
              <div className="po-trait-top">
                <span className="po-trait-label">{r.label}</span>
                <span className="po-trait-val">{r.valor.toFixed(1)}/5</span>
              </div>
              <div className="po-bar-track">
                <div className="po-bar-fill" style={{ width: `${Math.min(100, Math.round((r.valor / 5) * 100))}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div style={{ fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.09em', color: '#bfb4a8', fontWeight: 700, marginBottom: 8 }}>
          Qué decide realmente tu compra
        </div>
        <div className="po-drivers-wrap">
          {impulsores.map((imp) => (
            <span key={imp.key} className="po-driver-chip">
              {imp.label} <strong>{imp.porcentaje}%</strong>
            </span>
          ))}
        </div>
      </div>

      {restoInsights.length > 0 && (
        <ul className="po-insight-list">
          {restoInsights.map((frase) => (
            <li key={frase}>{frase}</li>
          ))}
        </ul>
      )}

      {perfil.painPoints && perfil.painPoints.length > 0 && (
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: 12, display: 'grid', gap: 6 }}>
          {perfil.painPoints.map((pp) => (
            <div key={pp.titulo} style={{ fontSize: '0.85rem', color: '#f4b79f' }}>
              <strong>{pp.titulo}:</strong> <span style={{ color: '#d8cfc5' }}>{pp.evidencia}</span>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}
