import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const RESEND_COOLDOWN = 30;

export default function VerifyOtp() {
  const { verifyOtp, resendOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email;

  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const timerRef = useRef(null);

  // No email in state means the user landed here directly (refresh, bookmark,
  // back button) rather than right after registering - send them back.
  useEffect(() => {
    if (!email) navigate('/register', { replace: true });
  }, [email, navigate]);

  useEffect(() => {
    if (cooldown <= 0) return;
    timerRef.current = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timerRef.current);
  }, [cooldown]);

  if (!email) return null;

  async function handleVerify(e) {
    e.preventDefault();
    if (!code.trim() || verifying) return;

    setVerifying(true);
    setError('');
    try {
      await verifyOtp(email, code.trim());
      navigate('/workspace');
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Please try again.');
    } finally {
      setVerifying(false);
    }
  }

  async function handleResend() {
    if (resending || cooldown > 0) return;
    setResending(true);
    setError('');
    setInfo('');
    try {
      await resendOtp(email);
      setInfo('A new code has been sent.');
      setCooldown(RESEND_COOLDOWN);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not resend the code. Please try again.');
    } finally {
      setResending(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F7F3EA] text-[#123326]">
      <div className="mx-auto flex min-h-screen max-w-[480px] flex-col justify-center px-6 py-16">

        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E7EEE8] text-[#0F3B2A]">
            <MailCheck size={20} />
          </span>
          <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#496A5D]">
            Verify your email
          </p>
        </div>

        <h1 className="mt-6 text-[32px] font-bold leading-[1.05] tracking-[-0.03em] text-[#0F3B2A] sm:text-[38px]">
          Enter your code
        </h1>

        <p className="mt-4 text-[15px] leading-6 text-[#496A5D]">
          We sent a 6-digit verification code to <strong className="text-[#123326]">{email}</strong>.
          It expires in 10 minutes.
        </p>

        <form onSubmit={handleVerify} className="mt-8 rounded-2xl border border-[#D8DED4] bg-[#FDFBF5] p-6 shadow-card">
          <label htmlFor="otp" className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#496A5D]">
            Verification code
          </label>
          <input
            id="otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            placeholder="000000"
            className="mt-2 h-14 w-full rounded-xl border border-[#C9D2C7] bg-white text-center text-2xl font-bold tracking-[0.4em] text-[#123326] outline-none transition-all placeholder:text-[#C9D2C7] focus:border-[#FF5A1F] focus:ring-4 focus:ring-[#FF5A1F]/10"
          />

          {error && (
            <div role="alert" className="mt-4 rounded-[10px] border border-[#F2B8A5] bg-[#FFF0EA] px-4 py-3 text-sm text-[#9B351F]">
              {error}
            </div>
          )}
          {info && !error && (
            <div className="mt-4 rounded-[10px] border border-[#CDE0CE] bg-[#E7EEE8] px-4 py-3 text-sm text-[#2F5D3A]">
              {info}
            </div>
          )}

          <button
            type="submit"
            disabled={verifying || code.length !== 6}
            className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full bg-[#FF5A1F] text-sm font-bold text-white shadow-orange transition-all hover:-translate-y-0.5 hover:bg-[#e94d16] disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-45 disabled:shadow-none"
          >
            {verifying ? 'Verifying...' : 'Verify and continue'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#496A5D]">
          Didn't get a code?{' '}
          <button
            type="button"
            onClick={handleResend}
            disabled={resending || cooldown > 0}
            className="font-bold text-[#0F3B2A] underline decoration-[#C9D2C7] underline-offset-2 hover:text-[#FF5A1F] disabled:cursor-not-allowed disabled:text-[#A7B3AB] disabled:no-underline"
          >
            {cooldown > 0 ? `Resend in ${cooldown}s` : resending ? 'Sending...' : 'Resend code'}
          </button>
        </p>

        <p className="mt-10 text-center text-sm text-[#496A5D]">
          Wrong email?{' '}
          <Link to="/register" className="font-bold text-[#0F3B2A] hover:text-[#FF5A1F]">
            Start over
          </Link>
        </p>
      </div>
    </main>
  );
}