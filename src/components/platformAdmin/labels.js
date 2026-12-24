export const APPS = [
  ['client_app', 'App de clientes'],
  ['business_app', 'App de negocios'],
  ['web', 'Web'],
  ['server', 'Servidor'],
];

export const PLATFORMS = [
  ['ios', 'iOS'],
  ['android', 'Android'],
];

export const AUDIENCES = [
  ['everyone', 'Todos'],
  ['selected', 'Cuentas elegidas'],
  ['percentage', 'Un porcentaje'],
];

const count = (n, one, many) => (n ? `${n} ${n === 1 ? one : many}` : null);

export const audienceSummary = (flag) => {
  if (flag.audience === 'percentage') return `${flag.percentage} % de las cuentas`;
  if (flag.audience === 'selected') {
    const parts = [
      count(flag.userIds.length, 'cliente', 'clientes'),
      count(flag.businessIds.length, 'negocio', 'negocios'),
    ].filter(Boolean);
    return parts.length ? `${parts.join(' y ')}` : 'nadie todavía, falta elegir cuentas';
  }
  return 'todos';
};

export const appsSummary = (flag) =>
  APPS.filter(([id]) => flag.apps.includes(id)).map(([, label]) => label).join(', ');

/** Fecha local AAAA-MM-DD, para comparar con reviewBy. */
export const today = () => {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
};
