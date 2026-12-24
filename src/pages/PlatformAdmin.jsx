import { useCallback, useEffect, useState } from 'react';
import { FlagsPanel } from '../components/platformAdmin/FlagsPanel';
import { ErrorNote, Loading } from '../components/platformAdmin/Status';
import { SocialButton } from '../components/ui/SocialButton';
import { errorMessage, getSession } from '../services/platformAdmin/api';
import { signInAdmin, signOutAdmin, watchAdmin } from '../services/platformAdmin/auth';

/**
 * Panel de la plataforma (/plataforma), solo para el dueño de RewardsHub.
 * Esconder esta página no protege nada: todo permiso se comprueba en el servidor.
 */

const useNoIndex = () => {
  useEffect(() => {
    const robots = document.querySelector('meta[name="robots"]');
    const before = { title: document.title, robots: robots?.content };
    document.title = 'Plataforma | RewardsHub';
    if (robots) robots.content = 'noindex, nofollow';
    return () => {
      document.title = before.title;
      if (robots) robots.content = before.robots;
    };
  }, []);
};

const CLOSED_POPUP = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request'];

const SignIn = ({ notice }) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const signIn = async () => {
    setBusy(true);
    setError('');
    try {
      await signInAdmin();
    } catch (err) {
      if (!CLOSED_POPUP.includes(err.code)) {
        setError(err.code === 'auth/popup-blocked'
          ? 'El navegador bloqueó la ventana de Google. Permítela e inténtalo de nuevo.'
          : 'No se pudo iniciar sesión con Google. Inténtalo de nuevo.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-sm space-y-4 py-16">
      <h1 className="text-[26px] font-bold text-neutral-950">Panel de la plataforma</h1>
      <p className="text-[15px] text-neutral-700">Entra con la cuenta de Google del administrador.</p>
      {notice && <ErrorNote>{notice}</ErrorNote>}
      {error && <ErrorNote>{error}</ErrorNote>}
      <SocialButton provider="google" onClick={signIn} disabled={busy} />
    </div>
  );
};

/** Ayuda a configurar TRUST_PROXY_HOPS: solo aparece mientras la IP no cuadre. */
const ProxyNote = ({ session }) => {
  const [client] = session.forwardedFor;
  if (!client || session.ip === client) return null;
  return (
    <p className="mt-10 border-t border-neutral-200 pt-4 text-[13px] text-neutral-700">
      El servidor ve la IP {session.ip}, pero la tuya parece ser {client}. Si {client} es tu IP, pon{' '}
      <code className="font-mono">TRUST_PROXY_HOPS={session.forwardedFor.length}</code> en Render.
    </p>
  );
};

const PlatformAdmin = () => {
  useNoIndex();
  // undefined: Firebase todavía no dice si hay sesión
  const [user, setUser] = useState(undefined);
  const [session, setSession] = useState(null);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState('');

  useEffect(() => watchAdmin((next) => {
    setUser(next);
    setSession(null);
    setError(null);
    if (next) setNotice('');
  }), []);

  /** 401: la sesión venció o ya pasaron 12 horas. 403: la cuenta dejó de tener acceso. */
  const onAuthError = useCallback((err) => {
    const status = err.response?.status;
    if (status === 401) {
      signOutAdmin().finally(() => setNotice('Tu sesión terminó. Entra de nuevo.'));
    } else if (status === 403) {
      setSession(null);
      setError({ denied: true, message: errorMessage(err) });
    }
  }, []);

  const check = useCallback(() => {
    setError(null);
    getSession().then(setSession).catch((err) => {
      setError({ denied: err.response?.status === 403, message: errorMessage(err) });
      onAuthError(err);
    });
  }, [onAuthError]);

  useEffect(() => {
    if (user) check();
  }, [user, check]);

  const content = () => {
    if (user === undefined) return <Loading />;
    if (!user) return <SignIn notice={notice} />;
    if (error) {
      return (
        <div className="space-y-4 py-10">
          <ErrorNote onRetry={error.denied ? undefined : check}>{error.message}</ErrorNote>
          {error.denied && <p className="text-[14px] text-neutral-700">Cierra sesión para entrar con otra cuenta.</p>}
        </div>
      );
    }
    if (!session) return <Loading>Comprobando el acceso…</Loading>;
    return (
      <>
        <FlagsPanel onAuthError={onAuthError} />
        <ProxyNote session={session} />
      </>
    );
  };

  return (
    <div className="min-h-dvh bg-neutral-50">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex min-h-[56px] max-w-4xl items-center justify-between gap-4 px-4">
          <span className="text-[15px] font-semibold text-neutral-950">RewardsHub, plataforma</span>
          {user && (
            <button type="button" onClick={signOutAdmin} className="min-h-[44px] text-[14px] font-semibold text-neutral-800 underline underline-offset-2">
              Cerrar sesión
            </button>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-8">{content()}</main>
    </div>
  );
};

export default PlatformAdmin;
