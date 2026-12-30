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
    name: "President",
    role: "President · RNSIT MUNSOC",
    wing: "Executive Secretariat",
    initials: "PR",
    coreTier: "president",
    isLead: true,
  },
  {
    id: "core-02",
    seatNo: "02",
    name: "Vice President",
    role: "Vice President · RNSIT MUNSOC",
    wing: "Executive Secretariat",
    initials: "VP",
    coreTier: "vice-president",
    isLead: true,
  },
] as const;

export const CORE_COMMITTEE_SECRETARIAT: readonly TeamMember[] = [
  {
    id: "core-03",
    seatNo: "03",
    name: "Core Member 03",
    role: "Secretary General",
    wing: "Core Secretariat",
    initials: "SG",
    coreTier: "core",
  },
  {
    id: "core-04",
    seatNo: "04",
    name: "Core Member 04",
    role: "Deputy Secretary General",
    wing: "Core Secretariat",
    initials: "DS",
    coreTier: "core",
  },
  {
    id: "core-05",
    seatNo: "05",
    name: "Core Member 05",
    role: "Director General",
    wing: "Operations & Floor",
    initials: "DG",
    coreTier: "core",
  },
  {
    id: "core-06",
    seatNo: "06",
    name: "Core Member 06",
    role: "Treasurer",
    wing: "Finance & Accounts",
    initials: "TR",
    coreTier: "core",
  },
  {
    id: "core-07",
    seatNo: "07",
    name: "Core Member 07",
    role: "Head of Delegation & Debate",
    wing: "Delegation & Debate",
    initials: "DD",
    coreTier: "core",
  },
  {
    id: "core-08",
    seatNo: "08",
    name: "Core Member 08",
    role: "Head of Editing & Design",
    wing: "Editing & Design",
    initials: "ED",
    coreTier: "core",
  },
  {
    id: "core-09",
    seatNo: "09",
    name: "Core Member 09",
    role: "Head of Photography & Video",
    wing: "Photo & Video",
    initials: "PV",
    coreTier: "core",
  },
  {
    id: "core-10",
    seatNo: "10",
    name: "Core Member 10",
    role: "Head of Documentation",
    wing: "Documentation & Content",
    initials: "DC",
    coreTier: "core",
  },
  {
    id: "core-11",
    seatNo: "11",
    name: "Core Member 11",
    role: "Head of Technical Systems",
    wing: "Technical Team",
    initials: "TT",
    coreTier: "core",
  },
  {
    id: "core-12",
    seatNo: "12",
    name: "Core Member 12",
    role: "Head of Social Media",
    wing: "Social Media",
    initials: "SM",
    coreTier: "core",
  },
  {
    id: "core-13",
    seatNo: "13",
    name: "Core Member 13",
    role: "Head of Events & Logistics",
    wing: "Conference Operations",
    initials: "EL",
    coreTier: "core",
  },
  {
    id: "core-14",
    seatNo: "14",
    name: "Core Member 14",
    role: "Head of Public Relations",
    wing: "Outreach & Alliances",
    initials: "PR",
    coreTier: "core",
  },
  {
    id: "core-15",
    seatNo: "15",
    name: "Core Member 15",
    role: "Head of Delegate Affairs",
    wing: "Delegate Desk",
    initials: "DA",
    coreTier: "core",
  },
  {
    id: "core-16",
    seatNo: "16",
    name: "Core Member 16",
    role: "Head of Partnerships",
    wing: "Sponsorships",
    initials: "HP",
    coreTier: "core",
  },
  {
    id: "core-17",
    seatNo: "17",
    name: "Core Member 17",
    role: "Research & Policy Director",
    wing: "Academic Council",
    initials: "RP",
    coreTier: "core",
  },
  {
    id: "core-18",
    seatNo: "18",
    name: "Core Member 18",
    role: "Quiz & Qlue Coordinator",
    wing: "Atlas & Qlue",
    initials: "QC",
    coreTier: "core",
  },
  {
    id: "core-19",
    seatNo: "19",
    name: "Core Member 19",
    role: "Civic Outreach Coordinator",
    wing: "Sustainability & Action",
    initials: "CO",
    coreTier: "core",
  },
] as const;

export const ALL_CORE_COMMITTEE_MEMBERS: readonly TeamMember[] = [
  ...CORE_COMMITTEE_LEADERS,
  ...CORE_COMMITTEE_SECRETARIAT,
];

/**
 * SIX SPECIALIZED COMMITTEES — Each featuring its designated Team Lead + Committee Members
 * Displayed in the editorial "Our Team" typographic portrait collage.
 */
