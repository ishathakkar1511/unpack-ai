import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Button from '../ui/Button.jsx';

export default function MobileMenu({ open, onClose }) {
  const { user } = useAuth();
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-ink/95 p-6 md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold tracking-[0.18em]">UNPACK AI</span>
        <button type="button" onClick={onClose} className="text-sm text-muted" aria-label="Close menu">
          Close
        </button>
      </div>
      <nav className="mt-12 flex flex-col gap-6 text-2xl font-display">
        <a href="#product" onClick={onClose}>Product</a>
        <a href="#how" onClick={onClose}>How it works</a>
        <a href="#use-cases" onClick={onClose}>Use cases</a>
      </nav>
      <div className="mt-12 flex flex-col gap-3">
        {user ? (
          <Link to="/dashboard" onClick={onClose}>
            <Button className="w-full">Open workspace</Button>
          </Link>
        ) : (
          <>
            <Link to="/login" onClick={onClose} className="text-center text-muted">Log in</Link>
            <Link to="/register" onClick={onClose}>
              <Button className="w-full">Try Unpack AI</Button>
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
