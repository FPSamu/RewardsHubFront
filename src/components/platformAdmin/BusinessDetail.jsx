import { useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { getBusiness } from '../../services/platformAdmin/api';
import { BlockSetting, BlockStatus, TemporaryPin } from './AccountBlock';
import { formatCount, formatDay, formatDayTime, formatMoney, PLANS, SUBSCRIPTIONS, SYSTEM_TYPES, VERIFICATION } from './labels';
import { Empty, Facts, InternalSetting, PageHeader, Resource, Section } from './parts';
import { TrendChart } from './TrendChart';
import { usePanelData } from './usePanelData';

const Detail = ({ id }) => {
  const source = usePanelData(useCallback(() => getBusiness(id), [id]), { refresh: true });

  return (
    <>
      <PageHeader title={source.data?.name ?? 'Negocio'} back={{ to: '/plataforma/negocios', label: 'Todos los negocios' }} source={source} />
      <Resource source={source} loading="Cargando el negocio…">
        {(b) => (
          <>
            <BlockStatus type="business" account={b} onDone={source.reload} />

            <Section title="Actividad" hint={b.isActive ? 'Activo: tiene transacciones en los últimos 7 días.' : 'Inactivo: no tiene transacciones en los últimos 7 días.'}>
              <Facts items={[
                ['Clientes', formatCount(b.customers)],
                ['Última transacción', b.lastTransactionAt ? formatDayTime(b.lastTransactionAt) : 'Ninguna'],
                ['Puntos o sellos dados, desde siempre', formatCount(b.totals.given)],
                ['Recompensas canjeadas, desde siempre', formatCount(b.totals.redeemed)],
                ['Ventas registradas, desde siempre', formatMoney(b.totals.sales)],
              ]} />
              <div className="mt-6 border-t border-neutral-200 pt-5">
                <TrendChart days={b.days} metrics={['given', 'redeemed', 'sales']} />
              </div>
            </Section>

            <Section
              title="Suscripción"
              action={b.subscription.stripeUrl && (
                <a href={b.subscription.stripeUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center text-[14px] font-semibold text-neutral-900 underline underline-offset-2">
                  Abrir en Stripe
                </a>
              )}
            >
              <Facts items={[
                ['Estado', SUBSCRIPTIONS[b.subscription.state]],
                b.subscription.planType && ['Plan', PLANS[b.subscription.planType]],
                b.subscription.state === 'trial' && ['La prueba termina', formatDay(b.subscription.trialEnd)],
                b.subscription.currentPeriodEnd && ['Fin del periodo actual', formatDay(b.subscription.currentPeriodEnd)],
                b.subscription.cancelAtPeriodEnd && ['Renovación', 'Se cancela al terminar el periodo'],
              ].filter(Boolean)} />
            </Section>

            <Section title="Sucursales">
              {!b.branches.length && <Empty>Todavía no agrega ninguna.</Empty>}
              <ul className="space-y-3">
                {b.branches.map((l) => (
                  <li key={l.id} className="text-[15px] text-neutral-950">
                    {l.name || 'Sin nombre'}{l.isMain && <span className="text-neutral-600"> (principal)</span>}
                    <span className="block text-[14px] text-neutral-700">{l.address}</span>
                  </li>
                ))}
              </ul>
            </Section>

            <Section title="Sistemas de recompensas">
              {!b.systems.length && <Empty>Todavía no crea ninguno.</Empty>}
              <ul className="space-y-3">
                {b.systems.map((s) => (
                  <li key={s.id} className="text-[15px] text-neutral-950">
                    {s.name}
                    <span className="block text-[14px] text-neutral-700">{SYSTEM_TYPES[s.type]}, {s.isActive ? 'encendido' : 'apagado'}</span>
                  </li>
                ))}
              </ul>
            </Section>

            <Section title="Cuenta">
              <Facts items={[
                ['Correo', b.email],
                ['Verificación del correo', VERIFICATION[b.emailVerification]],
                ['Registro', formatDay(b.createdAt)],
                ['Configuración inicial', b.status === 'active' ? 'Terminada' : 'Sin terminar'],
                ['Zona horaria', b.timezone],
                ['Id', <span key="id" className="break-all font-mono text-[13px]">{b.id}</span>],
              ]} />
            </Section>

            <TemporaryPin business={b} />
            <BlockSetting type="business" account={b} onDone={source.reload} />
            <InternalSetting key={String(b.isInternal)} type="business" id={b.id} initial={b.isInternal} />
          </>
        )}
      </Resource>
    </>
  );
};

/** `key`: al pasar de un negocio a otro no deben verse los datos del anterior. */
export const BusinessDetail = () => {
  const { id } = useParams();
  return <Detail key={id} id={id} />;
};
