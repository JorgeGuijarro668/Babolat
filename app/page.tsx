'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { TarjetaPaladar } from '@/components/TarjetaPaladar';
import { ReciboLectura } from '@/components/ReciboLectura';
import { MapaCercano } from '@/components/MapaCercano';
import {
  type AnalisisRespuesta,
  VENUE_COORD,
  distanciaKm,
  guardarSesionPaladar,
  leerSesionPaladar,
} from '@/components/paladar-helpers';

export default function HomePage() {
  const [res, setRes] = useState<AnalisisRespuesta | null>(null);
  const [cargando, setCargando] = useState('');
  const [arrastrando, setArrastrando] = useState(false);
  const [seleccionadoId, setSeleccionadoId] = useState<string | null>(null);
  const [mostrarCaptura, setMostrarCaptura] = useState(true);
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
      setSeleccionadoId(previo.matches[0]?.restaurantId ?? null);
      setMostrarCaptura(false);
    }
  }, []);

  async function leerCorreo() {
    setCargando('Leyendo recibos de comida en tu correo y descifrando platillos con la SI…');
    try {
      const r = await fetch('/api/correo/recibos');
      const data = (await r.json()) as AnalisisRespuesta;
      setRes(data);
      if (data.perfil) {
        guardarSesionPaladar(data);
        setSeleccionadoId(data.matches[0]?.restaurantId ?? null);
        setMostrarCaptura(false);
      }
    } catch {
      setRes({
        dishes: [],
        perfil: undefined as never,
        restaurantes: [],
        matches: [],
        error: 'No se pudo conectar con el lector de recibos.',
      });
    } finally {
      setCargando('');
    }
  }

  async function subirArchivos(files: FileList | null) {
    const fd = new FormData();
    const lista = Array.from(files ?? []);
    lista.forEach((f) => fd.append('imagenes', f));
    setCargando(
      files && lista.length > 0
        ? `Descifrando ${lista.length} archivo${lista.length > 1 ? 's' : ''} con la SI y cruzando con tu zona…`
        : 'Calculando tarjeta de paladar, radio cercano e impacto en cocinas…',
    );
    try {
      const r = await fetch(files && lista.length > 0 ? '/api/si/paladar' : '/api/si/paladar?ejemplo=1', {
        method: 'POST',
        body: fd,
      });
      const data = (await r.json()) as AnalisisRespuesta;
      setRes(data);
      if (data.perfil) {
        guardarSesionPaladar(data);
        setSeleccionadoId(data.matches[0]?.restaurantId ?? null);
        setMostrarCaptura(false);
      }
    } catch {
      setRes({
        dishes: [],
        perfil: undefined as never,
        restaurantes: [],
        matches: [],
        error: 'Ocurrió un problema al analizar tus recibos.',
      });
    } finally {
      setCargando('');
    }
  }

  const buscarLugar = (id: string) => res?.restaurantes.find((r) => r.id === id);
  const sinTi = res?.insight ? buscarLugar(res.insight.restaurantId) : undefined;
  const destinoDuenoHref = sinTi
    ? `/r/${sinTi.id}?sumar=1`
    : res?.matches[0]
      ? `/r/${res.matches[0].restaurantId}?sumar=1`
      : '/r/sint-1';

  return (
    <div className="po-shell">
      <header className="po-topbar">
        <div className="po-topbar-inner">
          <div className="po-brand">
            <span className="po-brand-dot" />
            <span>Paladar Oculto</span>
            <span className="po-brand-tag">SI en la calle</span>
          </div>

          <nav className="po-sides" aria-label="Cambiar de lado">
            <span className="po-side-pill activo">1 · Persona (Comunidad)</span>
            <Link href={destinoDuenoHref} className="po-side-pill">
              2 · Restaurante (Dueño) →
            </Link>
          </nav>
        </div>
      </header>

      <main className="po-container">
        {/* Captura completa o barra compacta si ya hay resultado */}
        {!res?.perfil || mostrarCaptura ? (
          <section className="po-hero">
            <div>
              <div className="po-eyebrow">PLATAFORMA DE DOS LADOS · CHIHUAHUA</div>
              <h1 className="po-h1">Tu forma de comer ya dice lo que buscas.</h1>
              <p className="po-lead">
                La SI lee tus recibos reales, revela el patrón oculto de tu gusto, te lleva a{' '}
                <strong>un platillo concreto cerca de ti</strong> y le dice a la cocina de tu calle{' '}
                <strong>qué cambiar hoy</strong>.
              </p>
            </div>

            <div className="po-rule-trio">
              <span className="po-rule-chip">
                <strong>Una frase:</strong> lo que realmente repites
              </span>
              <span className="po-rule-chip">
                <strong>Un lugar:</strong> platillo exacto en tu radio
              </span>
              <span className="po-rule-chip">
                <strong>Un cambio:</strong> demanda viva para el dueño
              </span>
            </div>

            <div className="po-intake-grid">
              {/* Opción 1: Gmail solo lectura */}
              <div className="po-intake-card destacado">
                <div style={{ display: 'grid', gap: 6 }}>
                  <div className="po-eyebrow" style={{ color: 'var(--green)' }}>
                    RECOMENDADO · CERO FRICCIÓN
                  </div>
                  <h2 style={{ margin: 0, fontSize: '1.22rem', fontFamily: 'var(--font-serif)' }}>
                    Conecta tus recibos de correo
                  </h2>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-soft)', lineHeight: 1.5 }}>
                    Solo lectura sobre recibos de Uber Eats, Rappi y DiDi Food. Extrae platillos, descuentos y gasto real;
                    nunca guarda tus correos.
                  </p>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <a href="/api/correo/login" className="po-btn po-btn-primary" style={{ flex: 1 }}>
                    Conectar con Gmail →
                  </a>
                </div>
              </div>

              {/* Opción 2: Subir capturas / .eml + Ejemplo */}
              <div
                className={`po-dropzone ${arrastrando ? 'arrastrando' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setArrastrando(true);
                }}
                onDragLeave={() => setArrastrando(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setArrastrando(false);
                  if (e.dataTransfer.files?.length) void subirArchivos(e.dataTransfer.files);
                }}
                onClick={() => inputRef.current?.click()}
              >
                <div style={{ display: 'grid', gap: 6 }}>
                  <div className="po-eyebrow" style={{ color: 'var(--ink-soft)' }}>
                    CAPTURAS O ARCHIVOS .EML
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '1.02rem' }}>
                    Sube 3 capturas de pedidos o fotos de comida
                  </div>
                  <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-soft)' }}>
                    Acepta imágenes, `.eml` o `.html`. Se procesan en memoria y se descartan al instante.
                  </p>
                </div>

                <input
                  ref={inputRef}
                  type="file"
                  accept="image/*,.eml,.html,.txt"
                  multiple
                  style={{ display: 'none' }}
                  onChange={(e) => void subirArchivos(e.target.files)}
                />

                <div
                  style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    className="po-btn po-btn-secondary"
                    onClick={() => inputRef.current?.click()}
                    disabled={!!cargando}
                    style={{ flex: 1 }}
                  >
                    Elegir archivos
                  </button>
                  <button
                    type="button"
                    className="po-btn po-btn-ghost"
                    onClick={() => void subirArchivos(null)}
                    disabled={!!cargando}
                  >
                    Probar ejemplo
                  </button>
                </div>
              </div>
            </div>

            {res?.perfil && (
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="po-btn po-btn-ghost"
                  onClick={() => setMostrarCaptura(false)}
                >
                  Ocultar panel de carga ↑
                </button>
              </div>
            )}
          </section>
        ) : (
          <section className="po-hero po-hero-compact">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <span className="po-eyebrow">PERFIL ACTIVO</span>
              <strong style={{ fontSize: '1rem' }}>{res.perfil.archetype}</strong>
              <span style={{ fontSize: '0.84rem', color: 'var(--ink-soft)' }}>
                · {res.dishes.length} platillos leídos
                {res.ejemplo ? ' (datos de ejemplo)' : ''}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="po-btn po-btn-ghost"
                onClick={() => setMostrarCaptura(true)}
              >
                Analizar otros recibos
              </button>
              <Link href={destinoDuenoHref} className="po-btn po-btn-dark" style={{ padding: '8px 16px', minHeight: 38, fontSize: '0.84rem' }}>
                Ver lado del dueño (+1) →
              </Link>
            </div>
          </section>
        )}

        {/* Estado de carga */}
        {cargando && (
          <div className="po-loading" role="status">
            <div className="po-spinner" />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>{cargando}</div>
              <div style={{ fontSize: '0.82rem', color: '#bfb4a8', marginTop: 2 }}>
                Extrayendo vector de 15 dimensiones de sabor e impulsores de gasto…
              </div>
            </div>
          </div>
        )}

        {/* Error si ocurre */}
        {res?.error && (
          <div
            style={{
              padding: '14px 18px',
              borderRadius: 12,
              background: '#fde8e8',
              border: '1px solid #f5b5b5',
              color: '#9b1c1c',
              fontSize: '0.9rem',
              fontWeight: 600,
            }}
          >
            Aviso: {res.error}
          </div>
        )}

        {/* RESULTADOS EN 3 PASOS CLAROS */}
        {res?.perfil && (
          <>
            {/* PASO 1: UNA FRASE */}
            <section>
              <div className="po-step-header">
                <div>
                  <div className="po-step-num">PASO 01 · UNA FRASE</div>
                  <h2 className="po-step-title">Quién eres cuando pides comida</h2>
                </div>
              </div>

              <div className="po-palate-grid">
                <TarjetaPaladar
                  perfil={res.perfil}
                  totalPlatillos={res.dishes.length}
                  totalRecibos={res.recibos?.length}
                  esEjemplo={res.ejemplo}
                />
                <ReciboLectura dishes={res.dishes} />
              </div>
            </section>

            {/* PASO 2: UN LUGAR */}
            <section>
              <div className="po-step-header">
                <div>
                  <div className="po-step-num">PASO 02 · UN LUGAR</div>
                  <h2 className="po-step-title">A dónde caminar hoy y qué platillo pedir</h2>
                </div>
                <span style={{ fontSize: '0.84rem', color: 'var(--ink-soft)' }}>
                  Ponderado por afinidad de sabor, impulsores y cercanía real
                </span>
              </div>

              <div className="po-places-layout">
                <div className="po-matches-stack">
                  {res.matches.map((m, idx) => {
                    const r = buscarLugar(m.restaurantId);
                    if (!r) return null;
                    const platillo = r.menu?.find((d) => d.id === m.recommendedDishId) ?? r.menu?.[0];
                    const km = distanciaKm(VENUE_COORD.lat, VENUE_COORD.lng, r.lat, r.lng);
                    const esPrincipal = idx === 0;
                    const esSeleccionado = seleccionadoId === r.id;

                    return (
                      <article
                        key={m.restaurantId}
                        className={`po-match-card ${esPrincipal ? 'principal' : ''} ${esSeleccionado ? 'seleccionado' : ''}`}
                        onMouseEnter={() => setSeleccionadoId(r.id)}
                        onClick={() => setSeleccionadoId(r.id)}
                      >
                        <div className="po-match-top">
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                              <span className="po-rank-badge">
                                {esPrincipal ? '★ #1 TU LUGAR HOY' : `#${idx + 1} OPCIÓN CERCANA`}
                              </span>
                              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--ink-soft)', fontWeight: 600 }}>
                                {km.toFixed(1)} km · {r.cuisine}
                              </span>
                            </div>
                            <h3 style={{ margin: '8px 0 0', fontSize: esPrincipal ? '1.45rem' : '1.2rem', fontFamily: 'var(--font-serif)' }}>
                              {r.name}
                            </h3>
                          </div>

                          <div className="po-score-pill">{m.score}% afín</div>
                        </div>

                        {platillo && (
                          <div className="po-dish-callout">
                            <div>
                              <div className="po-dish-callout-label">Platillo exacto para ti</div>
                              <div className="po-dish-callout-title">{platillo.name}</div>
                            </div>
                            {platillo.priceMXN ? (
                              <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, fontSize: '1.08rem', color: 'var(--ink)' }}>
                                ${platillo.priceMXN}
                              </div>
                            ) : null}
                          </div>
                        )}

                        <ul className="po-reasons">
                          {m.reasons.map((razon) => (
                            <li key={razon}>{razon}</li>
                          ))}
                        </ul>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--line)', paddingTop: 10 }}>
                          <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                            {r.synthetic ? 'Datos semilla de demo' : 'Lugar verificado en Chihuahua'}
                          </span>
                          <Link
                            href={`/r/${r.id}?sumar=1`}
                            onClick={(e) => e.stopPropagation()}
                            style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--accent)' }}
                          >
                            Ver ficha del dueño →
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>

                <MapaCercano
                  matches={res.matches}
                  restaurantes={res.restaurantes}
                  sinTiId={res.insight?.restaurantId}
                  seleccionadoId={seleccionadoId}
                  onSelect={(id) => setSeleccionadoId(id)}
                />
              </div>
            </section>

            {/* PASO 3: EL PUENTE AL LADO DEL DUEÑO (+1 EN VIVO) */}
            {res.insight && sinTi && (
              <section>
                <div className="po-step-header">
                  <div>
                    <div className="po-step-num">PASO 03 · EL CICLO DE DOS LADOS</div>
                    <h2 className="po-step-title">Tu paladar acaba de mover una cocina cercana</h2>
                  </div>
                </div>

                <div className="po-bridge-card">
                  <div style={{ display: 'grid', gap: 14 }}>
                    <div className="po-eyebrow" style={{ color: '#5ce096' }}>
                      ● SEÑAL AGREGADA EN TIEMPO REAL · LADO DEL DUEÑO
                    </div>
                    <h3 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.5rem, 3vw, 2.05rem)', lineHeight: 1.12 }}>
                      {sinTi.name} está cerca de ti, pero hoy te pierde.
                    </h3>
                    <p style={{ margin: 0, color: '#d8cfc5', fontSize: '0.96rem', lineHeight: 1.55 }}>
                      Al unirte a la comunidad, la SI recalcula la demanda insatisfecha de su calle y le propone{' '}
                      <strong style={{ color: '#ffffff' }}>un solo cambio accionable</strong> en su menú:
                    </p>
                    <div
                      style={{
                        padding: '12px 16px',
                        borderRadius: 12,
                        background: 'rgba(255,255,255,0.07)',
                        borderLeft: '3px solid #5ce096',
                        fontSize: '0.94rem',
                        color: '#ffffff',
                      }}
                    >
                      <strong>{res.insight.despues.cambio.titulo}.</strong>{' '}
                      <span style={{ color: '#cfc5ba' }}>{res.insight.despues.cambio.porque}</span>
                    </div>
                    <div style={{ marginTop: 4 }}>
                      <Link href={`/r/${sinTi.id}?sumar=1`} className="po-btn po-btn-primary">
                        Cambiar al lado del dueño y ver el +1 en vivo →
                      </Link>
                    </div>
                  </div>

                  <div className="po-counter-preview">
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#bfb4a8' }}>
                      Personas como tú ({res.insight.comoTu.arquetipo}) sin opción ahí
                    </div>
                    <div className="po-counter-nums">
                      <span className="po-num-old">{res.insight.comoTu.antes}</span>
                      <span className="po-num-arrow">→</span>
                      <span className="po-num-new">{res.insight.comoTu.despues}</span>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: '#5ce096', fontWeight: 700 }}>
                      +1 tu voto silencioso acaba de contar
                    </div>
                  </div>
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
