/**
 * Structured Roster Data for RNSIT MUNSOC Teams Page:
 * 1. Core Committee — Strictly 19 members with clear hierarchy:
 *    - Apex Leadership: President (1) & Vice President (1)
 *    - Core Secretariat: 17 core committee office-bearers (03..19)
 * 2. Six Committees — Each with a designated Team Lead + Committee Members.
 *
 * To swap in real photographs later, simply populate `photo: "/photos/team/<file>.webp"`
 * on any member entry; `<MemberPortrait />` automatically renders the real photo when present.
 */

export type CoreTier = "president" | "vice-president" | "core";

export interface TeamMember {
  id: string;
  seatNo: string;
  name: string;
  role: string;
  initials: string;
  /** Optional photo path (e.g. "/photos/team/president.webp"). Uses editorial placeholder until supplied. */
  photo?: string;
  /** Optional CSS object-position override (defaults to "center 20%") */
  photoPosition?: string;
  /** Subtle focal descriptor or wing affiliation */
  wing?: string;
  isLead?: boolean;
  coreTier?: CoreTier;
}

export interface CommitteeTeamGroup {
  id: string;
  index: string;
  shortNum: string;
  name: string;
  shortTabLabel: string;
  tagline: string;
  summary: string;
  members: TeamMember[];
}

/**
 * CORE COMMITTEE — 19 MEMBERS TOTAL
 * Tier 1: President (01) & Vice President (02)
 * Tier 2: Core Secretariat (03..19 — 17 members)
 */
export const CORE_COMMITTEE_LEADERS: readonly TeamMember[] = [
  {
    id: "core-01",
    seatNo: "01",
    name: "Nikhil Nayak",
    role: "President · RNSIT MUNSOC",
    wing: "Executive Secretariat",
    initials: "NN",
    photo: "/photos/team/president.webp?v=2",
    photoPosition: "50% 24%",
    coreTier: "president",
    isLead: true,
  },
  {
    id: "core-02",
    seatNo: "02",
    name: "V Koushik",
    role: "Vice President · RNSIT MUNSOC",
    wing: "Executive Secretariat",
    initials: "VK",
    photo: "/photos/team/v-koushik.webp",
    coreTier: "vice-president",
    isLead: true,
  },
] as const;

