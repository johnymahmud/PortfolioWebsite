'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import {
  DEFAULT_TERRITORIES,
  fetchTerritories,
  getTerritoryHref,
} from '@/lib/supabase/territories';

export default function WorkPage() {
  const [territories, setTerritories] = useState(DEFAULT_TERRITORIES);

  useEffect(() => {
    fetchTerritories({ activeOnly: true })
      .then((list) => {
        if (list && list.length > 0) setTerritories(list);
      })
      .catch(() => {});
  }, []);

  return (
    <>
      <SiteHeader activeSection="work" />

      <main className="work-page">
        {/* Work Hero */}
        <section className="work-hero">
          <div className="work-hero-inner">
            <p className="work-eyebrow">Selected Practice · Curated Archive</p>

            <h1 className="work-title">See My Work</h1>

            <p className="work-intro">
              A curated view of my practice across fine art, professional design
              and personal creative exploration. The website presents selected
              works, while Behance and YouTube hold the wider archive.
            </p>
          </div>
        </section>

        {/* Main Work Categories (Dynamic Creative Territories) */}
        <section className="work-categories" aria-labelledby="work-categories-title">
          <div className="work-categories-inner">
            <div className="work-section-heading">
              <p className="work-section-label">Creative Territories</p>

              <h2 className="work-section-copy" id="work-categories-title">
                {territories.length === 3 ? 'Three connected worlds' : 'Connected creative worlds'} shaped by observation, strategy,
                imagination and human experience.
              </h2>
            </div>

            <div className="work-card-list">
              {territories.map((territory, idx) => (
                <Link
                  key={territory.id || territory.slug}
                  className="work-card"
                  href={getTerritoryHref(territory)}
                >
                  <span className="work-card-number">
                    {String(idx + 1).padStart(2, '0')}
                  </span>

                  <div className="work-card-content">
                    <span className="work-card-kicker">
                      {territory.kicker || 'Creative Territory'}
                    </span>

                    <h3 className="work-card-title">{territory.name}</h3>

                    <p className="work-card-description">
                      {territory.description ||
                        `Selected works and curated explorations under ${territory.name}.`}
                    </p>

                    {(territory.categories || []).length > 0 && (
                      <div className="work-card-tags" aria-label={`${territory.name} categories`}>
                        {(territory.categories || []).slice(0, 5).map((cat) => (
                          <span key={cat}>{cat}</span>
                        ))}
                      </div>
                    )}
                  </div>

                  <span className="work-card-arrow" aria-hidden="true">↗</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Archive Strategy */}
        <section className="archive-strategy">
          <div className="archive-strategy-inner">
            <p>
              <strong>This website is the curated experience.</strong> Behance holds
              complete campaigns and visual archives, while YouTube hosts motion and
              performance-based work.
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
