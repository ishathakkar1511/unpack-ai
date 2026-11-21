import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const COLORS = {
  cream: "#F6F2E8",
  green: "#0E3B25",
  greenText: "#103C27",
  muted: "#49685B",
  border: "#CCD3C8",
  orange: "#FF5A1F",
  white: "#FDFBF5",
};

export function Brand() {
  return (
    <Link
      to="/"
      className="group inline-flex items-center gap-3"
      aria-label="Unpack AI home"
    >
      <span
        className="grid h-9 w-9 place-items-center rounded-full text-base font-bold text-white transition-transform duration-300 group-hover:scale-105"
        style={{ backgroundColor: COLORS.orange }}
      >
        U
      </span>

      <span
        className="text-[23px] font-bold tracking-[-0.04em]"
        style={{ color: COLORS.greenText }}
      >
        Unpack<span style={{ color: COLORS.muted }}>AI</span>
      </span>
    </Link>
  );
}

export function Field({
  id,
  label,
  type = "text",
  value,
  onChange,
  required,
  minLength,
  placeholder = "",
}) {
  return (
    <label htmlFor={id} className="block" style={{ color: COLORS.greenText }}>
      <span className="text-[15px] font-semibold">{label}</span>

      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        minLength={minLength}
        placeholder={placeholder}
        autoComplete={
          type === "password"
            ? "current-password"
            : type === "email"
              ? "email"
              : "off"
        }
        className="
          mt-2.5
          h-[58px]
          w-full
          rounded-[9px]
          border
          bg-transparent
          px-4
          text-[16px]
          outline-none
          transition-all
          duration-200
          placeholder:text-[#8A968E]
          focus:ring-0
        "
        style={{
          borderColor: COLORS.border,
          color: COLORS.greenText,
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = COLORS.green;
          e.currentTarget.style.boxShadow = `0 0 0 3px rgba(14, 59, 37, 0.08)`;
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = COLORS.border;
          e.currentTarget.style.boxShadow = "none";
        }}
      />
    </label>
  );
}

function AuthQuotePanel({ register = false }) {
  return (
    <aside
      className="
        relative
        hidden
        min-h-screen
        overflow-hidden
        lg:flex
        lg:flex-col
        lg:justify-between
        px-14
        py-14
        xl:px-[60px]
      "
      style={{
        backgroundColor: COLORS.green,
        color: COLORS.white,
      }}
    >
      {/* Decorative vertical line */}
      <div
        className="absolute left-0 top-0 h-full w-px opacity-20"
        style={{ backgroundColor: COLORS.white }}
      />

      {/* Top label */}
      <div>
        <p
          className="text-[12px] font-bold uppercase tracking-[0.18em]"
          style={{ color: "#AABFB2" }}
        >
          From source to sense
        </p>

        <div className="mt-5 flex items-center gap-3">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: COLORS.orange }}
          />

          <span
            className="text-xs uppercase tracking-[0.14em]"
            style={{ color: "#AABFB2" }}
          >
            Field notes for dense ideas
          </span>
        </div>
      </div>

      {/* Quote */}
      <div className="max-w-[650px]">
        <div
          className="mb-8 h-px w-16"
          style={{ backgroundColor: "#789082" }}
        />

        <blockquote
          className="
            text-[clamp(2.8rem,4vw,4.7rem)]
            font-bold
            leading-[1.08]
            tracking-[-0.045em]
          "
        >
          "The best explanation doesn't make the idea smaller. It makes the path
          to it clearer."
        </blockquote>

        <p
          className="mt-10 max-w-md text-[15px] leading-7"
          style={{ color: "#AFC0B6" }}
        >
          {register
            ? "Build your own field guide for understanding dense ideas, unfamiliar terms, and technical language."
            : "Return to your explanations, field notes, and saved terms whenever a difficult idea needs another look."}
        </p>
      </div>

      {/* Bottom */}
      <div className="flex items-end justify-between gap-6">
        <p className="text-sm" style={{ color: "#91AA9C" }}>
          Unpack AI · Field notes for dense ideas
        </p>

        <span
          className="hidden text-xs uppercase tracking-[0.16em] xl:block"
          style={{ color: "#789082" }}
        >
          2026
        </span>
      </div>
    </aside>
  );
}

