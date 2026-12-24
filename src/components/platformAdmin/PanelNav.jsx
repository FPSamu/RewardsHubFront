import { useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const ITEMS = [
  ['', 'Resumen', 'M4 13h6V4H4zm10 7h6V4h-6zM4 20h6v-3H4z'],
  ['negocios', 'Negocios', 'M4 10v10h16V10M3 10l2-6h14l2 6zm7 10v-6h4v6'],
  ['clientes', 'Clientes', 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 10a8 8 0 0 1 16 0'],
  ['mensajes', 'Mensajes', 'M4 6h16v12H4zm0 1l8 6 8-6'],
  ['funciones', 'Funciones', 'M8 6h8a5 5 0 0 1 0 12H8A5 5 0 0 1 8 6zm0 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'],
  ['registro', 'Registro', 'M6 3h12v18H6zm3 5h6m-6 4h6m-6 4h4'],
];

/** Barra lateral; en el celular, barra inferior. */
export const PanelNav = () => {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <nav
      aria-label="Panel"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-neutral-200 bg-white pb-[env(safe-area-inset-bottom)] md:static md:w-44 md:shrink-0 md:border-0 md:bg-transparent md:pb-0"
    >
      <ul className="flex md:sticky md:top-8 md:flex-col md:gap-1">
        {ITEMS.map(([path, label, icon]) => (
          <li key={label} className="flex-auto">
            <NavLink
              to={path ? `/plataforma/${path}` : '/plataforma'}
              end={!path}
              className={({ isActive }) =>
                `flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[12px] font-semibold max-[359px]:text-[11px] md:min-h-[44px] md:flex-row md:justify-start md:gap-3 md:rounded-md md:px-3 md:text-[15px] ${
                  isActive ? 'text-neutral-950 md:bg-brand-muted' : 'text-neutral-600 hover:text-neutral-950'
                }`}
            >
              {({ isActive }) => (
                <>
                  <svg viewBox="0 0 24 24" aria-hidden="true" className={`h-5 w-5 shrink-0 ${isActive ? 'text-brand-hover' : ''}`} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                    <path d={icon} />
                  </svg>
                  {label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};
