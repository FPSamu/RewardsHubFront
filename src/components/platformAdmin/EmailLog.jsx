import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { listEmails } from '../../services/platformAdmin/api';
import { formatDayTime } from './labels';
import { MessagesPage } from './MessagesPage';
import { Empty, Pagination, Resource, SearchBox, Select } from './parts';
import { useListFilters, usePanelData } from './usePanelData';

const TYPES = {
  verification: 'Verificar el correo',
  password_reset: 'Restablecer la contraseña',
  admin_pin: 'PIN temporal',
  reward_reminder: 'Recordatorio de un negocio',
  rewards_summary: 'Resumen de recompensas',
};

const RESULTS = [['', 'Todo resultado'], ['accepted', 'Aceptados'], ['failed', 'Fallidos']];

const NO_CONNECTION = 'no hubo conexión con el servidor de correo';
const ERRORS = {
  EAUTH: 'el servidor de correo rechazó la cuenta o la contraseña',
  EENVELOPE: 'el servidor de correo rechazó la dirección',
  ECONNECTION: NO_CONNECTION, ETIMEDOUT: NO_CONNECTION, ESOCKET: NO_CONNECTION, EDNS: NO_CONNECTION,
};

const PATHS = { customer: 'clientes', business: 'negocios' };

const failure = (code) => {
  const reason = ERRORS[code.split(' ')[0]];
  return reason ? `Falló: ${reason} (${code})` : `Falló (${code})`;
};

export const EmailLog = () => {
  const [{ q, result, page }, change] = useListFilters({ q: '', result: '' });
  const source = usePanelData(useCallback(
    () => listEmails({ q: q || undefined, result: result || undefined, page }), [q, result, page]
  ));

  return (
    <MessagesPage source={source}>
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchBox label="Buscar por correo" value={q} onSearch={(text) => change({ q: text })} />
        <Select label="Resultado" value={result} onChange={(v) => change({ result: v })} options={RESULTS} />
      </div>
      <p className="mb-4 max-w-[70ch] text-[14px] text-neutral-600">
        Se guardan 90 días, sin su contenido. Aceptado no prueba que el correo haya llegado. Los que se piden en la web para restablecer la contraseña los envía Firebase y no aparecen aquí.
      </p>
      <Resource source={source} loading="Cargando correos…">
        {(data) => (
          <>
            {!data.items.length && <Empty>{q || result ? 'Ningún correo coincide con la búsqueda.' : 'Todavía no hay correos.'}</Empty>}
            {data.items.length > 0 && (
              <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
                {data.items.map((e) => (
                  <li key={e.id} className="px-4 py-3 text-[14px] text-neutral-700">
                    <div className="flex flex-wrap justify-between gap-x-6">
                      <p className="text-[15px] font-semibold text-neutral-950">{TYPES[e.type] ?? e.type}</p>
                      <p className="tabular-nums">{formatDayTime(e.createdAt)}</p>
                    </div>
                    <p className="break-all">
                      {e.accountId
                        ? <Link to={`/plataforma/${PATHS[e.accountType]}/${e.accountId}`} className="underline underline-offset-2">{e.recipient}</Link>
                        : `${e.recipient} (sin cuenta)`}
                    </p>
                    <p className={e.result === 'failed' ? 'font-semibold text-neutral-950' : ''}>
                      {e.result === 'failed' ? failure(e.errorCode) : 'Aceptado por el servidor de correo'}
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
