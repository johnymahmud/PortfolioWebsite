'use client';

import Link from 'next/link';
import { useSiteProfile } from '@/components/context/SiteProfileContext';

export default function SiteFooter({ variant = 'compact' }) {
  const { profile } = useSiteProfile();
  const fullName = profile?.full_name || 'Shah Mahmud';
  const role = profile?.headline_role || 'Fine Artist · Art Director · Creative Strategist';
  const socials = profile?.socials || {};

  if (variant === 'full') {
    return (
      <footer className="site-footer">
        <div className="footer-top">
          <div className="footer-brand">
            <Link href="/" className="footer-logo">
              {fullName}
            </Link>
            <p>{role}</p>
          </div>

          <nav className="footer-nav" aria-label="Footer navigation">
            <Link href="/">Home</Link>
            <Link href="/work">See My Work</Link>
            <Link href="/about">About</Link>
            <Link href="/journal">Journal</Link>
            <Link href="/cv">CV / Resume</Link>
            <a href="#contact">Contact</a>
          </nav>

          <div className="footer-social">
            <p>Connect</p>
            {socials.behance && (
              <a href={socials.behance} target="_blank" rel="noreferrer">
                Behance ↗
              </a>
            )}
            {socials.linkedin && (
              <a href={socials.linkedin} target="_blank" rel="noreferrer">
                LinkedIn ↗
              </a>
            )}
            {socials.instagram && (
              <a href={socials.instagram} target="_blank" rel="noreferrer">
                Instagram ↗
              </a>
            )}
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} {fullName}. All rights reserved.</p>
          <a href="#top" className="back-to-top">
            Back to top <span>↑</span>
          </a>
        </div>
      </footer>
    );
  }

  return (
    <footer>
      <span>© {new Date().getFullYear()} {fullName}</span>
      <span>{role}</span>
    </footer>
  );
}
