export interface EventEditionRecord {
  id: string;
  label: string;
  year: string;
  dateLabel: string;
  location: string;
  highlightMeta: string;
  summary: string;
  details: string;
  image: string;
  imageAlt: string;
  gallery: readonly string[];
  href?: string;
  linkLabel?: string;
}

export interface TimelineEventChapter {
  /** 1-based emission order from Lady Justice's unveiled gaze (1 = Inauguration .. 5 = Kadalekayi Parishe) */
  rayOrder: 1 | 2 | 3 | 4 | 5;
  id: string;
  title: string;
  yearLabel: string;
  /** Short crisp 1 to 2 word label that never wraps or truncates */
  editionsBadge: string;
  categoryLabel: string;
  /** Guaranteed single-line compact descriptor so card heights stay uniform */
  shortLine: string;
  /** Alternating placement above or below the sweeping Sky-Slate ray */
  side: "up" | "down";
  /** Anchor X coordinate along the unified 1600x840 desktop SVG ray */
  anchorX: number;
  /** Exact stem distance (in 1600x840 units) ensuring clear air above/below the sloping ray */
  stemGap: number;
  coverImage: string;
  coverAlt: string;
  editions: readonly EventEditionRecord[];
}

export interface OtherSocietyEvent {
  id: string;
  indexLabel: string;
  title: string;
  yearLabel: string;
  categoryLabel: string;
  dateLabel: string;
  location: string;
  highlightMeta: string;
  shortLine: string;
  summary: string;
  details: string;
  coverImage: string;
  coverAlt: string;
  gallery: readonly string[];
}

/**
 * Five Flagship Event Chapters of RNSIT MUNSOC (strictly pure event content only),
 * ordered chronologically outward along Lady Justice's unveiling Sky-Slate ray:
 * 1st Inauguration (UP, nearest Lady Justice) -> 2nd NEXUS (DOWN) -> 3rd ATLAS (UP)
 * -> 4th RNSMUN (DOWN) -> 5th Kadalekayi Parishe (UP, furthest left)
 */
