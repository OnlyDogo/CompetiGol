import React from 'react';
import { Icon } from './Icons';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Ocurrió un error inesperado.' };
  }

  componentDidCatch(error: Error) {
    console.error('App ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-cg-surface text-cg-on-surface flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-cg-surface-lowest border border-cg-outline-variant p-6 flex flex-col gap-4">
            <div className="w-12 h-12 rounded-full bg-cg-error-container text-cg-on-error-container flex items-center justify-center">
              <Icon name="error" size={24} />
            </div>
            <h1 className="text-xl font-bold font-headline">Algo salió mal</h1>
            <p className="text-sm text-cg-on-surface-variant break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full rounded-full bg-cg-primary text-cg-on-primary py-3 px-4 text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              Recargar aplicación
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
