'use client';

import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import TerritoryGallery from '@/components/portfolio/TerritoryGallery';

export default function PassionWorksPage() {
  return (
    <>
      <SiteHeader activeSection="work" />

      <main className="professional-page" data-work-type="Passion Works">
        <section className="professional-hero">
          <div className="professional-page-inner">
            <p className="work-eyebrow">PHOTOGRAPHY · PERFORMING ARTS · LITERATURE</p>
            <h1 className="professional-page-title">Passion Works</h1>
            <p className="professional-page-intro">
              Creative activities beyond commissioned design—where photography, performance and literature become personal forms of expression.
            </p>
          </div>
        </section>

        <TerritoryGallery
          workType="Passion Works"
          defaultCategories={["Photography", "Performing Arts", "Literature"]}
          emptyText="Passion works will be published here soon."
        />
      </main>

      <SiteFooter />
    </>
  );
}
