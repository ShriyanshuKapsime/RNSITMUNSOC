import { CoreCommitteeSection } from "../components/CoreCommitteeSection";
import { SixCommitteesSection } from "../components/SixCommitteesSection";

interface TeamsPageProps {
  onBackHome: () => void;
}

export function TeamsPage({ onBackHome }: TeamsPageProps) {
  return (
    <div className="min-h-screen bg-[#e6dfd1]">
      {/* CATEGORY 1: Subtle Club Members Header + Stable President & VP + Compact Asymmetric Core Parallax */}
      <CoreCommitteeSection onBackHome={onBackHome} />

      {/* CATEGORY 2: Six Committees ("Our Team" Editorial Typographic Portrait Collage) */}
      <SixCommitteesSection />
    </div>
  );
}
