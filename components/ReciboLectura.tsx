'use client';

import { useState } from 'react';
import type { Dish } from '@/lib/types';

type Props = {
  dishes: Dish[];
};

export function ReciboLectura({ dishes }: Props) {
  const [abierto, setAbierto] = useState(false);
  const limite = 4;
  const visibles = abierto ? dishes : dishes.slice(0, limite);
  const hayMas = dishes.length > limite;

  return (
    <div style={{ marginTop: 26 }}>
      <p className="ed-kicker" style={{ marginBottom: 8 }}>
        Lo que vimos en tus pedidos
      </p>
      <ul className="ed-menu-list">
        {visibles.map((d) => {
          const promo = (d.descuentoMXN ?? 0) > 0;
          return (
            <li key={d.id}>
              <div className="ed-menu-row">
                <span className="ed-menu-name">{d.name}</span>
                <span className="ed-menu-dots" />
                <span className="ed-menu-price">{promo ? 'con promo' : d.cuisine}</span>
              </div>
              {d.interpretacion && <div className="ed-menu-note">{d.interpretacion}</div>}
            </li>
          );
        })}
      </ul>

      {hayMas && (
        <div style={{ marginTop: 14 }}>
          <button type="button" className="ed-link-muted" onClick={() => setAbierto((v) => !v)}>
            {abierto ? 'Ver menos pedidos' : 'Ver todos tus pedidos'}
          </button>
        </div>
      )}
    </div>
  );
}
