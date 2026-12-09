import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, CheckCircle2 } from 'lucide-react';
import { authService } from '../../services/authService';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { AuthLayout } from './AuthLayout';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const passwordsMatch = password && confirmPassword && password === confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      setError('Missing or invalid password reset token.');
      return;
    }
    if (!passwordsMatch) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await authService.resetPassword(token, password, confirmPassword);
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Password reset failed. Token may be expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create a new password" description="Choose a new password to regain access to your account.">
      {success ? (
        <div className="text-center py-4">
          <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-[var(--workspace-text)]">
            Password Successfully Reset
          </h3>
          <p className="mt-2 text-xs text-[var(--workspace-muted)]">
            Your password has been securely updated. You can now log in.
          </p>
          <div className="mt-6">
            <Button variant="crimson" size="md" className="w-full" onClick={() => navigate('/login')}>
              Proceed to Sign In
            </Button>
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
            label="New Password"
            type="password"
            autoComplete="new-password"
            icon={Lock}
            placeholder="At least 8 characters..."
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoFocus
          />

          <Input
            label="Confirm New Password"
            type="password"
            autoComplete="new-password"
            icon={Lock}
            placeholder="Repeat password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={confirmPassword && !passwordsMatch ? 'Passwords do not match' : ''}
            required
          />

          <Button
            type="submit"
            variant="crimson"
            size="md"
            className="w-full"
            loading={loading}
            disabled={!passwordsMatch || password.length < 8}
          >
            Reset Password
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
