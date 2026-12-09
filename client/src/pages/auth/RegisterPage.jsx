import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Check, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { AuthLayout } from './AuthLayout';

export function RegisterPage() {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { state } = useLocation();

  // Password strength checks
  const hasLength = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const passwordsMatch = password && confirmPassword && password === confirmPassword;

  const strengthScore = [hasLength, hasUpper, hasLower, hasNumber].filter(Boolean).length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!passwordsMatch || strengthScore < 4) {
      setError('Please ensure your password meets all requirements and matches.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await register({ name, email, password, confirmPassword });
      const invite = state?.from;
      navigate(invite?.pathname === '/invitations/accept' ? invite.pathname + (invite.search || '') : '/app/onboarding');
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Registration failed. Please check inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create your account" description="Set up your CollabFlow account and start working with your team.">
      {error && (
        <div role="alert" className="auth-error mb-5">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Full name"
          icon={User}
          placeholder="Alex Johnson"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          autoFocus
        />

        <Input
          label="Work email"
          type="email"
          autoComplete="email"
          icon={Mail}
          placeholder="alex@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <div>
          <Input
            label="Password"
            type="password"
          autoComplete="new-password"
            icon={Lock}
            placeholder="At least 8 characters..."
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {/* Password strength indicators */}
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {[1, 2, 3, 4].map((level) => (
              <div
                key={level}
                className={`h-1 rounded-full transition-colors ${
                  strengthScore >= level
                    ? strengthScore === 4
                      ? 'bg-emerald-500'
                      : strengthScore >= 2
                      ? 'bg-amber-500'
                      : 'bg-rose-500'
                    : 'bg-slate-200 dark:bg-white/10'
                }`}
              />
            ))}
          </div>

          <div className="mt-2 flex flex-wrap gap-2 text-[10px] text-slate-500 dark:text-[var(--workspace-muted)]">
            <span className={hasLength ? 'text-emerald-500' : ''}>• 8+ chars</span>
            <span className={hasUpper ? 'text-emerald-500' : ''}>• Uppercase</span>
            <span className={hasLower ? 'text-emerald-500' : ''}>• Lowercase</span>
            <span className={hasNumber ? 'text-emerald-500' : ''}>• Number</span>
          </div>
        </div>

        <Input
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          icon={Lock}
          placeholder="Repeat password..."
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />

          <Button
            type="submit"
            variant="crimson"
            size="md"
            className="w-full font-bold mt-2"
            loading={loading}
          >
            Create Account <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
      </form>

      <div className="mt-6 text-center text-xs text-slate-500 dark:text-[var(--workspace-muted)] border-t border-slate-200 dark:border-white/10 pt-5">
        Already have an account?{' '}
        <Link to="/login" state={state} className="font-semibold text-[var(--workspace-accent-text)] dark:text-rose-400 hover:underline">
          Sign in →
        </Link>
      </div>
    </AuthLayout>
  );
}
