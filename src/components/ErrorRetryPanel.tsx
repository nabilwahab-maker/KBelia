import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface ErrorRetryPanelProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  retryingLabel?: string;
  isRetrying?: boolean;
  className?: string;
  compact?: boolean;
}

export const ErrorRetryPanel: React.FC<ErrorRetryPanelProps> = ({
  title,
  message,
  onRetry,
  retryLabel,
  retryingLabel,
  isRetrying = false,
  className = '',
  compact = false,
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';

  const resolvedTitle =
    title || (isEn ? 'Unable to complete request' : 'Permintaan gagal diselesaikan');
  const resolvedRetry = retryLabel || (isEn ? 'Retry' : 'Cuba Semula');
  const resolvedRetrying = retryingLabel || (isEn ? 'Retrying...' : 'Mencuba semula...');

  return (
    <div
      role="alert"
      className={`rounded-2xl border border-rose-200 dark:border-rose-900/70 bg-rose-50/90 dark:bg-rose-950/35 text-black dark:text-white ${
        compact ? 'p-3.5' : 'p-4 sm:p-5'
      } ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <div className="min-w-0 space-y-1">
            <p className="text-sm font-bold text-black dark:text-white leading-snug">
              {resolvedTitle}
            </p>
            <p className="text-[0.8125rem] sm:text-sm text-black/80 dark:text-white/85 leading-relaxed">
              {message}
            </p>
          </div>
        </div>

        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            disabled={isRetrying}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-[0.8125rem] font-bold bg-rose-600 hover:bg-rose-700 text-white transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed shrink-0 whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRetrying ? 'animate-spin' : ''}`} />
            <span>{isRetrying ? resolvedRetrying : resolvedRetry}</span>
          </button>
        )}
      </div>
    </div>
  );
};

interface AppErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  isChunkError: boolean;
}

const isChunkLoadError = (error: unknown): boolean => {
  const msg = error instanceof Error ? error.message : String(error || '');
  return (
    msg.includes('Failed to fetch dynamically imported module') ||
    msg.includes('Importing a module script failed') ||
    msg.includes('Loading chunk') ||
    msg.includes('error loading dynamically imported module')
  );
};

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  AppErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '', isChunkError: false };
  }

  static getDerivedStateFromError(error: unknown): AppErrorBoundaryState {
    const isMs = typeof document !== 'undefined' && document.documentElement.lang === 'ms';
    const chunkErr = isChunkLoadError(error);
    return {
      hasError: true,
      isChunkError: chunkErr,
      errorMessage: chunkErr
        ? isMs
          ? 'Halaman ini gagal dimuat turun buat sementara waktu (kemungkinan pelayan baru dikemas kini). Sila muat semula halaman.'
          : 'This page failed to load temporarily (likely after a server update). Please reload the page.'
        : error instanceof Error
        ? error.message
        : isMs
        ? 'Ralat paparan tidak dijangka berlaku. Sila cuba muat semula halaman.'
        : 'An unexpected display error occurred. Please try reloading the page.',
    };
  }

  componentDidCatch(error: unknown) {
    console.error('K-Belia AppErrorBoundary caught error:', error);
  }

  handleRetry = () => {
    if (this.state.isChunkError) {
      window.location.reload();
      return;
    }
    this.setState({ hasError: false, errorMessage: '', isChunkError: false });
  };

  handleHardReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const isMs = typeof document !== 'undefined' && document.documentElement.lang === 'ms';

    return (
      <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 text-black dark:text-white flex items-center justify-center p-6">
        <div className="max-w-lg w-full rounded-2xl border border-rose-200 dark:border-rose-900/70 bg-white dark:bg-zinc-900 p-6 sm:p-8 shadow-xl space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-black dark:text-white">
                {isMs
                  ? 'Paparan portal mengalami gangguan sementara'
                  : 'The portal display encountered a temporary issue'}
              </h2>
              <p className="text-sm text-black/75 dark:text-white/80 leading-relaxed">
                {this.state.errorMessage}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={this.handleRetry}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{isMs ? 'Cuba Semula' : 'Try Again'}</span>
            </button>
            <button
              type="button"
              onClick={this.handleHardReload}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-black dark:text-white text-sm font-semibold hover:bg-slate-100 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
            >
              <span>{isMs ? 'Muat Semula Halaman' : 'Reload Page'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
