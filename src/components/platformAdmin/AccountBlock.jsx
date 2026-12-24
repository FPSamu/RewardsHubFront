/** Bloquear y desbloquear una cuenta, solo desde su detalle. */
import { useCallback, useContext, useState } from 'react';
import { blockAccount, errorMessage, getOpenInvoices, sendTemporaryPin, unblockAccount } from '../../services/platformAdmin/api';
import { ActionDialog } from './ActionDialog';
import { formatDay, formatDayTime, formatMoney } from './labels';
import { Facts, Field, inputClass, pageButton, Section } from './parts';
import { ErrorNote } from './Status';
import { AuthErrorContext, usePanelData } from './usePanelData';

const EFFECTS = {
  business: [
    'Se cierran todas sus sesiones, también las de sus cajeros, y no podrán volver a entrar.',
    'Deja de verse en el mapa y en la app, y sus códigos a domicilio se rechazan.',
    'Sus clientes conservan sus puntos por si regresa.',
  ],
  customer: [
    'Se cierra su sesión y no podrá volver a entrar.',
    'Si lo escanean en una caja, aparece “Esta cuenta está suspendida”. No puede sumar ni canjear.',
    'Deja de recibir notificaciones y correos de recompensas. Conserva sus puntos.',
  ],
};

const Effects = ({ items }) => (
  <ul className="list-disc space-y-1.5 pl-5 text-[15px] text-neutral-800">
    {items.map((text) => <li key={text}>{text}</li>)}
  </ul>
);

const Reason = ({ value, onChange }) => (
  <Field label="Motivo" hint="Solo se ve en este panel. La persona nunca lo ve.">
    {(p) => <textarea {...p} required rows={2} maxLength={300} value={value} onChange={(e) => onChange(e.target.value)} className={inputClass} />}
  </Field>
);

const sameName = (a, b) => {
  const clean = (text) => text.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
  return clean(a) === clean(b);
};

/** Llama a la API y avisa a PlatformAdmin si la sesión terminó. */
const useAction = () => {
  const onAuthError = useContext(AuthErrorContext);
  return (promise) => promise.catch((err) => { onAuthError(err); throw err; });
};

