import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

/** Imagen 3D a todo lo ancho, con versión alta para celular. Se desliza un poco más lento que la página. */
export function Scene({ wide, tall, alt = '' }) {
  const calm = useReducedMotion();
  const box = useRef(null);
  const { scrollYProgress } = useScroll({ target: box, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-5%', '5%']);

  return (
    <div ref={box} className="rhl-scene">
      <motion.picture style={calm ? undefined : { y }}>
        {tall && <source media="(max-width: 700px)" srcSet={tall} />}
        <img src={wide} alt={alt} loading="lazy" decoding="async" />
      </motion.picture>
    </div>
  );
}
