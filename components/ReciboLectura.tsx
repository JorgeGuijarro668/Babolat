'use client';

import { useState } from 'react';
import type { Dish } from '@/lib/types';
import { obtenerTresRasgos } from './paladar-helpers';

type Props = {
  dishes: Dish[];
};

export function ReciboLectura({ dishes }: Props) {
  const [verTodos, setVerTodos] = useState(false);
  const limite = 5;
  const visibles = verTodos ? dishes : dishes.slice(0, limite);
  const ahorroTotal = dishes.reduce((acc, d) => acc + (d.descuentoMXN ?? 0), 0);

  return (
    <aside className="po-receipt-card">
      <div className="po-receipt-header">
        <div>
          <div className="po-eyebrow" style={{ fontSize: '0.7rem' }}>
            LECTOR SI DE RECIBOS
          </div>
          <h3 style={{ margin: '4px 0 0', fontSize: '1.12rem', fontWeight: 700 }}>
            Cómo leyó la SI tus pedidos
          </h3>
        </div>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.76rem',
            padding: '4px 9px',
            borderRadius: 999,
            background: 'var(--bg-subtle)',
            color: 'var(--ink-soft)',
            fontWeight: 700,
          }}
        >
          {dishes.length} ítems
        </span>
      </div>

      {ahorroTotal > 0 && (
        <div
          style={{
            padding: '9px 12px',
            borderRadius: 10,
            background: 'var(--green-soft)',
            color: 'var(--green)',
            fontSize: '0.82rem',
            fontWeight: 600,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span>Promociones detectadas en recibos</span>
          <strong style={{ fontFamily: 'var(--font-mono)' }}>−${Math.round(ahorroTotal)} MXN</strong>
        </div>
      )}

      <ul className="po-dish-list">
        {visibles.map((d) => {
          const topDos = obtenerTresRasgos(d.flavor).slice(0, 2);
          const precioMostrar = d.pagadoMXN ?? d.priceMXN;
          const tieneDescuento = (d.descuentoMXN ?? 0) > 0;

          return (
            <li key={d.id} className="po-dish-item">
              <div className="po-dish-top">
                <span className="po-dish-name">{d.name}</span>
                {precioMostrar !== undefined && (
                  <span className="po-dish-price">
                    {tieneDescuento && d.priceMXN && d.priceMXN !== precioMostrar ? (
                      <s style={{ color: 'var(--ink-muted)', marginRight: 5 }}>${d.priceMXN}</s>
                    ) : null}
                    ${precioMostrar}
                    {tieneDescuento ? <span className="po-dish-promo">−${d.descuentoMXN}</span> : null}
                  </span>
                )}
              </div>

              {d.interpretacion ? (
                <div className="po-dish-interp">
                  <span>→</span>
                  <span>{d.interpretacion}</span>
                </div>
              ) : null}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 2 }}>
                <span
                  style={{
                    fontSize: '0.72rem',
                    padding: '2px 7px',
                    borderRadius: 6,
                    background: 'var(--bg-subtle)',
                    color: 'var(--ink-soft)',
                    fontWeight: 600,
                    textTransform: 'capitalize',
                  }}
                >
                  {d.cuisine} · {d.technique}
                </span>
                {topDos.map((t) => (
                  <span
                    key={t.key}
                    style={{
                      fontSize: '0.72rem',
                      padding: '2px 7px',
                      borderRadius: 6,
                      background: 'var(--accent-soft)',
                      color: 'var(--accent)',
                      fontWeight: 600,
                    }}
                  >
                    {t.label} {t.valor.toFixed(1)}
                  </span>
                ))}
              </div>
            </li>
          );
        })}
      </ul>

      {dishes.length > limite && (
        <button
          type="button"
          className="po-btn po-btn-ghost"
          onClick={() => setVerTodos((v) => !v)}
          style={{ width: '100%' }}
        >
          {verTodos ? 'Mostrar menos' : `Ver los ${dishes.length - limite} platillos restantes`}
        </button>
      )}
    </aside>
  );
}