export const CORE_COMMITTEE_SECRETARIAT: readonly TeamMember[] = [
  {
    id: "core-03",
    seatNo: "03",
    name: "Vamshi Ganesh",
    role: "Core Committee Member",
    wing: "Core Secretariat",
    initials: "VG",
    photo: "/photos/team/vamshi-ganesh.webp",
    coreTier: "core",
  },
  {
    id: "core-04",
    seatNo: "04",
    name: "Karthik Prasad M",
    role: "Core Committee Member",
    wing: "Core Secretariat",
    initials: "KP",
    photo: "/photos/team/karthik-prasad-m.webp",
    coreTier: "core",
  },
  {
    id: "core-05",
    seatNo: "05",
    name: "Adith D H",
    role: "Core Committee Member",
    wing: "Core Secretariat",
    initials: "AD",
    photo: "/photos/team/adith-d-h.webp",
    coreTier: "core",
  },
  {
    id: "core-06",
    seatNo: "06",
    name: "Zeyan Shahid Khan",
    role: "Core Committee Member",
    wing: "Core Secretariat",
    initials: "ZK",
    photo: "/photos/team/zeyan.webp",
    coreTier: "core",
  },
  {
    id: "core-07",
    seatNo: "07",
    name: "Vachan B Hindiskere",
    role: "Head of Delegation Affairs",
    wing: "Delegation Affairs",
    initials: "VH",
    photo: "/photos/team/vachan-b-hindiskere.webp",
    coreTier: "core",
  },
  {
    id: "core-08",
    seatNo: "08",
    name: "Shriyanshu Kumar Kapsime",
    role: "Head of Technical Committee",
    wing: "Technical Committee",
    initials: "SK",
    photo: "/photos/team/shriyanshu-kumar-kapsime.webp",
    coreTier: "core",
  },
  {
    id: "core-09",
    seatNo: "09",
    name: "Dhatri V Aralaguppe",
    role: "Head of Documentation",
    wing: "Documentation",
    initials: "DA",
    photo: "/photos/team/dhatri-v-aralaguppe.webp?v=2",
    coreTier: "core",
  },
  {
    id: "core-10",
    seatNo: "10",
    name: "Dhanya S Raj",
    role: "Head of Finance",
    wing: "Finance",
    initials: "DR",
    photo: "/photos/team/dhanya-s-raj.webp",
    coreTier: "core",
  },
  {
    id: "core-11",
    seatNo: "11",
    name: "Kapil Pal",
    role: "Head of Media & Design",
    wing: "Media & Design",
    initials: "KP",
    photo: "/photos/team/kapil-pal.webp?v=2",
    coreTier: "core",
  },
  {
    id: "core-12",
    seatNo: "12",
    name: "Rudra Chakraborty",
    role: "Head of Outreach",
    wing: "Outreach",
    initials: "RC",
    photo: "/photos/team/rudra-chakraborty.webp?v=2",
    coreTier: "core",
  },
  {
    id: "core-13",
    seatNo: "13",
    name: "Divya Sharma",
    role: "Head of Bylaws",
    wing: "Bylaws",
    initials: "DS",
    photo: "/photos/team/divya-sharma.webp",
    coreTier: "core",
  },
  {
    id: "core-14",
    seatNo: "14",
    name: "Chinmoy Das",
    role: "Core Committee Member",
    wing: "Core Secretariat",
    initials: "CD",
    photo: "/photos/team/chinmoy-das.webp?v=2",
    coreTier: "core",
  },
  {
    id: "core-15",
    seatNo: "15",
    name: "Manu T",
    role: "Core Committee Member",
    wing: "Core Secretariat",
    initials: "MT",
    photo: "/photos/team/manu-t.webp?v=2",
    coreTier: "core",
  },
  {
    id: "core-16",
    seatNo: "16",
    name: "Nuha Alishba",
    role: "Core Committee Member",
    wing: "Core Secretariat",
    initials: "NA",
    photo: "/photos/team/nuha-alishba.webp",
    coreTier: "core",
  },
  {
    id: "core-17",
    seatNo: "17",
    name: "R J Varsha",
    role: "Core Committee Member",
    wing: "Core Secretariat",
    initials: "RV",
    photo: "/photos/team/r-j-varsha.webp",
    coreTier: "core",
  },
  {
    id: "core-18",
    seatNo: "18",
    name: "Tanmay Shetty",
    role: "Core Committee Member",
    wing: "Core Secretariat",
    initials: "TS",
    photo: "/photos/team/tanmay-shetty.webp",
    coreTier: "core",
  },
] as const;

export const ALL_CORE_COMMITTEE_MEMBERS: readonly TeamMember[] = [
  ...CORE_COMMITTEE_LEADERS,
  ...CORE_COMMITTEE_SECRETARIAT,
];

function buildCommitteeRoster(
  prefix: string,
  leadName: string,
  leadInitials: string,
  memberRoles: readonly string[]
): TeamMember[] {
  return [
    {
      id: `${prefix}-lead`,
      seatNo: "L1",
      name: leadName,
      role: "Team Lead",
      initials: leadInitials,
      isLead: true,
    },
    ...memberRoles.map((role, idx) => {
      const num = String(idx + 2).padStart(2, "0");
      return {
        id: `${prefix}-${num}`,
        seatNo: num,
        name: `Committee Member`,
        role,
        initials: role
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((w) => w[0]?.toUpperCase() ?? "M")
          .join(""),
      };
    }),
  ];
}

/**
 * SIX SPECIALIZED COMMITTEES — Realistic variable member counts (from 3 to 30+ members),
 * each headed by its designated Team Lead and rendered in the interactive "Our Team" stage.
 */
