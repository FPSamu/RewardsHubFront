import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

import wide from '../../assets/landing/dashboard-wide.webp';
import tall from '../../assets/landing/dashboard-tall.webp';
import { useReveal } from './reveal';

const FEATURES = [
  { name: 'Un solo QR', text: 'El mismo código suma puntos en cualquier negocio RewardsHub.' },
  { name: 'Recompensas sin límite', text: 'Crea todas las recompensas y reglas de puntos que quieras.' },
  { name: 'Avisos automáticos', text: 'Tu cliente se entera cuando está cerca de su recompensa.' },
  { name: 'Mapa de negocios', text: 'Te encuentran, ven tus recompensas y trazan la ruta a tu local.' },
  { name: 'Sucursales y turnos', text: 'Sabes en qué sucursal y turno se escaneó cada compra.' },
  { name: 'Reportes en PDF', text: 'Por turno, por día o por rango de fechas.' },
  { name: 'Tarjeta en el celular', text: 'Tu programa vive en Apple Wallet y Google Wallet.' },
  { name: 'Canjes seguros', text: 'Cada canje usa un código único de un solo uso.' },
];

/** Tableta con el panel real: llega recostada y se endereza con el scroll. */
function Tablet() {
  const calm = useReducedMotion();
  const box = useRef(null);
  const { scrollYProgress } = useScroll({ target: box, offset: ['start end', 'start 20%'] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [28, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);

  return (
    <div ref={box} className="rhl-tablet">
      <motion.picture style={calm ? undefined : { rotateX, scale }}>
        <source media="(max-width: 700px)" srcSet={tall} width={820} height={1828} />
        <img
          src={wide}
          width={2352}
          height={1952}
          loading="lazy"
          decoding="async"
          alt="Panel de RewardsHub con datos de ejemplo: 412 clientes, ingresos de 30 días, recompensas canjeadas y la lista de clientes que llevan más de 30 días sin volver"
        />
      </motion.picture>
      <small>Panel real de RewardsHub con datos de ejemplo</small>
    </div>
  );
}

/** 04 · Funciones: el panel del negocio y la lista de todo lo incluido. */
export function FeaturesSection() {
  const reveal = useReveal();
  return (
    <section id="funciones" className="rhl-features">
      <div className="rhl-head">
        <motion.h2 {...reveal()}>Mira quién vuelve y quién ya&nbsp;no</motion.h2>
        <motion.p {...reveal(0.08)}>
          Tu panel cuenta clientes, ventas y canjes por ti. Y te avisa qué clientes llevan 30 días sin venir, para que los invites a regresar.
        </motion.p>
      </div>

      <Tablet />

      <div className="rhl-included">
        <motion.h2 {...reveal()}>Todo viene incluido</motion.h2>
        <ul>
          {FEATURES.map((f, i) => (
            <motion.li key={f.name} {...reveal((i % 4) * 0.06)}>
              <h3>{f.name}</h3>
              <p>{f.text}</p>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
