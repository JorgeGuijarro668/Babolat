'use client';

import type { FlavorVector } from '@/lib/types';
import { COLOR_SABOR, PALABRA_SABOR, type PerfilConPaleta, fraseHumanaPaladar } from './paladar-helpers';

type Props = {
  perfil: PerfilConPaleta;
};

const TEXTO_CLARO: Partial<Record<keyof FlavorVector, boolean>> = {
  cremoso: false,
  lacteo: false,
  citrico: false,
};

export function TarjetaPaladar({ perfil }: Props) {
  const paleta =
    perfil.paleta && perfil.paleta.length > 0
      ? perfil.paleta
      : (['acido', 'citrico', 'picante', 'crujiente', 'umami', 'herbal'] as (keyof FlavorVector)[])
          .map((eje) => ({ eje, label: PALABRA_SABOR[eje], valor: perfil.flavor[eje] }))
          .sort((a, b) => b.valor - a.valor);

  const maxVal = Math.max(1, ...paleta.map((p) => p.valor));
  const primero = paleta[0]?.label ?? 'intenso';
  const segundo = paleta[1]?.label ?? 'fresco';
  const frase = fraseHumanaPaladar(perfil);
  const usaPromos = perfil.drivers.promocion >= 0.1;

  return (
    <article className="ed-card">
      <p className="ed-kicker">Tu paleta de sabor</p>
      <h2 className="ed-display" style={{ marginBottom: 10 }}>
        Te tira lo <em>{primero}</em> y <em>{segundo}</em>.
      </h2>

      {/* Círculos orgánicos cuyo tamaño refleja cuánto repites cada nota, sin cifras */}
      <div className="ed-bubbles" aria-label="Formas proporcionales de los sabores que más pides">
        {paleta.map((item, idx) => {
          const proporcion = Math.max(0.35, item.valor / maxVal);
          const diametro = Math.round(62 + proporcion * 54);
          const bg = COLOR_SABOR[item.eje] ?? '#C6843E';
          const textoBlanco = TEXTO_CLARO[item.eje] !== false;

          return (
            <div
              key={item.eje}
              className="ed-bubble"
              style={{
                width: diametro,
                height: diametro,
                background: bg,
                color: textoBlanco ? '#FFFDFA' : '#191614',
                fontSize: idx < 2 ? '0.95rem' : '0.82rem',
              }}
            >
              {item.label}
            </div>
          );
        })}
      </div>

      <p className="ed-sub" style={{ color: 'var(--ink)', fontSize: '1.06rem' }}>
        {frase}
        {usaPromos ? ' Sueles cazar buenas promociones cuando pides.' : ''}
      </p>

      <p className="ed-footnote" style={{ marginTop: 20 }}>
        Leímos tus recibos con SI y descartamos el original.
      </p>
    </article>
  );
}
