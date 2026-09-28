import { useState } from 'react';
import MarketingNavbar from './MarketingNavbar.jsx';
import MobileMenu from './MobileMenu.jsx';
import Footer from './Footer.jsx';
import CustomCursor from '../CustomCursor.jsx';
import ScrollProgress from '../ScrollProgress.jsx';

export default function MarketingLayout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-ink text-cream">
      <ScrollProgress />
      <CustomCursor />
      <MarketingNavbar onOpenMenu={() => setMenuOpen(true)} />
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
