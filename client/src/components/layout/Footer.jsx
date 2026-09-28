import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-line px-5 py-12 md:px-8">
      <div className="mx-auto flex max-w-site flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold tracking-[0.18em]">UNPACK AI</p>
          <p className="mt-2 max-w-sm text-sm text-muted">
            Understand complex things. Simply.
          </p>
        </div>
        <nav className="flex flex-wrap gap-6 text-sm text-muted" aria-label="Footer">
          <a href="#product" className="hover:text-cream">Product</a>
          <a href="#how" className="hover:text-cream">How it works</a>
          <a href="#use-cases" className="hover:text-cream">Use cases</a>
          <Link to="/login" className="hover:text-cream">Log in</Link>
        </nav>
      </div>
    </footer>
  );
}
