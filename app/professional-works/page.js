'use client';

import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import TerritoryGallery from '@/components/portfolio/TerritoryGallery';

export default function ProfessionalWorksPage() {
  return (
    <>
      <SiteHeader activeSection="work" />

      <main className="professional-page" data-work-type="Professional Works">
        <section className="professional-hero">
          <div className="professional-page-inner">
            <p className="work-eyebrow">Art Direction · Strategy · Communication</p>
            <h1 className="professional-page-title">Professional Works</h1>
            <p className="professional-page-intro">
              Curated commercial work across campaigns, identity, advertising, experiences and digital communication.
            </p>
          </div>
        </section>

        <TerritoryGallery
          workType="Professional Works"
          defaultCategories={["Press Ad", "Campaign", "Logo", "Event", "Digital", "ATL", "BTL"]}
          emptyText="Professional projects will be published here soon."
        />
      </main>

      <SiteFooter />
    </>
  );
}
