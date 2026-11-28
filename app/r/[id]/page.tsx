'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import type { Restaurant, RestaurantInsight, FlavorVector } from '@/lib/types';
import {
  type AnalisisRespuesta,
  ETIQUETA_ASPECTO,
  ETIQUETA_SABOR,
  guardarSesionPaladar,
  leerSesionPaladar,
} from '@/components/paladar-helpers';

function FichaRestauranteInner() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const id = params.id;
  const autoSumar = searchParams.get('sumar') === '1';

  const [restaurante, setRestaurante] = useState<Restaurant | null>(null);
  const [antes, setAntes] = useState<RestaurantInsight | null>(null);
  const [despues, setDespues] = useState<RestaurantInsight | null>(null);
  const [fase, setFase] = useState<'antes' | 'despues'>('antes');
  const [sesion, setSesion] = useState<AnalisisRespuesta | null>(null);
  const [cargando, setCargando] = useState(true);
  const [simulando, setSimulando] = useState(false);
  const [error, setError] = useState('');

  const dispararAnimacion = useCallback(() => {
    setFase('antes');
    const timer = window.setTimeout(() => {
      setFase('despues');
    }, 750);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    let cancelado = false;
    let limpiarTimer: (() => void) | undefined;

    async function cargar() {
      setCargando(true);
      setError('');
      const guardada = leerSesionPaladar();
      if (!cancelado) setSesion(guardada);

      try {
        if (guardada?.perfil) {
          const r = await fetch(`/api/si/restaurante/${encodeURIComponent(id)}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ perfil: guardada.perfil }),
          });
          const data = (await r.json()) as {
            restaurante?: Restaurant;
            antes?: RestaurantInsight;
            despues?: RestaurantInsight;
            error?: string;
          };
          if (cancelado) return;
          if (data.error || !data.restaurante || !data.antes || !data.despues) {
            setError(data.error ?? 'No se encontró este restaurante.');
          } else {
            setRestaurante(data.restaurante);
            setAntes(data.antes);
            setDespues(data.despues);
            if (autoSumar) {
              limpiarTimer = dispararAnimacion();
            } else {
              setFase('despues');
            }
          }
        } else {
          const r = await fetch(`/api/si/restaurante/${encodeURIComponent(id)}`);
          const data = (await r.json()) as {
            restaurante?: Restaurant;
            insight?: RestaurantInsight;
            error?: string;
          };
          if (cancelado) return;
          if (data.error || !data.restaurante || !data.insight) {
            setError(data.error ?? 'No se encontró este restaurante.');
          } else {
            setRestaurante(data.restaurante);
            setAntes(data.insight);
            setDespues(null);
            setFase('antes');
          }
        }
      } catch {
        if (!cancelado) setError('Error al cargar los insights del restaurante.');
      } finally {
        if (!cancelado) setCargando(false);
      }
    }

    void cargar();
    return () => {
      cancelado = true;
      if (limpiarTimer) limpiarTimer();
    };
  }, [id, autoSumar, dispararAnimacion]);

  async function simularNuevoComensal() {
    setSimulando(true);
    try {
      let base = sesion;
      if (!base?.perfil) {
        const rp = await fetch('/api/si/paladar?ejemplo=1', { method: 'POST', body: new FormData() });
        base = (await rp.json()) as AnalisisRespuesta;
        guardarSesionPaladar(base);
        setSesion(base);
      }
      const r = await fetch(`/api/si/restaurante/${encodeURIComponent(id)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ perfil: base.perfil }),
      });
      const data = (await r.json()) as {
        restaurante: Restaurant;
        antes: RestaurantInsight;
        despues: RestaurantInsight;
      };
      setRestaurante(data.restaurante);
      setAntes(data.antes);
      setDespues(data.despues);
      dispararAnimacion();
    } finally {
      setSimulando(false);
    }
  }

  const insightActivo = fase === 'despues' && despues ? despues : antes;
  const arquetipo = sesion?.perfil?.archetype;

  const cuentaArq = (ins: RestaurantInsight | null) =>
    arquetipo && ins ? ins.demandaNoAtendida.find((d) => d.archetype === arquetipo)?.personas ?? 0 : 0;

  const antesArq = cuentaArq(antes);
  const despuesArq = cuentaArq(despues);
  const subeDemandaNoAtendida = !!despues && despuesArq > antesArq;

  const numeroAntes = subeDemandaNoAtendida ? antesArq : antes?.comunidadTotal ?? 0;
  const numeroDespues = subeDemandaNoAtendida ? despuesArq : despues?.comunidadTotal ?? numeroAntes;
  const numeroMostrado = fase === 'despues' && despues ? numeroDespues : numeroAntes;

  const sinTiLugar =
    sesion?.insight && sesion.insight.restaurantId !== id
      ? sesion.restaurantes.find((x) => x.id === sesion.insight?.restaurantId)
      : undefined;

  return (
    <div className="po-shell">
      <header className="po-topbar">
        <div className="po-topbar-inner">
          <div className="po-brand">
            <span className="po-brand-dot" />
            <Link href="/">Paladar Oculto</Link>
            <span className="po-brand-tag">Vista del dueño</span>
          </div>

          <nav className="po-sides" aria-label="Cambiar de lado">
            <Link href="/" className="po-side-pill">
              ← 1 · Persona
            </Link>
            <span className="po-side-pill activo-dueno">2 · Restaurante (Dueño)</span>
          </nav>
        </div>
      </header>

      <main className="po-container">
        {cargando && (
          <div className="po-loading" role="status">
            <div className="po-spinner" />
            <div>
              <div style={{ fontWeight: 700 }}>Calculando señales de demanda para esta cocina…</div>
              <div style={{ fontSize: '0.82rem', color: '#bfb4a8', marginTop: 2 }}>
                Cruzando reseñas públicas, menú actual y perfiles agregados en 4 km…
              </div>
            </div>
          </div>
        )}

        {error && !cargando && (
          <div
            style={{
              padding: 24,
              borderRadius: 16,
              background: 'var(--surface)',
              border: '1px solid var(--line)',
              display: 'grid',
              gap: 12,
            }}
          >
            <strong>{error}</strong>
            <Link href="/" className="po-btn po-btn-secondary" style={{ width: 'fit-content' }}>
              ← Volver al inicio
            </Link>
          </div>
        )}

        {restaurante && insightActivo && !cargando && (
          <>
            {/* Selector rápido de restaurantes para el demo */}
            {sesion?.restaurantes && sesion.restaurantes.length > 0 && (
              <div style={{ display: 'grid', gap: 8 }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--ink-muted)' }}>
                  Cambiar cocina cercana en Chihuahua
                </div>
                <div className="po-pill-row">
                  {sesion.restaurantes.slice(0, 6).map((r) => {
                    const esSinTi = sesion.insight?.restaurantId === r.id;
                    return (
                      <Link
                        key={r.id}
                        href={`/r/${r.id}?sumar=1`}
                        className={`po-rest-pill ${r.id === id ? 'activo' : ''}`}
                      >
                        {r.name}
                        {esSinTi ? ' · ★ Hueco +1' : ''}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* CABECERA DEL DUEÑO + CLÍMAX +1 EN VIVO */}
            <section className="po-owner-hero">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 14 }}>
                <div>
                  <div className="po-eyebrow" style={{ color: '#f4b79f' }}>
                    INSIGHTS PARA EL RESTAURANTE · PRIVACIDAD AGREGADA
                  </div>
                  <h1 className="po-h1" style={{ color: '#ffffff', margin: '6px 0 6px' }}>
                    {restaurante.name}
                  </h1>
                  <div style={{ fontSize: '0.9rem', color: '#bfb4a8', textTransform: 'capitalize' }}>
                    Cocina: {restaurante.cuisine} · {insightActivo.comunidadTotal} perfiles activos en un radio de 4 km
                    {restaurante.synthetic ? ' · Datos semilla de demo' : ''}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {despues ? (
                    <button
                      type="button"
                      className="po-btn po-btn-secondary"
                      onClick={() => dispararAnimacion()}
                      style={{ minHeight: 40, padding: '8px 14px', fontSize: '0.83rem' }}
                    >
                      ↻ Repetir +1 en vivo
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="po-btn po-btn-primary"
                      onClick={() => void simularNuevoComensal()}
                      disabled={simulando}
                    >
                      {simulando ? 'Sumando paladar…' : 'Simular nuevo comensal (+1 en vivo)'}
                    </button>
                  )}
                </div>
              </div>

              {/* Banner del contador +1 en vivo */}
              <div className="po-live-climax">
                <div style={{ display: 'grid', gap: 6, maxWidth: 620 }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: '#5ce096' }}>
                    {despues
                      ? subeDemandaNoAtendida
                        ? `DEMANDA EN TIEMPO REAL · PERSONAS COMO TÚ (${arquetipo})`
                        : `SEÑAL COMUNITARIA EN TU RADIO · ${arquetipo ?? 'NUEVO COMENSAL'}`
                      : 'COMUNIDAD LOCAL CERCANA (RADIO 4 KM)'}
                  </div>
                  <div style={{ fontSize: '1.08rem', fontWeight: 600, color: '#ffffff', lineHeight: 1.4 }}>
                    {despues ? (
                      subeDemandaNoAtendida ? (
                        <>
                          Personas <strong>“{arquetipo}”</strong> cerca que hoy no encuentran nada en tu menú
                        </>
                      ) : (
                        <>
                          Tu menú ya atiende bien al perfil <strong>“{arquetipo}”</strong>; acaba de sumarse a tu radio
                        </>
                      )
                    ) : (
                      <>Perfiles reales y comunitarios que deciden dónde comer en tu zona</>
                    )}
                  </div>
                  {despues && fase === 'despues' && (
                    <div style={{ fontSize: '0.84rem', color: '#cfc5ba' }}>
                      {subeDemandaNoAtendida
                        ? `Acaba de pasar de ${antesArq} a ${despuesArq} al unirse este comensal. La recomendación de abajo se recalculó frente a ti.`
                        : `Comunidad local pasó de ${antes?.comunidadTotal} a ${despues.comunidadTotal} personas.`}
                    </div>
                  )}
                </div>

                <div className="po-live-counter-box">
                  {despues && fase === 'despues' && (
                    <span className="po-plus-one-badge">+1 ahora</span>
                  )}
                  <span className={`po-big-count ${despues && fase === 'despues' ? 'subio' : ''}`}>
                    {numeroMostrado || insightActivo.comunidadTotal}
                  </span>
                </div>
              </div>

              {/* Atajo si está viendo su match cubierto y quiere ver dónde SÍ destapa hueco */}
              {!subeDemandaNoAtendida && sinTiLugar && sesion?.insight && (
                <div
                  style={{
                    padding: '12px 16px',
                    borderRadius: 12,
                    background: 'rgba(255,255,255,0.07)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 12,
                  }}
                >
                  <span style={{ fontSize: '0.86rem', color: '#e9e1d8' }}>
                    ¿Quieres ver la cocina cercana donde tu paladar <strong>sí destapa un hueco nuevo</strong> (
                    {sesion.insight.comoTu.antes} → {sesion.insight.comoTu.despues})?
                  </span>
                  <Link
                    href={`/r/${sinTiLugar.id}?sumar=1`}
                    style={{ fontSize: '0.85rem', fontWeight: 700, color: '#5ce096' }}
                  >
                    Ver {sinTiLugar.name} (+1) →
                  </Link>
                </div>
              )}
            </section>

            {/* UN SOLO CAMBIO ACCIONABLE */}
            <section>
              <div className="po-step-header">
                <div>
                  <div className="po-step-num">LA ACCIÓN · UN SOLO CAMBIO</div>
                  <h2 className="po-step-title">Qué cambiar mañana en tu cocina</h2>
                </div>
                {despues && fase === 'despues' && (
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      padding: '5px 10px',
                      borderRadius: 999,
                      background: 'var(--green-soft)',
                      color: 'var(--green)',
                    }}
                  >
                    ● Recalculado en vivo
                  </span>
                )}
              </div>

              <article className={`po-one-change-card ${despues && fase === 'despues' ? 'recalculado' : ''}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
                  <div style={{ display: 'grid', gap: 8, maxWidth: 680 }}>
                    <div className="po-eyebrow">RECOMENDACIÓN PRIORITARIA DE LA SI</div>
                    <h3
                      style={{
                        margin: 0,
                        fontFamily: 'var(--font-serif)',
                        fontSize: 'clamp(1.45rem, 3vw, 2.05rem)',
                        lineHeight: 1.15,
                      }}
                    >
                      {insightActivo.cambio.titulo}
                    </h3>
                    <p style={{ margin: 0, fontSize: '1rem', color: 'var(--ink-soft)', lineHeight: 1.55 }}>
                      {insightActivo.cambio.porque}
                    </p>
                  </div>

                  {insightActivo.cambio.personasQueLoPiden > 0 && (
                    <div
                      style={{
                        background: 'var(--accent-soft)',
                        border: '1px solid #f2c2b2',
                        borderRadius: 16,
                        padding: '16px 20px',
                        minWidth: 180,
                        textAlign: 'center',
                      }}
                    >
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2.1rem', fontWeight: 800, color: 'var(--accent)', lineHeight: 1 }}>
                        {insightActivo.cambio.personasQueLoPiden}
                      </div>
                      <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--ink)', marginTop: 4 }}>
                        personas cerca lo piden
                      </div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem', color: 'var(--ink-soft)', marginTop: 2 }}>
                        {insightActivo.cambio.porcentajeComunidad}% de tu comunidad
                      </div>
                    </div>
                  )}
                </div>
              </article>
            </section>

            {/* TE ELIGEN POR / TE DEJAN POR */}
            <section>
              <div className="po-step-header">
                <div>
                  <div className="po-step-num">EVIDENCIA EN RESEÑAS</div>
                  <h2 className="po-step-title">Por qué vuelven y por qué se van</h2>
                </div>
              </div>

              <div className="po-two-cols">
                <article className="po-evidence-card eligen">
                  <div>
                    <div className="po-eyebrow" style={{ color: 'var(--green)' }}>
                      FORTALEZAS ACTUALES
                    </div>
                    <h3 style={{ margin: '4px 0 0', fontSize: '1.25rem', fontFamily: 'var(--font-serif)' }}>
                      Te eligen por…
                    </h3>
                  </div>

                  {insightActivo.teEligenPor.length > 0 ? (
                    insightActivo.teEligenPor.map((item, i) => (
                      <div key={`${item.aspect}-${i}`} className="po-quote-item">
                        <span className="po-aspect-tag" style={{ color: 'var(--green)' }}>
                          ✓ {ETIQUETA_ASPECTO[item.aspect]}
                        </span>
                        <span style={{ fontSize: '0.92rem', lineHeight: 1.45, color: 'var(--ink)' }}>
                          {item.quote}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p style={{ margin: 0, color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
                      Aún sin citas destacadas positivas en cache.
                    </p>
                  )}
                </article>

                <article className="po-evidence-card dejan">
                  <div>
                    <div className="po-eyebrow" style={{ color: 'var(--accent)' }}>
                      FUGAS DE CLIENTES
                    </div>
                    <h3 style={{ margin: '4px 0 0', fontSize: '1.25rem', fontFamily: 'var(--font-serif)' }}>
                      Te dejan por…
                    </h3>
                  </div>

                  {insightActivo.teDejanPor.length > 0 ? (
                    insightActivo.teDejanPor.map((item, i) => (
                      <div key={`${item.aspect}-${i}`} className="po-quote-item">
                        <span className="po-aspect-tag" style={{ color: 'var(--accent)' }}>
                          ✕ {ETIQUETA_ASPECTO[item.aspect]}
                        </span>
                        <span style={{ fontSize: '0.92rem', lineHeight: 1.45, color: 'var(--ink)' }}>
                          {item.quote}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p style={{ margin: 0, color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
                      Sin quejas recurrentes registradas en tu zona.
                    </p>
                  )}
                </article>
              </div>
            </section>

            {/* ZONA COMPETITIVA (2.5 KM) */}
            <section>
              <div className="po-step-header">
                <div>
                  <div className="po-step-num">TU ECOSISTEMA LOCAL</div>
                  <h2 className="po-step-title">
                    Tu zona a {insightActivo.zona.radioKm} km ({insightActivo.zona.competidores.length} vecinos)
                  </h2>
                </div>
              </div>

              <div className="po-zona-card">
                {/* Huecos que nadie atiende */}
                {insightActivo.zona.huecos.length > 0 && (
                  <div className="po-huecos-banner">
                    <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--amber)' }}>
                      ★ HUECOS DE MERCADO · NADIE EN {insightActivo.zona.radioKm} KM LOS ATIENDE
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                      {insightActivo.zona.huecos.map((h) => (
                        <span
                          key={h.archetype}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 999,
                            background: '#ffffff',
                            border: '1px solid #e7c388',
                            fontSize: '0.86rem',
                            fontWeight: 700,
                            color: 'var(--ink)',
                          }}
                        >
                          {h.archetype}:{' '}
                          <strong style={{ fontFamily: 'var(--font-mono)', color: 'var(--amber)' }}>
                            {h.personas} personas
                          </strong>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Ranking por aspecto */}
                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--ink-muted)', marginBottom: 10 }}>
                    Tu posición frente a tu zona
                  </div>
                  <div className="po-rank-grid">
                    {insightActivo.zona.ranking.map((rk) => {
                      const esLider = rk.posicion === 1;
                      return (
                        <div key={rk.aspect} className={`po-rank-item ${esLider ? 'lider' : ''}`}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                            <strong style={{ fontSize: '0.9rem' }}>{ETIQUETA_ASPECTO[rk.aspect]}</strong>
                            <span
                              style={{
                                fontFamily: 'var(--font-mono)',
                                fontWeight: 800,
                                fontSize: '0.88rem',
                                color: esLider ? 'var(--green)' : 'var(--ink)',
                              }}
                            >
                              #{rk.posicion}/{rk.de}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--ink-soft)' }}>
                            {esLider ? 'Tú lideras esta zona' : `Líder: ${rk.lider}`}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Demanda no atendida detallada */}
                {insightActivo.demandaNoAtendida.length > 0 && (
                  <div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--ink-muted)', marginBottom: 10 }}>
                      Paladares cercanos que tu menú aún deja ir
                    </div>
                    <div style={{ display: 'grid', gap: 8 }}>
                      {insightActivo.demandaNoAtendida.slice(0, 4).map((d) => {
                        const faltantes = (Object.entries(d.falta) as [keyof FlavorVector, number][])
                          .filter(([, delta]) => delta > 0)
                          .map(([k, delta]) => `+${delta} en ${ETIQUETA_SABOR[k].toLowerCase()}`)
                          .join(', ');
                        const esDelUsuario = arquetipo === d.archetype;

                        return (
                          <div
                            key={d.archetype}
                            style={{
                              padding: '10px 14px',
                              borderRadius: 12,
                              background: esDelUsuario ? 'var(--green-soft)' : 'var(--bg)',
                              border: esDelUsuario ? '1px solid #9ad3b3' : '1px solid var(--line)',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              flexWrap: 'wrap',
                              gap: 8,
                            }}
                          >
                            <div>
                              <strong style={{ fontSize: '0.92rem' }}>{d.archetype}</strong>
                              {esDelUsuario ? (
                                <span style={{ marginLeft: 8, fontSize: '0.74rem', fontWeight: 700, color: 'var(--green)' }}>
                                  ● Incluye tu +1
                                </span>
                              ) : null}
                              {faltantes ? (
                                <div style={{ fontSize: '0.8rem', color: 'var(--ink-soft)', marginTop: 2 }}>
                                  Te falta intensidad ({faltantes})
                                </div>
                              ) : null}
                            </div>
                            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.88rem' }}>
                              {d.personas} personas ({d.porcentaje}%)
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Competidores vecinos */}
                {insightActivo.zona.competidores.length > 0 && (
                  <div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--ink-muted)', marginBottom: 8 }}>
                      Vecinos en tu radio de {insightActivo.zona.radioKm} km
                    </div>
                    <div className="po-pill-row">
                      {insightActivo.zona.competidores.map((c) => (
                        <Link key={c.id} href={`/r/${c.id}?sumar=1`} className="po-rest-pill">
                          {c.name} · {c.cuisine} · {c.km} km
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default function FichaRestaurantePage() {
  return (
    <Suspense
      fallback={
        <div className="po-shell">
          <main className="po-container">
            <div className="po-loading">
              <div className="po-spinner" />
              <div>Cargando ficha del restaurante…</div>
            </div>
          </main>
        </div>
      }
    >
      <FichaRestauranteInner />
    </Suspense>
  );
}
