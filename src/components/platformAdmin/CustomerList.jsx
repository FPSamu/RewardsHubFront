import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { listCustomers } from '../../services/platformAdmin/api';
import { formatDay, timeAgo, VERIFICATION } from './labels';
import { BlockedTag, Empty, InternalTag, PageHeader, Pagination, Resource, SearchBox } from './parts';
import { useListFilters, usePanelData } from './usePanelData';

export const CustomerList = () => {
  const [{ q, page }, change] = useListFilters({ q: '' });
  const source = usePanelData(useCallback(() => listCustomers({ q: q || undefined, page }), [q, page]));

  return (
    <>
      <PageHeader title="Clientes" source={source} />
      <div className="mb-4 flex"><SearchBox value={q} onSearch={(text) => change({ q: text })} /></div>
      <p className="mb-4 text-[14px] text-neutral-600">Abrir a un cliente queda en el registro, porque muestra datos personales.</p>
      <Resource source={source} loading="Cargando clientes…">
        {(data) => (
          <>
            {!data.items.length && <Empty>{q ? 'Ningún cliente coincide con la búsqueda.' : 'Todavía no hay clientes.'}</Empty>}
            {data.items.length > 0 && (
              <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
                {data.items.map((c) => (
                  <li key={c.id}>
                    <Link to={c.id} className="grid gap-x-6 gap-y-1 px-4 py-3 text-[14px] text-neutral-700 hover:bg-neutral-50 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)] sm:items-center">
                      <span className="min-w-0">
                        <span className="flex items-center gap-2 text-[15px] font-semibold text-neutral-950"><span className="truncate">{c.name}</span>{c.isInternal && <InternalTag />}{c.isBlocked && <BlockedTag />}</span>
                        <span className="block truncate">{c.email}</span>
                      </span>
                      <span>Correo: {VERIFICATION[c.emailVerification].toLowerCase()}</span>
                      <span className="tabular-nums">
                        {c.lastTransactionAt ? `Última transacción ${timeAgo(c.lastTransactionAt)}` : 'Sin transacciones'}
                        <span className="block text-[13px] text-neutral-600">Registro: {formatDay(c.createdAt)}</span>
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
