'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { FlavorVector } from '@/lib/types';
import {
  type AnalisisRespuesta,
  COLOR_SABOR,
  PALABRA_SABOR,
  VENUE_COORD,
  distanciaKm,
  guardarSesionPaladar,
  leerSesionPaladar,
  tiempoCaminando,
} from '@/components/paladar-helpers';

const TEXTO_CLARO: Partial<Record<keyof FlavorVector, boolean>> = {
  cremoso: false,
  lacteo: false,
  citrico: false,
};

export default function TicketPaladarPage() {
  const [res, setRes] = useState<AnalisisRespuesta | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [copiado, setCopiado] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let cancelado = false;

    async function cargar() {
      const previo = leerSesionPaladar();
      if (previo?.perfil) {
        if (!cancelado) {
          setRes(previo);
          setCargando(false);
        }
        return;
      }

      try {
        const r = await fetch('/api/si/paladar?ejemplo=1', {
          method: 'POST',
          body: new FormData(),
        });
        const data = (await r.json()) as AnalisisRespuesta;
        if (cancelado) return;
        if (data.perfil) {
          guardarSesionPaladar(data);
          setRes(data);
        } else {
          setError(data.error ?? 'No pudimos armar tu ticket ahora.');
        }
      } catch {
        if (!cancelado) setError('No pudimos cargar tu ticket ahora.');
      } finally {
        if (!cancelado) setCargando(false);
      }
    }

    void cargar();
    return () => {
      cancelado = true;
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const paletaBase = res?.perfil
    ? res.perfil.paleta && res.perfil.paleta.length > 0
      ? res.perfil.paleta
      : (['acido', 'citrico', 'picante', 'crujiente', 'umami', 'herbal'] as (keyof FlavorVector)[])
          .map((eje) => ({ eje, label: PALABRA_SABOR[eje], valor: res.perfil.flavor[eje] }))
          .sort((a, b) => b.valor - a.valor)
    : [];

  const paleta = paletaBase.slice(0, 6);
  const maxVal = Math.max(1, ...paleta.map((p) => p.valor));
  const primero = paleta[0]?.label ?? 'intenso';
  const segundo = paleta[1]?.label ?? 'fresco';

  const buscarLugar = (restaurantId: string) => res?.restaurantes.find((r) => r.id === restaurantId);

  const mejorMatch = res?.matches.find((m) => m.tipo !== 'para-cambiar') ?? res?.matches[0];
  const mejorLugar = mejorMatch ? buscarLugar(mejorMatch.restaurantId) : undefined;
  const mejorPlatillo =
    mejorLugar?.menu?.find((d) => d.id === mejorMatch?.recommendedDishId) ?? mejorLugar?.menu?.[0];
  const mejorDist = mejorLugar
    ? distanciaKm(VENUE_COORD.lat, VENUE_COORD.lng, mejorLugar.lat, mejorLugar.lng)
    : 0;

  const cambiarMatch = res?.matches.find((m) => m.tipo === 'para-cambiar');
  const cambiarLugar = cambiarMatch ? buscarLugar(cambiarMatch.restaurantId) : undefined;
  const cambiarPlatillo =
    cambiarLugar?.menu?.find((d) => d.id === cambiarMatch?.recommendedDishId) ?? cambiarLugar?.menu?.[0];
  const cambiarDist = cambiarLugar
    ? distanciaKm(VENUE_COORD.lat, VENUE_COORD.lng, cambiarLugar.lat, cambiarLugar.lng)
    : 0;

  async function compartir() {
    if (typeof window === 'undefined') return;
    const recomendacion =
      mejorPlatillo && mejorLugar
        ? `${mejorPlatillo.name} en ${mejorLugar.name}`
        : mejorLugar?.name ?? 'un lugar cerca';
    const texto = `Te tira lo ${primero} y ${segundo}. Tu platillo hoy: ${recomendacion}.`;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'Mi Paladar Oculto',
          text: texto,
          url: window.location.origin,
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiado(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiado(false);
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      // Silencioso si el navegador bloquea el portapapeles
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--paper)',
      }}
    >
      <div
        style={{
          maxWidth: 400,
          margin: '0 auto',
          padding: '18px 18px 56px',
        }}
      >
        <header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 18,
          }}
        >
          <Link href="/" className="ed-nav-link">
            ← Volver
          </Link>
          <button
            type="button"
            className="ed-link-btn"
            onClick={() => void compartir()}
            disabled={!res?.perfil}
          >
            {copiado ? 'Enlace copiado' : 'Compartir'}
          </button>
        </header>

        {cargando && <div className="ed-loading">Imprimiendo tu ticket…</div>}

        {error && !cargando && (
          <div className="ed-card">
            <p className="ed-sub" style={{ color: 'var(--ink)' }}>
              {error}
            </p>
          </div>
        )}

        {res?.perfil && !cargando && (
          <article
            style={{
              minHeight: 580,
              background: 'var(--card)',
              border: '1px solid var(--rule)',
              borderRadius: 22,
              padding: '30px 24px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 22,
            }}
          >
            <div>
              <p className="ed-kicker" style={{ marginBottom: 10 }}>
                Paladar Oculto · Chihuahua
              </p>
              <h1
                className="ed-display"
                style={{
                  fontSize: 'clamp(1.85rem, 6.5vw, 2.35rem)',
                  marginBottom: 0,
                }}
              >
                Te tira lo <em>{primero}</em> y <em>{segundo}</em>.
              </h1>
            </div>

            <div
              className="ed-bubbles"
              style={{ gap: 10, padding: '8px 0' }}
              aria-label="Formas proporcionales de los sabores que más pides"
            >
              {paleta.map((item, idx) => {
                const proporcion = Math.max(0.35, item.valor / maxVal);
                const diametro = Math.round(52 + proporcion * 44);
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
                      fontSize: idx < 2 ? '0.9rem' : '0.78rem',
                    }}
                  >
                    {item.label}
                  </div>
                );
              })}
            </div>

            <div>
              {mejorLugar && (
                <div
                  style={{
                    borderTop: '1px solid var(--rule)',
                    paddingTop: 16,
                  }}
                >
                  <p className="ed-kicker" style={{ marginBottom: 8 }}>
                    Para elegir hoy
                  </p>
                  <p
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '1.35rem',
                      lineHeight: 1.2,
                      letterSpacing: '-0.015em',
                      margin: 0,
                      color: 'var(--ink)',
                    }}
                  >
                    <em style={{ fontStyle: 'italic', color: 'var(--chile)' }}>
                      {mejorLugar.name}
                    </em>
                  </p>
                  <p
                    style={{
                      margin: '5px 0 0',
                      fontSize: '0.86rem',
                      color: 'var(--muted)',
                    }}
                  >
                    {(mejorMatch?.opciones && mejorMatch.opciones.length > 0
                      ? mejorMatch.opciones.slice(0, 2).map((o) => o.name).join(' · ')
                      : mejorPlatillo?.name) ? (
                      <>
                        {mejorMatch?.opciones && mejorMatch.opciones.length > 0
                          ? mejorMatch.opciones.slice(0, 2).map((o) => o.name).join(' · ')
                          : mejorPlatillo?.name}{' '}
                        ·{' '}
                      </>
                    ) : null}
                    {tiempoCaminando(mejorDist)}
                  </p>
                </div>
              )}

              {cambiarMatch && cambiarLugar && (
                <div
                  style={{
                    borderTop: '1px solid var(--rule)',
                    paddingTop: 14,
                    marginTop: 14,
                  }}
                >
                  <p className="ed-kicker" style={{ marginBottom: 6 }}>
                    Para salir de rutina
                  </p>
                  <p
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '1.15rem',
                      lineHeight: 1.24,
                      letterSpacing: '-0.01em',
                      margin: 0,
                      color: 'var(--ink)',
                    }}
                  >
                    {cambiarPlatillo
                      ? `${cambiarPlatillo.name} en ${cambiarLugar.name}`
                      : cambiarLugar.name}
                  </p>
                  <p
                    style={{
                      margin: '4px 0 0',
                      fontSize: '0.84rem',
                      color: 'var(--muted)',
                    }}
                  >
                    {tiempoCaminando(cambiarDist)}
                  </p>
                </div>
              )}

              <footer
                style={{
                  borderTop: '1px dashed var(--rule)',
                  paddingTop: 14,
                  marginTop: 18,
                  fontSize: '0.78rem',
                  letterSpacing: '0.04em',
                  color: 'var(--muted)',
                }}
              >
                paladar-oculto.vercel.app
              </footer>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
