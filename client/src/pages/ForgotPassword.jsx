import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { AuthFrame, Field } from './Login.jsx';

export default function ForgotPassword() {
  const { forgotPassword } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    setError('');
    setLoading(true);

    try {
      await forgotPassword(email);
      navigate('/reset-password', { state: { email } });
    } catch (err) {
      setError(
        err.response?.data?.error ||
          'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthFrame
      eyebrow="Reset your password"
      title={
        <>
          Forgot your
          <br className="hidden sm:block" />
          password?
        </>
      }
      copy="Enter the email on your account and we'll send you a code to reset it."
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

      <form onSubmit={handleSubmit} className="mt-9 space-y-5">
        <Field
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="group mt-2 inline-flex min-h-[54px] w-full items-center justify-center gap-3 rounded-full px-6 text-[15px] font-bold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
          style={{ backgroundColor: '#0E3B25', color: '#FDFBF5' }}
        >
          <span>{loading ? 'Sending code…' : 'Send reset code'}</span>

          <ArrowRight
            size={18}
            strokeWidth={2}
            className="transition-transform duration-200 group-hover:translate-x-1"
          />
        </button>
      </form>

      <p className="mt-7 text-center text-[15px]" style={{ color: '#49685B' }}>
        Remembered it?{' '}
        <Link
          to="/login"
          className="font-bold underline decoration-2 underline-offset-4"
          style={{ color: '#103C27', textDecorationColor: '#FF5A1F' }}
        >
          Log in
        </Link>
      </p>
    </AuthFrame>
  );
}