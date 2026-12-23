import { useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

import { useReveal } from './reveal';

const FAQS = [
  {
    q: '¿Necesito hardware especial para escanear?',
    a: 'No. Escaneas el QR de tus clientes con la cámara de cualquier celular desde la app o desde la página de RewardsHub. Sin terminales ni lectores.',
  },
  {
    q: '¿Mis clientes tienen que descargar una app?',
    a: 'Tus clientes crean su cuenta gratis en RewardsHub para tener su QR y ver sus puntos. Pueden ver su tarjeta en la página o en la app, y también puede vivir en Apple Wallet o Google Wallet.',
  },
  {
    q: '¿Cómo funciona el mes gratis?',
    a: 'Eliges el plan mensual o el anual y registras tu tarjeta para activar la prueba. Los primeros 30 días no se te cobra nada. Al terminar se cobra el plan que elegiste, a menos que canceles antes.',
  },
  {
    q: '¿Puedo manejar varias sucursales?',
    a: '¡Sí! Puedes agregar tantas sucursales como tenga tu negocio, controlas cada sucursal desde el mismo dashboard y ves en cuál se escaneó cada compra.',
  },
  {
    q: '¿Qué pasa con los puntos si cancelo?',
    a: 'Tu plan sigue activo hasta el final del periodo que ya pagaste. Los puntos que juntaron tus clientes se quedan guardados en sus cuentas.',
  },
];

function FaqItem({ item, open, onToggle }) {
  const calm = useReducedMotion();
  const id = useId();
  return (
    <li>
      <h3>
        <button type="button" id={`${id}-q`} aria-expanded={open} aria-controls={open ? `${id}-a` : undefined} onClick={onToggle}>
          {item.q}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
            <path d="M3 12h18" />
            <path d="M12 3v18" />
          </svg>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-a`}
            role="region"
            aria-labelledby={`${id}-q`}
            initial={calm ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: calm ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <p>{item.a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

/** 07 · Preguntas frecuentes, una abierta a la vez. */
export function FaqSection() {
  const reveal = useReveal();
  const [open, setOpen] = useState(0);
  return (
    <section id="preguntas" className="rhl-faq">
      <motion.h2 {...reveal()}>Lo que todos preguntan</motion.h2>
      <motion.ul {...reveal(0.08)}>
        {FAQS.map((item, i) => (
          <FaqItem key={item.q} item={item} open={open === i} onToggle={() => setOpen((cur) => (cur === i ? null : i))} />
        ))}
      </motion.ul>
    </section>
  );
}
