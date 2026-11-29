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
      if (data.perfil) guardarSesionPaladar(data);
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
    setCargando('Leyendo lo que sueles pedir…');
    try {
      const r = await fetch(files && lista.length > 0 ? '/api/si/paladar' : '/api/si/paladar?ejemplo=1', {
        method: 'POST',
        body: fd,
      });
      const data = (await r.json()) as AnalisisRespuesta;
      setRes(data);
      if (data.perfil) guardarSesionPaladar(data);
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
  const mejorMatch = paraTi[0];
  const mejorLugar = mejorMatch ? buscarLugar(mejorMatch.restaurantId) : undefined;
  const mejorOpciones =
    mejorMatch?.opciones && mejorMatch.opciones.length > 0
      ? mejorMatch.opciones.slice(0, 3)
      : (mejorLugar?.menu ?? []).slice(0, 3).map((d) => ({
          dishId: d.id,
          name: d.name,
          priceMXN: d.priceMXN,
          nota: d.cuisine,
        }));
  const mejorKm = mejorLugar
    ? distanciaKm(VENUE_COORD.lat, VENUE_COORD.lng, mejorLugar.lat, mejorLugar.lng)
    : 0;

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
      : '/r/el-poeta-centro';

  const rasgos = res?.perfil ? tresRasgosHumanos(res.perfil.flavor) : [];

  return (
    <div className="ed-page">
      <header className="ed-nav">
        <span className="ed-wordmark">Paladar Oculto</span>
        <Link href={duenoHref} className="ed-nav-link">
          Soy restaurante →
        </Link>
      </header>

      <input
        ref={inputRef}
        type="file"
        accept="image/*,.eml,.html,.txt"
        multiple
        style={{ display: 'none' }}
        onChange={(e) => void subirArchivos(e.target.files)}
      />

      {!res?.perfil && !cargando && (
        <section className="ed-block">
          <p className="ed-kicker">Chihuahua</p>
          <h1 className="ed-display">
            Come mejor en tu <em>propia cuadra</em>.
          </h1>
          <p className="ed-sub" style={{ marginBottom: 28 }}>
            Tus recibos de comida ya dicen qué disfrutas de verdad. Te sugerimos qué platillo pedir hoy cerca de ti, y
            a las cocinas de tu calle qué les falta.
          </p>

          <div>
            <a href="/api/correo/login" className="ed-btn-primary">
              Conectar mi Gmail
            </a>
          </div>

          <div className="ed-text-actions">
            <PedirAcceso />
            <button type="button" className="ed-link-btn" onClick={() => inputRef.current?.click()}>
              Subir capturas o recibos
            </button>
            <button type="button" className="ed-link-muted" onClick={() => void subirArchivos(null)}>
              Ver un ejemplo
            </button>
          </div>

          <p className="ed-footnote">
            Solo lectura sobre recibos de Uber Eats, Rappi y DiDi Food. Nunca guardamos tus correos ni tus fotos.
          </p>
        </section>
      )}

      {cargando && <div className="ed-loading">{cargando}</div>}

      {res?.error && (
        <p style={{ color: 'var(--chile)', padding: '20px 0', margin: 0, fontWeight: 600 }}>{res.error}</p>
      )}

      {res?.perfil && !cargando && (
        <main>
          {/* PANTALLA 1: PALETA GRÁFICA DE SABOR */}
          <section className="ed-block">
            <TarjetaPaladar perfil={res.perfil} />
            <ReciboLectura dishes={res.dishes} />

            <div className="ed-text-actions" style={{ marginTop: 22 }}>
              <Link href="/ticket" className="ed-link-btn">
                Abrir mi ticket para compartir →
              </Link>
              <a href="/api/correo/login" className="ed-link-muted">
                Conectar mi Gmail
              </a>
              <PedirAcceso />
              <button type="button" className="ed-link-muted" onClick={() => inputRef.current?.click()}>
                Subir otros recibos
              </button>
            </div>
          </section>

          {/* PANTALLA 2: LUGAR PRINCIPAL CON 3 OPCIONES + MINI MAPA */}
          {mejorLugar && (
            <section className="ed-block">
              <p className="ed-kicker">Tu mejor lugar cerca hoy</p>
              <h2 className="ed-display">
                <em>{mejorLugar.name}</em>, {tiempoCaminando(mejorKm)}.
              </h2>

              <p className="ed-sub" style={{ color: 'var(--ink)' }}>
                {mejorMatch?.reasons[1]?.includes(':')
                  ? `${limpiarCita(mejorMatch.reasons[1])}.`
                  : `Va directo con lo ${rasgos.slice(0, 2).join(' y ')} que más disfrutas.`}
              </p>

              {mejorOpciones.length > 0 && (
                <div className="ed-options-grid">
                  {mejorOpciones.map((op) => (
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

              <MapaCercano
                matches={res.matches}
                restaurantes={res.restaurantes}
                sinTiId={res.insight?.restaurantId}
              />
            </section>
          )}

          {/* PANTALLA 2B: PARA CAMBIAR CON 3 OPCIONES */}
          {paraCambiarMatch && cambiarLugar && (
            <section className="ed-block">
              <p className="ed-kicker">Para cambiar</p>
              <h2 className="ed-h2">
                Si hoy quieres variar: <em>{cambiarLugar.name}</em>, {tiempoCaminando(cambiarKm)}.
              </h2>
              <p className="ed-sub">
                {paraCambiarMatch.reasons[0]?.replace(/^Para cambiar:\s*/i, '') ||
                  'Comparte tu base de gusto, pero te lleva por un giro distinto cerca de ti'}
                .
              </p>

              {cambiarOpciones.length > 0 && (
                <div className="ed-options-grid">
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
            </section>
          )}

          {/* PANTALLA 3: LO QUE MUEVES EN LA CALLE */}
          {res.insight && sinTi && (
            <section className="ed-block">
              <p className="ed-kicker">Lo que tu gusto mueve afuera</p>
              <h2 className="ed-h2">
                En <em>{sinTi.name}</em>, {tiempoCaminando(sinTiKm)}, hoy no hay nada para ti.
              </h2>
              <p className="ed-sub" style={{ marginBottom: 26 }}>
                Contigo se suma otro vecino que busca algo {res.insight.comoTu.arquetipo} y pasa de largo frente a su
                puerta. Mira cómo cambia lo que recibe su cocina.
              </p>

              <Link href={`/r/${sinTi.id}?sumar=1`} className="ed-btn-primary">
                Ver la ficha de {sinTi.name} →
              </Link>
            </section>
          )}
        </main>
      )}
    </div>
  );
}
