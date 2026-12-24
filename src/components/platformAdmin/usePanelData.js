import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { errorMessage } from '../../services/platformAdmin/api';

export const REFRESH_MS = 30_000;

/** Cierra la sesión o quita el acceso ante un 401 o 403. Lo define PlatformAdmin. */
export const AuthErrorContext = createContext(() => {});

/**
 * Carga datos del panel. `load` debe venir de useCallback: al cambiar, se vuelve
 * a pedir y los datos anteriores quedan visibles con `stale` en true.
 *
 * Con `refresh`, se actualiza cada 30 s mientras la pestaña esté visible. Si una
 * actualización falla, se conservan los últimos datos.
 */
export const usePanelData = (load, { refresh = false } = {}) => {
  const onAuthError = useContext(AuthErrorContext);
  const [state, setState] = useState({ data: null, source: null, updatedAt: null, error: '', startedAt: null });
  const current = useRef({ load: null, busy: false });

  const run = useCallback((force = false) => {
    if (!force && current.current.busy && current.current.load === load) return;
    const request = { load, busy: true };
    current.current = request;
    setState((s) => ({ ...s, startedAt: Date.now() }));
    load()
      .then((data) => {
        if (current.current !== request) return;
        setState({ data, source: load, updatedAt: Date.now() - (data?.ageMs ?? 0), error: '', startedAt: null });
      })
      .catch((err) => {
        if (current.current !== request) return;
        onAuthError(err);
        setState((s) => ({ ...s, error: errorMessage(err), startedAt: null }));
      })
      .finally(() => { request.busy = false; });
  }, [load, onAuthError]);

  useEffect(() => {
    run();
    // Al salir de la pantalla, la respuesta pendiente se descarta
    return () => { current.current = { load: null, busy: false }; };
  }, [run]);

  useEffect(() => {
    if (!refresh) return undefined;
    let last = Date.now();
    const tick = () => {
      if (document.visibilityState !== 'visible' || Date.now() - last < REFRESH_MS) return;
      last = Date.now();
      run();
    };
    const timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [refresh, run]);

  // Tras un cambio, lo que ya venía en camino es anterior a él: se pide de nuevo
  const reload = useCallback(() => run(true), [run]);
  return { ...state, stale: state.data !== null && state.source !== load, reload };
};

/**
 * Filtros de una lista. Se guardan en el historial y no en la dirección: sobreviven
 * a volver atrás, y el correo buscado no queda en registros de otros servicios.
 */
export const useListFilters = (defaults) => {
  const navigate = useNavigate();
  const { pathname, state } = useLocation();
  const filters = { ...defaults, page: 1, ...state };
  const latest = useRef(filters);
  latest.current = filters;

  /** Todo cambio de filtro regresa a la primera página. */
  const change = useCallback(
    (patch) => navigate(pathname, { replace: true, state: { ...latest.current, page: 1, ...patch } }),
    [navigate, pathname]
  );
  return [filters, change];
};
