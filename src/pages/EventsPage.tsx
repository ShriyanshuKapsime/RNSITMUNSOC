import { GallerySection } from "../components/GallerySection";
import { LadyJusticeEventsTimeline } from "../components/LadyJusticeEventsTimeline";
import { OtherEventsSection } from "../components/OtherEventsSection";

interface EventsPageProps {
  onBackHome: () => void;
}

export function EventsPage({ onBackHome }: EventsPageProps) {
  return (
    <div className="min-h-screen bg-[#f1ede4]">
      {/* Bespoke Lady Justice Unveiling-Blindfold Sky-Slate Ray Timeline (5 Flagship Events) */}
      <LadyJusticeEventsTimeline onBackHome={onBackHome} />

      {/* Compact Old Bordeaux & Sky-Slate Index of Other Society Initiatives (3 Items) */}
      <OtherEventsSection />

      {/* Consistent Society Photographic Gallery (Circular Spotlight, Parallax Strips & Infinite Full Gallery) */}
      <GallerySection />
    </div>
  );
}