export const EVENTS_TIMELINE_CHAPTERS: readonly TimelineEventChapter[] = [
  {
    rayOrder: 1,
    id: "inauguration",
    title: "Inauguration",
    yearLabel: "2024",
    editionsBadge: "Founding",
    categoryLabel: "Founding Ceremony",
    shortLine: "Official launch of MUNSOC",
    side: "up",
    anchorX: 964,
    stemGap: 66,
    coverImage: "/photos/events/inauguration/01.webp",
    coverAlt: "Founding RNSIT MUNSOC inauguration ceremony group photograph",
    editions: [
      {
        id: "inauguration-2024",
        label: "Inauguration Ceremony",
        year: "2024",
        dateLabel: "May 17, 2024",
        location: "MBA Block, 3rd Floor Seminar Hall",
        highlightMeta: "100+ Attendees and Founding Charter",
        summary:
          "The grand inauguration ceremony marking the formal launch of the RNSIT Model United Nations Society in the presence of institute patrons, faculty advisors, and founding members.",
        details:
          "Conceived as a campus home for diplomatic discourse and international affairs, the inauguration introduced the society charter, executive vision, and open delegate mentorship pathway for students across every engineering branch.",
        image: "/photos/events/inauguration/01.webp",
        imageAlt: "Founding cohort and guests on stage at the RNSIT MUNSOC Inauguration",
        gallery: [
          "/photos/events/inauguration/01.webp",
          "/photos/events/inauguration/02.webp",
          "/photos/events/inauguration/03.webp",
          "/photos/events/inauguration/04.webp",
        ],
      },
    ],
  },
  {
    rayOrder: 2,
    id: "nexus",
    title: "NEXUS",
    yearLabel: "2024 to 2026",
    editionsBadge: "3 Editions",
    categoryLabel: "Intra College MUN",
    shortLine: "Annual campus MUN series",
    side: "down",
    anchorX: 836,
    stemGap: 58,
    coverImage: "/photos/events/nexus-2025/05.webp",
    coverAlt: "Nexus IntraMUN delegates raising country placards in council",
    editions: [
      {
        id: "nexus-3",
        label: "Nexus 3.0",
        year: "2026",
        dateLabel: "May 2026",
        location: "RNSIT Campus, Bengaluru",
        highlightMeta: "3rd Edition, Road to RNSMUN 2026",
        summary:
          "Our third annual intra college Model United Nations conference sharpening parliamentary Rules of Procedure, moderated caucuses, and formal resolution drafting ahead of the flagship circuit.",
        details:
          "Featuring high intensity committee debates led by experienced Executive Board members, Nexus 3.0 trained a new wave of campus speakers and prepared RNSIT delegations for major intercollegiate conferences.",
        image: "/photos/drive/nexus-01.webp",
        imageAlt: "Nexus 3.0 delegates debating on the committee floor",
        gallery: [
          "/photos/drive/nexus-01.webp",
          "/photos/drive/nexus-02.webp",
          "/photos/drive/nexus-03.webp",
          "/photos/drive/nexus-04.webp",
          "/photos/drive/nexus-05.webp",
          "/photos/drive/nexus-06.webp",
          "/photos/drive/nexus-07.webp",
        ],
      },
      {
        id: "nexus-2",
        label: "Nexus 2.0",
        year: "2025",
        dateLabel: "May 30 to 31, 2025",
        location: "ECE Block, Hitech Lab",
        highlightMeta: "2nd Edition, 60+ Campus Delegates",
        summary:
          "The second edition of RNSIT MUNSOC's signature intra college conference, expanding committee depth and welcoming dozens of first time delegates into formal parliamentary debate.",
        details:
          "Across two days of opening speeches, unmoderated lobbying, and crisis updates, delegates negotiated working papers under structured guidance from the Core Secretariat.",
        image: "/photos/events/nexus-2025/05.webp",
        imageAlt: "Nexus 2.0 delegates raising country placards before the backdrop",
        gallery: [
          "/photos/events/nexus-2025/05.webp",
          "/photos/events/nexus-2025/02.webp",
          "/photos/events/nexus-2025/01.webp",
          "/photos/events/nexus-2025/03.webp",
          "/photos/events/nexus-2025/04.webp",
          "/photos/nexus-2.webp",
        ],
      },
      {
        id: "nexus-1",
        label: "Nexus 1.0",
        year: "2024",
        dateLabel: "May 17 to 18, 2024",
        location: "MBA Block, 3rd Floor Seminar Hall",
        highlightMeta: "Inaugural Edition, 80+ Delegates",
        summary:
          "RNSIT MUNSOC's very first Model United Nations conference, establishing our gavel tradition, Rules of Procedure mentorship culture, and first cohort of competitive campus delegates.",
        details:
          "Hosted right alongside our society inauguration, Nexus 1.0 brought over 80 students onto the council floor to deliberate pressing international conflicts and draft their first formal resolutions.",
        image: "/photos/events/nexus-2024/05.webp",
        imageAlt: "Nexus 1.0 delegates raising placards during moderated caucus",
        gallery: [
          "/photos/events/nexus-2024/05.webp",
          "/photos/events/nexus-2024/04.webp",
          "/photos/events/nexus-2024/02.webp",
          "/photos/events/nexus-2024/03.webp",
          "/photos/events/nexus-2024/01.webp",
          "/photos/events/nexus-2024/06.webp",
          "/photos/events/nexus-2024/07.webp",
          "/photos/events/nexus-2024/08.webp",
          "/photos/events/nexus-2024/09.webp",
        ],
      },
    ],
  },
  {
    rayOrder: 3,
    id: "atlas",
    title: "ATLAS",
    yearLabel: "2024 to 2025",
    editionsBadge: "2 Editions",
    categoryLabel: "World Affairs Quiz",
    shortLine: "Intercollegiate quiz series",
    side: "up",
    anchorX: 608,
    stemGap: 50,
    coverImage: "/photos/events/atlas-2025/01.webp",
    coverAlt: "Atlas 2.0 World Affairs Quiz organizing team and guests on stage at RNSIT",
    editions: [
      {
        id: "atlas-2",
        label: "Atlas 2.0",
        year: "2025",
        dateLabel: "October 9, 2025",
        location: "RNSIT Auditorium, Bengaluru",
        highlightMeta: "100+ Teams across 15+ Colleges",
        summary:
          "RNSIT's flagship intercollegiate world affairs quiz bringing together sharp minds from more than 15 Bengaluru institutions to compete across geopolitics, diplomatic history, and contemporary global events.",
        details:
          "Featuring preliminary written qualifiers followed by high stakes buzzer finals with a ₹6,000 prize pool, Atlas 2.0 elevated intellectual quizzing into a premier annual intercollegiate tradition at RNSIT.",
        image: "/photos/events/atlas-2025/01.webp",
        imageAlt: "Atlas 2.0 organizing team and faculty in front of the Atlas stage banner",
        gallery: [
          "/photos/events/atlas-2025/01.webp",
          "/photos/events/atlas-2025/02.webp",
          "/photos/events/atlas-2025/03.webp",
          "/photos/events/atlas-2025/04.webp",
          "/photos/events/atlas-2025/05.webp",
          "/photos/events/atlas-2025/06.webp",
          "/photos/events/atlas-2025/07.webp",
          "/photos/events/atlas-2025/08.webp",
          "/photos/events/atlas-2025/09.webp",
        ],
      },
      {
        id: "atlas-1",
        label: "Atlas 1.0",
        year: "2024",
        dateLabel: "October 23, 2024",
        location: "RNSIT Campus, Bengaluru",
        highlightMeta: "Inaugural Edition, 180+ Participants",
        summary:
          "The first edition of Atlas introduced competitive world affairs quizzing at RNSIT, blending international relations, geography, modern history, and global culture beyond the MUN chamber.",
        details:
          "Drawing over 180 enthusiastic participants in its debut year, Atlas 1.0 showcased fast paced stage rounds, visual clues, and spirited collegiate camaraderie.",
        image: "/photos/events/atlas-2024/01.webp",
        imageAlt: "Atlas 1.0 finalists and organizing team on stage at RNSIT",
        gallery: [
          "/photos/events/atlas-2024/01.webp",
          "/photos/events/atlas-2024/02.webp",
          "/photos/events/atlas-2024/03.webp",
          "/photos/events/atlas-2024/04.webp",
        ],
      },
    ],
  },
  {
    rayOrder: 4,
    id: "rnsmun",
    title: "RNSMUN",
    yearLabel: "2026",
    editionsBadge: "Flagship",
    categoryLabel: "Intercollegiate MUN",
    shortLine: "6 committees, 150+ delegates",
    side: "down",
    anchorX: 398,
    stemGap: 48,
    coverImage: "/photos/drive/rnsmun-13.webp",
    coverAlt: "RNSIT MUNSOC core team on stage behind RNSMUN 2026 letters",
    editions: [
      {
        id: "rnsmun-2026",
        label: "RNSMUN 2026",
        year: "2026",
        dateLabel: "October 6 to 7, 2026",
        location: "RNSIT Campus, Bengaluru",
        highlightMeta: "6 Committees, 150+ Delegates, ₹1L+ Prize Pool",
        summary:
          "Our flagship two day intercollegiate Model United Nations conference convening UNSC, UNHRC, DISEC, Lok Sabha, UNODC, and International Press with fierce debate and collegiate delegations from across Bengaluru.",
        details:
          "Opened with a formal ceremonial lamp lighting and keynote addresses by distinguished guests, RNSMUN 2026 delivered six rigorous committees, seasoned Executive Boards, and two unforgettable days of high caliber diplomacy.",
        image: "/photos/drive/rnsmun-13.webp",
        imageAlt: "RNSIT MUNSOC Secretariat behind the illuminated RNSMUN 2026 stage letters",
        gallery: [
          "/photos/drive/rnsmun-13.webp",
          "/photos/drive/rnsmun-06.webp",
          "/photos/drive/rnsmun-04.webp",
          "/photos/drive/rnsmun-02.webp",
          "/photos/drive/rnsmun-01.webp",
          "/photos/drive/rnsmun-05.webp",
          "/photos/drive/rnsmun-03.webp",
          "/photos/drive/rnsmun-07.webp",
          "/photos/drive/rnsmun-09.webp",
          "/photos/drive/rnsmun-11.webp",
        ],
        href: "https://mun-gold.vercel.app/",
        linkLabel: "Visit Event Website",
      },
    ],
  },
  {
    rayOrder: 5,
    id: "kadalekayi-parishe",
    title: "Kadalekayi Parishe",
    yearLabel: "2026",
    editionsBadge: "Zero Waste",
    categoryLabel: "Civic Impact",
    shortLine: "10,587 student eco bags",
    side: "up",
    anchorX: 162,
    stemGap: 44,
    coverImage: "/photos/drive/kadlekayi-parishe-09.webp",
    coverAlt: "Plastic Free Kadalekayi Parishe 2026 volunteers and students at RNSIT",
    editions: [
      {
        id: "kadalekayi-2026",
        label: "Plastic Free Kadalekayi Parishe",
        year: "2026",
        dateLabel: "December 2 to 4, 2026",
        location: "Mech Block to Basavanagudi, Bengaluru",
        highlightMeta: "2,086 Participants and 10,587 Paper Bags",
        summary:
          "A landmark campus wide zero waste drive led in partnership with RNSIT Climate Cell and Zero Waste Collective, turning discarded newspapers into 10,587 sturdy paper carry bags for Bengaluru's historic Basavanagudi groundnut fair.",
        details:
          "Over three energetic days in the Mech Block atrium, 2,086 students folded, inspected, and bundled eco friendly bags distributed directly to street vendors to eliminate single use plastic during the annual festival.",
        image: "/photos/drive/kadlekayi-parishe-09.webp",
        imageAlt: "Students folding newspaper bags during Plastic Free Kadalekayi Parishe 2026",
        gallery: [
          "/photos/drive/kadlekayi-parishe-09.webp",
          "/photos/drive/kadlekayi-parishe-06.webp",
          "/photos/drive/kadlekayi-parishe-01.webp",
          "/photos/drive/kadlekayi-parishe-04.webp",
          "/photos/drive/kadlekayi-parishe-05.webp",
          "/photos/drive/kadlekayi-parishe-07.webp",
          "/photos/drive/kadlekayi-parishe-08.webp",
          "/photos/drive/kadlekayi-parishe-10.webp",
          "/photos/drive/kadlekayi-parishe-11.webp",
        ],
        href: "https://mun-plasticfree.vercel.app/",
        linkLabel: "Visit Event Website",
      },
    ],
  },
] as const;

