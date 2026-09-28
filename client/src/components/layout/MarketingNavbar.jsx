import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Button from '../ui/Button.jsx';

export default function MarketingNavbar({ onOpenMenu }) {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled ? 'border-b border-line/80 bg-ink/80 backdrop-blur-md' : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-site items-center justify-between px-5 py-4 md:px-8">
        <Link to="/" className="font-sans text-sm font-semibold tracking-[0.18em] text-cream">
          UNPACK AI
        </Link>
        <nav className="hidden items-center gap-8 text-sm text-muted md:flex" aria-label="Page">
          <a href="#product" className="hover:text-cream" data-cursor="Explore">Product</a>
          <a href="#how" className="hover:text-cream" data-cursor="Explore">How it works</a>
          <a href="#use-cases" className="hover:text-cream" data-cursor="Explore">Use cases</a>
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <NavLink to="/dashboard">
              <Button variant="primary" data-cursor="Unpack">Open workspace</Button>
            </NavLink>
          ) : (
            <>
              <Link to="/login" className="text-sm text-muted hover:text-cream">Log in</Link>
              <Link to="/register">
                <Button variant="primary" data-cursor="Unpack">Try Unpack AI</Button>
              </Link>
            </>
          )}
        </div>
        <button
          type="button"
          className="border border-line px-3 py-1.5 text-xs tracking-widest text-cream md:hidden"
          onClick={onOpenMenu}
          aria-label="Open menu"
        >
          Menu
        </button>
      </div>
    </header>
  );
}
