import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { AuthFrame, Field } from './Login.jsx';

const COLORS = {
  green: '#0E3B25',
  greenText: '#103C27',
  muted: '#49685B',
  orange: '#FF5A1F',
  white: '#FDFBF5',
};

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    setError('');
    setLoading(true);

    try {
            await register(name, email, password);

      // Account is created but unverified - send them to enter the code
      // that was just emailed, instead of straight into the workspace.
      navigate('/verify-otp', { state: { email } });
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          'Unable to create your account.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthFrame
      register
      eyebrow="Start unpacking"
      title={
        <>
          Build your
          <br className="hidden sm:block" />
          field guide.
        </>
      }
      copy="Create an account to explore the complete reading workspace."
    >
      {error && (
        <div
          role="alert"
          className="
            mt-7
            rounded-[9px]
            border
            px-4
            py-3
            text-sm
          "
          style={{
            backgroundColor: '#FFF0EB',
            borderColor: '#FFC9BA',
            color: '#A63D22',
          }}
        >
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-9 space-y-5"
      >
        <Field
          id="name"
          label="Name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          placeholder=""
        />

        <Field
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder=""
        />

        <Field
          id="password"
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={8}
          placeholder=""
        />

        <button
          type="submit"
          disabled={loading}
          className="
            group
            mt-2
            inline-flex
            min-h-[54px]
            w-full
            items-center
            justify-center
            gap-3
            rounded-full
            px-6
            text-[15px]
            font-bold
            transition-all
            duration-200
            hover:-translate-y-0.5
            hover:shadow-lg
            active:translate-y-0
            disabled:cursor-not-allowed
            disabled:opacity-60
            disabled:hover:translate-y-0
          "
          style={{
            backgroundColor: COLORS.green,
            color: COLORS.white,
          }}
        >
          <span>
            {loading ? 'Sending OTP…' : 'Continue'}
          </span>

          <ArrowRight
            size={18}
            strokeWidth={2}
            className="transition-transform duration-200 group-hover:translate-x-1"
          />
        </button>
      </form>

      <p
        className="mt-7 text-center text-[15px]"
        style={{ color: COLORS.muted }}
      >
        Already have an account?{' '}
        <Link
          to="/login"
          className="
            font-bold
            underline
            decoration-2
            underline-offset-4
            transition-colors
          "
          style={{
            color: COLORS.greenText,
            textDecorationColor: COLORS.orange,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = COLORS.orange;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = COLORS.greenText;
          }}
        >
          Log in
        </Link>
      </p>
    </AuthFrame>
  );
}