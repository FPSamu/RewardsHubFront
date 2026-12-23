import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

import wide from '../../assets/landing/client-wide.webp';
import tall from '../../assets/landing/client-tall.webp';
import { APP_STORE_URL, SIGNUP_CLIENT } from './links';
import { useReveal } from './reveal';
import { Scene } from './Scene';

/** 05 · Clientes: la cuenta gratis y el QR único. */
export function ClientsSection() {
  const reveal = useReveal();
  return (
    <section id="clientes" className="rhl-clients">
      <Scene wide={wide} tall={tall} alt="Celular de un cliente con su código QR de RewardsHub, sus puntos y sus recompensas" />
      <div className="rhl-text">
        <motion.h2 {...reveal()}>Tus puntos, en todos lados</motion.h2>
        <motion.p {...reveal(0.08)}>
          ¿Eres cliente? Crea tu cuenta gratis y usa un solo QR en todos los negocios RewardsHub.
        </motion.p>
        <motion.div {...reveal(0.14)} className="rhl-actions">
          <Link to={SIGNUP_CLIENT} className="rhl-cta">
            Crear mi cuenta gratis
          </Link>
          <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" className="rhl-link">
            Descargar la app
          </a>
        </motion.div>
      </div>
    </section>
  );
}
