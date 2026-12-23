import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

import wide from '../../assets/landing/rewards-wide.webp';
import tall from '../../assets/landing/rewards-tall.webp';
import { useReveal } from './reveal';
import { Scene } from './Scene';

/** Toldo de la tienda: se desenrolla mientras la sección entra en pantalla. */
function Awning() {
  const calm = useReducedMotion();
  const box = useRef(null);
  const { scrollYProgress } = useScroll({ target: box, offset: ['start end', 'start 45%'] });
  const scaleY = useTransform(scrollYProgress, [0, 1], [0.25, 1]);

  return (
    <div ref={box} aria-hidden="true" className="rhl-awning">
      <motion.div style={calm ? undefined : { scaleY }} />
    </div>
  );
}

/** 02 · Premios: el negocio decide qué regala y cuántos puntos cuesta. */
export function RewardsSection() {
  const reveal = useReveal();
  return (
    <section id="como-funciona" className="rhl-rewards">
      <Awning />
      <Scene
        wide={wide}
        tall={tall}
        alt="Barra de una cafetería con el precio en puntos de cada premio: café de olla gratis por 90 puntos y concha gratis por 50 puntos"
      />
      <div className="rhl-text">
        <motion.h2 {...reveal()}>
          Tú pones los premios. <br />
          Ellos regresan por&nbsp;ellos.
        </motion.h2>
        <motion.p {...reveal(0.08)}>
          Decide cuántos puntos vale cada compra y qué se llevan a cambio: un café, un descuento, un 2×1 o lo que se te ocurra.
        </motion.p>
      </div>
      <small className="rhl-example">Premios y puntos de ejemplo</small>
    </section>
  );
}
