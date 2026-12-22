'use client';

import { useState } from 'react';
import Link from 'next/link';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import { useSiteProfile } from '@/components/context/SiteProfileContext';
import { getOptimizedImageUrl, MEDIA_PRESETS } from '@/lib/media-url';

export default function HomePage() {
  const { profile } = useSiteProfile();

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [honeypotCompany, setHoneypotCompany] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formStatus, setFormStatus] = useState({ text: '', type: '' });

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormStatus({ text: '', type: '' });

    try {
      const res = await fetch('/api/v1/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: contactName,
          email: contactEmail,
          subject: contactSubject,
          message: contactMessage,
          honeypot_company: honeypotCompany,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Could not send message.');
      }

      setFormStatus({
        text: json.message || 'Thank you! Your message has been received.',
        type: 'success',
      });
      setContactName('');
      setContactEmail('');
      setContactSubject('');
      setContactMessage('');
    } catch (err) {
      setFormStatus({
        text: err.message || 'Failed to send message. Please try again.',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const heroBannerUrl = getOptimizedImageUrl(
    profile?.hero_banner_url || '/assets/images/johnymahmud.jpg',
    MEDIA_PRESETS.hero
  );
  const heroBgStyle = {
    backgroundImage: `url('${heroBannerUrl}')`,
  };

  const highlights = Array.isArray(profile?.identity_highlights) ? profile.identity_highlights : [];
  const featuredExperiences = (Array.isArray(profile?.experiences) ? profile.experiences : [])
    .filter((exp) => exp.is_featured_home !== false)
    .slice(0, 4);
  const recognitions = (Array.isArray(profile?.recognitions) ? profile.recognitions : []).slice(0, 4);
  const socials = profile?.socials || {};

  return (
    <>
      <SiteHeader />

      <main id="top">
        {/* FULL-WIDTH HERO CINEMATIC PORTRAIT BANNER */}
        <section className="hero hero-banner-layout" style={heroBgStyle} aria-labelledby="hero-title">
          <div className="hero-copy">
            {profile?.show_availability && profile?.availability_text && (
              <div className="hero-availability-pill">
                <span className="hero-availability-dot" aria-hidden="true" />
                <span>{profile.availability_text}</span>
              </div>
            )}

            <p className="hero-eyebrow">
              {profile?.hero_eyebrow || 'FINE ARTIST · ART DIRECTOR · CREATIVE STRATEGIST'}
            </p>

            <h1 id="hero-title" className="hero-title">
              <span>{profile?.hero_title_line1 || 'Art begins'}</span>
              <span>{profile?.hero_title_line2 || 'with freedom.'}</span>
              <span className="hero-title-accent">
                {profile?.hero_title_accent || 'Design gives it direction.'}
              </span>
            </h1>

            <p className="hero-description">
              {profile?.hero_description ||
                'I create visual ideas rooted in art, culture, communication and creative strategy—across fine arts, advertising and emerging media.'}
            </p>

            <div className="hero-actions">
              <Link className="button button--primary" href="/work">
                See My Work <span aria-hidden="true">↗</span>
              </Link>

              <a className="button button--text" href="#identity">
                Discover My Story <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>

          <a className="hero-scroll" href="#identity" aria-label="Scroll to identity section">
            <span>Scroll to explore</span>
            <span aria-hidden="true">↓</span>
          </a>
        </section>

        {/* 01 / IDENTITY SECTION */}
        <section id="identity" className="section section--split">
          <div className="section-label">
            <p>01 / IDENTITY</p>
          </div>

          <div className="section-content">
            <h2>{profile?.tagline || 'Beyond creating visuals, I create meaning.'}</h2>

            <p className="identity-intro">{profile?.short_bio}</p>

            <div className="identity-grid">
              {highlights.map((card, idx) => (
                <div key={`${card.label}-${idx}`} className="identity-card">
                  <span>{card.label}</span>
                  <strong>{card.value}</strong>
                </div>
              ))}
            </div>

            <div style={{ marginTop: '2.5rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <Link className="button button--primary" href="/about">
                Know More · Full Profile & Skills <span aria-hidden="true">↗</span>
              </Link>
              <Link className="button button--text" href="/cv">
                View & Print CV <span aria-hidden="true">↓</span>
              </Link>
            </div>
          </div>
        </section>

        {/* 02 / CREATIVE JOURNEY SECTION */}
        <section id="career" className="section section--split journey-section">
          <div className="section-label">
            <p>02 / CREATIVE JOURNEY</p>
          </div>

          <div className="section-content">
            <div className="journey-heading">
              <h2>Experience shaped by art, advertising and ideas.</h2>
            </div>

            <div className="journey-list">
              {featuredExperiences.map((exp, idx) => (
                <article key={exp.id || idx} className="journey-item">
                  <span className="journey-year">{exp.period}</span>
                  <div>
                    <h3>
                      {exp.role}
                      {exp.organization ? ` · ${exp.organization}` : ''}
                    </h3>
                    <p>{exp.description}</p>
                  </div>
                </article>
              ))}
            </div>

            <div style={{ marginTop: '2rem' }}>
              <Link className="text-link" href="/about#experience">
                Explore complete career timeline & education <span>↗</span>
              </Link>
            </div>
          </div>
        </section>

        {/* 03 / RECOGNITION SECTION */}
        <section id="recognition" className="section section--split recognition-section">
          <div className="section-label">
            <p>03 / RECOGNITION</p>
          </div>

          <div className="section-content">
            <div className="recognition-intro">
              <h2>
                Milestones that reflect<br />
                the journey.
              </h2>
              <p>
                Selected achievements, exhibitions, publications and professional
                milestones that have shaped my creative journey.
              </p>
            </div>

            <div className="recognition-grid">
              {recognitions.map((rec, idx) => (
                <div key={rec.id || idx} className="recognition-card">
                  <span>{rec.type}</span>
                  <h3>{rec.title}</h3>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 04 / CONTACT SECTION */}
        <section id="contact" className="section section--split contact-section">
          <div className="section-label">
            <p>04 / CONTACT</p>
          </div>

          <div className="section-content">
            <div className="contact-intro">
              <p className="contact-kicker">HAVE SOMETHING IN MIND?</p>
              <h2>Let’s create something meaningful together.</h2>
              <p className="contact-description">
                Whether it is a brand, an exhibition, a collaboration,
                or a thoughtful conversation—I would love to hear from you.
              </p>
            </div>

            <div className="contact-layout">
              <div className="contact-details">
                <div className="contact-detail">
                  <span>Email</span>
                  <a href={`mailto:${profile?.email || 'johnymahmud@gmail.com'}`}>
                    {profile?.email || 'johnymahmud@gmail.com'}
                  </a>
                </div>

                {profile?.phone && (
                  <div className="contact-detail">
                    <span>Phone</span>
                    <a href={`tel:${profile.phone}`}>{profile.phone}</a>
                  </div>
                )}

                <div className="contact-detail">
                  <span>Location</span>
                  <p>{profile?.location || 'Bangladesh'}</p>
                </div>

                <div className="contact-links">
                  {socials.behance && (
                    <a href={socials.behance} target="_blank" rel="noreferrer">
                      Behance <span>↗</span>
                    </a>
                  )}
                  <Link href="/cv">
                    View / Download CV <span>↓</span>
                  </Link>
                </div>
              </div>

              <form id="contact-form" className="contact-form" onSubmit={handleContactSubmit}>
                <div className="form-field">
                  <label htmlFor="contact-name">Name</label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="contact-email">Email</label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="contact-subject">Subject</label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    required
                    value={contactSubject}
                    onChange={(e) => setContactSubject(e.target.value)}
                  />
                </div>

                {/* Hidden Honeypot for anti-spam */}
                <input
                  type="text"
                  name="company"
                  value={honeypotCompany}
                  onChange={(e) => setHoneypotCompany(e.target.value)}
                  tabIndex="-1"
                  autoComplete="off"
                  style={{ display: 'none' }}
                  aria-hidden="true"
                />

                <div className="form-field">
                  <label htmlFor="contact-message">Message</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows="5"
                    required
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                  ></textarea>
                </div>

                <button className="contact-submit" type="submit" disabled={submitting}>
                  {submitting ? 'Sending…' : 'Send Message'} <span>↗</span>
                </button>

                {formStatus.text && (
                  <p
                    className="contact-status"
                    aria-live="polite"
                    style={{
                      color: formStatus.type === 'error' ? '#ef4444' : '#10b981',
                      marginTop: '1rem',
                      fontFamily: 'var(--font-body)',
                      fontSize: 'var(--meta-font-size, 13px)',
                    }}
                  >
                    {formStatus.text}
                  </p>
                )}
              </form>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter variant="full" />
    </>
  );
}
