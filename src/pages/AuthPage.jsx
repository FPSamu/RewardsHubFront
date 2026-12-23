import { useState, useCallback, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import authService from '../services/authService';
import SEO from '../components/SEO';
import { AnimatedAuthLayout } from '../components/auth/AnimatedAuthLayout';
import { AuthHeroPanel } from '../components/auth/AuthHeroPanel';
import { LoginFormSection } from '../components/auth/LoginFormSection';
import { AccountTypeChooser } from '../components/auth/AccountTypeChooser';
import { SignUpFormSection } from '../components/auth/SignUpFormSection';

// ?tipo= de la URL → tipo de cuenta
const ACCOUNT_TYPES = { cliente: 'client', negocio: 'business' };

const EMPTY_LOGIN  = { email: '', password: '' };
const EMPTY_SIGNUP = { name: '', email: '', password: '', confirmPassword: '' };

// Map API role ('user' | 'business') → dashboard path
const dashboardPath = (apiRole) =>
  apiRole === 'business' ? '/business/dashboard' : '/client/dashboard';

// El dispositivo recuerda el modo cajero (p. ej. la tablet de la sucursal)
const LOGIN_MODE_KEY = 'rh.loginMode';

const readSavedLoginMode = () => {
  try {
    return localStorage.getItem(LOGIN_MODE_KEY) === 'cashier' ? 'cashier' : 'default';
  } catch {
    return 'default';
  }
};

const saveLoginMode = (value) => {
  try {
    if (value === 'cashier') localStorage.setItem(LOGIN_MODE_KEY, 'cashier');
    else localStorage.removeItem(LOGIN_MODE_KEY);
  } catch {
    // Sin almacenamiento (modo privado): solo no se recuerda
  }
};

function AuthPage() {
  const location = useLocation();
  const navigate  = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const justSubscribed = searchParams.get('subscribed') === 'true';

  const initialMode = location.pathname === '/signup' ? 'signup' : 'login';

  // Panel mode (drives slide animation)
  const [mode,          setMode]          = useState(initialMode);
  // Displayed form (lags 350 ms behind mode for crossfade)
  const [displayedMode, setDisplayedMode] = useState(initialMode);
  const [formVisible,   setFormVisible]   = useState(true);

  // ?tipo=negocio|cliente abre directo ese formulario; sin él se pregunta primero
  const tipo = searchParams.get('tipo');
  const [accountType, setAccountType] = useState(ACCOUNT_TYPES[tipo] ?? null); // 'client' | 'business' | null
  useEffect(() => {
    // El URL manda, así funciona el botón "atrás" del navegador
    if (location.pathname === '/signup') setAccountType(ACCOUNT_TYPES[tipo] ?? null);
  }, [location.pathname, tipo]);
  // Login normal o modo cajero: ?modo=cajero (enlace directo) o lo que recuerde el dispositivo
  const [loginMode, setLoginMode] = useState(() =>
    searchParams.get('modo') === 'cajero' ? 'cashier' : readSavedLoginMode()
  ); // 'default' | 'cashier'
  const [loginData,   setLoginData]   = useState(EMPTY_LOGIN);
  const [signupData,  setSignupData]  = useState(EMPTY_SIGNUP);
  const [rememberMe,  setRememberMe]  = useState(false);

  const [loginError,  setLoginError]  = useState('');
  const [signupError, setSignupError] = useState('');
  const [loading,     setLoading]     = useState(false);

  // ── Mode switch with animation ────────────────────────────────────────────

  const switchMode = useCallback((newMode) => {
    if (newMode === mode) return;
    setFormVisible(false);
    setMode(newMode);
    navigate(newMode === 'login' ? '/login' : '/signup', { replace: true });
    setTimeout(() => {
      setDisplayedMode(newMode);
      setFormVisible(true);
    }, 350);
  }, [mode, navigate]);

  const changeLoginMode = useCallback((newMode) => {
    setLoginMode(newMode);
    setLoginError('');
    // "Volver" hace que el dispositivo olvide el modo cajero
    if (newMode === 'default') saveLoginMode('default');
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (newMode === 'cashier') next.set('modo', 'cajero');
      else next.delete('modo');
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  // ── Post-auth redirect ────────────────────────────────────────────────────

  const handleAuthSuccess = (data) => {
    const user    = data.user;
    const apiRole = data.role; // 'user' | 'business'
    if (!user?.isVerified) {
      navigate('/verify-pending');
    } else {
      navigate(dashboardPath(apiRole));
    }
  };

  // ── Login handlers ────────────────────────────────────────────────────────

  const handleLoginChange = (e) => {
    setLoginData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setLoginError('');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setLoginError('');
    try {
      const data = await authService.login(loginData.email, loginData.password, rememberMe);
      handleAuthSuccess(data);
    } catch (err) {
      setLoginError(err.message || 'Error al iniciar sesión. Verifica tus credenciales.');
    } finally {
      setLoading(false);
    }
  };

  const handleLoginGoogle = async () => {
    setLoading(true);
    setLoginError('');
    try {
      const data = await authService.loginWithGoogle(rememberMe);
      handleAuthSuccess(data);
    } catch (err) {
      setLoginError(err.message || 'Error al iniciar sesión con Google.');
    } finally {
      setLoading(false);
    }
  };

  const handleCashierLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setLoginError('');
    try {
      const data = await authService.cashierLogin(loginData.email, loginData.password, rememberMe);
      saveLoginMode('cashier');
      handleAuthSuccess(data);
    } catch (err) {
      const msg = err?.message || err?.error || 'Correo o contraseña de sucursal incorrectos.';
      setLoginError(msg);
    } finally {
      setLoading(false);
    }
  };

  // ── Signup handlers ───────────────────────────────────────────────────────

  const handleSignupChange = (e) => {
    setSignupData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setSignupError('');
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    if (signupData.password !== signupData.confirmPassword) {
      setSignupError('Las contraseñas no coinciden.');
      return;
    }
    if (signupData.password.length < 6) {
      setSignupError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setLoading(true);
    setSignupError('');
    // Map internal accountType ('client'|'business') → API role ('user'|'business')
    const apiRole = accountType === 'client' ? 'user' : 'business';
    try {
      const data = await authService.register({
        email:    signupData.email,
        password: signupData.password,
        role:     apiRole,
        username: signupData.name,
      });
      handleAuthSuccess(data);
    } catch (err) {
      setSignupError(err.message || 'Error al crear la cuenta. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignupGoogle = async () => {
    setLoading(true);
    setSignupError('');
    const apiRole = accountType === 'client' ? 'user' : 'business';
    try {
      const data = await authService.registerWithGoogle(apiRole);
      handleAuthSuccess(data);
    } catch (err) {
      setSignupError(err.message || 'Error al registrarse con Google.');
    } finally {
      setLoading(false);
    }
  };

  // ── Form content with crossfade ───────────────────────────────────────────

  const formContentStyle = {
    opacity:    formVisible ? 1 : 0,
    transform:  formVisible ? 'translateY(0)' : 'translateY(8px)',
    transition: 'opacity 250ms ease, transform 250ms ease',
    width:      '100%',
    display:    'flex',
    justifyContent: 'center',
  };

  const loginProps = {
    formData:         loginData,
    onChange:         handleLoginChange,
    rememberMe,
    setRememberMe,
    onSubmit:         handleLoginSubmit,
    onGoogleClick:    handleLoginGoogle,
    onCashierSubmit:  handleCashierLogin,
    loading,
    error:            loginError,
    onSwitchToSignup: () => switchMode('signup'),
    loginMode,
    onLoginModeChange: changeLoginMode,
  };

  const signupProps = {
    accountType,
    onChangeAccountType: () => navigate('/signup'),
    formData:       signupData,
    onChange:       handleSignupChange,
    onSubmit:       handleSignupSubmit,
    onGoogleClick:  handleSignupGoogle,
    loading,
    error:          signupError,
    onSwitchToLogin: () => switchMode('login'),
  };

  const subscribedBanner = justSubscribed && (
    <div className="w-full max-w-sm mx-auto mb-4 px-4 py-3 rounded-2xl flex items-center gap-2.5 text-[13px] font-medium"
      style={{ background: 'rgba(34,160,107,0.12)', border: '1px solid rgba(34,160,107,0.35)', color: '#22A06B' }}>
      <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      ¡Suscripción activada! Inicia sesión para acceder a tu dashboard.
    </div>
  );

  const form = (isMobile) => (
    <div style={formContentStyle}>
      {displayedMode === 'login' && subscribedBanner}
      {displayedMode === 'login'
        ? <LoginFormSection  {...loginProps}  isMobile={isMobile} />
        : accountType
          ? <SignUpFormSection {...signupProps} isMobile={isMobile} />
          : (
            <AccountTypeChooser
              onChoose={(type) => navigate(`/signup?tipo=${type === 'business' ? 'negocio' : 'cliente'}`)}
              onSwitchToLogin={() => switchMode('login')}
              isMobile={isMobile}
            />
          )}
    </div>
  );

  return (
    <>
      <SEO
        title={mode === 'login' ? 'Iniciar Sesión - RewardsHub' : 'Crear Cuenta - RewardsHub'}
        description={
          mode === 'login'
            ? 'Inicia sesión en RewardsHub para acceder a tu cuenta.'
            : 'Crea tu cuenta en RewardsHub. Acumula puntos o fideliza a tus clientes.'
        }
        keywords="login, registro, rewardsHub, acceso, cuenta, cliente, negocio"
        type="website"
      />

      <AnimatedAuthLayout
        mode={mode}
        hero={<AuthHeroPanel mode={mode} accountType={accountType} loginMode={loginMode} />}
        form={
          <>
            <div className="hidden lg:flex w-full justify-center">{form(false)}</div>
            <div className="lg:hidden w-full flex justify-center">{form(true)}</div>
          </>
        }
      />
    </>
  );
}

export default AuthPage;
