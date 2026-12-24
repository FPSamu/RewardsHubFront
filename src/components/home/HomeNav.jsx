import { useEffect, useId, useState } from 'react';
import { Link } from 'react-router-dom';

import { SIGNUP } from './links';

const NAV_LINKS = [
  { href: '#como-funciona', label: 'Cómo funciona' },
  { href: '#funciones', label: 'Funciones' },
  { href: '#precios', label: 'Precios' },
  { href: '#preguntas', label: 'Preguntas' },
];

/** Logotipo: la R siempre en ámbar; el texto cambia de tinta a blanco con la luz de la escena. */
export function InkLogo() {
  return (
    <Link to="/" className="rhc-logo">
      <span className="sr-only">RewardsHub, inicio</span>
      <svg viewBox="0 0 31 28" fill="currentColor" aria-hidden="true">
        <path d="M.5 8.8h8.1l8 11.5L5.9 27.7l3.3-12.3zM9.2.3h12.7c4.1.7 7.9 4.1 7.9 8.8 0 4.6-3 6.5-4.1 7.1l4.8 11.5-7.4-3.9-7.4-10.5h3.2c2.9 0 5.2-.9 5.2-3.8 0-3.4-3.1-4.5-5.2-4.5h-7.6z" />
      </svg>
      <span aria-hidden="true">ewardsHub</span>
    </Link>
  );
}

function Links({ onClick }) {
  return (
    <ul>
      {NAV_LINKS.map((l) => (
        <li key={l.href}>
          <a href={l.href} onClick={onClick}>
            {l.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Barra de la apertura. Los estilos están en CounterOpening.css. */
export function HomeNav() {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header>
      <nav aria-label="Principal" className="rhc-nav">
        <InkLogo />
        <div className="rhc-bar">
          <Links />
          <Link to="/login" className="rhc-login">
            Soy cliente
          </Link>
          <Link to={SIGNUP} className="rhc-start">
            Empieza gratis
          </Link>
          <button
            type="button"
            className="rhc-menu"
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((o) => !o)}
          >
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              <path d={open ? 'M6 6l12 12M18 6L6 18' : 'M4 8h16M4 16h16'} />
            </svg>
          </button>
        </div>

        {open && (
          <div id={panelId} className="rhc-panel">
            <Links onClick={close} />
            <Link to="/login" className="rhc-login">
              Soy cliente
            </Link>
            <Link to={SIGNUP} className="rhc-start">
              Empieza gratis
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}
