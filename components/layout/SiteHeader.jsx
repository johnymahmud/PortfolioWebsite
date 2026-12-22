'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useSiteProfile } from '@/components/context/SiteProfileContext';

export default function SiteHeader({ activeSection = '' }) {
  const pathname = usePathname();
  const { profile } = useSiteProfile();
  const [menuOpen, setMenuOpen] = useState(false);

  const brandText = (profile?.brand_name || 'Shah Mahmud').toUpperCase();

  const isWorkActive =
    activeSection === 'work' ||
    pathname === '/work' ||
    pathname?.startsWith('/work/') ||
    pathname === '/fine-arts' ||
    pathname === '/professional-works' ||
    pathname === '/passion-works' ||
    pathname === '/atl';

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <Link
        className="brand"
        href="/"
        aria-label={`${profile?.brand_name || 'Shah Mahmud'} home`}
        onClick={closeMenu}
      >
        {brandText}<span>•</span>
      </Link>

      <button
        type="button"
        className="menu-button"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-expanded={menuOpen}
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
      >
        <span>{menuOpen ? 'Close' : 'Menu'}</span>
        {menuOpen ? <X size={18} /> : <Menu size={18} />}
      </button>

      <nav className={`site-nav ${menuOpen ? 'open' : ''}`} aria-label="Primary navigation">
        <Link href="/" className={pathname === '/' ? 'is-active' : ''} onClick={closeMenu}>
          Home
        </Link>
        <Link href="/work" className={isWorkActive ? 'is-active' : ''} onClick={closeMenu}>
          See My Work
        </Link>
        <Link href="/about" className={pathname === '/about' ? 'is-active' : ''} onClick={closeMenu}>
          About
        </Link>
        <Link href="/journal" className={pathname === '/journal' ? 'is-active' : ''} onClick={closeMenu}>
          Journal
        </Link>
        <Link href="/cv" className={pathname === '/cv' ? 'is-active' : ''} onClick={closeMenu}>
          CV
        </Link>
        {pathname === '/' ? (
          <a href="#contact" onClick={closeMenu}>Contact</a>
        ) : (
          <Link href="/#contact" onClick={closeMenu}>Contact</Link>
        )}
      </nav>
    </header>
  );
}
