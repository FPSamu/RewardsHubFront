import { useEffect, useState } from 'react';
import { isFlagEnabled } from '../services/flagStore';
import { refreshFlags } from '../services/flagService';

/**
 * ¿Está encendida la función? El valor se lee al montar y no cambia mientras la
 * pantalla está abierta: nunca se le quita algo a quien lo está usando.
 *
 * El servidor también debe comprobarla: esconder un botón no apaga la función.
 */
export const useFlag = (key) => useState(() => isFlagEnabled(key))[0];

/**
 * Mantiene los valores al día. Va en los layouts con sesión, así que cubre la
 * carga, el inicio de sesión y el regreso a la pestaña, sin bloquear nada.
 */
export const useFlagsRefresh = () => {
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') refreshFlags();
    };
    refreshFlags();
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);
};
