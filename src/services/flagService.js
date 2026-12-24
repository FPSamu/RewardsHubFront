import api from './api';
import { currentGeneration, saveFlags } from './flagStore';

const MIN_INTERVAL_MS = 30_000;
let lastSuccess = { at: 0, generation: -1 };
let inFlight = null;

/**
 * Pide las funciones de esta cuenta en segundo plano. Nunca lanza: ante
 * cualquier error, incluido un 404, se conservan los últimos valores.
 */
export const refreshFlags = () => {
  const startedAt = currentGeneration();
  if (inFlight?.generation === startedAt) return inFlight.promise;
  if (lastSuccess.generation === startedAt && Date.now() - lastSuccess.at < MIN_INTERVAL_MS) return Promise.resolve();

  const promise = api
    .get('/flags', { params: { app: 'web' } })
    .then((res) => {
      saveFlags(res.data?.flags, startedAt);
      lastSuccess = { at: Date.now(), generation: startedAt };
    })
    .catch(() => {})
    .finally(() => {
      if (inFlight?.promise === promise) inFlight = null;
    });
  inFlight = { promise, generation: startedAt };
  return promise;
};