export function AuthFrame({
  eyebrow,
  title,
  copy,
  children,
  register = false,
}) {
  return (
    <main className="min-h-screen" style={{ backgroundColor: COLORS.cream }}>
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* LEFT — AUTH */}
        <section
          className="
            flex
            min-h-screen
            flex-col
            px-6
            py-8
            sm:px-10
            md:px-14
            lg:px-10
            xl:px-14
          "
          style={{ color: COLORS.greenText }}
        >
          {/* Form content */}
          <div
            className="
              mx-auto
              flex
              w-full
              max-w-[560px]
              flex-1
              flex-col
              justify-center
              py-16
              lg:max-w-[540px]
              xl:max-w-[560px]
            "
          >
            <div>
              <p
                className="
                  text-[12px]
                  font-bold
                  uppercase
                  tracking-[0.18em]
                "
                style={{ color: COLORS.muted }}
              >
                {eyebrow}
              </p>

              <h1
                className="
                  mt-5
                  max-w-[540px]
                  text-[clamp(3rem,5vw,4.7rem)]
                  font-bold
                  leading-[0.96]
                  tracking-[-0.055em]
                "
                style={{ color: COLORS.greenText }}
              >
                {title}
              </h1>

              <p
                className="
                  mt-6
                  max-w-[500px]
                  text-[17px]
                  leading-7
                "
                style={{ color: COLORS.muted }}
              >
                {copy}
              </p>

              {children}
            </div>
          </div>

          {/* Small mobile footer */}
          <div className="lg:hidden">
            <div
              className="mb-5 h-px w-full"
              style={{ backgroundColor: COLORS.border }}
            />

            <p className="text-center text-xs" style={{ color: COLORS.muted }}>
              Unpack AI · Field notes for dense ideas
            </p>
          </div>
        </section>

        {/* RIGHT — BRAND STORY */}
        <AuthQuotePanel register={register} />
      </div>
    </main>
  );
}

export default function Login() {
  const { login, resendOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [resending, setResending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    setNeedsVerification(false);
    setError("");
    setLoading(true);

    try {
      await login(email, password);

      // Keep your existing application flow.
      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Unable to log in. Please check your credentials.",
      );
      if (err.response?.status === 403) {
        setNeedsVerification(true);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleGoVerify() {
    setResending(true);
    try {
      await resendOtp(email);
    } catch {
      // Verify page has its own resend button as a fallback
    } finally {
      setResending(false);
      navigate("/verify-otp", { state: { email } });
    }
  }

  return (
    <AuthFrame
      eyebrow="Welcome back"
      title={
        <>
          Return to clearer
          <br className="hidden sm:block" />
          reading.
        </>
      }
      copy="Your explanations, field notes, and saved terms are waiting."
    >
      {location.state?.resetSuccess && !error && (
        <div
          role="status"
          className="mt-7 rounded-[9px] border px-4 py-3 text-sm"
          style={{
            backgroundColor: "#E7EEE8",
            borderColor: "#CDE0CE",
            color: "#2F5D3A",
          }}
        >
          Password updated. Log in with your new password.
        </div>
      )}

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
            backgroundColor: "#FFF0EB",
            borderColor: "#FFC9BA",
            color: "#A63D22",
          }}
        >
          <p>{error}</p>

          {needsVerification && (
            <button
              type="button"
              onClick={handleGoVerify}
              disabled={resending}
              className="mt-2 font-bold underline decoration-2 underline-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              style={{ color: "#A63D22" }}
            >
              {resending ? "Sending a new code..." : "Verify your email now"}
            </button>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-9 space-y-6">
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

        <div className="-mt-2 text-right">
          <Link
            to="/forgot-password"
            className="text-[14px] font-semibold underline decoration-2 underline-offset-4 transition-colors"
            style={{ color: COLORS.muted, textDecorationColor: COLORS.orange }}
          >
            Forgot password?
          </Link>
        </div>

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
          <span>{loading ? "Opening workspace…" : "Log in"}</span>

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
        No account yet?{" "}
        <Link
          to="/register"
          className="
            font-bold
            underline
            decoration-2
            underline-offset-4
            transition-colors
          "
          style={{ textDecorationColor: COLORS.orange }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = COLORS.orange;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = COLORS.greenText;
          }}
        >
          Sign up
        </Link>
      </p>
    </AuthFrame>
  );
}
