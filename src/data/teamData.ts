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

export type CommitteeTheme = "maroon" | "blue";
export type CommitteeOverlayLayout = "wall" | "editorial";

export interface CommitteeTeamGroup {
  id: string;
  index: string;
  shortNum: string;
  name: string;
  shortTabLabel: string;
  tagline: string;
  summary: string;
  /** Alternating visual identity for the 4 cinematic committee cards */
  cardTheme: CommitteeTheme;
  /** Full-screen overlay presentation: dense 6-col editorial wall (30+ members) vs MOQO floating editorial stage */
  overlayLayout: CommitteeOverlayLayout;
  /** Giant display headline lines inside the full-screen committee overlay */
  mastheadLines: readonly string[];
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
    role: "President, RNSIT MUNSOC",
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
    role: "Vice President, RNSIT MUNSOC",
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
    photo: "/photos/team/zeyan.webp?v=2",
    coreTier: "core",
  },
  {
    id: "core-07",
    seatNo: "07",
    name: "Vachan B Hindiskere",
    role: "Head of Delegation Affairs",
    wing: "Delegation Affairs",
    initials: "VH",
    photo: "/photos/team/vachan-b-hindiskere.webp?v=4",
    coreTier: "core",
  },
  {
    id: "core-08",
    seatNo: "08",
    name: "Shriyanshu Kumar Kapsime",
    role: "Head of Technical Committee",
    wing: "Technical Committee",
    initials: "SK",
    photo: "/photos/team/shriyanshu-kumar-kapsime.webp?v=4",
    coreTier: "core",
  },
  {
    id: "core-09",
    seatNo: "09",
    name: "Dhatri V Aralaguppe",
    role: "Head of Documentation",
    wing: "Documentation",
    initials: "DA",
    photo: "/photos/team/dhatri-v-aralaguppe.webp?v=4",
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
    photo: "/photos/team/kapil-pal.webp?v=4",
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

interface CommitteeMemberSeed {
  name: string;
  role: string;
  initials: string;
  photo?: string;
}

function buildCommitteeRoster(
  prefix: string,
  lead: CommitteeMemberSeed,
  members: readonly CommitteeMemberSeed[]
): TeamMember[] {
  return [
    {
      id: `${prefix}-lead`,
      seatNo: "L1",
      name: lead.name,
      role: lead.role,
      initials: lead.initials,
      photo: lead.photo,
      isLead: true,
    },
    ...members.map((member, idx) => {
      const num = String(idx + 2).padStart(2, "0");
      return {
        id: `${prefix}-${num}`,
        seatNo: num,
        name: member.name,
        role: member.role,
        initials: member.initials,
        photo: member.photo,
      };
    }),
  ];
}

/**
 * FOUR SPECIALIZED COMMITTEES — Cinematic alternating Maroon & Sky-Slate Blue showcase cards:
 * 1. Delegation & Debate (Maroon · Full-screen high-density 6-col editorial wall · 35 members)
 * 2. Technical (Blue · Full-screen single-viewport asymmetric editorial showcase · 4 members)
 * 3. Documentation (Maroon · Full-screen single-viewport asymmetric editorial showcase · 3 members)
 * 4. E&D & Photography (Blue · Full-screen single-viewport asymmetric editorial showcase · 5 members)
 */
export const COMMITTEES_ROSTER: readonly CommitteeTeamGroup[] = [
  {
    id: "delegation-debate",
    index: "01",
    shortNum: "I",
    name: "Delegation & Debate",
    shortTabLabel: "Delegation & Debate",
    tagline: "Delegates who command every council floor",
    summary:
      "Weekly mock-council sessions, parliamentary Rules of Procedure mentorship, and inter-collegiate delegation training across India's premier MUN circuits.",
    cardTheme: "maroon",
    overlayLayout: "wall",
    mastheadLines: ["DELEGATES"],
    members: buildCommitteeRoster(
      "deb",
      {
        name: "Vachan B Hindiskere",
        role: "Head of Delegation Affairs",
        initials: "VH",
        photo: "/photos/team/vachan-b-hindiskere.webp?v=4",
      },
      [
        // Tier 1: Clean, well-framed studio-grade chest-up delegate portraits first
        {
          name: "Chinmayi V Hegde",
          role: "Delegate",
          initials: "CH",
          photo: "/photos/team/members/chinmayi-v-hegde.webp?v=2",
        },
        {
          name: "Dhruthi Bhat",
          role: "Delegate",
          initials: "DB",
          photo: "/photos/team/members/dhruthi-bhat.webp?v=2",
        },
        {
          name: "Sankalp C Pai",
          role: "Delegate",
          initials: "SP",
          photo: "/photos/team/members/sankalp-c-pai.webp?v=2",
        },
        {
          name: "Rishabh K Bhide",
          role: "Delegate",
          initials: "RB",
          photo: "/photos/team/members/rishabh-k-bhide.webp?v=2",
        },
        {
          name: "Nikita T H",
          role: "Delegate",
          initials: "NT",
          photo: "/photos/team/members/nikita-t-h.webp?v=2",
        },
        {
          name: "Shubhanga B G",
          role: "Delegate",
          initials: "SB",
          photo: "/photos/team/members/shubhanga-b-g.webp?v=2",
        },
        {
          name: "Prakruthi Prasad",
          role: "Delegate",
          initials: "PP",
          photo: "/photos/team/members/prakruthi-prasad.webp?v=2",
        },
        {
          name: "Priyanshu Jha",
          role: "Delegate",
          initials: "PJ",
          photo: "/photos/team/members/priyanshu-jha.webp?v=3",
        },
        {
          name: "Rowan R Vincent",
          role: "Delegate",
          initials: "RV",
          photo: "/photos/team/members/rowan-r-vincent.webp?v=1",
        },
        {
          name: "Swaraj Anand Chougala",
          role: "Delegate",
          initials: "SC",
          photo: "/photos/team/members/swaraj-anand-chougala.webp?v=1",
        },
        {
          name: "Urvashi Goswami",
          role: "Delegate",
          initials: "UG",
          photo: "/photos/team/members/urvashi-goswami.webp?v=1",
        },
        {
          name: "Keshav Deshpande",
          role: "Delegate",
          initials: "KD",
          photo: "/photos/team/members/keshav-deshpande.webp?v=2",
        },
        {
          name: "Anushri Sanjay Revankar",
          role: "Delegate",
          initials: "AR",
          photo: "/photos/team/members/anushri-sanjay-revankar.webp?v=2",
        },
        {
          name: "Dishaan Jagannath Hallikeri",
          role: "Delegate",
          initials: "DH",
          photo: "/photos/team/members/dishaan-jagannath-hallikeri.webp?v=2",
        },
        {
          name: "Rashmi M Kabadi",
          role: "Delegate",
          initials: "RK",
          photo: "/photos/team/members/rashmi-m-kabadi.webp?v=2",
        },
        {
          name: "Harish L Jadhav",
          role: "Delegate",
          initials: "HJ",
          photo: "/photos/team/members/harish-l-jadhav.webp?v=2",
        },
        {
          name: "Hiba Parvez",
          role: "Delegate",
          initials: "HP",
          photo: "/photos/team/members/hiba-parvez.webp?v=2",
        },
        {
          name: "Nandini Bhatt",
          role: "Delegate",
          initials: "NB",
          photo: "/photos/team/members/nandini-bhatt.webp?v=2",
        },
        {
          name: "Shreyas Gowda S",
          role: "Delegate",
          initials: "SG",
          photo: "/photos/team/members/shreyas-gowda-s.webp?v=2",
        },
        {
          name: "Nainika R",
          role: "Delegate",
          initials: "NR",
          photo: "/photos/team/members/nainika-r.webp?v=2",
        },
        {
          name: "Karthikeyan R",
          role: "Delegate",
          initials: "KR",
          photo: "/photos/team/members/karthikeyan-r.webp?v=2",
        },
        {
          name: "Siddhanth Jain",
          role: "Delegate",
          initials: "SJ",
          photo: "/photos/team/members/siddhanth-jain.webp?v=2",
        },
        {
          name: "S Kiran",
          role: "Delegate",
          initials: "SK",
          photo: "/photos/team/members/s-kiran.webp?v=2",
        },
        {
          name: "Jaishnav S J",
          role: "Delegate",
          initials: "JS",
          photo: "/photos/team/members/jaishnav-s-j.webp?v=3",
        },
        // Tier 2: Tighter-crop / casual / lower-res uploads cleanly balanced & placed below
        {
          name: "Yajat Manna",
          role: "Delegate",
          initials: "YM",
          photo: "/photos/team/members/yajat-manna.webp?v=3",
        },
        {
          name: "Avaneesh Hangal",
          role: "Delegate",
          initials: "AH",
          photo: "/photos/team/members/avaneesh-hangal.webp?v=2",
        },
        {
          name: "Srishti Pujar",
          role: "Delegate",
          initials: "SP",
          photo: "/photos/team/members/srishti-pujar.webp?v=2",
        },
        {
          name: "Disha Agrawal",
          role: "Delegate",
          initials: "DA",
          photo: "/photos/team/members/disha-agrawal.webp?v=3",
        },
        {
          name: "Utkarsh Joshi",
          role: "Delegate",
          initials: "UJ",
          photo: "/photos/team/members/utkarsh-joshi.webp?v=2",
        },
        // Tier 3: Recruits awaiting portrait upload (rendered cleanly with sculpted silhouette)
        { name: "Chinmay S", role: "Delegate", initials: "CS" },
        { name: "Kshitij Bharadwaj", role: "Delegate", initials: "KB" },
        { name: "Mayank Kubsad", role: "Delegate", initials: "MK" },
        { name: "Mayur Navaratna", role: "Delegate", initials: "MN" },
        { name: "Varun K M", role: "Delegate", initials: "VK" },
      ]
    ),
  },
  {
    id: "technical",
    index: "02",
    shortNum: "II",
    name: "Technical",
    shortTabLabel: "Technical",
    tagline: "Engineers who craft every digital platform",
    summary:
      "Architecting the RNSIT MUNSOC portal, delegate registration workflows, live conference tooling, and interactive digital experiences.",
    cardTheme: "blue",
    overlayLayout: "editorial",
    mastheadLines: ["TECHNICAL", "COMMITTEE"],
    members: buildCommitteeRoster(
      "tec",
      {
        name: "Shriyanshu Kumar Kapsime",
        role: "Head of Technical Committee",
        initials: "SK",
        photo: "/photos/team/shriyanshu-kumar-kapsime.webp?v=4",
      },
      [
        {
          name: "Karthik Prasad M",
          role: "Technical Committee",
          initials: "KP",
          photo: "/photos/team/members/karthik-prasad-m.webp?v=2",
        },
        {
          name: "Raghav Bubna",
          role: "Technical Committee",
          initials: "RB",
          photo: "/photos/team/members/raghav-bubna.webp?v=2",
        },
        {
          name: "Rakshan S",
          role: "Technical Committee",
          initials: "RS",
          photo: "/photos/team/members/rakshan-s.webp?v=2",
        },
      ]
    ),
  },
  {
    id: "documentation",
    index: "03",
    shortNum: "III",
    name: "Documentation",
    shortTabLabel: "Documentation",
    tagline: "Writers who author every dossier & chronicle",
    summary:
      "Crafting official background guides, conference brochures, diplomatic newsletters, press releases, and archival society documentation.",
    cardTheme: "maroon",
    overlayLayout: "editorial",
    mastheadLines: ["DOCUMENTATION", "COMMITTEE"],
    members: buildCommitteeRoster(
      "doc",
      {
        name: "Dhatri V Aralaguppe",
        role: "Head of Documentation",
        initials: "DA",
        photo: "/photos/team/dhatri-v-aralaguppe.webp?v=4",
      },
      [
        {
          name: "Prakruthi Prasad",
          role: "Documentation Committee",
          initials: "PP",
          photo: "/photos/team/members/prakruthi-prasad.webp?v=2",
        },
        {
          name: "Smrithi Balachandran",
          role: "Documentation Committee",
          initials: "SB",
          photo: "/photos/team/members/smrithi-balachandran.webp?v=3",
        },
        {
          name: "Sankeerthana Kasi",
          role: "Documentation Committee",
          initials: "SK",
          photo: "/photos/team/members/sankeerthana-kasi.webp?v=2",
        },
        {
          name: "Poorvika Nagaraj",
          role: "Documentation Committee",
          initials: "PN",
          photo: "/photos/team/members/poorvika-nagaraj.webp",
        },
      ]
    ),
  },
  {
    id: "ed-photography",
    index: "04",
    shortNum: "IV",
    name: "E&D & Photography",
    shortTabLabel: "E&D & Photography",
    tagline: "Creators who shape every visual & summit frame",
    summary:
      "Directing conference visual identity, editorial posters, motion reels, summit photography, and the society's cinematic archive.",
    cardTheme: "blue",
    overlayLayout: "editorial",
    mastheadLines: ["E&D &", "PHOTOGRAPHY"],
    members: buildCommitteeRoster(
      "edp",
      {
        name: "Kapil Pal",
        role: "Head of Media & Design",
        initials: "KP",
        photo: "/photos/team/kapil-pal.webp?v=4",
      },
      [
        {
          name: "Vamshi Ganesh",
          role: "Editing & Design",
          initials: "VG",
          photo: "/photos/team/members/vamshi-ganesh.webp?v=2",
        },
        {
          name: "Advika",
          role: "Photography & Videography",
          initials: "AD",
          photo: "/photos/team/members/advika.webp?v=2",
        },
        {
          name: "Manya S H",
          role: "Photography & Videography",
          initials: "MS",
          photo: "/photos/team/members/manya-s-h.webp?v=3",
        },
        {
          name: "Mohammed Rayhan",
          role: "Photography & Videography",
          initials: "MR",
          photo: "/photos/team/members/mohammed-rayhan.webp?v=2",
        },
      ]
    ),
  },
] as const;
