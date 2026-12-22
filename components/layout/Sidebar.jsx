'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAV_ITEMS } from '@/constants/site';
import { useSiteProfile } from '@/components/context/SiteProfileContext';

export default function Sidebar() {
  const pathname = usePathname();
  const { profile } = useSiteProfile();
  const socials = profile?.socials || {};

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <Link href="/" className="brand-logo">
          <span className="brand-name">{profile?.brand_name || 'Shah Mahmud'}</span>
          <span className="brand-title">{profile?.headline_role}</span>
        </Link>
      </div>

      <nav className="sidebar-nav">
        <ul>
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`nav-link ${isActive ? 'is-active' : ''}`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="sidebar-footer">
        <Link href="/cv" className="cv-download-link">
          View / Download CV
        </Link>
        <div className="sidebar-socials">
          {socials.linkedin && (
            <a href={socials.linkedin} target="_blank" rel="noreferrer">LN</a>
          )}
          {socials.behance && (
            <>
              <span>·</span>
              <a href={socials.behance} target="_blank" rel="noreferrer">BE</a>
            </>
          )}
          {socials.instagram && (
            <>
              <span>·</span>
              <a href={socials.instagram} target="_blank" rel="noreferrer">IG</a>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
