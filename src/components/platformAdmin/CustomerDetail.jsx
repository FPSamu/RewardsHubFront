import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getCustomer } from '../../services/platformAdmin/api';
import { BlockSetting, BlockStatus } from './AccountBlock';
import { formatDay, formatDayTime, formatMoney, plural, VERIFICATION } from './labels';
import { Empty, Facts, InternalSetting, PageHeader, Resource, Section } from './parts';
import { usePanelData } from './usePanelData';

const balance = (points, stamps) =>
  [points && plural(points, 'punto', 'puntos'), stamps && plural(stamps, 'sello', 'sellos')].filter(Boolean).join(' y ') || 'Sin saldo';

const amount = ({ type, points, stamps }) => {
  const parts = [
    points && plural(Math.abs(points), 'punto', 'puntos'),
    stamps && plural(Math.abs(stamps), 'sello', 'sellos'),
  ].filter(Boolean).join(' y ');
  if (type === 'given') return parts ? `Recibió ${parts}` : 'Compra sin puntos';
  return parts ? `Canjeó ${parts}` : 'Canjeó una recompensa';
};

const Detail = ({ id }) => {
  // Sin actualización automática: cada consulta queda en el registro
  const source = usePanelData(useCallback(() => getCustomer(id), [id]));
  // Tampoco se recarga al bloquear, por lo mismo. undefined: sin cambios desde que se abrió
  const [block, setBlock] = useState(undefined);
  const account = source.data && { ...source.data, block: block === undefined ? source.data.block : block };

  return (
    <>
      <PageHeader title={source.data?.name ?? 'Cliente'} back={{ to: '/plataforma/clientes', label: 'Todos los clientes' }} source={source} />
      <Resource source={source} loading="Cargando al cliente…">
        {(c) => (
          <>
            <BlockStatus type="customer" account={account} onDone={setBlock} />

            <Section title="Cuenta">
              <Facts items={[
                ['Correo', c.email],
                ['Verificación del correo', VERIFICATION[c.emailVerification]],
                ['Registro', formatDay(c.createdAt)],
                ['Notificaciones push', c.pushRegistered ? 'Registradas' : 'Sin registrar'],
                ['Id', <span key="id" className="break-all font-mono text-[13px]">{c.id}</span>],
              ]} />
            </Section>

            <Section title="Negocios visitados">
              {!c.businesses.length && <Empty>Todavía no visita ninguno.</Empty>}
              <ul className="divide-y divide-neutral-200">
                {c.businesses.map((b) => (
                  <li key={b.id} className="flex flex-wrap items-center justify-between gap-x-6 py-2 text-[14px] text-neutral-700">
                    {b.name
                      ? <Link to={`/plataforma/negocios/${b.id}`} className="inline-flex min-h-[44px] items-center text-[15px] font-semibold text-neutral-950 underline underline-offset-2">{b.name}</Link>
                      : <span className="inline-flex min-h-[44px] items-center text-[15px]">Negocio eliminado</span>}
                    <span className="tabular-nums">{balance(b.points, b.stamps)}. Última visita: {formatDay(b.lastVisit)}</span>
                  </li>
                ))}
              </ul>
            </Section>

            <Section title="Últimas transacciones" hint="Las 20 más recientes.">
              {!c.transactions.length && <Empty>Todavía no tiene.</Empty>}
              <ul className="divide-y divide-neutral-200">
                {c.transactions.map((t) => (
                  <li key={t.id} className="flex flex-wrap justify-between gap-x-6 gap-y-0.5 py-3 text-[14px] tabular-nums text-neutral-700">
                    <span className="text-[15px] text-neutral-950">{amount(t)} en {t.businessName}</span>
                    <span>{t.purchaseAmount ? `Compra de ${formatMoney(t.purchaseAmount)}. ` : ''}{formatDayTime(t.createdAt)}</span>
                  </li>
                ))}
              </ul>
            </Section>

            <BlockSetting type="customer" account={account} onDone={setBlock} />
            <InternalSetting type="customer" id={c.id} initial={c.isInternal} />
          </>
        )}
      </Resource>
    </>
  );
};

export const CustomerDetail = () => {
  const { id } = useParams();
  return <Detail key={id} id={id} />;
};
