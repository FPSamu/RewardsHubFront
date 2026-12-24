import { useCallback, useEffect, useState } from 'react';
import { createFlag, errorMessage, listFlags, updateFlag } from '../../services/platformAdmin/api';
import { FlagForm } from './FlagForm';
import { appsSummary, audienceSummary, today } from './labels';
import { ErrorNote, Loading } from './Status';

const Switch = ({ on, busy, label, onClick }) => (
  <button
    type="button"
    role="switch"
    aria-checked={on}
    aria-label={label}
    disabled={busy}
    onClick={onClick}
    className="flex min-h-[44px] shrink-0 items-center gap-2 text-[14px] font-semibold text-neutral-900 disabled:opacity-60"
  >
    <span className="sm:w-[5.5rem] sm:text-right">{busy ? 'Guardando…' : on ? 'Encendida' : 'Apagada'}</span>
    <span className={`relative h-7 w-12 rounded-pill ${on ? 'bg-brand-primary' : 'bg-neutral-400'}`}>
      <span className={`absolute top-1 h-5 w-5 rounded-pill bg-white shadow-xs ${on ? 'left-6' : 'left-1'}`} />
    </span>
  </button>
);

const FlagRow = ({ flag, onSaved, onAuthError }) => {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const save = async (changes) => {
    try {
      onSaved(await updateFlag(flag.key, changes));
    } catch (err) {
      onAuthError(err);
      throw err;
    }
  };

  const toggle = async () => {
    setBusy(true);
    setError('');
    try {
      await save({ enabled: !flag.enabled });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const overdue = flag.reviewBy && flag.reviewBy < today();

  return (
    <li className="space-y-4 px-4 py-5 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div className="min-w-0 flex-1 basis-64">
          <h2 className="text-[16px] font-semibold text-neutral-950">{flag.description}</h2>
          <p className="mt-0.5 break-all font-mono text-[13px] text-neutral-600">{flag.key}</p>
        </div>
        <Switch on={flag.enabled} busy={busy} label={flag.description} onClick={toggle} />
      </div>

      {error && <ErrorNote>{error}</ErrorNote>}

      {editing ? (
        <FlagForm flag={flag} onCancel={() => setEditing(false)} onSave={(changes) => save(changes).then(() => setEditing(false))} />
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-[14px] text-neutral-700">
          <p>
            {appsSummary(flag)}. {flag.enabled ? 'Encendida para' : 'Al encenderla, para'} {audienceSummary(flag)}.
            {flag.minVersion && ` Desde la versión ${flag.minVersion}.`}
            {flag.reviewBy && (
              <span className={overdue ? 'font-semibold text-accent-danger' : ''}>
                {overdue ? ` Tocaba revisarla el ${flag.reviewBy}.` : ` Revisar antes del ${flag.reviewBy}.`}
              </span>
            )}
          </p>
          <button type="button" onClick={() => setEditing(true)} aria-label={`Editar ${flag.description}`} className="min-h-[44px] font-semibold text-neutral-900 underline underline-offset-2">
            Editar
          </button>
        </div>
      )}
    </li>
  );
};

export const FlagsPanel = ({ onAuthError }) => {
  const [flags, setFlags] = useState(null);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);

  const load = useCallback(() => {
    setError('');
    setFlags(null);
    listFlags().then(setFlags).catch((err) => {
      onAuthError(err);
      setError(errorMessage(err));
    });
  }, [onAuthError]);

  useEffect(load, [load]);

  const replace = (saved) => setFlags((list) => list.map((f) => (f.key === saved.key ? saved : f)));

  const create = async (body) => {
    try {
      const saved = await createFlag(body);
      setFlags((list) => [...list, saved].sort((a, b) => a.key.localeCompare(b.key)));
      setCreating(false);
    } catch (err) {
      onAuthError(err);
      throw err;
    }
  };

  return (
    <section aria-labelledby="flags-title">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 id="flags-title" className="text-[26px] font-bold text-neutral-950">Funciones</h1>
          <p className="mt-1 max-w-[60ch] text-[15px] text-neutral-700">
            Enciende o apaga lo que ya viene en las apps y la web. Los cambios llegan cuando cada persona vuelve a abrir la app.
          </p>
        </div>
        {flags && !creating && (
          <button type="button" onClick={() => setCreating(true)} className="min-h-[44px] rounded-md border border-neutral-400 bg-white px-4 text-[15px] font-semibold text-neutral-950 hover:bg-neutral-100">
            Nueva función
          </button>
        )}
      </div>

      {creating && (
        <div className="mb-6 rounded-lg border border-neutral-200 bg-white p-4 sm:p-6">
          <FlagForm onCancel={() => setCreating(false)} onSave={create} />
        </div>
      )}

      {error && <ErrorNote onRetry={load}>{error}</ErrorNote>}
      {!flags && !error && <Loading>Cargando funciones…</Loading>}
      {flags?.length === 0 && <p className="py-12 text-center text-[15px] text-neutral-600">Todavía no hay funciones.</p>}
      {flags?.length > 0 && (
        <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
          {flags.map((flag) => <FlagRow key={flag.key} flag={flag} onSaved={replace} onAuthError={onAuthError} />)}
        </ul>
      )}
    </section>
  );
};
