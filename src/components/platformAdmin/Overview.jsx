import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAttention, getSummary, getTimeseries } from '../../services/platformAdmin/api';
import { formatCount, formatDay, formatMoney, METRICS, plural, SUBSCRIPTIONS } from './labels';
import { Empty, PageHeader, Resource, Section, Select } from './parts';
import { TrendChart } from './TrendChart';
import { usePanelData } from './usePanelData';

const MISSING = { branch: 'agregar una sucursal', system: 'crear un sistema de recompensas' };

const reasonText = (reason) => {
  switch (reason.type) {
    case 'payment_failed': return 'El pago falló';
    case 'trial_ending': return `La prueba termina el ${formatDay(reason.trialEnd)}`;
    case 'idle': return reason.lastTransactionAt ? `Sin transacciones desde el ${formatDay(reason.lastTransactionAt)}` : 'Todavía no tiene transacciones';
    default: return `Falta ${reason.missing.map((m) => MISSING[m]).join(' y ')}`;
  }
};

const Attention = ({ attention }) => {
  const [all, setAll] = useState(false);
  const { items, total } = attention;
  return (
    <Section
      title="Negocios que necesitan atención"
      hint="Pago fallido, prueba que termina en 7 días, 14 días sin transacciones con plan o prueba, o registro sin terminar."
    >
      {!items.length && <Empty>Ninguno por ahora.</Empty>}
      <ul className="divide-y divide-neutral-200">
        {(all ? items : items.slice(0, 5)).map((b) => (
          <li key={b.id}>
            <Link to={`/plataforma/negocios/${b.id}`} className="-mx-2 flex min-h-[52px] flex-wrap items-center justify-between gap-x-6 rounded-sm px-2 py-2.5 hover:bg-neutral-50">
              <span className="min-w-0 break-words text-[15px] font-semibold text-neutral-950">{b.name}</span>
              <span className={`text-[14px] ${b.reasons[0].type === 'payment_failed' ? 'font-semibold text-neutral-950' : 'text-neutral-700'}`}>
                {b.reasons.map(reasonText).join('. ')}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {items.length > 5 && (
        <button type="button" onClick={() => setAll(!all)} className="mt-2 min-h-[44px] text-[14px] font-semibold text-neutral-900 underline underline-offset-2">
          {all ? 'Ver menos' : `Ver ${items.length < total ? `los primeros ${items.length} de ${formatCount(total)}` : `los ${items.length}`}`}
        </button>
      )}
    </Section>
  );
};

const Compared = ({ value, previous, days, small }) => {
  const change = value - previous;
  return (
    <>
      <p className={`font-bold tabular-nums text-neutral-950 ${small ? 'text-[22px]' : 'text-[30px]'} leading-tight`}>{formatCount(value)}</p>
      <p className="text-[13px] tabular-nums text-neutral-700">
        {change === 0 ? 'Igual que' : `${change > 0 ? '+' : '−'}${formatCount(Math.abs(change))} contra`} los {days} días anteriores
      </p>
    </>
  );
};

const Figure = ({ title, hint, children }) => (
  <div className="rounded-lg border border-neutral-200 bg-white p-4">
    <h2 className="text-[15px] font-semibold text-neutral-950">{title}</h2>
    <p className="mb-3 text-[13px] text-neutral-600">{hint}</p>
    {children}
  </div>
);

const Figures = ({ summary }) => {
  const { activeBusinesses, activeCustomers, transactions, newBusinesses, periodDays } = summary;
  return (
    <div className="mb-8 grid gap-4 sm:grid-cols-2">
      <Figure title="Negocios activos" hint="Con al menos una transacción en los últimos 7 días.">
        <Compared {...activeBusinesses} days={7} />
      </Figure>
      <Figure title="Clientes activos" hint="Con al menos una transacción en los últimos 30 días.">
        <Compared {...activeCustomers} days={30} />
      </Figure>
      <Figure title="Transacciones" hint={`En los últimos ${periodDays} días.`}>
        <div className="grid grid-cols-2 gap-4">
          <div><p className="text-[13px] text-neutral-700">Puntos o sellos dados</p><Compared {...transactions.given} days={periodDays} small /></div>
          <div><p className="text-[13px] text-neutral-700">Recompensas canjeadas</p><Compared {...transactions.redeemed} days={periodDays} small /></div>
        </div>
      </Figure>
      <Figure title="Negocios nuevos" hint={`Registrados en los últimos ${periodDays} días.`}>
        <Compared {...newBusinesses} days={periodDays} />
      </Figure>
    </div>
  );
};

const Trend = ({ includeInternal }) => {
  const [days, setDays] = useState(30);
  const source = usePanelData(useCallback(() => getTimeseries(days, includeInternal), [days, includeInternal]), { refresh: true });
  return (
    <Section title="Tendencia" hint="Cada día empieza a medianoche de la Ciudad de México.">
      <Resource source={source} loading="Cargando la tendencia…">
        {(data) => (
          <TrendChart
            days={data.days}
            metrics={Object.keys(METRICS)}
            controls={<Select label="Periodo" value={days} onChange={(v) => setDays(Number(v))} options={[[7, '7 días'], [30, '30 días'], [90, '90 días']]} />}
          />
        )}
      </Resource>
      {source.data && source.error && <p className="mt-2 text-[13px] font-semibold text-neutral-950">No se pudo actualizar la tendencia.</p>}
    </Section>
  );
};

const STEPS = {
  registered: 'Se registró',
  branch: 'Agregó una sucursal',
  system: 'Creó un sistema de recompensas',
  first_transaction: 'Hizo su primera transacción',
  ten_customers: 'Llegó a 10 clientes',
  paying: 'Está pagando',
};

const Funnel = ({ funnel }) => {
  const total = funnel[0].count;
  return (
    <Section title="Avance de los negocios" hint="Cuántos negocios han completado cada paso, sin importar el orden.">
      <ol className="space-y-3">
        {funnel.map(({ step, count }) => {
          const percent = total ? (count / total) * 100 : 0;
          return (
            <li key={step}>
              <div className="flex items-baseline justify-between gap-4 text-[14px] text-neutral-900">
                <span>{STEPS[step]}</span>
                <span className="shrink-0 tabular-nums"><strong>{formatCount(count)}</strong> <span className="text-neutral-600">({Math.round(percent)} %)</span></span>
              </div>
              <div className="mt-1 h-2 rounded-xs bg-neutral-100"><div className="h-2 rounded-xs bg-neutral-700" style={{ width: `${percent}%` }} /></div>
            </li>
          );
        })}
      </ol>
    </Section>
  );
};

const Subscriptions = ({ subscriptions, income }) => (
  <Section title="Suscripciones" hint="«Pagando» son las que Stripe ya cobra. Las pruebas y los accesos de por vida van aparte.">
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
      {Object.entries(SUBSCRIPTIONS).filter(([state]) => state !== 'unknown' || subscriptions.unknown > 0).map(([state, label]) => (
        <div key={state}>
          <dt className="text-[13px] text-neutral-700">{label}</dt>
          <dd className="text-[22px] font-bold tabular-nums text-neutral-950">{formatCount(subscriptions[state])}</dd>
        </div>
      ))}
    </dl>
    {subscriptions.unknown > 0 && (
      <p className="mt-4 text-[14px] text-neutral-700">
        «Por confirmar»: falta saber si están en prueba o pagando. Se completa con{' '}
        <code className="font-mono text-[13px]">npm run backfill-stripe-status</code> en la API.
      </p>
    )}
    <div className="mt-6 border-t border-neutral-200 pt-4">
      <h3 className="text-[15px] font-semibold text-neutral-950">Ingreso mensual de RewardsHub</h3>
      <p className="mb-2 max-w-[65ch] text-[13px] text-neutral-600">
        Según Stripe: planes mensuales más un doceavo de los anuales, con descuentos y sin contar pruebas.
      </p>
      {income ? (
        <>
          <p className="text-[22px] font-bold tabular-nums text-neutral-950">
            {income.amounts.length ? income.amounts.map((a) => formatMoney(a.amount, a.currency)).join(' + ') : formatMoney(0)}
          </p>
          {income.free > 0 && (
            <p className="text-[13px] text-neutral-700">
              {plural(income.free, 'suscripción activa no paga', 'suscripciones activas no pagan')} nada por su descuento.
            </p>
          )}
        </>
      ) : <p className="text-[14px] text-neutral-700">Stripe no respondió. Se intentará de nuevo en la próxima actualización.</p>}
    </div>
  </Section>
);

export const Overview = () => {
  const [includeInternal, setIncludeInternal] = useState(false);
  const source = usePanelData(useCallback(
    () => Promise.all([getSummary(includeInternal), getAttention(includeInternal)])
      .then(([summary, attention]) => ({ summary, attention, ageMs: Math.max(summary.ageMs, attention.ageMs) })),
    [includeInternal]
  ), { refresh: true });

  return (
    <>
      <PageHeader title="Resumen" source={source}>
        <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-[14px] text-neutral-900">
          <input type="checkbox" checked={includeInternal} onChange={(e) => setIncludeInternal(e.target.checked)} className="h-4 w-4 accent-brand-primary" />
          Incluir cuentas internas
        </label>
      </PageHeader>
      <Resource source={source} loading="Cargando el resumen…">
        {({ summary, attention }) => (
          <>
            <Attention attention={attention} />
            <Figures summary={summary} />
            <Trend includeInternal={includeInternal} />
            <Funnel funnel={summary.funnel} />
            <Subscriptions subscriptions={summary.subscriptions} income={summary.income} />
          </>
        )}
      </Resource>
    </>
  );
};
