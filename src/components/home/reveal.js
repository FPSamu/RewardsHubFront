import { useReducedMotion } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1];

/** Entrada de los textos al aparecer en pantalla; con "reducir movimiento" no hace nada. */
export function useReveal() {
  const calm = useReducedMotion();
  return (delay = 0) =>
    calm
      ? {}
      : {
          initial: { opacity: 0, y: 28 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: '-80px' },
          transition: { duration: 0.7, delay, ease: EASE },
        };
}
