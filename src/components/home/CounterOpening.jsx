import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';

import { HomeNav } from './HomeNav';
import { frameUrl, playFilm, TALL } from './counter/film';
import { money, PRICE_MONTH, PRICE_YEAR } from './pricing';
import { SIGNUP, SIGNUP_CLIENT } from './links';
import './CounterOpening.css';

/** Tramo del scroll (0..1) en que se lee cada texto. */
const BEATS = [
  [-1, 0.11],
  [0.25, 0.47],
  [0.51, 0.73],
  [0.88, 2],
];
const FADE = 0.06;

/** Con "reducir movimiento" no hay película: cuatro cuadros fijos, uno por texto. */
const STILLS = [0, 100 / 236, 164 / 236, 1];
const CUTS = [0.22, 0.48, 0.75];
const stillIndex = (p) => CUTS.filter((c) => p >= c).length;
const stillAt = (p) => STILLS[stillIndex(p)];

const NIGHT = 0.86; // desde aquí la escena es de noche y el texto va en claro
const SCAN = [0.3, 0.52]; // momento de la película en que se rotulan los dos celulares

const clamp = (v) => Math.max(0, Math.min(1, v));

function Trial() {
  return (
    <Link to={SIGNUP} className="rhc-cta">
      Prueba 1 mes gratis
    </Link>
  );
}

/**
 * 01 · Apertura: el mostrador de una cafetería en 3D. Al bajar, el cajero escanea
 * el QR en el celular del cliente, llegan los puntos y cae la noche junto al precio.
 */
export function CounterOpening() {
  const calm = useReducedMotion();
  const story = useRef(null);
  const pin = useRef(null);
  const canvas = useRef(null);
  const beats = useRef([]);
  const client = useRef(null);
  const cashier = useRef(null);

  useEffect(() => {
    const onUpdate = ({ progress, film, spots, shape }) => {
      BEATS.forEach(([from, to], i) => {
        const el = beats.current[i];
        const shown = calm
          ? Number(stillIndex(progress) === i)
          : Math.min(clamp((progress - from) / FADE), clamp((to - progress) / FADE));
        const drift = calm ? 0 : (1 - shown) * (progress > (from + to) / 2 ? -26 : 26);
        el.style.opacity = shown;
        el.style.transform = `translate3d(0, ${drift.toFixed(2)}px, 0)`;
        el.style.pointerEvents = shown > 0.5 ? 'auto' : 'none';
        // Lo que no se ve no recibe el foco del teclado
        el.querySelectorAll('a').forEach((a) => {
          a.tabIndex = shown > 0.5 ? 0 : -1;
        });
      });

      pin.current.classList.toggle('rhc-night', film > NIGHT);

      const label = spots ? Math.min(clamp((film - SCAN[0]) / 0.02), clamp((SCAN[1] - film) / 0.02)) : 0;
      client.current.style.opacity = label;
      cashier.current.style.opacity = label;
      if (label) {
        const [cx, , kx] = spots;
        // En celulares cortos el rótulo se queda dentro de la pantalla
        const [cy, ky] = [spots[1], spots[3]].map((y) => Math.min(y, window.innerHeight - 52));
        const anchor = shape === 'tall' ? 'translate(-50%, 10px)' : 'translate(calc(-100% - 10px), -50%)';
        client.current.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) ${anchor}`;
        cashier.current.style.transform = `translate3d(${kx.toFixed(1)}px, ${ky.toFixed(1)}px, 0) translate(-50%, 12px)`;
      }
    };
    return playFilm({ story: story.current, pin: pin.current, canvas: canvas.current, calm: Boolean(calm), stillAt, onUpdate });
  }, [calm]);

  const beat = (i) => (el) => {
    beats.current[i] = el;
  };

  return (
    <section ref={story} aria-label="Cómo se juntan los puntos" className={`rhc-story ${calm ? 'rhc-calm' : ''}`}>
      <div ref={pin} className="rhc-pin">
        <div role="img" aria-label="Mostrador de una cafetería: el cajero escanea con su celular el código QR en el celular del cliente y los puntos llegan al momento">
          <picture>
            <source media={TALL} srcSet={frameUrl('tall', 0)} />
            <img src={frameUrl('wide', 0)} alt="" className="rhc-film" />
          </picture>
          <canvas ref={canvas} className="rhc-film" />
        </div>

        <div className="rhc-stage">
          <HomeNav />

          <div className="rhc-beat rhc-hero">
            <div ref={beat(0)}>
              <h1>Clientes que vuelven solos</h1>
              <p>Tus clientes juntan puntos con cada compra y regresan por su recompensa. Sin tarjetas de cartón.</p>
              <div className="rhc-actions">
                <Trial />
                <small>Después, {money(PRICE_MONTH)} al mes.</small>
                <Link to={SIGNUP_CLIENT} className="rhc-client">
                  ¿Eres cliente? <span>Junta puntos gratis</span>
                </Link>
              </div>
            </div>
          </div>

          <div className="rhc-beat rhc-scan">
            <div ref={beat(1)}>
              <h2>Tu cajero escanea su código</h2>
              <p>Escribe el monto de la compra y apunta al celular del cliente. Sirve la cámara de cualquier celular.</p>
            </div>
          </div>

          <div className="rhc-beat rhc-points">
            <div ref={beat(2)}>
              <h2>Los puntos llegan al momento</h2>
              <p>Tu cliente los ve en su app en cuanto termina el escaneo.</p>
              <p className="rhc-example">
                <b>+12 puntos</b> por una compra de $125. Café Nopal es un negocio de ejemplo.
              </p>
            </div>
          </div>

          <div className="rhc-beat rhc-price">
            <div ref={beat(3)} className="rhc-bill">
              <h2>Una sola cuenta</h2>
              <dl>
                <div>
                  <dt>Primer mes</dt>
                  <dd>$0</dd>
                </div>
                <div>
                  <dt>Cada mes</dt>
                  <dd>{money(PRICE_MONTH)}</dd>
                </div>
                <div>
                  <dt>O todo el año</dt>
                  <dd>{money(PRICE_YEAR)}</dd>
                </div>
                <div className="rhc-total">
                  <dt>Hoy pagas</dt>
                  <dd>$0</dd>
                </div>
              </dl>
              <Trial />
            </div>
          </div>
        </div>

        <span ref={client} aria-hidden className="rhc-tag">
          Cliente
        </span>
        <span ref={cashier} aria-hidden className="rhc-tag">
          Cajero
        </span>
      </div>
    </section>
  );
}