/**
 * Strictly three focused Other Society Initiatives displayed in a compact,
 * minimalist Old Bordeaux & Sky-Slate editorial index below the flagship ray.
 */
export const OTHER_SOCIETY_EVENTS: readonly OtherSocietyEvent[] = [
  {
    id: "first-general-meeting",
    indexLabel: "01",
    title: "First General Meeting",
    yearLabel: "2026",
    categoryLabel: "Society Assembly",
    dateLabel: "November 23, 2026",
    location: "RNSIT Campus Lawn",
    highlightMeta: "Full Society Orientation and Committee Onboarding",
    shortLine: "Welcoming inducted members across all wings",
    summary:
      "An open air general body assembly bringing together the Core Secretariat, committee leads, and newly inducted members across all wings of RNSIT MUNSOC.",
    details:
      "The gathering outlined weekly Rules of Procedure practice schedules, delegation preparation tracks, editorial goals, and upcoming campus initiatives for the academic year.",
    coverImage: "/photos/drive/first-meeting-01.webp",
    coverAlt: "RNSIT MUNSOC members gathered outdoors for the First General Meeting",
    gallery: [
      "/photos/drive/first-meeting-01.webp",
      "/photos/drive/first-meeting-02.webp",
      "/photos/drive/first-meeting-03.webp",
      "/photos/drive/first-meeting-04.webp",
    ],
  },
  {
    id: "stormwater-audits",
    indexLabel: "02",
    title: "Stormwater Drain Audit",
    yearLabel: "2025",
    categoryLabel: "Civic Sustainability",
    dateLabel: "2025",
    location: "RNSIT Campus and Channasandra",
    highlightMeta: "Field Environmental Documentation Drive",
    shortLine: "Mapping neighborhood stormwater drainage",
    summary:
      "A hands on civic outreach initiative extending MUNSOC beyond debate halls into local environmental stewardship and urban flood resilience surveys.",
    details:
      "Members walked drainage corridors around RNSIT and Channasandra to document bottlenecks, promote civic awareness, and collaborate with local sustainability volunteers.",
    coverImage: "/photos/drive/stormwater-audits-01.webp",
    coverAlt: "RNSIT MUNSOC volunteers at campus gate during Stormwater Drain Audit",
    gallery: [
      "/photos/drive/stormwater-audits-01.webp",
      "/photos/drive/stormwater-audits-02.webp",
    ],
  },
  {
    id: "pedaluru-cycling",
    indexLabel: "03",
    title: "Pedaluru Mobility Drive",
    yearLabel: "2025",
    categoryLabel: "Active Mobility",
    dateLabel: "2025",
    location: "Channasandra and RR Nagar",
    highlightMeta: "Cycling and Sustainable Urban Transport Outreach",
    shortLine: "Community cycling and sustainable transport",
    summary:
      "A collaborative sustainability initiative with Pedaluru championing active urban cycling, cleaner neighborhoods, and climate conscious daily commuting among students.",
    details:
      "Connecting global climate policy discussions inside our MUN committees with real street level action in Bengaluru, members joined cycling awareness sessions and local nature drives.",
    coverImage: "/photos/events/pedaluru/01.webp",
    coverAlt: "Pedaluru cycling and active mobility showcase at RNS Institute of Technology",
    gallery: ["/photos/events/pedaluru/01.webp"],
  },
] as const;
