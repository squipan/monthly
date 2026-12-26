import { useState, type FormEvent } from 'react';
import { Cloud, Lock, Mail, Sparkles } from 'lucide-react';
import {
  isFirebaseConfigured,
  loginWithEmail,
  loginWithGoogle,
  signupWithEmail,
} from '../lib/firebase';

interface Props {
  onContinueLocal: () => void;
}

export function AuthScreen({ onContinueLocal }: Props) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleGoogle = async () => {
    setError('');
    setBusy(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') await loginWithEmail(email, password);
      else await signupWithEmail(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-dvh ambient-canvas flex flex-col items-center justify-center p-5">
      <div className="animate-fade-up w-full max-w-sm rounded-[32px] kakeibo-card p-6 sm:p-7 space-y-6">
        {/* Emblem */}
        <div className="text-center space-y-2.5">
          <div className="mx-auto w-16 h-16 rounded-[22px] bg-gradient-to-br from-sage-soft via-paper to-peach-soft border border-line flex items-center justify-center shadow-sm">
            <span className="text-2xl font-bold text-ink">家</span>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-sage">
              D &amp; S
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-ink mt-0.5">Kakeibo</h1>
            <p className="text-xs text-ink-soft mt-1">
              Our cozy shared household ledger — synced across phones &amp; desktops.
            </p>
          </div>
        </div>

        {isFirebaseConfigured ? (
          <div className="space-y-4">
            <button
              type="button"
              disabled={busy}
              onClick={handleGoogle}
              className="w-full py-3 rounded-2xl bg-paper border border-line-strong text-sm font-semibold text-ink flex items-center justify-center gap-2.5 hover:bg-cream transition cursor-pointer disabled:opacity-60 shadow-sm"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </button>

            <div className="flex items-center gap-3">
              <span className="h-px flex-1 bg-line" />
              <span className="text-[11px] font-medium text-ink-muted">or with email</span>
              <span className="h-px flex-1 bg-line" />
            </div>

            <form onSubmit={handleEmailSubmit} className="space-y-3">
              <div className="relative">
                <Mail className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl bg-cream border border-line text-sm focus:outline-none focus:border-sage"
                />
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl bg-cream border border-line text-sm focus:outline-none focus:border-sage"
                />
              </div>

              {error && (
                <div className="rounded-xl bg-rose-soft text-rose text-xs px-3 py-2 font-medium">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 rounded-2xl bg-sage text-white text-sm font-semibold hover:opacity-95 transition cursor-pointer disabled:opacity-60 shadow-sm"
              >
                {busy
                  ? 'Signing in...'
                  : mode === 'login'
                    ? 'Sign In'
                    : 'Create Account'}
              </button>
            </form>

            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'signup' : 'login');
                setError('');
              }}
              className="w-full text-center text-xs text-ink-soft hover:text-ink cursor-pointer"
            >
              {mode === 'login'
                ? 'First time here? Create an account'
                : 'Already have an account? Sign in'}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl bg-honey-soft border border-[#F0DFB8] p-3.5 space-y-1.5 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-honey">
                <Cloud className="w-4 h-4" />
                Firebase not connected yet
              </div>
              <p className="text-ink-soft leading-relaxed">
                Start using the app right away in <strong>Local Mode</strong>. When your new Firebase project is ready, add the keys to <code className="bg-paper px-1 rounded">.env.local</code> or GitHub Secrets for live sync across all 4 devices.
              </p>
            </div>

            <button
              type="button"
              onClick={onContinueLocal}
              className="w-full py-3 rounded-2xl bg-sage text-white text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-95 transition cursor-pointer shadow-sm"
            >
              <Sparkles className="w-4 h-4" />
              Open Kakeibo (Local Mode)
            </button>
          </div>
        )}
      </div>

      <p className="text-[11px] text-ink-muted mt-5 text-center">
        Private household app · All amounts in JPY (¥)
      </p>
    </div>
  );
}
