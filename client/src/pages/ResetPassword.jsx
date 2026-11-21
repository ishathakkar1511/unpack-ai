import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { AuthFrame, Field } from './Login.jsx';

const RESEND_COOLDOWN = 30;

export default function ResetPassword() {
  const { resetPassword, forgotPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email;

  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  // Landing here directly (refresh, bookmark) means there is no email in
  // router state, so send the user back to the first step.
  useEffect(() => {
    if (!email) navigate('/forgot-password', { replace: true });
  }, [email, navigate]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  if (!email) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setInfo('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await resetPassword(email, code.trim(), newPassword);
      navigate('/login', { replace: true, state: { resetSuccess: true } });
    } catch (err) {
      setError(
        err.response?.data?.error ||
          'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (resending || cooldown > 0) return;

    setResending(true);
    setError('');
    setInfo('');
    try {
      await forgotPassword(email);
      setInfo('If your email is registered, a new code is on its way.');
      setCooldown(RESEND_COOLDOWN);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          'Could not resend the code. Please try again.'
      );
    } finally {
      setResending(false);
    }
  }

  return (
    <AuthFrame
      eyebrow="Check your email"
      title={
        <>
          Choose a new
          <br className="hidden sm:block" />
          password.
        </>
      }
      copy={`If an account exists for ${email}, we sent a 6-digit code to it. It expires in 10 minutes.`}
    >
      {error && (
        <div
          role="alert"
          className="mt-7 rounded-[9px] border px-4 py-3 text-sm"
          style={{
            backgroundColor: '#FFF0EB',
            borderColor: '#FFC9BA',
            color: '#A63D22',
          }}
        >
          {error}
        </div>
      )}

      {info && !error && (
        <div
          role="status"
          className="mt-7 rounded-[9px] border px-4 py-3 text-sm"
          style={{
            backgroundColor: '#E7EEE8',
            borderColor: '#CDE0CE',
            color: '#2F5D3A',
          }}
        >
          {info}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-9 space-y-5">
        <Field
          id="code"
          label="Reset code"
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          required
        />

        <Field
          id="newPassword"
          label="New password"
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          required
          minLength={8}
        />

        <Field
          id="confirmPassword"
          label="Confirm new password"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          minLength={8}
        />

        <button
          type="submit"
          disabled={loading || code.length !== 6}
          className="group mt-2 inline-flex min-h-[54px] w-full items-center justify-center gap-3 rounded-full px-6 text-[15px] font-bold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
          style={{ backgroundColor: '#0E3B25', color: '#FDFBF5' }}
        >
          <span>{loading ? 'Updating…' : 'Update password'}</span>

          <ArrowRight
            size={18}
            strokeWidth={2}
            className="transition-transform duration-200 group-hover:translate-x-1"
          />
        </button>
      </form>

      <p className="mt-7 text-center text-[15px]" style={{ color: '#49685B' }}>
        Didn't get a code?{' '}
        <button
          type="button"
          onClick={handleResend}
          disabled={resending || cooldown > 0}
          className="font-bold underline decoration-2 underline-offset-4 disabled:cursor-not-allowed disabled:opacity-60"
          style={{ color: '#103C27', textDecorationColor: '#FF5A1F' }}
        >
          {cooldown > 0
            ? `Resend in ${cooldown}s`
            : resending
              ? 'Sending…'
              : 'Resend code'}
        </button>
      </p>

      <p className="mt-3 text-center text-[15px]" style={{ color: '#49685B' }}>
        Wrong email?{' '}
        <Link
          to="/forgot-password"
          className="font-bold underline decoration-2 underline-offset-4"
          style={{ color: '#103C27', textDecorationColor: '#FF5A1F' }}
        >
          Start over
        </Link>
      </p>
    </AuthFrame>
  );
}