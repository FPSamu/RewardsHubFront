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

const MEXICO_DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City', year: 'numeric', month: '2-digit', day: '2-digit' });
/** AAAA-MM-DD en la Ciudad de México, como los días de la tarjeta. */
export const mexicoDay = (date = new Date()) => MEXICO_DAY.format(date);

// ─── Métricas y cuentas ───────────────────────────────────────────────────────

export const SUBSCRIPTIONS = {
  paying: 'Pagando',
  trial: 'En prueba',
  past_due: 'Pago fallido',
  lifetime: 'Acceso de por vida',
  canceled: 'Cancelada',
  none: 'Sin suscripción',
  unknown: 'Por confirmar',
};

export const PLANS = { monthly: 'Mensual', yearly: 'Anual', lifetime_access: 'Acceso de por vida' };

export const ACTIVITY = { active: 'Activos', inactive: 'Inactivos', never: 'Sin transacciones' };

export const VERIFICATION = { verified: 'Verificado', unverified: 'Sin verificar', unknown: 'Desconocido' };

export const SYSTEM_TYPES = { points: 'Puntos', stamps: 'Sellos' };

// Las métricas se cortan a medianoche de la Ciudad de México; las fechas se muestran igual
const ZONE = { timeZone: 'America/Mexico_City' };
const DAY = new Intl.DateTimeFormat('es-MX', { ...ZONE, day: 'numeric', month: 'short', year: 'numeric' });
const DAY_TIME = new Intl.DateTimeFormat('es-MX', { ...ZONE, day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const SHORT_DAY = new Intl.DateTimeFormat('es-MX', { ...ZONE, day: 'numeric', month: 'short' });

export const formatDay = (value) => (value ? DAY.format(new Date(value)) : '—');
export const formatDayTime = (value) => (value ? DAY_TIME.format(new Date(value)) : '—');
/** Recibe AAAA-MM-DD. El mediodía evita que la zona horaria lo pase a otro día. */
export const formatSeriesDay = (date) => SHORT_DAY.format(new Date(`${date}T12:00:00-06:00`));

export const formatCount = (n) => n.toLocaleString('es-MX', { maximumFractionDigits: 1 });
export const formatMoney = (n, currency = 'MXN') =>
  `${n.toLocaleString('es-MX', { style: 'currency', currency, currencyDisplay: 'narrowSymbol' })} ${currency}`;

export const plural = (n, one, many) => `${formatCount(n)} ${n === 1 ? one : many}`;

export const timeAgo = (value) => {
  if (!value) return 'nunca';
  const seconds = Math.max(0, Math.round((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return `hace ${seconds} s`;
  if (seconds < 3600) return `hace ${Math.floor(seconds / 60)} min`;
  if (seconds < 86_400) return `hace ${Math.floor(seconds / 3600)} h`;
  return `hace ${plural(Math.floor(seconds / 86_400), 'día', 'días')}`;
};

/** `average`: sumar negocios activos de varios días contaría al mismo varias veces. */
export const METRICS = {
  given: { label: 'Puntos o sellos dados', format: formatCount },
  redeemed: { label: 'Recompensas canjeadas', format: formatCount },
  sales: { label: 'Ventas registradas por los negocios', format: formatMoney, hint: 'Es dinero de los negocios, no de RewardsHub.' },
  activeBusinesses: { label: 'Negocios con transacciones', format: formatCount, average: true },
  activeCustomers: { label: 'Clientes con transacciones', format: formatCount, average: true },
  newBusinesses: { label: 'Negocios nuevos', format: formatCount },
  newCustomers: { label: 'Clientes nuevos', format: formatCount },
};
