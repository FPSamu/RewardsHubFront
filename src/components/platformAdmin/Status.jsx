import { useEffect, useState } from 'react';

const SLOW_MS = 4000;

/** Si tarda, explica por qué: el servidor gratuito se duerme tras 15 minutos. */
export const Loading = ({ children = 'Cargando…' }) => {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_MS);
    return () => clearTimeout(timer);
  }, []);
  return (
    <p role="status" className="py-12 text-center text-[15px] text-neutral-600">
      {slow ? 'El servidor está despertando. Puede tardar cerca de un minuto.' : children}
    </p>
  );
};

export const ErrorNote = ({ children, onRetry }) => (
  <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-accent-dangerBorder bg-accent-dangerBg px-4 py-3 text-[14px] text-neutral-900">
    <span>{children}</span>
    {onRetry && (
      <button type="button" onClick={onRetry} className="min-h-[44px] font-semibold underline underline-offset-2">
        Reintentar
      </button>
    )}
  </div>
);
