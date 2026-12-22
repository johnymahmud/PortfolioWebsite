'use client';

import Link from 'next/link';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import { useSiteProfile } from '@/components/context/SiteProfileContext';
import { getOptimizedImageUrl, MEDIA_PRESETS } from '@/lib/media-url';

export default function AboutPage() {
  const { profile } = useSiteProfile();

  const experiences = Array.isArray(profile?.experiences) ? profile.experiences : [];
  const education = Array.isArray(profile?.education) ? profile.education : [];
  const skills = Array.isArray(profile?.skills) ? profile.skills : [];
  const recognitions = Array.isArray(profile?.recognitions) ? profile.recognitions : [];
  const languages = Array.isArray(profile?.languages) ? profile.languages : [];
  const socials = profile?.socials || {};

  return (
    <>
      <SiteHeader />

      <main id="top">
        {/* HERO DOSSIER */}
        <section className="about-hero">
          <div className="about-hero-grid">
            <div>
              <p className="about-eyebrow">
                {profile?.headline_role || 'FINE ARTIST · ART DIRECTOR · CREATIVE STRATEGIST'}
              </p>
              <h1 className="about-title">{profile?.full_name || 'Shah Mahmud'}</h1>
              <p className="about-lead">
                {profile?.about_story || profile?.short_bio}
              </p>
              {profile?.objective && (
                <p className="about-lead" style={{ marginTop: '1rem', fontSize: '0.98rem' }}>
                  <strong>Career Objective:</strong> {profile.objective}
                </p>
              )}

              <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', marginTop: '2.25rem', alignItems: 'center' }}>
                <Link href="/cv" className="button button--primary">
                  View & Print CV <span aria-hidden="true">↗</span>
                </Link>
                <Link href="/work" className="button button--text">
                  Explore Portfolio <span aria-hidden="true">→</span>
                </Link>
                <Link href="/#contact" className="button button--text">
                  Contact Me <span aria-hidden="true">↓</span>
                </Link>
              </div>
            </div>

            <aside className="about-portrait-card">
              <img
                src={getOptimizedImageUrl(profile?.profile_photo_url || '/assets/images/johnymahmud.jpg', MEDIA_PRESETS.card)}
                alt={profile?.full_name || 'Shah Mahmud'}
                decoding="async"
              />
              <div className="about-portrait-meta">
                <strong>{profile?.full_name || 'Shah Mahmud'}</strong>
                <span>{profile?.location || 'Bangladesh'}</span>
                <span>{profile?.email || 'johnymahmud@gmail.com'}</span>
                {profile?.phone && <span>{profile.phone}</span>}
              </div>
            </aside>
          </div>
        </section>

        {/* 01 / EXPERIENCE & TIMELINE */}
        <section id="experience" className="section section--split journey-section">
          <div className="section-label">
            <p>01 / EXPERIENCE</p>
          </div>
          <div className="section-content">
            <div className="journey-heading">
              <h2>Career Timeline & Leadership</h2>
            </div>

            <div className="journey-list">
              {experiences.map((exp, idx) => (
                <article key={exp.id || idx} className="journey-item">
                  <span className="journey-year">{exp.period}</span>
                  <div>
                    <h3>{exp.role}</h3>
                    {(exp.organization || exp.location) && (
                      <p style={{ fontWeight: 600, marginBottom: '0.35rem', color: 'var(--text)' }}>
                        {[exp.organization, exp.location].filter(Boolean).join(' · ')}
                      </p>
                    )}
                    <p>{exp.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 02 / EDUCATION */}
        <section id="education" className="section section--split">
          <div className="section-label">
            <p>02 / EDUCATION</p>
          </div>
          <div className="section-content">
            <h2 style={{ marginBottom: '2.25rem' }}>Academic Background</h2>
            <div className="about-edu-list">
              {education.map((edu, idx) => (
                <article key={edu.id || idx} className="about-edu-item">
                  {edu.year && <span className="about-edu-year">{edu.year}</span>}
                  <h3>{edu.degree}</h3>
                  <p className="about-edu-inst">{edu.institution}</p>
                  {edu.details && <p className="about-edu-details">{edu.details}</p>}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 03 / SKILLS & TOOLS */}
        <section id="skills" className="section section--split">
          <div className="section-label">
            <p>03 / CAPABILITIES</p>
          </div>
          <div className="section-content">
            <h2 style={{ marginBottom: '2.25rem' }}>Core Skills & Tools</h2>
            <div className="about-skills-grid">
              {skills.map((grp, idx) => (
                <div key={grp.id || idx} className="about-skill-card">
                  <h3>{grp.category}</h3>
                  <div className="about-skill-tags">
                    {(grp.items || []).map((skill) => (
                      <span key={skill} className="about-skill-tag">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 04 / RECOGNITION & LANGUAGES */}
        <section id="recognition-details" className="section section--split">
          <div className="section-label">
            <p>04 / RECOGNITION</p>
          </div>
          <div className="section-content">
            <h2 style={{ marginBottom: '2.25rem' }}>Awards, Exhibitions & Languages</h2>
            <div className="recognition-grid">
              {recognitions.map((rec, idx) => (
                <div key={rec.id || idx} className="recognition-card">
                  <span>
                    {rec.type}
                    {rec.year ? ` · ${rec.year}` : ''}
                  </span>
                  <h3>{rec.title}</h3>
                  {rec.issuer && (
                    <p style={{ margin: '0.5rem 0 0', color: 'var(--muted)', fontSize: '0.9rem' }}>
                      {rec.issuer}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {languages.length > 0 && (
              <div style={{ marginTop: '2.5rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                {languages.map((lang, idx) => (
                  <div key={idx} className="identity-card" style={{ minWidth: '200px' }}>
                    <span>Language</span>
                    <strong>
                      {lang.name} — {lang.proficiency}
                    </strong>
                  </div>
                ))}
              </div>
            )}

            <div style={{ marginTop: '2.5rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
              {socials.behance && (
                <a href={socials.behance} target="_blank" rel="noreferrer" className="text-link">
                  Behance <span>↗</span>
                </a>
              )}
              {socials.linkedin && (
                <a href={socials.linkedin} target="_blank" rel="noreferrer" className="text-link">
                  LinkedIn <span>↗</span>
                </a>
              )}
              {socials.instagram && (
                <a href={socials.instagram} target="_blank" rel="noreferrer" className="text-link">
                  Instagram <span>↗</span>
                </a>
              )}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter variant="full" />
    </>
  );
}
