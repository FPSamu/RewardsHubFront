/** Piezas que comparten las pantallas del panel. */
import { useContext, useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { errorMessage, setInternal } from '../../services/platformAdmin/api';
import { formatCount, timeAgo } from './labels';
import { ErrorNote, Loading } from './Status';
import { AuthErrorContext } from './usePanelData';

const SLOW_MS = 4000;

/** "Actualizado hace X s". Con datos en pantalla, aquí se avisa si algo falla o tarda. */
const Updated = ({ source }) => {
  const [, tick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(timer);
  }, []);
  const { updatedAt, startedAt, error, reload } = source;
  const waking = startedAt && Date.now() - startedAt > SLOW_MS;
  return (
    <p className="text-[13px] tabular-nums text-neutral-600">
      {waking ? 'El servidor está despertando. ' : error && <span className="font-semibold text-neutral-950">No se pudo actualizar. </span>}
      Actualizado {timeAgo(updatedAt)}.{' '}
      {error && !startedAt && (
        <button type="button" onClick={reload} className="min-h-[44px] font-semibold text-neutral-900 underline underline-offset-2">Reintentar</button>
      )}
    </p>
  );
};

export const PageHeader = ({ title, back, source, children }) => (
  <div className="mb-6">
    {back && (
      <Link to={back.to} className="inline-flex min-h-[44px] items-center text-[14px] font-semibold text-neutral-800 underline underline-offset-2">
        {back.label}
      </Link>
    )}
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
      <h1 className="min-w-0 break-words text-[26px] font-bold text-neutral-950">{title}</h1>
      {children}
    </div>
    {source?.data && <Updated source={source} />}
  </div>
);

/** Carga y error de la primera vez; después siempre hay datos que mostrar. */
export const Resource = ({ source, loading, children }) => {
  if (source.data) return <div className={source.stale ? 'opacity-60' : ''} aria-busy={source.stale}>{children(source.data)}</div>;
  if (source.error && !source.startedAt) return <ErrorNote onRetry={source.reload}>{source.error}</ErrorNote>;
  return <Loading>{loading}</Loading>;
};

export const Section = ({ title, hint, action, children }) => {
  const id = useId();
  return (
    <section aria-labelledby={id} className="mb-8 rounded-lg border border-neutral-200 bg-white p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div>
          <h2 id={id} className="text-[17px] font-semibold text-neutral-950">{title}</h2>
          {hint && <p className="mt-0.5 max-w-[65ch] text-[14px] text-neutral-600">{hint}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
};

export const Facts = ({ items }) => (
  <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
    {items.map(([label, value]) => (
      <div key={label} className="min-w-0">
        <dt className="text-[13px] text-neutral-600">{label}</dt>
        <dd className="break-words text-[15px] tabular-nums text-neutral-950">{value}</dd>
      </div>
    ))}
  </dl>
);

export const Empty = ({ children }) => <p className="py-8 text-center text-[15px] text-neutral-600">{children}</p>;

export const InternalTag = () => (
  <span className="shrink-0 rounded-xs border border-neutral-300 px-1.5 text-[12px] font-semibold text-neutral-700">Interna</span>
);

export const BlockedTag = () => (
  <span className="shrink-0 rounded-xs border border-neutral-950 bg-neutral-950 px-1.5 text-[12px] font-semibold text-white">Bloqueada</span>
);

export const inputClass =
  'w-full rounded-md border border-neutral-300 bg-white px-3 py-2.5 text-[15px] text-neutral-950 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-border';

export const Field = ({ label, hint, children }) => {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-[14px] font-semibold text-neutral-900">{label}</label>
      {children({ id, 'aria-describedby': hint ? `${id}-hint` : undefined })}
      {hint && <p id={`${id}-hint`} className="mt-1 text-[13px] text-neutral-600">{hint}</p>}
    </div>
  );
};

export const Choices = ({ legend, type, options, isChecked, onChange }) => {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-1 text-[14px] font-semibold text-neutral-900">{legend}</legend>
      <div className="flex flex-wrap gap-x-5">
        {options.map(([value, label]) => (
          <label key={value} className="flex min-h-[44px] cursor-pointer items-center gap-2 text-[15px] text-neutral-900">
            <input type={type} name={name} checked={isChecked(value)} onChange={() => onChange(value)} className="h-4 w-4 accent-brand-primary" />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
};

export const selectClass =
  'min-h-[44px] rounded-md border border-neutral-300 bg-white px-3 text-[15px] text-neutral-950 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-border';

export const Select = ({ label, value, onChange, options }) => (
  <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={selectClass}>
    {options.map(([id, text]) => <option key={id} value={id}>{text}</option>)}
  </select>
);

/** Busca 300 ms después de la última tecla. */
export const SearchBox = ({ value, onSearch, label = 'Buscar por nombre o correo' }) => {
  const [text, setText] = useState(value);
  const handler = useRef(onSearch);
  handler.current = onSearch;
  useEffect(() => {
    if (text.trim() === value) return undefined;
    const timer = setTimeout(() => handler.current(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text, value]);
  return (
    <input
      type="search"
      aria-label={label}
      placeholder={label}
      maxLength={100}
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck="false"
      value={text}
      onChange={(e) => setText(e.target.value)}
      className={`${selectClass} min-w-0 flex-1 basis-60 placeholder:text-neutral-500`}
    />
  );
};

export const pageButton = 'min-h-[44px] rounded-md border border-neutral-400 bg-white px-4 text-[14px] font-semibold text-neutral-950 hover:bg-neutral-100 disabled:opacity-40';

export const Pagination = ({ data, onPage }) => {
  const { total, page, pageSize, items } = data;
  if (!total) return null;
  const first = (page - 1) * pageSize + 1;
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-[14px] tabular-nums text-neutral-700">
        {items.length ? `${formatCount(first)} a ${formatCount(first + items.length - 1)} de ${formatCount(total)}` : `${formatCount(total)} en total`}
      </p>
      {(page > 1 || total > pageSize) && (
        <div className="flex gap-2">
          <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)} className={pageButton}>Anterior</button>
          <button type="button" disabled={page * pageSize >= total} onClick={() => onPage(page + 1)} className={pageButton}>Siguiente</button>
        </div>
      )}
    </div>
  );
};

/** Marca de cuenta interna: la saca de las métricas. */
export const InternalSetting = ({ type, id, initial }) => {
  const onAuthError = useContext(AuthErrorContext);
  const [isInternal, setValue] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const toggle = async () => {
    setBusy(true);
    setError('');
    try {
      await setInternal(type, id, !isInternal);
      setValue(!isInternal);
    } catch (err) {
      onAuthError(err);
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Section
      title={isInternal ? 'Cuenta interna' : 'Cuenta real'}
      hint={isInternal
        ? 'Es de prueba o del equipo. No cuenta en las métricas.'
        : 'Cuenta en las métricas. Si es de prueba o del equipo, márcala como interna.'}
      action={(
        <button type="button" onClick={toggle} disabled={busy} className={pageButton}>
          {busy ? 'Guardando…' : isInternal ? 'Quitar la marca' : 'Marcar como interna'}
        </button>
      )}
    >
      {error && <ErrorNote>{error}</ErrorNote>}
    </Section>
  );
};
