import { Link } from 'react-router-dom';

import rMark from '../../assets/landing/r-mark.svg';
import iconQr from '../../assets/landing/icon-qr.svg';
import arrowInk from '../../assets/landing/icon-arrow-right-ink.svg';
import arrowLight from '../../assets/landing/icon-arrow-right-light.svg';
import arrowAmber from '../../assets/landing/icon-arrow-right-amber.svg';

/** Rutas de registro. Sin ?tipo=, AuthPage pregunta primero si es cliente o negocio. */
export const SIGNUP = '/signup';
export const SIGNUP_CLIENT = '/signup?tipo=cliente';
export const SIGNUP_BUSINESS = '/signup?tipo=negocio';

/** Logotipo oficial: la R con estrella sustituye la primera letra. */
export function Logo({ className = '' }) {
  return (
    <Link to="/" aria-label="RewardsHub, inicio" className={`flex items-end gap-px ${className}`}>
      <img src={rMark} alt="" width={31} height={28} className="h-7 w-[31px]" />
      <span className="font-rh-logo text-2xl font-bold leading-[26px] tracking-[-0.01em] text-rh-brand-400">
        ewardsHub
      </span>
    </Link>
  );
}

const BUTTON_VARIANTS = {
  primary: { box: 'bg-rh-brand-400 text-rh-ink-950 hover:shadow-[0_0_24px_rgba(255,183,51,0.45)] focus-visible:outline-rh-brand-400', arrow: arrowInk },
  secondaryDark: { box: 'border-[1.5px] border-rh-on-dark text-rh-on-dark hover:bg-rh-on-dark/10 focus-visible:outline-rh-brand-400', arrow: arrowLight },
  dark: { box: 'bg-rh-ink-950 text-rh-paper-50 hover:shadow-[0_0_24px_rgba(19,17,10,0.35)] focus-visible:outline-rh-ink-950', arrow: arrowLight },
  ghostLight: { box: 'border-[1.5px] border-rh-on-light text-rh-on-light hover:bg-rh-on-light/5 focus-visible:outline-rh-ink-950', arrow: arrowInk },
};

/**
 * Botón pill de la landing. Hover: escala 1.03 + glow; press: 0.97.
 * `compact` usa el padding vertical de 16px de la barra de navegación.
 */
export function RhButton({ to, children, variant = 'primary', arrow = false, compact = false, className = '', ...rest }) {
  const v = BUTTON_VARIANTS[variant];
  // Anclas y enlaces externos van con <a>; rutas de la app con <Link>.
  const external = /^https?:/.test(to);
  const Tag = to.startsWith('#') || external ? 'a' : Link;
  const target = to.startsWith('#') ? { href: to } : external ? { href: to, target: '_blank', rel: 'noopener noreferrer' } : { to };
  return (
    <Tag
      {...target}
      className={`group inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-full px-[26px] ${compact ? 'py-4' : 'py-[18px]'} font-rh-sans text-base font-semibold leading-none tracking-[-0.006em] transition-[transform,box-shadow,background-color] duration-200 hover:scale-[1.03] active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${v.box} ${className}`}
      {...rest}
    >
      {children}
      {arrow && (
        <img src={v.arrow} alt="" width={20} height={20} className="size-5 transition-transform duration-200 group-hover:translate-x-1" />
      )}
    </Tag>
  );
}

/**
 * Acceso para clientes finales, debajo de los botones del hero. Va discreto
 * para no competir con la acción principal (la prueba para negocios).
 */
export function ClientAccess({ className = '' }) {
  return (
    <Link
      to={SIGNUP_CLIENT}
      className={`group inline-flex min-h-11 items-center justify-center gap-2.5 font-rh-sans text-base leading-[1.4] text-rh-on-dark-muted transition-colors hover:text-rh-on-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rh-brand-400 md:justify-start ${className}`}
    >
      <img src={iconQr} alt="" width={20} height={20} className="size-5 shrink-0" />
      <span>
        ¿Eres cliente?{' '}
        <span className="font-semibold text-rh-brand-400 underline decoration-1 underline-offset-4">Junta puntos gratis</span>
      </span>
      <img src={arrowAmber} alt="" width={18} height={18} className="hidden size-[18px] shrink-0 transition-transform duration-200 group-hover:translate-x-1 min-[360px]:block" />
    </Link>
  );
}
