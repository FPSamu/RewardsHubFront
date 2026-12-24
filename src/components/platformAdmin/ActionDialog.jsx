import { useId, useLayoutEffect, useRef, useState } from 'react';
import { errorMessage } from '../../services/platformAdmin/api';
import { pageButton } from './parts';
import { ErrorNote } from './Status';

/** Confirmación de una acción. `onSubmit` devuelve una promesa; si falla, el error se muestra aquí. */
export const ActionDialog = ({ title, submitLabel, busyLabel, canSubmit = true, onSubmit, onClose, children }) => {
  const id = useId();
  const dialog = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Nativo: atrapa el foco, y al cerrarse lo devuelve al botón que lo abrió
  useLayoutEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSubmit();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby={id}
      onCancel={(e) => { e.preventDefault(); if (!busy) onClose(); }}
      onClose={() => { if (!dialog.current?.open) onClose(); }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-lg border border-neutral-200 bg-white p-5 text-neutral-950 backdrop:bg-black/50 sm:p-6"
    >
      <form onSubmit={submit} className="space-y-5">
        <h2 id={id} className="break-words text-[20px] font-bold">{title}</h2>
        {children}
        {error && <ErrorNote>{error}</ErrorNote>}
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={busy || !canSubmit} className="min-h-[44px] rounded-md bg-neutral-950 px-5 text-[15px] font-semibold text-white hover:bg-neutral-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-950 disabled:opacity-40">
            {busy ? busyLabel : submitLabel}
          </button>
          <button type="button" onClick={onClose} disabled={busy} className={pageButton}>Cancelar</button>
        </div>
      </form>
    </dialog>
  );
};
