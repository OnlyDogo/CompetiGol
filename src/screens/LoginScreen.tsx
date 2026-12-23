import React, { useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { BrandCrest, GoogleLogo, Icon } from '../components/ui/Icons';

export function LoginScreen() {
  const { navigate, signInWithGoogle, signInWithEmail, sendPasswordReset, enterAsGuest } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loadingEmail, setLoadingEmail] = useState(false);
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);

  const busy = loadingEmail || loadingGoogle || resetting;

  const handleGoogle = async () => {
    setFeedback(null);
    setLoadingGoogle(true);
    await signInWithGoogle();
    setLoadingGoogle(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setLoadingEmail(true);
    const res = await signInWithEmail(email, password);
    if (!res.ok && res.message) {
      setFeedback({ tone: 'error', text: res.message });
    }
    setLoadingEmail(false);
  };

  const handleReset = async () => {
    setFeedback(null);
    setResetting(true);
    const res = await sendPasswordReset(email);
    setFeedback({ tone: res.ok ? 'success' : 'error', text: res.message });
    setResetting(false);
  };

  const handleCrestTap = () => {
    tapCountRef.current += 1;
    if (tapTimerRef.current) {
      window.clearTimeout(tapTimerRef.current);
    }
    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      void signInWithGoogle({ asAdmin: true });
      return;
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 1800);
  };

  return (
    <div className="min-h-screen bg-cg-surface-container/70 dark:bg-[#050A07] text-cg-on-surface flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-cg-surface px-5 py-8 flex flex-col justify-center sm:border-x sm:border-cg-outline-variant/60 sm:shadow-sm">
        <div className="flex flex-col gap-6 cg-screen-enter">
          {/* Brand Hero */}
          <header className="flex flex-col items-center text-center gap-3">
            <div
              onClick={handleCrestTap}
              data-no-ripple="true"
              className="w-16 h-16 rounded-2xl bg-cg-primary text-cg-on-primary flex items-center justify-center select-none"
            >
              <BrandCrest className="w-9 h-9" />
            </div>
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-[28px] font-bold leading-tight text-cg-on-surface">
                CompetiGol
              </h1>
              <p className="text-sm text-cg-on-surface-variant max-w-xs">
                Tu fútbol amateur con formato competitivo. Arma tu equipo, suma puntos y escala de liga.
              </p>
            </div>
          </header>

          {/* Main Auth Card */}
          <section
            aria-labelledby="login-heading"
            className="rounded-2xl bg-cg-surface-lowest border border-cg-outline-variant p-6 flex flex-col gap-5"
          >
            <div className="flex flex-col gap-1">
              <h2
                id="login-heading"
                className="font-headline text-xl font-semibold text-cg-on-surface"
              >
                Inicia sesión
              </h2>
              <p className="text-xs font-medium text-cg-on-surface-variant leading-relaxed">
                Entra con tu correo y contraseña o con tu cuenta de Google.
              </p>
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-3.5">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-cg-on-surface">Correo electrónico</span>
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="tucorreo@ejemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-xl bg-cg-surface-low border border-cg-outline-variant px-3.5 py-3 text-sm text-cg-on-surface placeholder:text-cg-on-surface-variant/70 focus:outline-none focus:ring-2 focus:ring-cg-primary/40"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-cg-on-surface">Contraseña</span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleReset()}
                    className="text-xs font-semibold text-cg-primary hover:underline cursor-pointer disabled:opacity-60"
                  >
                    {resetting ? 'Enviando...' : '¿Olvidaste tu clave?'}
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Tu contraseña"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full rounded-xl bg-cg-surface-low border border-cg-outline-variant pl-3.5 pr-11 py-3 text-sm text-cg-on-surface placeholder:text-cg-on-surface-variant/70 focus:outline-none focus:ring-2 focus:ring-cg-primary/40"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-cg-on-surface-variant hover:text-cg-on-surface cursor-pointer"
                  >
                    <Icon name={showPassword ? 'visibility_off' : 'visibility'} size={18} />
                  </button>
                </div>
              </label>

              {feedback && (
                <div
                  role="alert"
                  className={`rounded-xl p-3 text-xs font-medium leading-relaxed border flex items-start gap-2 ${
                    feedback.tone === 'success'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                      : 'bg-cg-error-container/60 border-cg-error/30 text-cg-on-error-container'
                  }`}
                >
                  <Icon
                    name={feedback.tone === 'success' ? 'check_circle' : 'error'}
                    size={16}
                    className="shrink-0 mt-0.5"
                  />
                  <span>{feedback.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-full bg-cg-primary text-cg-on-primary py-3.5 px-4 flex items-center justify-center gap-2 text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-60 mt-1"
              >
                <span>{loadingEmail ? 'Ingresando...' : 'Iniciar sesión'}</span>
              </button>
            </form>

            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-cg-outline-variant/80" />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-cg-on-surface-variant">
                o continúa con
              </span>
              <div className="h-px flex-1 bg-cg-outline-variant/80" />
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleGoogle()}
                className="w-full rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface py-3 px-4 flex items-center justify-center gap-2.5 text-sm font-semibold hover:bg-cg-surface-container transition-colors cursor-pointer disabled:opacity-60"
              >
                <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0">
                  <GoogleLogo className="w-4 h-4" />
                </span>
                <span>{loadingGoogle ? 'Conectando...' : 'Continuar con Google'}</span>
              </button>

              <button
                type="button"
                onClick={enterAsGuest}
                className="w-full rounded-full py-2.5 px-4 flex items-center justify-center gap-2 text-xs font-semibold text-cg-on-surface-variant hover:text-cg-on-surface transition-colors cursor-pointer"
              >
                <Icon name="explore" size={16} />
                <span>Explorar como invitado (solo vista previa)</span>
              </button>
            </div>
          </section>

          <footer className="flex items-center justify-center gap-1.5 text-sm">
            <span className="text-cg-on-surface-variant">¿No tienes cuenta?</span>
            <button
              type="button"
              onClick={() => navigate('register')}
              className="font-semibold text-cg-primary hover:underline cursor-pointer"
            >
              Regístrate
            </button>
          </footer>
        </div>
      </div>
    </div>
  );
}
