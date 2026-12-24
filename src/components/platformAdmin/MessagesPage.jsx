import { NavLink } from 'react-router-dom';
import { PageHeader } from './parts';

const TABS = [
  ['/plataforma/mensajes', 'Tarjeta'],
  ['/plataforma/mensajes/correos', 'Correos'],
  ['/plataforma/mensajes/notificaciones', 'Notificaciones'],
];

/** Encabezado y pestañas que comparten la tarjeta y los dos historiales. */
export const MessagesPage = ({ source, action, children }) => (
  <>
    <PageHeader title="Mensajes" source={source}>{action}</PageHeader>
    <nav aria-label="Mensajes" className="mb-6 flex gap-5 border-b border-neutral-200">
      {TABS.map(([to, label]) => (
        <NavLink
          key={to}
          to={to}
          end
          className={({ isActive }) => `-mb-px flex min-h-[44px] items-center border-b-2 text-[15px] font-semibold ${
            isActive ? 'border-brand-primary text-neutral-950' : 'border-transparent text-neutral-600 hover:text-neutral-950'
          }`}
        >
          {label}
        </NavLink>
      ))}
    </nav>
    {children}
  </>
);
