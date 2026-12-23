import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';

import wide from '../../assets/landing/night-wide.webp';
import tall from '../../assets/landing/night-tall.webp';
import { InkLogo } from './HomeNav';
import { APP_STORE_URL, SIGNUP, SIGNUP_CLIENT } from './links';
import { useReveal } from './reveal';
import { Scene } from './Scene';

const YEAR = new Date().getFullYear();

const COLUMNS = [
  {
    title: 'Producto',
    links: [
      { label: 'Cómo funciona', to: '#como-funciona' },
      { label: 'Funciones', to: '#funciones' },
      { label: 'Precios', to: '#precios' },
    ],
  },
  {
    title: 'Clientes',
    links: [
      { label: 'Crear cuenta', to: SIGNUP_CLIENT },
      { label: 'Descargar app', to: APP_STORE_URL },
      { label: 'Negocios cerca', to: '/client/dashboard/map' },
    ],
  },
  {
    title: 'Empresa',
    links: [
      // Mismo correo que aparece en el aviso de privacidad
      { label: 'Contacto', to: 'mailto:rewardshubplat@gmail.com' },
      { label: 'Términos', to: '/terminos' },
      { label: 'Privacidad', to: '/privacidad' },
    ],
  },
];

function FooterLink({ label, to }) {
  if (to.startsWith('/')) return <Link to={to}>{label}</Link>;
  const external = to.startsWith('https:') ? { target: '_blank', rel: 'noopener noreferrer' } : {};
  return (
    <a href={to} {...external}>
      {label}
    </a>
  );
}

/** 08 · Cierre: la misma barra de noche; la lámpara se enciende al llegar. */
export function ClosingSection() {
  const calm = useReducedMotion();
  const reveal = useReveal();
  return (
    <section aria-label="Empieza hoy" className="rhl-closing">
      <Scene wide={wide} tall={tall} />
      {!calm && (
        <motion.div
          aria-hidden="true"
          className="rhl-dark"
          initial={{ opacity: 0.8 }}
          whileInView={{ opacity: [0.8, 0.25, 0.65, 0] }}
          viewport={{ once: true, amount: 0.45 }}
          transition={{ duration: 1.1, times: [0, 0.12, 0.24, 1] }}
        />
      )}
      <div className="rhl-text">
        <motion.h2 {...reveal()}>Tu próximo cliente fiel ya va en&nbsp;camino</motion.h2>
        <motion.div {...reveal(0.1)} className="rhl-actions">
          <Link to={SIGNUP} className="rhl-cta">
            Prueba 1 mes gratis
          </Link>
          <Link to={SIGNUP_CLIENT} className="rhl-link">
            Soy cliente, crear cuenta
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="rhl-footer">
      <div>
        <InkLogo />
        <p>La plataforma de lealtad para negocios locales.</p>
      </div>
      <nav aria-label="Enlaces del sitio">
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h2>{col.title}</h2>
            <ul>
              {col.links.map((l) => (
                <li key={l.label}>
                  <FooterLink {...l} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <small>© {YEAR} RewardsHub</small>
    </footer>
  );
}
