import { CommitteesShowcaseSection } from "../components/CommitteesShowcaseSection";
import { CoreCommitteeSection } from "../components/CoreCommitteeSection";

interface TeamsPageProps {
  onBackHome: () => void;
}

export function TeamsPage({ onBackHome }: TeamsPageProps) {
  return (
    <div className="min-h-screen bg-[#e6dfd1]">
      {/* CATEGORY 1: Subtle Club Members Header + Stable President & VP + Painterly Core Thread */}
      <CoreCommitteeSection onBackHome={onBackHome} />

      {/* CATEGORY 2: Four Cinematic Committee Cards -> Full-Screen Editorial Roster Overlays */}
      <CommitteesShowcaseSection />
    </div>
  );
}
