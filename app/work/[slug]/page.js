'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import TerritoryGallery from '@/components/portfolio/TerritoryGallery';
import { fetchTerritoryBySlug } from '@/lib/supabase/territories';

export default function DynamicTerritoryPage({ params }) {
  const resolvedParams = use(params);
  const slug = resolvedParams?.slug || '';

  const [territory, setTerritory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchTerritoryBySlug(slug)
      .then((found) => setTerritory(found))
      .catch(() => setTerritory(null))
      .finally(() => setLoading(false));
  }, [slug]);

  const fallbackName = slug
    .split('-')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ');

  const displayName = territory?.name || fallbackName || 'Selected Works';

  return (
    <>
      <SiteHeader activeSection="work" />

      <main className="professional-page" data-work-type={displayName}>
        <section className="professional-hero">
          <div className="professional-page-inner">
            <p className="work-eyebrow">
              {territory?.eyebrow || displayName.toUpperCase()}
            </p>
            <h1 className="professional-page-title">{displayName}</h1>
            <p className="professional-page-intro">
              {territory?.description ||
                `Curated works and visual explorations under ${displayName}.`}
            </p>
            <div style={{ marginTop: '1.25rem' }}>
              <Link href="/work" className="text-link">
                ← All Creative Territories
              </Link>
            </div>
          </div>
        </section>

        {loading ? (
          <section className="professional-projects">
            <div className="professional-page-inner">
              <p className="professional-project-status">Loading territory gallery…</p>
            </div>
          </section>
        ) : (
          <TerritoryGallery
            workType={displayName}
            defaultCategories={territory?.categories || []}
            emptyText={`Works under ${displayName} will be published here soon.`}
          />
        )}
      </main>

      <SiteFooter />
    </>
  );
}
