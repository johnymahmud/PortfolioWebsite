'use client';

import { useState, useEffect } from 'react';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import JournalReaderModal from '@/components/journal/JournalReaderModal';
import { fetchJournals } from '@/lib/supabase/journals';
import { useSiteProfile } from '@/components/context/SiteProfileContext';
import { getOptimizedImageUrl, MEDIA_PRESETS } from '@/lib/media-url';

const CATEGORIES = [
  'All Entries',
  'Blog',
  'Essay',
  'Poetry',
  'Short Story',
  'Art Journal',
  'Research',
];

const PAGE_SIZE = 24;

export default function JournalPage() {
  const { profile } = useSiteProfile();
  const [journals, setJournals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All Entries');
  const [selectedPost, setSelectedPost] = useState(null);

  useEffect(() => {
    async function loadJournals() {
      setLoading(true);
      try {
        const data = await fetchJournals({
          status: 'published',
          includeContent: false,
          limit: PAGE_SIZE,
          offset: 0,
        });
        setJournals(data || []);
        setHasMore((data || []).length === PAGE_SIZE);
      } catch (err) {
        console.error('Failed to load journals:', err);
      } finally {
        setLoading(false);
      }
    }
    loadJournals();
  }, []);

  const handleLoadMore = async () => {
    setLoadingMore(true);
    try {
      const more = await fetchJournals({
        status: 'published',
        includeContent: false,
        limit: PAGE_SIZE,
        offset: journals.length,
      });
      setJournals((prev) => [...prev, ...(more || [])]);
      setHasMore((more || []).length === PAGE_SIZE);
    } catch (err) {
      console.error('Failed to load more journals:', err);
    } finally {
      setLoadingMore(false);
    }
  };

  const filteredJournals = activeCategory === 'All Entries'
    ? journals
    : journals.filter((item) => (item.category || '').toLowerCase() === activeCategory.toLowerCase());

  return (
    <>
      <SiteHeader />

      <main className="journal-page-main">
        {/* HERO SECTION */}
        <section className="journal-hero-section">
          <span className="section-subtitle">JOURNAL & ESSAYS · CREATIVE THOUGHT</span>
          <h1 className="journal-hero-title">Journal</h1>
          <p className="journal-hero-description">
            Articles, essays, poetry, art journals and personal observations on art, design strategy, visual thinking and human experience.
          </p>
        </section>

        {/* CATEGORY FILTERS */}
        <section className="journal-filter-container">
          <div className="journal-filter-pills">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`journal-filter-pill ${activeCategory === cat ? 'is-active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* ARTICLES GRID */}
        <section className="journal-grid-section">
          {loading ? (
            <p style={{ fontFamily: 'var(--font-body)', fontSize: 'var(--meta-font-size)', color: 'var(--muted)', textAlign: 'center', padding: '4rem 0' }}>
              Loading journal entries…
            </p>
          ) : filteredJournals.length === 0 ? (
            <div className="journal-empty" style={{ textAlign: 'center', padding: '5rem 0', color: 'var(--muted)' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 'var(--heading-weight, 500)', color: 'var(--text)', marginBottom: '0.8rem' }}>
                No articles found in "{activeCategory}".
              </h3>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.95rem', color: 'var(--muted)' }}>
                Create or publish articles in the Admin CMS (`/admin`) to display them here.
              </p>
            </div>
          ) : (
            <div className="journal-grid">
              {filteredJournals.map((post) => {
                const coverPhoto = post.cover_image_url || post.cover_image || post.image_url;
                return (
                  <article
                    key={post.id || post.slug}
                    className="journal-card"
                    onClick={() => setSelectedPost(post)}
                  >
                    {/* ALWAYS DISPLAY COVER PHOTO MEDIA CONTAINER */}
                    <div className="journal-card-media">
                      {coverPhoto ? (
                        <img
                          src={getOptimizedImageUrl(coverPhoto, MEDIA_PRESETS.card)}
                          alt={post.title}
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <div className="journal-card-placeholder">
                          <span>{(post.category || 'ESSAY').toUpperCase()}</span>
                        </div>
                      )}
                    </div>

                    <div className="journal-card-content">
                      <div className="journal-card-header">
                        <span className="journal-card-tag">
                          {(post.category || 'Essay').toUpperCase()}
                        </span>
                        <span className="journal-card-date">
                          {new Date(post.published_at || post.created_at || Date.now()).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </div>

                      <h2 className="journal-card-title">{post.title}</h2>

                      {post.excerpt && <p className="journal-card-excerpt">{post.excerpt}</p>}

                      <span className="journal-card-link">
                        Read Article ↗
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {!loading && hasMore && (
            <div style={{ textAlign: 'center', marginTop: '3rem' }}>
              <button
                type="button"
                className="journal-filter-pill"
                onClick={handleLoadMore}
                disabled={loadingMore}
              >
                {loadingMore ? 'Loading…' : 'Load More Articles'}
              </button>
            </div>
          )}
        </section>

        {/* GET IN TOUCH CTA SECTION */}
        <section className="journal-contact-section">
          <div className="journal-contact-inner">
            <h2>Get in Touch</h2>
            <p>Available for art direction, creative strategy & visual design collaborations.</p>

            <a
              href={`mailto:${profile?.email || 'johnymahmud@gmail.com'}`}
              className="journal-contact-btn"
            >
              CONTACT {(profile?.full_name || 'SHAH MAHMUD').toUpperCase()} ↗
            </a>
          </div>
        </section>
      </main>

      <SiteFooter />

      {/* SMART MODERN READER MODAL */}
      {selectedPost && (
        <JournalReaderModal post={selectedPost} onClose={() => setSelectedPost(null)} />
      )}
    </>
  );
}