const BlockDialog = ({ type, account, onDone, onClose }) => {
  const run = useAction();
  const [reason, setReason] = useState('');
  const [name, setName] = useState('');
  const canPause = account.subscription?.canPauseBilling === true;
  const [pauseBilling, setPause] = useState(canPause);
  const isBusiness = type === 'business';

  const submit = async () => {
    await run(blockAccount(type, account.id, { reason: reason.trim(), pauseBilling: canPause && pauseBilling }));
    onDone({ at: new Date().toISOString(), reason: reason.trim() });
    // El botón está al final de la página y el resultado aparece arriba
    window.scrollTo({ top: 0 });
  };

  return (
    <ActionDialog
      title={`Bloquear a ${account.name}`}
      submitLabel="Bloquear cuenta"
      busyLabel="Bloqueando…"
      canSubmit={Boolean(reason.trim()) && (!isBusiness || sameName(name, account.name))}
      onSubmit={submit}
      onClose={onClose}
    >
      <Effects items={EFFECTS[type]} />
      <p className="text-[15px] text-neutral-800">Al intentar entrar verá que su cuenta está suspendida y a qué correo escribir.</p>
      <Reason value={reason} onChange={setReason} />
      {canPause && (
        <label className="flex cursor-pointer items-start gap-3 text-[15px]">
          <input type="checkbox" checked={pauseBilling} onChange={(e) => setPause(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-brand-primary" />
          <span>
            <span className="font-semibold">Pausar cobros</span>
            <span className="block text-[14px] text-neutral-700">Stripe deja de cobrarle mientras esté bloqueado. Si no, se le sigue cobrando.</span>
          </span>
        </label>
      )}
      {isBusiness && (
        <Field label="Para confirmar, escribe el nombre del negocio" hint={account.name}>
          {(p) => <input {...p} required value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" autoCorrect="off" spellCheck="false" className={inputClass} />}
        </Field>
      )}
    </ActionDialog>
  );
};

const UnblockDialog = ({ type, account, onDone, onClose }) => {
  const run = useAction();
  const [reason, setReason] = useState('');
  const submit = async () => {
    await run(unblockAccount(type, account.id, { reason: reason.trim() }));
    onDone(null);
  };
  return (
    <ActionDialog title={`Desbloquear a ${account.name}`} submitLabel="Desbloquear cuenta" busyLabel="Desbloqueando…" canSubmit={Boolean(reason.trim())} onSubmit={submit} onClose={onClose}>
      <Effects items={[
        'Podrá usar su cuenta otra vez. Tendrá que volver a iniciar sesión.',
        type === 'business' && 'Vuelve a verse en el mapa y en la app.',
        account.subscription?.billingPause && 'Stripe le vuelve a cobrar desde la siguiente factura.',
      ].filter(Boolean)} />
      <Reason value={reason} onChange={setReason} />
    </ActionDialog>
  );
};

/** Cobros de un negocio bloqueado, o que se quedaron en pausa al desbloquearlo. */
const Billing = ({ business, onDone }) => {
  const run = useAction();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { block, subscription: { billingPause, canPauseBilling } } = business;

  if (block && billingPause === 'paused') return <p className="text-[15px] text-neutral-800">Los cobros están en pausa.</p>;
  if (block ? !canPauseBilling : !billingPause) return null;

  const retry = async () => {
    setBusy(true);
    setError('');
    try {
      const { billingFailed } = await run(block
        ? blockAccount('business', business.id, { reason: block.reason, pauseBilling: true })
        : unblockAccount('business', business.id, { reason: 'Reanudar los cobros' }));
      if (billingFailed) setError('Stripe volvió a fallar. Inténtalo más tarde o hazlo desde Stripe.');
      onDone();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const [message, action] = !block
    ? ['La cuenta está desbloqueada, pero Stripe no confirmó que los cobros se reanudaran.', 'Reanudar cobros']
    : billingPause
      ? ['La cuenta quedó bloqueada, pero Stripe no confirmó la pausa. Puede que se le siga cobrando.', 'Pausar cobros']
      : ['Se le sigue cobrando aunque está bloqueado.', 'Pausar cobros'];

  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-accent-dangerBorder bg-accent-dangerBg px-4 py-3 text-[14px] text-neutral-900">
      <span className="basis-60 grow">{error || message}</span>
      <button type="button" onClick={retry} disabled={busy} className={pageButton}>{busy ? 'Consultando a Stripe…' : action}</button>
    </div>
  );
};

const OpenInvoices = ({ id }) => {
  const { data, error, startedAt, reload } = usePanelData(useCallback(() => getOpenInvoices(id), [id]));
  if (error && !startedAt) return <ErrorNote onRetry={reload}>{error}</ErrorNote>;
  if (!data) return <p role="status" className="text-[14px] text-neutral-600">Buscando facturas abiertas…</p>;
  if (!data.length) return <p className="text-[14px] text-neutral-700">No tiene facturas abiertas.</p>;
  return (
    <div>
      <h3 className="text-[15px] font-semibold text-neutral-950">Facturas abiertas</h3>
      <p className="text-[14px] text-neutral-700">Stripe puede intentar cobrarlas aunque los cobros estén en pausa. Anúlalas ahí si no quieres que pase.</p>
      <ul className="mt-2 divide-y divide-neutral-200">
        {data.map((i) => (
          <li key={i.id} className="flex flex-wrap items-center justify-between gap-x-6 py-1 text-[14px] tabular-nums text-neutral-700">
            <span><span className="text-[15px] text-neutral-950">{formatMoney(i.amount, i.currency)}</span> del {formatDay(i.createdAt)}</span>
            <span>{i.nextAttemptAt ? `Siguiente intento: ${formatDayTime(i.nextAttemptAt)}` : 'Sin más intentos programados'}</span>
            <a href={i.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center font-semibold text-neutral-900 underline underline-offset-2">Abrir en Stripe</a>
          </li>
        ))}
      </ul>
    </div>
  );
};

/** Arriba del detalle: solo aparece si está bloqueada o si sus cobros se quedaron en pausa. */
export const BlockStatus = ({ type, account, onDone }) => {
  const [open, setOpen] = useState(false);
  const { block, subscription } = account;
  if (!block) return subscription?.billingPause ? <div className="mb-8"><Billing business={account} onDone={onDone} /></div> : null;
  return (
    <Section
      title="Cuenta bloqueada"
      action={<button type="button" onClick={() => setOpen(true)} className={pageButton}>Desbloquear</button>}
    >
      <div className="space-y-5">
        <Facts items={[['Desde', formatDayTime(block.at)], ['Motivo', block.reason]]} />
        {type === 'business' && <Billing business={account} onDone={onDone} />}
        {subscription?.stripeUrl && <OpenInvoices id={account.id} />}
      </div>
      {open && <UnblockDialog type={type} account={account} onClose={() => setOpen(false)} onDone={(next) => { setOpen(false); onDone(next); }} />}
    </Section>
  );
};

/** Al final del detalle. */
export const BlockSetting = ({ type, account, onDone }) => {
  const [open, setOpen] = useState(false);
  if (account.block) return null;
  return (
    <Section
      title="Bloquear la cuenta"
      hint="Le quita el acceso de inmediato. Se puede deshacer."
      action={<button type="button" onClick={() => setOpen(true)} className={pageButton}>Bloquear</button>}
    >
      {open && <BlockDialog type={type} account={account} onClose={() => setOpen(false)} onDone={(next) => { setOpen(false); onDone(next); }} />}
    </Section>
  );
};

export const TemporaryPin = ({ business }) => {
  const run = useAction();
  const [open, setOpen] = useState(false);
  const [sentTo, setSentTo] = useState('');
  if (business.block) return null;
  const submit = async () => {
    setSentTo(await run(sendTemporaryPin(business.id)));
    setOpen(false);
  };
  return (
    <Section
      title="PIN de administrador"
      hint="Si el negocio lo olvidó, puedes mandarle uno temporal por correo."
      action={<button type="button" onClick={() => { setSentTo(''); setOpen(true); }} className={pageButton}>Enviar PIN temporal</button>}
    >
      {sentTo && <p role="status" className="text-[15px] text-neutral-950">Se envió a {sentTo}.</p>}
      {open && (
        <ActionDialog title={`Enviar un PIN temporal a ${business.name}`} submitLabel="Enviar PIN" busyLabel="Enviando…" onSubmit={submit} onClose={() => setOpen(false)}>
          <Effects items={[
            `Le llega a ${business.email}.`,
            'El PIN que usa ahora deja de funcionar.',
            'Tendrá que cambiarlo la primera vez que lo use.',
          ]} />
        </ActionDialog>
      )}
    </Section>
  );
};
