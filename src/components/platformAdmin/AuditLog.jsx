import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { listAudit } from '../../services/platformAdmin/api';
import { APPS, AUDIENCES, formatDayTime, plural } from './labels';
import { Empty, PageHeader, Pagination, Resource } from './parts';
import { useListFilters, usePanelData } from './usePanelData';

const ACTIONS = {
  'flag.create': 'Creó la función',
  'flag.update': 'Cambió la función',
  'customer.view': 'Abrió al cliente',
  'account.internal': 'Cambió la marca interna de',
  'account.block': 'Bloqueó a',
  'account.unblock': 'Desbloqueó a',
  'billing.pause': 'Pausó los cobros de',
  'billing.resume': 'Reanudó los cobros de',
  'business.temporaryPin': 'Envió un PIN temporal a',
  'card.create': 'Creó la tarjeta',
  'card.update': 'Cambió la tarjeta',
};

const FIELDS = {
  key: 'Clave', description: 'Descripción', enabled: 'Encendida', apps: 'Dónde aplica', platforms: 'Plataformas', minVersion: 'Versión mínima',
  audience: 'Para quién', userIds: 'Clientes elegidos', businessIds: 'Negocios elegidos', percentage: 'Porcentaje',
  reviewBy: 'Revisar antes del', isInternal: 'Cuenta interna',
  title: 'Título', text: 'Texto', imageUrl: 'Imagen', buttonLabel: 'Texto del botón', buttonUrl: 'Enlace del botón',
  startDay: 'Primer día', endDay: 'Último día', isActive: 'Publicada',
};

/** La acción ya dice qué cambió. */
const WITHOUT_CHANGES = ['flag.create', 'account.block', 'account.unblock', 'billing.pause', 'billing.resume', 'card.create'];

const NAMES = Object.fromEntries([...APPS, ...AUDIENCES, ['ios', 'iOS'], ['android', 'Android']]);

const show = (field, value) => {
  if (value === null || value === undefined || value === '') return 'vacío';
  if (typeof value === 'boolean') return value ? 'sí' : 'no';
  if (field === 'userIds' || field === 'businessIds') return plural(value.length, 'cuenta', 'cuentas');
  if (Array.isArray(value)) return value.map((v) => NAMES[v] ?? v).join(', ') || 'ninguna';
  return NAMES[value] ?? String(value);
};

const PATHS = { customer: 'clientes', business: 'negocios' };

const Target = ({ entry }) => {
  const path = PATHS[entry.targetType];
  if (entry.targetType === 'homeCard') return <Link to="/plataforma/mensajes" className="font-semibold underline underline-offset-2">{entry.targetName ?? 'tarjeta eliminada'}</Link>;
  if (!path) return <span className="break-all font-mono text-[14px]">{entry.targetId}</span>;
  return (
    <Link to={`/plataforma/${path}/${entry.targetId}`} className="font-semibold underline underline-offset-2">
      {entry.targetName ?? 'cuenta eliminada'}
    </Link>
  );
};

export const AuditLog = () => {
  const [{ page }, change] = useListFilters({});
  const source = usePanelData(useCallback(() => listAudit(page), [page]));

  return (
    <>
      <PageHeader title="Registro" source={source} />
      <Resource source={source} loading="Cargando el registro…">
        {(data) => (
          <>
            {!data.items.length && <Empty>Todavía no hay cambios.</Empty>}
            {data.items.length > 0 && (
              <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
                {data.items.map((e) => (
                  <li key={e.id} className="px-4 py-3 text-[14px] text-neutral-700">
                    <div className="flex flex-wrap justify-between gap-x-6">
                      <p className="text-[15px] text-neutral-950">{ACTIONS[e.action] ?? e.action} <Target entry={e} /></p>
                      <p className="tabular-nums">{formatDayTime(e.createdAt)}</p>
                    </div>
                    {!WITHOUT_CHANGES.includes(e.action) && e.changes.map((c) => (
                      <p key={c.field} className="break-words">{FIELDS[c.field] ?? c.field}: {show(c.field, c.before)} → {show(c.field, c.after)}</p>
                    ))}
                    {e.reason && <p className="break-words">Motivo: {e.reason}</p>}
                    {e.ip && <p className="text-[13px] text-neutral-600">IP {e.ip}</p>}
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
