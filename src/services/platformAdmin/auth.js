/**
 * Sesión del panel de la plataforma.
 *
 * Usa una segunda app de Firebase con nombre propio: entrar o salir aquí no toca
 * la sesión de cliente o negocio abierta en el mismo navegador. La sesión se
 * borra al cerrar la pestaña.
 */
import { initializeApp } from 'firebase/app';
import {
  browserPopupRedirectResolver,
  browserSessionPersistence,
  GoogleAuthProvider,
  initializeAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { firebaseConfig } from '../../firebase';

const auth = initializeAuth(initializeApp(firebaseConfig, 'platform-admin'), {
  persistence: browserSessionPersistence,
  popupRedirectResolver: browserPopupRedirectResolver,
});

const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: 'select_account' });

export const watchAdmin = (onChange) => onAuthStateChanged(auth, onChange);
export const signInAdmin = () => signInWithPopup(auth, provider);
export const signOutAdmin = () => signOut(auth);

/** Firebase lo renueva solo cuando está por vencer. */
export const getAdminToken = async () => {
  if (!auth.currentUser) throw new Error('No hay sesión');
  return auth.currentUser.getIdToken();
};
