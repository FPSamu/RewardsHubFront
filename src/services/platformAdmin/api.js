/**
 * Cliente HTTP del panel. No reutiliza services/api.js, que agrega los tokens de
 * negocio y manda a /login ante un 401.
 */
import axios from 'axios';
import { getAdminToken } from './auth';

const adminApi = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/platform-admin`,
  // Render gratis tarda alrededor de un minuto en despertar
  timeout: 90_000,
});

adminApi.interceptors.request.use(async (config) => {
  config.headers.Authorization = `Bearer ${await getAdminToken()}`;
  return config;
});

export const getSession = () => adminApi.get('/session').then((r) => r.data);
export const listFlags = () => adminApi.get('/flags').then((r) => r.data.flags);
export const createFlag = (flag) => adminApi.post('/flags', flag).then((r) => r.data.flag);
export const updateFlag = (key, changes) =>
  adminApi.patch(`/flags/${encodeURIComponent(key)}`, changes).then((r) => r.data.flag);

const get = (path, params) => adminApi.get(path, { params }).then((r) => r.data);

export const getSummary = (includeInternal) => get('/summary', { includeInternal });
export const getAttention = (includeInternal) => get('/attention', { includeInternal });
export const getTimeseries = (days, includeInternal) => get('/timeseries', { days, includeInternal });
export const listBusinesses = (filters) => get('/businesses', filters);
export const getBusiness = (id) => get(`/businesses/${id}`).then((r) => r.business);
export const listCustomers = (filters) => get('/customers', filters);
export const getCustomer = (id) => get(`/customers/${id}`).then((r) => r.customer);
export const listAudit = (page) => get('/audit', { page });
export const setInternal = (type, id, isInternal) => adminApi.patch(`/accounts/${type}/${id}/internal`, { isInternal });

const setBlocked = (action) => (type, id, body) => adminApi.post(`/accounts/${type}/${id}/${action}`, body).then((r) => r.data);
/** `body`: { reason, pauseBilling }. Repetirla sirve para reintentar los cobros si Stripe falló. */
export const blockAccount = setBlocked('block');
export const unblockAccount = setBlocked('unblock');
export const getOpenInvoices = (id) => get(`/businesses/${id}/open-invoices`).then((r) => r.invoices);
export const sendTemporaryPin = (id) => adminApi.post(`/businesses/${id}/temporary-pin`).then((r) => r.data.email);

export const listEmails = (filters) => get('/emails', filters);
export const listPushes = (page) => get('/pushes', { page });

export const listCards = () => get('/cards').then((r) => r.cards);
export const createCard = (card) => adminApi.post('/cards', card).then((r) => r.data.card);
export const updateCard = (id, changes) => adminApi.patch(`/cards/${id}`, changes).then((r) => r.data.card);
/** Devuelve la dirección pública de la imagen ya recortada. */
export const uploadCardImage = (file) => adminApi.postForm('/cards/image', { image: file }).then((r) => r.data.imageUrl);

export const errorMessage = (err) =>
  err.response?.data?.message
  || (err.response ? 'El servidor no pudo completar la solicitud.' : 'No se pudo conectar con el servidor. Revisa tu conexión.');
