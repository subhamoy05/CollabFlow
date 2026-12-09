import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { authService } from '../../services/authService';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { AuthLayout } from './AuthLayout';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;

    try {
      setLoading(true);
      setError('');
      await authService.forgotPassword(email);
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to submit request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Reset your password" description="Enter your account email to request a password reset link.">
      {submitted ? (
        <div className="text-center py-4">
          <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-[var(--workspace-text)]">
            Recovery Link Dispatched
          </h3>
          <p className="mt-2 text-xs text-[var(--workspace-muted)] leading-relaxed">
            If an account matches <strong className="text-[var(--workspace-text)]">{email}</strong>, you will receive password reset instructions.
          </p>
          <div className="mt-6">
            <Link to="/login">
              <Button variant="secondary" size="sm" className="w-full">
                Return to sign in
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div role="alert" className="auth-error">
              {error}
            </div>
          )}

          <Input
            label="Registered email"
            type="email"
            autoComplete="email"
            icon={Mail}
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus
          />

          <Button type="submit" variant="crimson" size="md" className="w-full" loading={loading}>
            Send Reset Link
          </Button>
        </form>
      )}

      <div className="mt-6 pt-4 border-t border-white/10 text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--workspace-muted)] hover:text-rose-400 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to sign in
        </Link>
      </div>
    </AuthLayout>
  );
}
