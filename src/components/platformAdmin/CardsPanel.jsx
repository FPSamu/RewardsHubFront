import { useContext, useState } from 'react';
import { createCard, errorMessage, listCards, updateCard } from '../../services/platformAdmin/api';
import { CardForm } from './CardForm';
import { formatSeriesDay, PLATFORMS } from './labels';
import { MessagesPage } from './MessagesPage';
import { Empty, pageButton, Resource } from './parts';
import { ErrorNote } from './Status';
import { AuthErrorContext, usePanelData } from './usePanelData';

const STATES = { visible: 'Visible ahora', scheduled: 'Programada', off: 'Sin publicar', finished: 'Terminada' };

const useSave = (onSaved) => {
  const onAuthError = useContext(AuthErrorContext);
  return async (request) => {
    try {
      await request();
    } catch (err) {
      onAuthError(err);
      throw err;
    }
    onSaved();
  };
};

const CardRow = ({ card, onSaved }) => {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const save = useSave(onSaved);

  const toggle = async () => {
    setBusy(true);
    setError('');
    try {
      await save(() => updateCard(card.id, { isActive: !card.isActive }));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (editing) {
    return (
      <li className="px-4 py-5 sm:px-6">
        <CardForm card={card} onCancel={() => setEditing(false)} onSave={(form) => save(() => updateCard(card.id, form)).then(() => setEditing(false))} />
      </li>
    );
  }

  const platforms = PLATFORMS.filter(([id]) => card.platforms.includes(id)).map(([, label]) => label).join(' y ');
  return (
    <li className="space-y-3 px-4 py-4 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div className="flex min-w-0 flex-1 basis-64 gap-4">
          {card.imageUrl && <img src={card.imageUrl} alt="" className="h-12 w-24 shrink-0 rounded-md object-cover" />}
          <div className="min-w-0 text-[14px] text-neutral-700">
            <h2 className="break-words text-[16px] font-semibold text-neutral-950">{card.title}</h2>
            <p><span className="font-semibold text-neutral-950">{STATES[card.state]}</span>, del {formatSeriesDay(card.startDay)} al {formatSeriesDay(card.endDay)}. {platforms}.</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {card.state !== 'finished' && (
            <button type="button" disabled={busy} onClick={toggle} aria-label={`${card.isActive ? 'Quitar de la app' : 'Publicar'}: ${card.title}`} className={pageButton}>
              {busy ? 'Guardando…' : card.isActive ? 'Quitar de la app' : 'Publicar'}
            </button>
          )}
          <button type="button" disabled={busy} onClick={() => setEditing(true)} aria-label={`Editar ${card.title}`} className={pageButton}>Editar</button>
        </div>
      </div>
      {error && <ErrorNote>{error}</ErrorNote>}
    </li>
  );
};

export const CardsPanel = () => {
  const [creating, setCreating] = useState(false);
  const source = usePanelData(listCards);
  const save = useSave(source.reload);

  return (
    <MessagesPage
      source={source}
      action={source.data && !creating && <button type="button" onClick={() => setCreating(true)} className={pageButton}>Nueva tarjeta</button>}
    >
      <p className="mb-4 max-w-[70ch] text-[14px] text-neutral-600">
        Sale en el inicio de la app de clientes, desde la versión 1.2.4. Solo hay un espacio, así que se ve una a la vez.
      </p>
      {creating && (
        <div className="mb-6 rounded-lg border border-neutral-200 bg-white p-4 sm:p-6">
          <CardForm onCancel={() => setCreating(false)} onSave={(form) => save(() => createCard(form)).then(() => setCreating(false))} />
        </div>
      )}
      <Resource source={source} loading="Cargando tarjetas…">
        {(cards) => (cards.length ? (
          <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
            {cards.map((card) => <CardRow key={card.id} card={card} onSaved={source.reload} />)}
          </ul>
        ) : !creating && <Empty>Todavía no hay tarjetas.</Empty>)}
      </Resource>
    </MessagesPage>
  );
};
