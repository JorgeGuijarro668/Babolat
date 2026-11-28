'use client';

import Link from 'next/link';
import type { Match, Restaurant } from '@/lib/types';
import { VENUE_COORD, distanciaKm } from './paladar-helpers';

type Props = {
  matches: Match[];
  restaurantes: Restaurant[];
  sinTiId?: string;
  seleccionadoId: string | null;
  onSelect: (id: string) => void;
};

export function MapaCercano({ matches, restaurantes, sinTiId, seleccionadoId, onSelect }: Props) {
  const buscarRest = (id: string) => restaurantes.find((r) => r.id === id);

  const puntos = matches
    .map((m, idx) => {
      const r = buscarRest(m.restaurantId);
      if (!r) return null;
      const platillo = r.menu?.find((d) => d.id === m.recommendedDishId) ?? r.menu?.[0];
      return {
        id: r.id,
        nombre: r.name,
        lat: r.lat,
        lng: r.lng,
        km: distanciaKm(VENUE_COORD.lat, VENUE_COORD.lng, r.lat, r.lng),
        tipo: 'match' as const,
        orden: idx + 1,
        score: m.score,
        platillo: platillo?.name,
        precio: platillo?.priceMXN,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const sinTi = sinTiId ? buscarRest(sinTiId) : undefined;
  const puntoSinTi = sinTi
    ? {
        id: sinTi.id,
        nombre: sinTi.name,
        lat: sinTi.lat,
        lng: sinTi.lng,
        km: distanciaKm(VENUE_COORD.lat, VENUE_COORD.lng, sinTi.lat, sinTi.lng),
        tipo: 'hueco' as const,
        orden: 0,
        score: 0,
        platillo: undefined,
        precio: undefined,
      }
    : null;

  const todos = puntoSinTi ? [...puntos, puntoSinTi] : puntos;
  const maxKm = Math.max(3.2, ...todos.map((p) => p.km * 1.18));

  // Proyección plana local centrada en VENUE_COORD sobre lienzo 360x360
  const SIZE = 360;
  const CENTER = SIZE / 2;
  const RADIO_PX = 142;

  function proyectar(lat: number, lng: number) {
    const cosLat = Math.cos((VENUE_COORD.lat * Math.PI) / 180);
    const dxKm = (lng - VENUE_COORD.lng) * 111.32 * cosLat;
    const dyKm = (lat - VENUE_COORD.lat) * 110.57;
    const escala = RADIO_PX / maxKm;
    return {
      x: Math.max(26, Math.min(SIZE - 26, CENTER + dxKm * escala)),
      y: Math.max(26, Math.min(SIZE - 26, CENTER - dyKm * escala)),
    };
  }

  const anilloInteriorKm = Math.round((maxKm * 0.45) * 10) / 10;
  const anilloExteriorKm = Math.round(maxKm * 0.9 * 10) / 10;

  const activo = todos.find((p) => p.id === seleccionadoId) ?? puntos[0];

  return (
    <div className="po-map-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <div>
          <div className="po-eyebrow" style={{ fontSize: '0.68rem' }}>
            RADAR GEOGRÁFICO · CHIHUAHUA
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.98rem', marginTop: 2 }}>
            Tu radio real de decisión
          </div>
        </div>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
          N ↑
        </span>
      </div>

      <div className="po-map-canvas">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} style={{ width: '100%', height: '100%', display: 'block' }}>
          {/* Ejes sutiles */}
          <line x1={CENTER} y1={16} x2={CENTER} y2={SIZE - 16} stroke="#e3d8c8" strokeDasharray="3 4" />
          <line x1={16} y1={CENTER} x2={SIZE - 16} y2={CENTER} stroke="#e3d8c8" strokeDasharray="3 4" />

          {/* Anillos de distancia */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={RADIO_PX * 0.45}
            fill="none"
            stroke="#ded2c1"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <text x={CENTER + 6} y={CENTER - RADIO_PX * 0.45 + 12} fill="#8b7e72" fontSize="9.5" fontFamily="monospace">
            {anilloInteriorKm} km
          </text>

          <circle
            cx={CENTER}
            cy={CENTER}
            r={RADIO_PX * 0.9}
            fill="none"
            stroke="#d6c8b4"
            strokeWidth="1"
          />
          <text x={CENTER + 6} y={CENTER - RADIO_PX * 0.9 + 13} fill="#8b7e72" fontSize="9.5" fontFamily="monospace">
            {anilloExteriorKm} km
          </text>

          {/* Líneas desde el usuario al lugar seleccionado */}
          {activo && (() => {
            const pos = proyectar(activo.lat, activo.lng);
            return (
              <line
                x1={CENTER}
                y1={CENTER}
                x2={pos.x}
                y2={pos.y}
                stroke={activo.tipo === 'hueco' ? '#b4650e' : '#d94e28'}
                strokeWidth="2"
                strokeDasharray="4 3"
                opacity="0.7"
              />
            );
          })()}

          {/* Punto central: Tú (Venue) */}
          <circle cx={CENTER} cy={CENTER} r="14" fill="rgba(23, 20, 18, 0.09)" />
          <circle cx={CENTER} cy={CENTER} r="5.5" fill="#171412" stroke="#ffffff" strokeWidth="2" />
          <text
            x={CENTER}
            y={CENTER + 18}
            textAnchor="middle"
            fill="#171412"
            fontSize="10"
            fontWeight="700"
          >
            Tú
          </text>

          {/* Pines de restaurantes */}
          {todos.map((p) => {
            const pos = proyectar(p.lat, p.lng);
            const esActivo = activo?.id === p.id;
            const esHueco = p.tipo === 'hueco';
            const fill = esHueco ? '#b4650e' : p.orden === 1 ? '#d94e28' : '#1d6b42';

            return (
              <g
                key={p.id}
                onClick={() => onSelect(p.id)}
                style={{ cursor: 'pointer' }}
              >
                {esActivo && (
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r="21"
                    fill={esHueco ? 'rgba(180, 101, 14, 0.18)' : 'rgba(217, 78, 40, 0.18)'}
                  />
                )}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={esActivo ? 14 : 12}
                  fill={fill}
                  stroke="#ffffff"
                  strokeWidth="2.5"
                />
                <text
                  x={pos.x}
                  y={pos.y + 3.5}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="10"
                  fontWeight="800"
                  fontFamily="monospace"
                >
                  {esHueco ? '+1' : `#${p.orden}`}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Leyenda rápida */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, fontSize: '0.76rem', color: 'var(--ink-soft)' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <span style={{ width: 9, height: 9, borderRadius: 99, background: '#d94e28', display: 'inline-block' }} />
          #1 Tu lugar hoy
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <span style={{ width: 9, height: 9, borderRadius: 99, background: '#1d6b42', display: 'inline-block' }} />
          #2–#3 Cercanos
        </span>
        {puntoSinTi && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 9, height: 9, borderRadius: 99, background: '#b4650e', display: 'inline-block' }} />
            +1 Hueco sin atenderte
          </span>
        )}
      </div>

      {/* Detalle del pin seleccionado */}
      {activo && (
        <div
          style={{
            padding: '12px 14px',
            borderRadius: 12,
            background: activo.tipo === 'hueco' ? 'var(--amber-soft)' : 'var(--bg)',
            border: '1px solid var(--line)',
            display: 'grid',
            gap: 6,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
            <strong style={{ fontSize: '0.92rem' }}>{activo.nombre}</strong>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--ink-soft)' }}>
              {activo.km.toFixed(1)} km
            </span>
          </div>
          {activo.tipo === 'match' ? (
            <div style={{ fontSize: '0.82rem', color: 'var(--ink-soft)' }}>
              Match <strong>{activo.score}%</strong>
              {activo.platillo ? ` · Pide ${activo.platillo}${activo.precio ? ` ($${activo.precio})` : ''}` : ''}
            </div>
          ) : (
            <div style={{ fontSize: '0.82rem', color: 'var(--amber)' }}>
              Está cerca de ti, pero hoy nada en su menú cubre tu paladar.
            </div>
          )}
          <Link
            href={`/r/${activo.id}?sumar=1`}
            style={{
              fontSize: '0.8rem',
              fontWeight: 700,
              color: activo.tipo === 'hueco' ? 'var(--amber)' : 'var(--accent)',
              marginTop: 2,
            }}
          >
            Abrir vista del dueño (+1 en vivo) →
          </Link>
        </div>
      )}
    </div>
  );
}
