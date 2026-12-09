import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, ArrowRight, ShieldCheck, UserCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { AuthLayout } from './AuthLayout';

export function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const destination = location.state?.from;
  const from = destination?.pathname ? destination.pathname + (destination.search || '') : '/app/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;

    try {
      setLoading(true);
      setError('');
      await login({ email, password });
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('Password123!');
  };

  return (
    <AuthLayout title="Sign in to your account" description="Access your projects, tasks, and team conversations.">
      {error && (
        <div role="alert" className="auth-error mb-5">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          icon={Mail}
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoFocus
        />

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="login-password" className="text-xs font-semibold text-slate-700 dark:text-[var(--workspace-text)]">
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-[var(--workspace-accent-text)] dark:text-rose-400 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <Input
            id="login-password"
            type="password"
            autoComplete="current-password"
            icon={Lock}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

          <Button
            type="submit"
            variant="crimson"
            size="md"
            className="w-full font-bold"
            loading={loading}
          >
            Sign In <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
      </form>

      <div className="mt-6 pt-5 border-t border-slate-200 dark:border-white/10">
        <div className="text-[11px] font-mono text-slate-500 dark:text-[var(--workspace-muted)] mb-2 flex items-center justify-between">
          <span>Quick Demo Logins</span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <button
            type="button"
            onClick={() => fillDemo('admin@collabflow.dev')}
            className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-[#A31C1B]/50 text-slate-700 dark:text-slate-300 text-left transition-all hover:scale-[1.02] flex items-center gap-1.5"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[var(--workspace-accent-text)]" />
            <span className="truncate">Admin Demo</span>
          </button>
          <button
            type="button"
            onClick={() => fillDemo('alex.pm@collabflow.dev')}
            className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-[#A31C1B]/50 text-slate-700 dark:text-slate-300 text-left transition-all hover:scale-[1.02] flex items-center gap-1.5"
          >
            <UserCheck className="w-3.5 h-3.5 text-amber-500" />
            <span className="truncate">PM Demo</span>
          </button>
        </div>
      </div>

      <div className="mt-6 text-center text-xs text-slate-500 dark:text-[var(--workspace-muted)]">
        Don't have an account?{' '}
        <Link to="/register" state={location.state} className="font-semibold text-[var(--workspace-accent-text)] dark:text-rose-400 hover:underline">
          Create one now →
        </Link>
      </div>
    </AuthLayout>
  );
}
