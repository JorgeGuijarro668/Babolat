'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { TarjetaPaladar } from '@/components/TarjetaPaladar';
import { ReciboLectura } from '@/components/ReciboLectura';
import { MapaCercano } from '@/components/MapaCercano';
import { PedirAcceso } from '@/components/PedirAcceso';
import {
  type AnalisisRespuesta,
  VENUE_COORD,
  distanciaKm,
  guardarSesionPaladar,
  leerSesionPaladar,
  limpiarCita,
  tiempoCaminando,
  tresRasgosHumanos,
} from '@/components/paladar-helpers';

export default function HomePage() {
  const [res, setRes] = useState<AnalisisRespuesta | null>(null);
  const [cargando, setCargando] = useState('');
  const [mostrarInicio, setMostrarInicio] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('correo') === '1') {
      window.history.replaceState({}, '', '/');
      void leerCorreo();
      return;
    }
    const previo = leerSesionPaladar();
    if (previo?.perfil) {
      setRes(previo);
    }
  }, []);

  async function leerCorreo() {
    setCargando('Leyendo tus recibos de comida…');
    try {
      const r = await fetch('/api/correo/recibos');
      const data = (await r.json()) as AnalisisRespuesta;
      setRes(data);
      if (data.perfil) {
        guardarSesionPaladar(data);
        setMostrarInicio(false);
      }
    } catch {
      setRes({
        dishes: [],
        perfil: undefined as never,
        restaurantes: [],
        matches: [],
        error: 'No pudimos conectar con tu correo en este momento.',
      });
    } finally {
      setCargando('');
    }
  }

  async function subirArchivos(files: FileList | null) {
    const fd = new FormData();
    const lista = Array.from(files ?? []);
    lista.forEach((f) => fd.append('imagenes', f));
    setCargando('Calculando tu paleta y opciones cercanas…');
    try {
      const r = await fetch(files && lista.length > 0 ? '/api/si/paladar' : '/api/si/paladar?ejemplo=1', {
        method: 'POST',
        body: fd,
      });
      const data = (await r.json()) as AnalisisRespuesta;
      setRes(data);
      if (data.perfil) {
        guardarSesionPaladar(data);
        setMostrarInicio(false);
      }
    } catch {
      setRes({
        dishes: [],
        perfil: undefined as never,
        restaurantes: [],
        matches: [],
        error: 'No pudimos leer esos recibos. Intenta de nuevo.',
      });
    } finally {
      setCargando('');
    }
  }

  const buscarLugar = (id: string) => res?.restaurantes.find((r) => r.id === id);
  const paraTi = (res?.matches ?? []).filter((m) => m.tipo !== 'para-cambiar');
  const mejorLugar = paraTi[0] ? buscarLugar(paraTi[0].restaurantId) : undefined;

  const paraCambiarMatch = (res?.matches ?? []).find((m) => m.tipo === 'para-cambiar');
  const cambiarLugar = paraCambiarMatch ? buscarLugar(paraCambiarMatch.restaurantId) : undefined;
  const cambiarOpciones =
    paraCambiarMatch?.opciones && paraCambiarMatch.opciones.length > 0
      ? paraCambiarMatch.opciones.slice(0, 3)
      : (cambiarLugar?.menu ?? []).slice(0, 3).map((d) => ({
          dishId: d.id,
          name: d.name,
          priceMXN: d.priceMXN,
          nota: d.cuisine,
        }));
  const cambiarKm = cambiarLugar
    ? distanciaKm(VENUE_COORD.lat, VENUE_COORD.lng, cambiarLugar.lat, cambiarLugar.lng)
    : 0;

  const sinTi = res?.insight ? buscarLugar(res.insight.restaurantId) : undefined;
  const sinTiKm = sinTi ? distanciaKm(VENUE_COORD.lat, VENUE_COORD.lng, sinTi.lat, sinTi.lng) : 0;

  const duenoHref = sinTi
    ? `/r/${sinTi.id}?sumar=1`
    : mejorLugar
      ? `/r/${mejorLugar.id}?sumar=1`
      : '/r/la-casa-restaurante';

  const rasgos = res?.perfil ? tresRasgosHumanos(res.perfil.flavor) : [];

  return (
    <div className="ed-page">
      <header className="ed-nav" style={{ padding: '18px 0 14px' }}>
        <span className="ed-wordmark">Paladar Oculto</span>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          {res?.perfil && (
            <button
              type="button"
              className="ed-nav-link"
              style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
              onClick={() => setMostrarInicio((v) => !v)}
            >
              {mostrarInicio ? 'Cerrar entrada' : 'Cambiar recibos'}
            </button>
          )}
          <Link href={duenoHref} className="ed-nav-link">
            Soy restaurante →
          </Link>
        </div>
      </header>

      <input
        ref={inputRef}
        type="file"
        accept="image/*,.eml,.html,.txt"
        multiple
        style={{ display: 'none' }}
        onChange={(e) => void subirArchivos(e.target.files)}
      />

      {/* PRIMER PANTALLAZO TIPO APP DIRECTA: un paso claro, cero texto de marketing */}
      {(!res?.perfil || mostrarInicio) && !cargando && (
        <section style={{ padding: '22px 0' }}>
          <div className="ed-card" style={{ display: 'grid', gap: 20, padding: '24px 20px' }}>
            <div style={{ display: 'grid', gap: 8 }}>
              <a href="/api/correo/login" className="ed-btn-primary" style={{ width: '100%' }}>
                1. Conecta tu Gmail (solo lectura)
              </a>
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--muted)', textAlign: 'center' }}>
                Lee solo recibos de Uber Eats, Rappi y DiDi. Nada se guarda.
              </p>
            </div>

            <div style={{ borderTop: '1px solid var(--rule)', paddingTop: 16, display: 'grid', gap: 12 }}>
              <button
                type="button"
                className="ed-btn-secondary"
                onClick={() => void subirArchivos(null)}
              >
                Probar con un ejemplo
              </button>

              <div style={{ display: 'flex', justifyContent: 'center', gap: 16, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="ed-link-muted"
                  onClick={() => inputRef.current?.click()}
                >
                  Subir recibos (.eml o capturas)
                </button>
                <PedirAcceso compacto />
              </div>
            </div>
          </div>
        </section>
      )}

      {cargando && <div className="ed-loading">{cargando}</div>}

      {res?.error && (
        <p style={{ color: 'var(--chile)', padding: '16px 0', margin: 0, fontWeight: 600 }}>{res.error}</p>
      )}

      {/* SECCIONES TIPO APP TRAS LEER */}
      {res?.perfil && !cargando && (
        <main>
          <nav className="ed-app-tabs" aria-label="Secciones de tu paladar">
            <a href="#paleta" className="ed-app-tab">
              Tu paleta
            </a>
            <a href="#cerca" className="ed-app-tab">
              Cerca de ti
            </a>
            {paraCambiarMatch && (
              <a href="#cambiar" className="ed-app-tab">
                Para cambiar
              </a>
            )}
            {sinTi && (
              <Link href={`/r/${sinTi.id}?sumar=1`} className="ed-app-tab destacado">
                Lo que mueves afuera →
              </Link>
            )}
          </nav>

          {/* SECCIÓN 1: TU PALETA */}
          <section id="paleta" className="ed-section-gap">
            <TarjetaPaladar perfil={res.perfil} />
            <ReciboLectura dishes={res.dishes} />
            <div className="ed-text-actions" style={{ marginTop: 16 }}>
              <Link href="/ticket" className="ed-link-btn">
                Ver ticket para compartir →
              </Link>
            </div>
          </section>

          {/* SECCIÓN 2: CERCA DE TI (con 3 opciones por lugar) */}
          <section id="cerca" className="ed-section-gap">
            <p className="ed-kicker">Cerca de ti · 3 opciones por lugar</p>

            <div style={{ display: 'grid', gap: 16 }}>
              {paraTi.slice(0, 3).map((m, idx) => {
                const r = buscarLugar(m.restaurantId);
                if (!r) return null;
                const km = distanciaKm(VENUE_COORD.lat, VENUE_COORD.lng, r.lat, r.lng);
                const opciones =
                  m.opciones && m.opciones.length > 0
                    ? m.opciones.slice(0, 3)
                    : (r.menu ?? []).slice(0, 3).map((d) => ({
                        dishId: d.id,
                        name: d.name,
                        priceMXN: d.priceMXN,
                        nota: d.cuisine,
                      }));

                return (
                  <article key={r.id} className="ed-place-card">
                    <div className="ed-place-head">
                      <div>
                        <h2
                          style={{
                            margin: 0,
                            fontFamily: 'var(--font-serif)',
                            fontSize: idx === 0 ? '1.65rem' : '1.35rem',
                            fontWeight: 400,
                            lineHeight: 1.15,
                          }}
                        >
                          {idx === 0 ? <em>{r.name}</em> : r.name}
                        </h2>
                        <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--muted)' }}>
                          {tiempoCaminando(km)} ·{' '}
                          {m.reasons[1]?.includes(':')
                            ? limpiarCita(m.reasons[1])
                            : `afín a lo ${rasgos.slice(0, 2).join(' y ')}`}
                        </p>
                      </div>

                      <Link href={`/r/${r.id}`} className="ed-link-muted" style={{ fontSize: '0.84rem' }}>
                        Ficha dueño →
                      </Link>
                    </div>

                    {opciones.length > 0 && (
                      <div className="ed-options-grid" style={{ marginTop: 2 }}>
                        {opciones.map((op) => (
                          <div key={op.dishId} className="ed-option-chip">
                            <div>
                              <div className="ed-option-name">{op.name}</div>
                              {op.nota && <div className="ed-option-note">{op.nota}</div>}
                            </div>
                            {op.priceMXN !== undefined && (
                              <span className="ed-option-price">${op.priceMXN}</span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>

            <MapaCercano
              matches={res.matches}
              restaurantes={res.restaurantes}
              sinTiId={res.insight?.restaurantId}
            />
          </section>

          {/* SECCIÓN 3: PARA CAMBIAR */}
          {paraCambiarMatch && cambiarLugar && (
            <section id="cambiar" className="ed-section-gap">
              <p className="ed-kicker">Para cambiar</p>
              <article className="ed-place-card">
                <div className="ed-place-head">
                  <div>
                    <h2
                      style={{
                        margin: 0,
                        fontFamily: 'var(--font-serif)',
                        fontSize: '1.45rem',
                        fontWeight: 400,
                      }}
                    >
                      <em>{cambiarLugar.name}</em>
                    </h2>
                    <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--muted)' }}>
                      {tiempoCaminando(cambiarKm)} ·{' '}
                      {paraCambiarMatch.reasons[0]?.replace(/^Para cambiar:\s*/i, '') ||
                        'sal de rutina cerca de ti'}
                    </p>
                  </div>
                  <Link href={`/r/${cambiarLugar.id}`} className="ed-link-muted" style={{ fontSize: '0.84rem' }}>
                    Ficha dueño →
                  </Link>
                </div>

                {cambiarOpciones.length > 0 && (
                  <div className="ed-options-grid" style={{ marginTop: 2 }}>
                    {cambiarOpciones.map((op) => (
                      <div key={op.dishId} className="ed-option-chip">
                        <div>
                          <div className="ed-option-name">{op.name}</div>
                          {op.nota && <div className="ed-option-note">{op.nota}</div>}
                        </div>
                        {op.priceMXN !== undefined && <span className="ed-option-price">${op.priceMXN}</span>}
                      </div>
                    ))}
                  </div>
                )}
              </article>
            </section>
          )}

          {/* SECCIÓN 4: LO QUE MUEVES AFUERA */}
          {res.insight && sinTi && (
            <section id="afuera" className="ed-section-gap">
              <p className="ed-kicker">Lo que mueves afuera</p>
              <article className="ed-place-card">
                <h2 className="ed-h2" style={{ margin: 0 }}>
                  En <em>{sinTi.name}</em> ({tiempoCaminando(sinTiKm)}) hoy no hay nada para ti.
                </h2>
                <p className="ed-sub">
                  Contigo se suma otro vecino que busca algo {res.insight.comoTu.arquetipo}. Toca para ver cómo cambia
                  la recomendación al dueño en vivo.
                </p>
                <Link href={`/r/${sinTi.id}?sumar=1`} className="ed-btn-primary" style={{ width: '100%' }}>
                  Lo que mueves afuera: abrir {sinTi.name} (+1) →
                </Link>
              </article>
            </section>
          )}
        </main>
      )}
    </div>
  );
}
