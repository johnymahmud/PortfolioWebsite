'use client';

import Link from 'next/link';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import { useSiteProfile } from '@/components/context/SiteProfileContext';

export default function CVPage() {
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

      <main className="cv-page-shell">
        {/* TOP ACTION BAR (HIDDEN ON PRINT) */}
        <div className="cv-toolbar no-print">
          <Link href="/about" className="text-link">
            ← Back to Full Profile
          </Link>

          <div className="cv-toolbar-actions">
            {profile?.custom_cv_pdf_url && (
              <a
                href={profile.custom_cv_pdf_url}
                target="_blank"
                rel="noreferrer"
                className="button button--text"
              >
                Open Uploaded PDF ↗
              </a>
            )}
            <button
              type="button"
              className="button button--primary"
              onClick={() => window.print()}
            >
              Print / Save as PDF (A4) ↓
            </button>
          </div>
        </div>

        {/* PRINT-READY 1–2 PAGE CV SHEET */}
        <article className="cv-sheet">
          <header className="cv-header">
            <div>
              <h1 className="cv-header-name">{profile?.full_name || 'Shah Mahmud'}</h1>
              <p className="cv-header-role">
                {profile?.headline_role || 'Fine Artist · Art Director · Creative Strategist'}
              </p>

              <div className="cv-contact-row">
                {profile?.email && (
                  <a href={`mailto:${profile.email}`}>{profile.email}</a>
                )}
                {profile?.phone && <span>{profile.phone}</span>}
                {profile?.location && <span>{profile.location}</span>}
                {socials.behance && (
                  <a href={socials.behance} target="_blank" rel="noreferrer">
                    Behance
                  </a>
                )}
                {socials.linkedin && (
                  <a href={socials.linkedin} target="_blank" rel="noreferrer">
                    LinkedIn
                  </a>
                )}
              </div>
            </div>

            {profile?.profile_photo_url && (
              <img
                src={profile.profile_photo_url}
                alt={profile.full_name || 'Portrait'}
                className="cv-photo"
              />
            )}
          </header>

          {/* PROFILE & OBJECTIVE */}
          <section className="cv-section">
            <h2 className="cv-section-title">Profile & Career Objective</h2>
            <p className="cv-summary-text">
              {profile?.objective || profile?.short_bio}
            </p>
          </section>

          {/* EXPERIENCE */}
          {experiences.length > 0 && (
            <section className="cv-section">
              <h2 className="cv-section-title">Experience</h2>
              {experiences.map((exp, idx) => (
                <div key={exp.id || idx} className="cv-entry">
                  <div className="cv-entry-head">
                    <h3 className="cv-entry-title">{exp.role}</h3>
                    <span className="cv-entry-period">{exp.period}</span>
                  </div>
                  {(exp.organization || exp.location) && (
                    <p className="cv-entry-org">
                      {[exp.organization, exp.location].filter(Boolean).join(' · ')}
                    </p>
                  )}
                  {exp.description && <p className="cv-entry-desc">{exp.description}</p>}
                </div>
              ))}
            </section>
          )}

          {/* EDUCATION */}
          {education.length > 0 && (
            <section className="cv-section">
              <h2 className="cv-section-title">Education</h2>
              {education.map((edu, idx) => (
                <div key={edu.id || idx} className="cv-entry">
                  <div className="cv-entry-head">
                    <h3 className="cv-entry-title">{edu.degree}</h3>
                    {edu.year && <span className="cv-entry-period">{edu.year}</span>}
                  </div>
                  {edu.institution && <p className="cv-entry-org">{edu.institution}</p>}
                  {edu.details && <p className="cv-entry-desc">{edu.details}</p>}
                </div>
              ))}
            </section>
          )}

          {/* SKILLS & RECOGNITIONS SIDE BY SIDE */}
          <div className="cv-two-col">
            {skills.length > 0 && (
              <section className="cv-section">
                <h2 className="cv-section-title">Core Skills & Tools</h2>
                {skills.map((grp, idx) => (
                  <div key={grp.id || idx} className="cv-skill-row">
                    <strong>{grp.category}:</strong> {(grp.items || []).join(', ')}
                  </div>
                ))}
              </section>
            )}

            <div>
              {recognitions.length > 0 && (
                <section className="cv-section">
                  <h2 className="cv-section-title">Recognition & Highlights</h2>
                  {recognitions.map((rec, idx) => (
                    <div key={rec.id || idx} className="cv-skill-row">
                      <strong>{rec.type}:</strong> {rec.title}
                      {rec.year ? ` (${rec.year})` : ''}
                    </div>
                  ))}
                </section>
              )}

              {languages.length > 0 && (
                <section className="cv-section">
                  <h2 className="cv-section-title">Languages</h2>
                  {languages.map((lang, idx) => (
                    <div key={idx} className="cv-skill-row">
                      <strong>{lang.name}:</strong> {lang.proficiency}
                    </div>
                  ))}
                </section>
              )}
            </div>
          </div>
        </article>
      </main>

      <SiteFooter />
    </>
  );
}