export const SIX_COMMITTEES_ROSTER: readonly CommitteeTeamGroup[] = [
  {
    id: "debate",
    index: "01",
    shortNum: "I",
    name: "Delegation & Debate",
    shortTabLabel: "Debate",
    tagline: "Delegates who command every council floor",
    summary:
      "Weekly mock-council sessions, parliamentary Rules of Procedure mentorship, and inter-collegiate delegation training.",
    members: buildCommitteeRoster("deb", "Debate Lead", "DL", [
      "Delegate Mentor",
      "Policy Researcher",
      "Council Speaker",
      "Floor Strategist",
      "UNSC Delegate",
      "UNGA Delegate",
      "DISEC Rapporteur",
      "UNHRC Advocate",
      "Crisis Delegate",
      "AIPPM Speaker",
      "Foreign Policy Analyst",
      "Resolution Drafter",
      "Parliamentary Aide",
      "Executive Board Trainee",
      "Caucus Moderator",
      "Delegation Fellow",
      "Geopolitics Researcher",
      "International Law Aide",
      "UNGA Floor Whip",
      "Crisis Strategist",
      "ECOFIN Delegate",
      "WHO Council Delegate",
      "UNEP Delegate",
      "Committee Delegate",
      "Committee Delegate",
      "Committee Delegate",
      "Committee Delegate",
      "Committee Delegate",
      "Committee Delegate",
      "Committee Delegate",
      "Committee Delegate",
    ]),
  },
  {
    id: "design",
    index: "02",
    shortNum: "II",
    name: "Editing & Design",
    shortTabLabel: "Design",
    tagline: "Designers who shape every crest & visual",
    summary:
      "Posters, conference identity systems, delegate placards, motion edits, and editorial visual storytelling.",
    members: buildCommitteeRoster("des", "Design Lead", "DL", [
      "Visual Designer",
      "Motion & Identity Editor",
    ]),
  },
  {
    id: "photography",
    index: "03",
    shortNum: "III",
    name: "Photo & Video",
    shortTabLabel: "Photo & Video",
    tagline: "Creators who frame every summit moment",
    summary:
      "Conference photography, highlight reels, documentary coverage, and maintaining the society's visual archive.",
    members: buildCommitteeRoster("pho", "Photography Lead", "PL", [
      "Lead Photographer",
      "Cinematographer",
      "Reel Director",
      "Archive Colorist",
      "Event Coverage Specialist",
    ]),
  },
  {
    id: "documentation",
    index: "04",
    shortNum: "IV",
    name: "Documentation",
    shortTabLabel: "Content",
    tagline: "Writers who craft every dossier & guide",
    summary:
      "Conference brochures, background guides, official letters, newsletters, and archival society documentation.",
    members: buildCommitteeRoster("doc", "Editorial Lead", "EL", [
      "Senior Writer",
      "Background Guide Author",
      "Rapporteur",
      "Press Correspondent",
      "Newsletter Editor",
      "Copy Editor",
      "Archival Scribe",
    ]),
  },
  {
    id: "technical",
    index: "05",
    shortNum: "V",
    name: "Technical Team",
    shortTabLabel: "Technical",
    tagline: "Engineers who build every digital system",
    summary:
      "Building and maintaining society websites, event portals, registration systems, and digital infrastructure.",
    members: buildCommitteeRoster("tec", "Technical Lead", "TL", [
      "Frontend Engineer",
      "Systems Developer",
      "UI Engineer",
      "Platform Maintainer",
    ]),
  },
  {
    id: "social",
    index: "06",
    shortNum: "VI",
    name: "Social Media",
    shortTabLabel: "Social Media",
    tagline: "Storytellers who amplify our diplomatic voice",
    summary:
      "Digital storytelling, inter-collegiate outreach campaigns, announcements, and community engagement.",
    members: buildCommitteeRoster("soc", "Social Media Lead", "SL", [
      "Campaign Strategist",
      "Outreach Coordinator",
      "Community Manager",
      "Digital Storyteller",
      "Content Producer",
      "Campus Liaison",
    ]),
  },
] as const;
