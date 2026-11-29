'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import type { Restaurant, RestaurantInsight, RestaurantValue } from '@/lib/types';
import {
  type AnalisisRespuesta,
  PALABRA_ASPECTO,
  guardarSesionPaladar,
  leerSesionPaladar,
  limpiarCita,
  limpiarNumerosTecnicos,
  tiempoCaminando,
} from '@/components/paladar-helpers';

const ASPECTOS_CLAVE: (keyof RestaurantValue)[] = ['sabor', 'precio', 'rapidez'];

function PersonIcon({
  width = 18,
  height = 22,
  className = 'ed-person-icon',
}: {
  width?: number;
  height?: number;
  className?: string;
}) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 18 22"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <circle cx="9" cy="5.2" r="3.4" />
      <path d="M2.5 20.5c0-4 2.9-7.2 6.5-7.2s6.5 3.2 6.5 7.2H2.5z" />
    </svg>
  );
}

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

  const timerRef = useRef<number | null>(null);

  const limpiarTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const dispararAnimacion = useCallback(() => {
    limpiarTimer();
    setFase('antes');
    timerRef.current = window.setTimeout(() => {
      setFase('despues');
      timerRef.current = null;
    }, 1050);
  }, [limpiarTimer]);

  useEffect(() => {
    let cancelado = false;

    async function cargar() {
      setCargando(true);
      setError('');
      limpiarTimer();
      const guardada = leerSesionPaladar();
      if (!cancelado) setSesion(guardada);

      try {
        if (autoSumar && guardada?.perfil) {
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
            setError(data.error ?? 'No se encontró este lugar.');
          } else {
            setRestaurante(data.restaurante);
            setAntes(data.antes);
            setDespues(data.despues);
            dispararAnimacion();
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
            setError(data.error ?? 'No se encontró este lugar.');
          } else {
            setRestaurante(data.restaurante);
            setAntes(data.insight);
            setDespues(null);
            setFase('antes');
          }
        }
      } catch {
        if (!cancelado) setError('No pudimos cargar los datos de este lugar.');
      } finally {
        if (!cancelado) setCargando(false);
      }
    }

    void cargar();
    return () => {
      cancelado = true;
      limpiarTimer();
    };
  }, [id, autoSumar, dispararAnimacion, limpiarTimer]);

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
        restaurante?: Restaurant;
        antes?: RestaurantInsight;
        despues?: RestaurantInsight;
        error?: string;
      };
      if (data.restaurante && data.antes && data.despues) {
        setRestaurante(data.restaurante);
        setAntes(data.antes);
        setDespues(data.despues);
        dispararAnimacion();
      }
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
  const enDespues = !!despues && fase === 'despues';
  const siluetasAntes = Math.min(numeroAntes, 18);

  const sinTiLugar =
    sesion?.insight && sesion.insight.restaurantId !== id
      ? sesion.restaurantes.find((x) => x.id === sesion.insight?.restaurantId)
      : undefined;

  const lugaresTira = (() => {
    if (sesion?.restaurantes && sesion.restaurantes.length > 0) {
      const primeros = sesion.restaurantes.slice(0, 6);
      if (restaurante && !primeros.some((r) => r.id === restaurante.id)) {
        return [restaurante, ...primeros.slice(0, 5)].map((r) => ({ id: r.id, name: r.name }));
      }
      return primeros.map((r) => ({ id: r.id, name: r.name }));
    }
    if (restaurante && insightActivo?.zona.competidores.length) {
      return [
        { id: restaurante.id, name: restaurante.name },
        ...insightActivo.zona.competidores.slice(0, 5).map((c) => ({ id: c.id, name: c.name })),
      ];
    }
    return [];
  })();

  const tituloCambio = insightActivo
    ? insightActivo.cambio.titulo
        .replace(/^Lanza una versión /i, 'Suma un plato con toque ')
        .replace(/\bbasada en\b/i, 'basado en')
        .replace(/\.+$/, '')
    : '';
  const porqueCambio = insightActivo ? limpiarNumerosTecnicos(insightActivo.cambio.porque) : '';
  const platosCarta = (restaurante?.menu ?? []).slice(0, 2);
  const grupoDejado = insightActivo?.demandaNoAtendida[0];

  const rankingClave =
    insightActivo && restaurante
      ? (() => {
          const conDatos = insightActivo.zona.ranking.filter(
            (rk) => restaurante.value[rk.aspect] !== 2.5,
          );
          const elegidos = ASPECTOS_CLAVE.map((asp) =>
            conDatos.find((rk) => rk.aspect === asp),
          ).filter((rk): rk is NonNullable<typeof rk> => !!rk);
          return elegidos.length > 0 ? elegidos : conDatos.slice(0, 3);
        })()
      : [];

  const resumenZona = insightActivo
    ? insightActivo.zona.competidores.length === 0
      ? 'No hay otros lugares registrados en tu cuadra.'
      : insightActivo.zona.competidores.length === 1
        ? 'Compites con otro lugar a pocos pasos.'
        : 'Compites con otros lugares a pocos pasos.'
    : '';

  const etiquetaPosicion = (posicion: number, de: number) =>
    posicion === 1
      ? 'Lideras tu cuadra'
      : posicion <= Math.ceil(de / 3)
        ? 'Entre los primeros de tu cuadra'
        : posicion <= Math.ceil((de * 2) / 3)
          ? 'A mitad de tu cuadra'
          : 'Con margen frente a tus vecinos';

  return (
    <div className="ed-page">
      <header className="ed-nav">
        <Link href="/" className="ed-wordmark">
          Paladar Oculto
        </Link>
        <Link href="/" className="ed-nav-link">
          ← Volver a mi tarjeta
        </Link>
      </header>

      {lugaresTira.length > 1 && (
        <nav className="ed-strip" aria-label="Cambiar de restaurante">
          {lugaresTira.map((r) => (
            <Link
              key={r.id}
              href={`/r/${r.id}`}
              className={`ed-strip-link ${r.id === id ? 'activo' : ''}`}
            >
              {r.name}
            </Link>
          ))}
        </nav>
      )}

      {cargando && <div className="ed-loading">Abriendo la ficha del lugar…</div>}

      {error && !cargando && (
        <section className="ed-block">
          <p className="ed-kicker">Lugar no disponible</p>
          <h1 className="ed-h2">{error}</h1>
          <div className="ed-text-actions">
            <Link href="/" className="ed-link-btn">
              ← Volver a mi tarjeta
            </Link>
          </div>
        </section>
      )}

      {restaurante && insightActivo && !cargando && (
        <main>
          {/* BLOQUE 1: ENCABEZADO DEL LUGAR + EL +1 EN VIVO */}
          <section className="ed-block">
            <p className="ed-kicker">
              {restaurante.name} · {restaurante.cuisine}
            </p>

            <div className="ed-big-number-wrap">
              <span className={`ed-big-number ${enDespues ? 'activo' : ''}`}>
                {numeroMostrado}
              </span>
              <span className={`ed-delta ${enDespues ? 'visible' : ''}`}>
                +1 vecino acaba de sumarse
              </span>
            </div>

            <div className="ed-crowd" aria-hidden="true">
              {Array.from({ length: siluetasAntes }).map((_, idx) => (
                <PersonIcon key={idx} width={18} height={22} className="ed-person-icon" />
              ))}
              <PersonIcon
                width={18}
                height={22}
                className={`ed-person-icon ${enDespues ? 'nuevo' : 'oculto'}`}
              />
            </div>

            <p className="ed-sub">
              {subeDemandaNoAtendida
                ? `Vecinos que buscan algo ${arquetipo} cerca de ti y hoy no encuentran qué pedir en tu carta.`
                : despues
                  ? `Un vecino nuevo se sumó a tu cuadra.${
                      arquetipo ? ` Tu cocina ya atiende bien a quienes buscan algo ${arquetipo}.` : ''
                    }`
                  : 'Vecinos cerca de ti cuyos gustos comparamos con tu carta actual.'}
            </p>

            <div className="ed-text-actions">
              {despues ? (
                <button type="button" className="ed-link-muted" onClick={() => dispararAnimacion()}>
                  Repetir +1
                </button>
              ) : (
                <button
                  type="button"
                  className="ed-link-btn"
                  onClick={() => void simularNuevoComensal()}
                  disabled={simulando}
                >
                  {simulando ? 'Sumando vecino…' : 'Sumar un vecino de prueba'}
                </button>
              )}

              {!subeDemandaNoAtendida && sinTiLugar && (
                <Link href={`/r/${sinTiLugar.id}?sumar=1`} className="ed-link-btn">
                  Ver {sinTiLugar.name}, donde sí suma un vecino pendiente →
                </Link>
              )}
            </div>
          </section>

          {/* BLOQUE 2: UN CAMBIO EN TU CARTA */}
          <section className="ed-block">
            <p
              className="ed-kicker"
              style={
                enDespues && antes && despues && antes.cambio.titulo !== despues.cambio.titulo
                  ? { color: 'var(--chile)' }
                  : undefined
              }
            >
              {enDespues && antes && despues && antes.cambio.titulo !== despues.cambio.titulo
                ? 'Un cambio para tu cocina · acaba de moverse con este +1'
                : 'Un cambio para tu cocina'}
            </p>
            <h2 className="ed-h2">{tituloCambio}.</h2>
            <p className="ed-sub">{porqueCambio}</p>
            {insightActivo.cambio.significado && (
              <p className="ed-sub" style={{ marginTop: 12 }}>
                <strong style={{ color: 'var(--ink)' }}>Qué quiere decir ese sabor:</strong>{' '}
                {insightActivo.cambio.significado.replace(/\.+$/, '')}.
              </p>
            )}
            {insightActivo.cambio.ejemplos && insightActivo.cambio.ejemplos.length > 0 && (
              <>
                <p className="ed-kicker" style={{ marginTop: 20, marginBottom: 8 }}>
                  Ejemplos que podrías hacer en tu cocina
                </p>
                <div className="ed-options-grid">
                  {insightActivo.cambio.ejemplos.map((ej) => {
                    const matchPrecio = ej.match(
                      /^(.*?)\s*(?:·|-|\(|\ba\s+~?|~)?(\$\d+)(?:\))?$/,
                    );
                    const nombre = matchPrecio ? matchPrecio[1].trim() : ej;
                    const precio = matchPrecio ? matchPrecio[2] : null;
                    return (
                      <div key={ej} className="ed-option-chip">
                        <span className="ed-option-name">{nombre}</span>
                        {precio && <span className="ed-option-price">{precio}</span>}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
            {insightActivo.cambio.accion && (
              <div className="ed-action-step">
                <strong>Un paso esta semana:</strong> {insightActivo.cambio.accion}
              </div>
            )}
            {enDespues && antes && despues && antes.cambio.titulo !== despues.cambio.titulo && (
              <p className="ed-footnote" style={{ marginTop: 12, fontStyle: 'italic' }}>
                Antes de este vecino: {antes.cambio.titulo.replace(/\.+$/, '')}.
              </p>
            )}
          </section>

          {/* BLOQUE 3: POR QUÉ VIENEN Y POR QUÉ SE VAN */}
          <section className="ed-block">
            <div className="ed-split">
              <div>
                <p className="ed-kicker">Te eligen por</p>
                {insightActivo.teEligenPor.length > 0 ? (
                  insightActivo.teEligenPor.map((item, i) => (
                    <div key={`${item.aspect}-${i}`} style={{ marginTop: i > 0 ? 18 : 0 }}>
                      <p className="ed-quote">“{limpiarCita(item.quote)}”</p>
                      <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: 'var(--muted)' }}>
                        {PALABRA_ASPECTO[item.aspect]}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="ed-quote">
                    {platosCarta.length > 0
                      ? `Hoy vienen por ${platosCarta.map((d) => d.name).join(' y ')}.`
                      : `Tu cocina ${restaurante.cuisine} es tu carta de presentación.`}
                  </p>
                )}
              </div>

              <div>
                <p className="ed-kicker">Te dejan por</p>
                {insightActivo.teDejanPor.length > 0 ? (
                  insightActivo.teDejanPor.map((item, i) => (
                    <div key={`${item.aspect}-${i}`} style={{ marginTop: i > 0 ? 18 : 0 }}>
                      <p className="ed-quote">“{limpiarCita(item.quote)}”</p>
                      <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: 'var(--muted)' }}>
                        {PALABRA_ASPECTO[item.aspect]}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="ed-quote">
                    {grupoDejado
                      ? `Sin quejas fuertes en reseñas, pero varios vecinos que buscan algo ${grupoDejado.archetype} pasan de largo.`
                      : 'Sin quejas recurrentes entre quienes te visitan.'}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* BLOQUE 4: DEMANDA DE LA CUADRA CON ÍCONOS DE PERSONAS */}
          {insightActivo.demandaNoAtendida.length > 0 && (
            <section className="ed-block">
              <p className="ed-kicker">Lo que busca tu cuadra</p>
              <div style={{ display: 'grid', gap: 18 }}>
                {insightActivo.demandaNoAtendida.slice(0, 3).map((d) => {
                  const iconos = Math.min(d.personas, 12);
                  return (
                    <div key={d.archetype} style={{ display: 'grid', gap: 6 }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 5 }} aria-hidden="true">
                        {Array.from({ length: iconos }).map((_, idx) => (
                          <PersonIcon
                            key={idx}
                            width={14}
                            height={17}
                            className={`ed-person-icon${
                              enDespues && arquetipo === d.archetype && idx === iconos - 1 ? ' nuevo' : ''
                            }`}
                          />
                        ))}
                      </div>
                      <p className="ed-sub" style={{ color: 'var(--ink)' }}>
                        Vecinos que buscan algo {d.archetype}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* BLOQUE 5: POSICIÓN VISUAL EN TU CUADRA */}
          <section className="ed-block">
            <p className="ed-kicker">En tu cuadra</p>
            <p className="ed-sub" style={{ color: 'var(--ink)', marginBottom: 14 }}>
              {resumenZona}
            </p>

            {rankingClave.length > 0 && (
              <div>
                {rankingClave.map((rk) => {
                  const totalPuntos = Math.min(rk.de, 8);
                  const indiceTu = Math.min(Math.max(rk.posicion - 1, 0), Math.max(totalPuntos - 1, 0));
                  return (
                    <div key={rk.aspect} className="ed-pos-row">
                      <div>
                        <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>
                          {PALABRA_ASPECTO[rk.aspect]}
                        </span>{' '}
                        <span style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>
                          · {etiquetaPosicion(rk.posicion, rk.de)}
                        </span>
                      </div>
                      <div className="ed-pos-dots" aria-hidden="true">
                        {Array.from({ length: totalPuntos }).map((_, idx) => (
                          <span
                            key={idx}
                            className={`ed-pos-dot${idx === indiceTu ? ' tu' : ''}`}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {insightActivo.zona.huecos.slice(0, 2).map((h) => (
              <p key={h.archetype} className="ed-sub" style={{ marginTop: 16 }}>
                Nadie en tu cuadra atiende hoy a quienes buscan algo {h.archetype}.
              </p>
            ))}

            {insightActivo.zona.competidores.filter((c) => c.km <= 1.2).length > 0 && (
              <div className="ed-text-actions" style={{ marginTop: 22 }}>
                {insightActivo.zona.competidores
                  .filter((c) => c.km <= 1.2)
                  .slice(0, 4)
                  .map((c) => (
                    <Link key={c.id} href={`/r/${c.id}?sumar=1`} className="ed-link-muted">
                      {c.name} ({tiempoCaminando(c.km)})
                    </Link>
                  ))}
              </div>
            )}

            <p className="ed-footnote">
              Lectura hecha con SI sobre reseñas públicas y gustos anónimos de tu cuadra.
            </p>
          </section>
        </main>
      )}
    </div>
  );
}

export default function FichaRestaurantePage() {
  return (
    <Suspense
      fallback={
        <div className="ed-page">
          <header className="ed-nav">
            <Link href="/" className="ed-wordmark">
              Paladar Oculto
            </Link>
            <Link href="/" className="ed-nav-link">
              ← Volver a mi tarjeta
            </Link>
          </header>
          <div className="ed-loading">Abriendo la ficha del lugar…</div>
        </div>
      }
    >
      <FichaRestauranteInner />
    </Suspense>
  );
}
