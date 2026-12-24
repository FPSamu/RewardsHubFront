import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { listPushes } from '../../services/platformAdmin/api';
import { formatDayTime, plural } from './labels';
import { MessagesPage } from './MessagesPage';
import { Empty, Pagination, Resource } from './parts';
import { useListFilters, usePanelData } from './usePanelData';

export const PushLog = () => {
  const [{ page }, change] = useListFilters({});
  const source = usePanelData(useCallback(() => listPushes(page), [page]));

  return (
    <MessagesPage source={source}>
      <p className="mb-4 max-w-[70ch] text-[14px] text-neutral-600">
        Totales de cada envío. Aceptada quiere decir que Firebase la recibió, no que la persona la vio.
      </p>
      <Resource source={source} loading="Cargando notificaciones…">
        {(data) => (
          <>
            {!data.items.length && <Empty>Todavía no hay envíos. El historial empieza con esta versión.</Empty>}
            {data.items.length > 0 && (
              <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
                {data.items.map((p) => (
                  <li key={p.id} className="px-4 py-3 text-[14px] text-neutral-700">
                    <div className="flex flex-wrap justify-between gap-x-6">
                      <p className="text-[15px] font-semibold text-neutral-950">{p.title ?? 'Avisos de recompensas'}</p>
                      <p className="tabular-nums">{formatDayTime(p.createdAt)}</p>
                    </div>
                    <p>{p.body ?? 'Cada persona recibe un texto distinto, según sus recompensas.'}</p>
                    {p.businessId && (
                      <p>Lo pidió <Link to={`/plataforma/negocios/${p.businessId}`} className="underline underline-offset-2">{p.businessName ?? 'un negocio eliminado'}</Link></p>
                    )}
                    <p className="tabular-nums">
                      {plural(p.accepted, 'aceptada', 'aceptadas')}
                      {p.failed > 0 && <span className="font-semibold text-neutral-950">, {plural(p.failed, 'fallida', 'fallidas')}</span>}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <Pagination data={data} onPage={(n) => change({ page: n })} />
          </>
        )}
      </Resource>
    </MessagesPage>
  );
};
