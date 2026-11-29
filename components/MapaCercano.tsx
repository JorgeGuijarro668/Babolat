'use client';

import type { Restaurant } from '@/lib/types';
import { type MatchConTipo, VENUE_COORD, distanciaKm } from './paladar-helpers';

type Props = {
  matches: MatchConTipo[];
  restaurantes: Restaurant[];
  sinTiId?: string;
};

export function MapaCercano({ matches, restaurantes, sinTiId }: Props) {
  const buscar = (id: string) => restaurantes.find((r) => r.id === id);
  const paraTi = matches.filter((m) => m.tipo !== 'para-cambiar');

  const puntos = paraTi
    .slice(0, 3)
    .map((m, idx) => {
      const r = buscar(m.restaurantId);
      if (!r) return null;
      return {
        id: r.id,
        nombre: r.name,
        lat: r.lat,
        lng: r.lng,
        km: distanciaKm(VENUE_COORD.lat, VENUE_COORD.lng, r.lat, r.lng),
        principal: idx === 0,
        esSinTi: false,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const sinTi = sinTiId ? buscar(sinTiId) : undefined;
  const todos = sinTi
    ? [
        ...puntos,
        {
          id: sinTi.id,
          nombre: sinTi.name,
          lat: sinTi.lat,
          lng: sinTi.lng,
          km: distanciaKm(VENUE_COORD.lat, VENUE_COORD.lng, sinTi.lat, sinTi.lng),
          principal: false,
          esSinTi: true,
        },
      ]
    : puntos;

  const maxKm = Math.max(2.2, ...todos.map((p) => p.km * 1.25));
  const W = 540;
  const H = 200;
  const CX = W / 2;
  const CY = H / 2;

  const coords = todos.map((p) => {
    const cosLat = Math.cos((VENUE_COORD.lat * Math.PI) / 180);
    const dx = (p.lng - VENUE_COORD.lng) * 111.32 * cosLat;
    const dy = (p.lat - VENUE_COORD.lat) * 110.57;
    return {
      ...p,
      x: Math.max(52, Math.min(W - 52, CX + (dx / maxKm) * (W * 0.4))),
      y: Math.max(30, Math.min(H - 28, CY - (dy / maxKm) * (H * 0.38))),
    };
  });

  for (let it = 0; it < 16; it++) {
    for (let i = 0; i < coords.length; i++) {
      for (let j = i + 1; j < coords.length; j++) {
        const dx = coords[j].x - coords[i].x;
        const dy = coords[j].y - coords[i].y;
        if (Math.abs(dx) < 86 && Math.abs(dy) < 26) {
          const pushY = (26 - Math.abs(dy)) / 2 + 2;
          const signoY = dy >= 0 ? 1 : -1;
          coords[i].y = Math.max(30, Math.min(H - 26, coords[i].y - signoY * pushY));
          coords[j].y = Math.max(30, Math.min(H - 26, coords[j].y + signoY * pushY));
        }
      }
    }
  }

  return (
    <div>
      <div className="ed-minimap">
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
          <line x1={30} y1={CY} x2={W - 30} y2={CY} stroke="#EBE4D8" strokeWidth="6" strokeLinecap="round" />
          <line x1={CX} y1={18} x2={CX} y2={H - 18} stroke="#EBE4D8" strokeWidth="6" strokeLinecap="round" />
          <line x1={CX - 120} y1={22} x2={CX + 90} y2={H - 22} stroke="#F1ECE2" strokeWidth="3" />

          {coords[0] && (
            <line
              x1={CX}
              y1={CY}
              x2={coords[0].x}
              y2={coords[0].y}
              stroke="#C8371D"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
          )}

          <circle cx={CX} cy={CY} r="6" fill="#191614" />
          <text x={CX} y={CY + 18} textAnchor="middle" fontSize="11" fill="#6E655D" fontFamily="sans-serif">
            Tú
          </text>

          {coords.map((p) => (
            <g key={p.id}>
              <circle
                cx={p.x}
                cy={p.y}
                r={p.principal ? 8 : 5.5}
                fill={p.principal ? '#C8371D' : p.esSinTi ? 'none' : '#191614'}
                stroke={p.esSinTi ? '#C8371D' : '#FFFDFA'}
                strokeWidth="2"
              />
              <text
                x={p.x}
                y={p.y - 12}
                textAnchor="middle"
                fontSize={p.principal ? '12' : '10.5'}
                fontWeight={p.principal ? '600' : '400'}
                fill={p.principal ? '#C8371D' : '#191614'}
                fontFamily="sans-serif"
              >
                {p.nombre.split(' ').slice(0, 2).join(' ')}
              </text>
            </g>
          ))}
        </svg>
      </div>

      <p className="ed-footnote" style={{ marginTop: 10 }}>
        Mapa con datos de{' '}
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
          style={{ textDecoration: 'underline' }}
        >
          OpenStreetMap
        </a>
        .
      </p>
    </div>
  );
}
