import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { GoogleLogo, Icon } from '../components/ui/Icons';
import { Position } from '../types';

const POSITIONS: Position[] = ['Arquero', 'Defensa', 'Mediocampista', 'Delantero'];

export function RegisterScreen() {
  const { navigate, signInWithGoogle, registerWithEmail } = useApp();
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [comuna, setComuna] = useState('Talcahuano');
  const [position, setPosition] = useState<Position>('Mediocampista');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loadingEmail, setLoadingEmail] = useState(false);
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const busy = loadingEmail || loadingGoogle;

  const handleGoogle = async () => {
    setErrorMsg(null);
    setLoadingGoogle(true);
    await signInWithGoogle();
    setLoadingGoogle(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!acceptedTerms) {
      setErrorMsg('Acepta las normas de juego limpio para crear tu cuenta.');
      return;
    }
    setLoadingEmail(true);
    const res = await registerWithEmail({
      fullName,
      username,
      email,
      password,
      comuna,
      position,
    });
    if (!res.ok && res.message) {
      setErrorMsg(res.message);
    }
    setLoadingEmail(false);
  };

  return (
    <div className="min-h-screen bg-cg-surface-container/70 dark:bg-[#050A07] text-cg-on-surface flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-cg-surface flex flex-col gap-5 px-5 py-6 sm:border-x sm:border-cg-outline-variant/60 sm:shadow-sm cg-screen-enter">
        <header className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('login')}
            aria-label="Volver a Iniciar sesión"
            className="w-10 h-10 rounded-full bg-cg-surface-lowest border border-cg-outline-variant flex items-center justify-center text-cg-on-surface hover:bg-cg-surface-low transition-colors shrink-0 cursor-pointer"
          >
            <Icon name="arrow_back" size={20} />
          </button>
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-cg-on-surface-variant">CompetiGol</span>
            <h1 className="font-headline text-xl font-semibold text-cg-on-surface">Crear cuenta</h1>
          </div>
        </header>

        <section
          aria-label="Crear cuenta con correo o Google"
          className="rounded-2xl bg-cg-surface-lowest border border-cg-outline-variant p-5 flex flex-col gap-4"
        >
          <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-3.5">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-cg-on-surface">Nombre completo</span>
              <input
                type="text"
                autoComplete="name"
                placeholder="Ej: Diego Neira"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                maxLength={80}
                className="w-full rounded-xl bg-cg-surface-low border border-cg-outline-variant px-3.5 py-2.5 text-sm text-cg-on-surface placeholder:text-cg-on-surface-variant/70 focus:outline-none focus:ring-2 focus:ring-cg-primary/40"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-cg-on-surface">Apodo público</span>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-cg-on-surface-variant">
                  @
                </span>
                <input
                  type="text"
                  autoComplete="username"
                  placeholder="DiegoN"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, '').slice(0, 18))}
                  required
                  minLength={2}
                  maxLength={18}
                  className="w-full rounded-xl bg-cg-surface-low border border-cg-outline-variant pl-8 pr-3.5 py-2.5 text-sm text-cg-on-surface placeholder:text-cg-on-surface-variant/70 focus:outline-none focus:ring-2 focus:ring-cg-primary/40"
                />
              </div>
              <span className="text-[11px] text-cg-on-surface-variant">
                Será tu identificador único para que tus amigos te encuentren.
              </span>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-cg-on-surface">Correo electrónico</span>
              <input
                type="email"
                autoComplete="email"
                placeholder="tucorreo@ejemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl bg-cg-surface-low border border-cg-outline-variant px-3.5 py-2.5 text-sm text-cg-on-surface placeholder:text-cg-on-surface-variant/70 focus:outline-none focus:ring-2 focus:ring-cg-primary/40"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-cg-on-surface">Comuna</span>
                <input
                  type="text"
                  placeholder="Talcahuano"
                  value={comuna}
                  onChange={(e) => setComuna(e.target.value)}
                  maxLength={40}
                  className="w-full rounded-xl bg-cg-surface-low border border-cg-outline-variant px-3 py-2.5 text-sm text-cg-on-surface placeholder:text-cg-on-surface-variant/70 focus:outline-none focus:ring-2 focus:ring-cg-primary/40"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-cg-on-surface">Posición</span>
                <select
                  value={position}
                  onChange={(e) => setPosition(e.target.value as Position)}
                  className="w-full rounded-xl bg-cg-surface-low border border-cg-outline-variant px-3 py-2.5 text-sm text-cg-on-surface focus:outline-none focus:ring-2 focus:ring-cg-primary/40"
                >
                  {POSITIONS.map((pos) => (
                    <option key={pos} value={pos}>
                      {pos}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-cg-on-surface">Contraseña</span>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Mínimo 6 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full rounded-xl bg-cg-surface-low border border-cg-outline-variant pl-3.5 pr-11 py-2.5 text-sm text-cg-on-surface placeholder:text-cg-on-surface-variant/70 focus:outline-none focus:ring-2 focus:ring-cg-primary/40"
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

            <label className="flex items-start gap-2.5 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 accent-cg-primary w-4 h-4 rounded"
              />
              <span className="text-xs text-cg-on-surface-variant leading-relaxed">
                Acepto las normas de convivencia y juego limpio. Entiendo que deberé verificar mi correo antes de entrar.
              </span>
            </label>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl p-3 text-xs font-medium leading-relaxed border bg-cg-error-container/60 border-cg-error/30 text-cg-on-error-container flex items-start gap-2"
              >
                <Icon name="error" size={16} className="shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-full bg-cg-primary text-cg-on-primary py-3.5 px-4 flex items-center justify-center gap-2 text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-60 mt-1"
            >
              <span>{loadingEmail ? 'Creando cuenta...' : 'Crear cuenta con correo'}</span>
            </button>
          </form>

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-cg-outline-variant/80" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-cg-on-surface-variant">
              o regístrate con
            </span>
            <div className="h-px flex-1 bg-cg-outline-variant/80" />
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() => void handleGoogle()}
            className="w-full rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface py-3 px-4 flex items-center justify-center gap-2.5 text-sm font-semibold hover:bg-cg-surface-container transition-colors cursor-pointer disabled:opacity-60"
          >
            <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0">
              <GoogleLogo className="w-4 h-4" />
            </span>
            <span>{loadingGoogle ? 'Conectando...' : 'Registrarse con Google'}</span>
          </button>
        </section>

        <footer className="flex items-center justify-center gap-1.5 text-sm pb-4">
          <span className="text-cg-on-surface-variant">¿Ya tienes cuenta?</span>
          <button
            type="button"
            onClick={() => navigate('login')}
            className="font-semibold text-cg-primary hover:underline cursor-pointer"
          >
            Inicia sesión
          </button>
        </footer>
      </div>
    </div>
  );
}
