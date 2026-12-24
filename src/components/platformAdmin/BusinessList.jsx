import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { listBusinesses } from '../../services/platformAdmin/api';
import { ACTIVITY, plural, SUBSCRIPTIONS, timeAgo, VERIFICATION } from './labels';
import { BlockedTag, Empty, InternalTag, PageHeader, Pagination, Resource, SearchBox, Select } from './parts';
import { useListFilters, usePanelData } from './usePanelData';

export const BusinessList = () => {
  const [{ q, subscription, activity, page }, change] = useListFilters({ q: '', subscription: '', activity: '' });
  const source = usePanelData(useCallback(
    () => listBusinesses({ q: q || undefined, subscription: subscription || undefined, activity: activity || undefined, page }),
    [q, subscription, activity, page]
  ));

  return (
    <>
      <PageHeader title="Negocios" source={source} />
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchBox value={q} onSearch={(text) => change({ q: text })} />
        <Select label="Suscripción" value={subscription} onChange={(v) => change({ subscription: v })} options={[['', 'Toda suscripción'], ...Object.entries(SUBSCRIPTIONS)]} />
        <Select label="Actividad" value={activity} onChange={(v) => change({ activity: v })} options={[['', 'Toda actividad'], ...Object.entries(ACTIVITY)]} />
      </div>
      <p className="mb-4 text-[14px] text-neutral-600">Activo: con al menos una transacción en los últimos 7 días.</p>
      <Resource source={source} loading="Cargando negocios…">
        {(data) => (
          <>
            {!data.items.length && <Empty>{q || subscription || activity ? 'Ningún negocio coincide con la búsqueda.' : 'Todavía no hay negocios.'}</Empty>}
            {data.items.length > 0 && (
              <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
                {data.items.map((b) => (
                  <li key={b.id}>
                    <Link to={b.id} className="grid gap-x-6 gap-y-1 px-4 py-3 text-[14px] text-neutral-700 hover:bg-neutral-50 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)] sm:items-center">
                      <span className="min-w-0">
                        <span className="flex items-center gap-2 text-[15px] font-semibold text-neutral-950"><span className="truncate">{b.name}</span>{b.isInternal && <InternalTag />}{b.isBlocked && <BlockedTag />}</span>
                        <span className="block truncate">{b.email}</span>
                        <span className="block text-[13px] text-neutral-600">Correo: {VERIFICATION[b.emailVerification].toLowerCase()}</span>
                      </span>
                      <span>{SUBSCRIPTIONS[b.subscription]}</span>
                      <span className="tabular-nums">
                        {b.lastTransactionAt ? `Última transacción ${timeAgo(b.lastTransactionAt)}` : 'Sin transacciones'}
                        <span className="block text-[13px] text-neutral-600">{plural(b.customers, 'cliente', 'clientes')}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <Pagination data={data} onPage={(n) => change({ page: n })} />
          </>
        )}
      </Resource>
    </>
  );
};
