'use client';

import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import TerritoryGallery from '@/components/portfolio/TerritoryGallery';

export default function FineArtsPage() {
  return (
    <>
      <SiteHeader activeSection="work" />

      <main className="professional-page" data-work-type="Fine Arts">
        <section className="professional-hero">
          <div className="professional-page-inner">
            <p className="work-eyebrow">WATERCOLOR · SKETCH · DRAWING</p>
            <h1 className="professional-page-title">Fine Arts</h1>
            <p className="professional-page-intro">
              A curated selection of watercolor, sketch and drawing developed through observation, emotion and material exploration.
            </p>
          </div>
        </section>

        <TerritoryGallery
          workType="Fine Arts"
          defaultCategories={["Watercolor", "Sketch", "Drawing"]}
          emptyText="Selected fine art works will be published here soon."
        />
      </main>

      <SiteFooter />
    </>
  );
}