export const SIX_COMMITTEES_ROSTER: readonly CommitteeTeamGroup[] = [
  {
    id: "debate",
    index: "01",
    shortNum: "I",
    name: "Delegation & Debate",
    shortTabLabel: "Debate",
    tagline: "Members who command every council floor",
    summary:
      "Weekly mock-council sessions, parliamentary Rules of Procedure mentorship, and inter-collegiate delegation training.",
    members: [
      { id: "deb-lead", seatNo: "L1", name: "Debate Lead", role: "Team Lead", initials: "DL", isLead: true },
      { id: "deb-02", seatNo: "02", name: "Delegate Mentor", role: "Committee Member", initials: "DM" },
      { id: "deb-03", seatNo: "03", name: "Policy Researcher", role: "Committee Member", initials: "PR" },
      { id: "deb-04", seatNo: "04", name: "Council Speaker", role: "Committee Member", initials: "CS" },
      { id: "deb-05", seatNo: "05", name: "Floor Strategist", role: "Committee Member", initials: "FS" },
    ],
  },
  {
    id: "design",
    index: "02",
    shortNum: "II",
    name: "Editing & Design",
    shortTabLabel: "Design",
    tagline: "Members who shape every visual & crest",
    summary:
      "Posters, conference identity systems, delegate placards, motion edits, and editorial visual storytelling.",
    members: [
      { id: "des-lead", seatNo: "L1", name: "Design Lead", role: "Team Lead", initials: "DL", isLead: true },
      { id: "des-02", seatNo: "02", name: "Visual Designer", role: "Committee Member", initials: "VD" },
      { id: "des-03", seatNo: "03", name: "Motion Editor", role: "Committee Member", initials: "ME" },
      { id: "des-04", seatNo: "04", name: "Brand Illustrator", role: "Committee Member", initials: "BI" },
      { id: "des-05", seatNo: "05", name: "Layout Artist", role: "Committee Member", initials: "LA" },
    ],
  },
  {
    id: "photography",
    index: "03",
    shortNum: "III",
    name: "Photo & Video",
    shortTabLabel: "Photo & Video",
    tagline: "Members who frame every summit moment",
    summary:
      "Conference photography, highlight reels, documentary coverage, and maintaining the society's visual archive.",
    members: [
      { id: "pho-lead", seatNo: "L1", name: "Photography Lead", role: "Team Lead", initials: "PL", isLead: true },
      { id: "pho-02", seatNo: "02", name: "Lead Photographer", role: "Committee Member", initials: "LP" },
      { id: "pho-03", seatNo: "03", name: "Cinematographer", role: "Committee Member", initials: "CN" },
      { id: "pho-04", seatNo: "04", name: "Reel Director", role: "Committee Member", initials: "RD" },
      { id: "pho-05", seatNo: "05", name: "Archive Colorist", role: "Committee Member", initials: "AC" },
    ],
  },
  {
    id: "documentation",
    index: "04",
    shortNum: "IV",
    name: "Documentation",
    shortTabLabel: "Content",
    tagline: "Members who craft every dossier & report",
    summary:
      "Conference brochures, background guides, official letters, newsletters, and archival society documentation.",
    members: [
      { id: "doc-lead", seatNo: "L1", name: "Editorial Lead", role: "Team Lead", initials: "EL", isLead: true },
      { id: "doc-02", seatNo: "02", name: "Senior Writer", role: "Committee Member", initials: "SW" },
      { id: "doc-03", seatNo: "03", name: "Rapporteur", role: "Committee Member", initials: "RP" },
      { id: "doc-04", seatNo: "04", name: "Press Correspondent", role: "Committee Member", initials: "PC" },
      { id: "doc-05", seatNo: "05", name: "Copy Editor", role: "Committee Member", initials: "CE" },
    ],
  },
  {
    id: "technical",
    index: "05",
    shortNum: "V",
    name: "Technical Team",
    shortTabLabel: "Technical",
    tagline: "Members who engineer every platform",
    summary:
      "Building and maintaining society websites, event portals, registration systems, and digital infrastructure.",
    members: [
      { id: "tec-lead", seatNo: "L1", name: "Technical Lead", role: "Team Lead", initials: "TL", isLead: true },
      { id: "tec-02", seatNo: "02", name: "Frontend Engineer", role: "Committee Member", initials: "FE" },
      { id: "tec-03", seatNo: "03", name: "Systems Developer", role: "Committee Member", initials: "SD" },
      { id: "tec-04", seatNo: "04", name: "UI Engineer", role: "Committee Member", initials: "UE" },
      { id: "tec-05", seatNo: "05", name: "Platform Maintainer", role: "Committee Member", initials: "PM" },
    ],
  },
  {
    id: "social",
    index: "06",
    shortNum: "VI",
    name: "Social Media",
    shortTabLabel: "Social Media",
    tagline: "Members who amplify our diplomatic voice",
    summary:
      "Digital storytelling, inter-collegiate outreach campaigns, announcements, and community engagement.",
    members: [
      { id: "soc-lead", seatNo: "L1", name: "Social Media Lead", role: "Team Lead", initials: "SL", isLead: true },
      { id: "soc-02", seatNo: "02", name: "Campaign Strategist", role: "Committee Member", initials: "CS" },
      { id: "soc-03", seatNo: "03", name: "Outreach Coordinator", role: "Committee Member", initials: "OC" },
      { id: "soc-04", seatNo: "04", name: "Community Manager", role: "Committee Member", initials: "CM" },
      { id: "soc-05", seatNo: "05", name: "Digital Storyteller", role: "Committee Member", initials: "DS" },
    ],
  },
] as const;
