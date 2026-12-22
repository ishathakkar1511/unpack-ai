import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-ink/10 bg-cream/95 backdrop-blur-md">
      <div className="mx-auto flex min-h-[76px] w-full max-w-site items-center justify-between px-5 sm:px-7 lg:px-9 xl:px-10">
        <Link
          to="/"
          className="group flex shrink-0 items-center gap-2.5 text-[21px] font-bold tracking-[-0.03em] text-ink"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange text-sm font-bold text-white shadow-orange transition-transform duration-200 group-hover:scale-105">
            U
          </span>
          <span>UnpackAI</span>
        </Link>

        <nav
          className={`absolute left-1/2 hidden -translate-x-1/2 items-center gap-9 ${user ? "xl:flex" : "md:flex"}`}
        >
          <a
            href="#product"
            className="nav-underline text-[15px] font-medium text-ink"
          >
            Product
          </a>
          <a
            href="#how"
            className="nav-underline text-[15px] font-medium text-ink"
          >
            How it works
          </a>
          <a
            href="#use-cases"
            className="nav-underline text-[15px] font-medium text-ink"
          >
            Use cases
          </a>
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          {user ? (
            <>
              <Link
                to="/workspace"
                className="hidden text-sm font-semibold text-ink hover:opacity-70 sm:block"
              >
                Workspace
              </Link>
              <Link
                to="/history"
                className="hidden text-sm font-semibold text-ink hover:opacity-70 md:block"
              >
                History
              </Link>
              <Link
                to="/saved-terms"
                className="hidden text-sm font-semibold text-ink hover:opacity-70 lg:block"
              >
                Saved terms
              </Link>
              <Link
                to="/analytics"
                className="hidden text-sm font-semibold text-ink hover:opacity-70 lg:block"
              >
                Insights
              </Link>
              <button
                onClick={logout}
                className="rounded-full bg-forest px-4 py-2.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-orange"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden rounded-full px-3 py-2 text-sm font-semibold text-ink hover:text-orange sm:block"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-orange px-5 py-2.5 text-sm font-bold text-white shadow-orange transition-all hover:-translate-y-0.5 hover:bg-[#e94d16]"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
