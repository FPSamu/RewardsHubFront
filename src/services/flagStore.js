/**
 * Funciones encendidas para esta cuenta, guardadas en el navegador.
 *
 * Aparte de flagService para que api.js pueda borrarlas al cerrar sesión sin
 * importarse a sí mismo.
 */
const KEY = 'featureFlags';

/** Valor de cada función mientras no haya respuesta del servidor. */
const DEFAULTS = {
  business_campaigns: false,
  notification_center: false,
};

// Cambia al borrar: una respuesta pedida con la cuenta anterior ya no se guarda
let generation = 0;

const read = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return saved && typeof saved === 'object' ? saved : {};
  } catch {
    return {};
  }
};

export const isFlagEnabled = (key) => {
  const value = read()[key];
  return typeof value === 'boolean' ? value : DEFAULTS[key] ?? false;
};

export const currentGeneration = () => generation;

export const saveFlags = (flags, startedAt) => {
  if (startedAt !== generation || !flags || typeof flags !== 'object') return;
  try {
    localStorage.setItem(KEY, JSON.stringify(flags));
  } catch {
    // Sin espacio o almacenamiento bloqueado: se usan los valores por omisión
  }
};

export const clearFlags = () => {
  generation++;
  localStorage.removeItem(KEY);
};
