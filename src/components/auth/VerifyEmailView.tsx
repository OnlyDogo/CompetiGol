import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BrandCrest, Icon } from '../ui/Icons';

export function VerifyEmailView() {
  const { user, checkEmailVerified, resendVerificationEmail, signOutUser } = useApp();
  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: 'info' | 'error' | 'success'; text: string } | null>(null);

  const handleCheck = async () => {
    setChecking(true);
    setFeedback(null);
    const res = await checkEmailVerified();
    if (!res.ok && res.message) {
      setFeedback({ tone: 'error', text: res.message });
    }
    setChecking(false);
  };

  const handleResend = async () => {
    setResending(true);
    setFeedback(null);
    const res = await resendVerificationEmail();
    setFeedback({ tone: res.ok ? 'success' : 'error', text: res.message });
    setResending(false);
  };

  return (
    <div className="min-h-screen bg-cg-surface-container/70 dark:bg-[#050A07] text-cg-on-surface flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-cg-surface px-5 py-8 flex flex-col justify-center sm:border-x sm:border-cg-outline-variant/60 sm:shadow-sm">
        <div className="flex flex-col gap-6 cg-screen-enter">
          <header className="flex flex-col items-center text-center gap-3">
            <div className="w-16 h-16 rounded-2xl bg-cg-primary text-cg-on-primary flex items-center justify-center select-none">
              <BrandCrest className="w-9 h-9" />
            </div>
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-2xl font-bold leading-tight text-cg-on-surface">
                Verifica tu correo
              </h1>
              <p className="text-sm text-cg-on-surface-variant max-w-xs">
                Antes de activar tu perfil en la nube, confirma que eres dueño de este correo.
              </p>
            </div>
          </header>

          <section className="rounded-2xl bg-cg-surface-lowest border border-cg-outline-variant p-6 flex flex-col gap-5">
            <div className="rounded-xl bg-cg-surface-low border border-cg-outline-variant/70 p-4 flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-cg-primary/10 text-cg-primary flex items-center justify-center shrink-0">
                <Icon name="mark_email_unread" size={20} />
              </div>
              <div className="flex flex-col gap-1 min-w-0">
                <span className="text-xs font-semibold text-cg-on-surface-variant">
                  Enlace enviado a
                </span>
                <span className="text-sm font-semibold text-cg-on-surface break-all">
                  {user?.email || 'tu correo'}
                </span>
                <p className="text-xs text-cg-on-surface-variant leading-relaxed mt-1">
                  Abre el correo de verificación y toca el enlace. Si no aparece en unos segundos, revisa tu carpeta de <strong className="font-semibold text-cg-on-surface">Spam</strong> o <strong className="font-semibold text-cg-on-surface">Promociones</strong>.
                </p>
              </div>
            </div>

            {feedback && (
              <div
                role="status"
                className={`rounded-xl p-3.5 text-xs font-medium leading-relaxed border flex items-start gap-2 ${
                  feedback.tone === 'success'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                    : 'bg-cg-error-container/60 border-cg-error/30 text-cg-on-error-container'
                }`}
              >
                <Icon
                  name={feedback.tone === 'success' ? 'check_circle' : 'info'}
                  size={16}
                  className="shrink-0 mt-0.5"
                />
                <span>{feedback.text}</span>
              </div>
            )}

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                disabled={checking}
                onClick={() => void handleCheck()}
                className="w-full rounded-full bg-cg-primary text-cg-on-primary py-3.5 px-4 flex items-center justify-center gap-2 text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-60"
              >
                <Icon name="verified" size={18} />
                <span>{checking ? 'Comprobando...' : 'Ya verifiqué mi correo'}</span>
              </button>

              <button
                type="button"
                disabled={resending}
                onClick={() => void handleResend()}
                className="w-full rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface py-3 px-4 flex items-center justify-center gap-2 text-sm font-semibold hover:bg-cg-surface-container transition-colors cursor-pointer disabled:opacity-60"
              >
                <Icon name="send" size={18} />
                <span>{resending ? 'Reenviando...' : 'Reenviar correo de verificación'}</span>
              </button>

              <button
                type="button"
                onClick={() => void signOutUser()}
                className="w-full rounded-full py-2.5 px-4 text-sm font-semibold text-cg-on-surface-variant hover:text-cg-on-surface transition-colors cursor-pointer"
              >
                Usar otra cuenta / Cerrar sesión
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
