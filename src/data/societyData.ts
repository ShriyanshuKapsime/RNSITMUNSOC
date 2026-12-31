export type EventCategory = "MUN" | "Quiz" | "Impact";

export interface MunEventItem {
  id: string;
  indexLabel: string;
  shortNum: string;
  title: string;
  category: EventCategory;
  dateLabel: string;
  statusLabel: string;
  edition: string;
  location: string;
  highlightMeta: string;
  cardTagline: string;
  summary: string;
  image: string;
  imageAlt: string;
  href?: string;
  linkLabel?: string;
  motif: "gavel" | "flags" | "globe" | "justice";
  hasDedicatedSite: boolean;
}

export interface HistoryMilestone {
  year: string;
  indexLabel: string;
  tag: string;
  title: string;
  note: string;
  image: string;
  imageAlt: string;
}

export interface ClubCommitteeWing {
  index: string;
  shortNum: string;
  name: string;
  shortName: string;
  roleTag: string;
  summary: string;
  motif: "debate" | "design" | "camera" | "editorial" | "tech" | "social";
}

export interface GalleryPlate {
  id: string;
  image: string;
  imageAlt: string;
  eventTag: string;
  aspect: "wide" | "classic" | "portrait";
}

export interface ImpactHighlight {
  value: string;
  displayLines: readonly string[];
  unit: string;
  context: string;
  accentLabel: string;
}

export interface ResourceItem {
  id: string;
  index: string;
  badge: string;
  title: string;
  subtitle: string;
  href?: string;
  label: string;
  image: string;
  imageAlt: string;
  status: "Available" | "Coming Soon";
}

export const SOCIETY_COPY = {
  wordmark: "RNSIT MUNSOC",
  fullName: "RNSIT Model United Nations Society",
  eyebrow: "RNS Institute of Technology | Est. 2023 | Bengaluru",
  /** Verbatim from Society Brochure, page 4 */
  quote:
    "Meaningful dialogue requires not only the confidence to speak, but also the willingness to listen.",
  missionLead:
    "RNSIT's fastest-growing student society dedicated to diplomacy, debate, and global policy.",
  missionSupport:
    "Building informed speakers through conferences, world-affairs quizzes, and community action.",
  aboutHeading: "About the Society",
  aboutLead:
    "Established in 2023, RNSIT Model United Nations Society is the institute's premier platform for critical thinking, public speaking, diplomacy, and intellectual engagement.",
  aboutBody:
    "With over 60 active members and hundreds of participants across editions, the society runs six specialized wings alongside training workshops, cycling and nature initiatives, and founded the Qlue Quiz Club in 2026.",
  stats: [
    { value: "2023", label: "Established" },
    { value: "60+", label: "Active Members" },
    { value: "10+", label: "Events Hosted" },
  ],
  brochureUrl:
    "https://mun-gold.vercel.app/assets/brochure/RNS%20MUN%202026-%20ConferenceBrochure.pdf",
  contact: {
    campusTitle: "RNS Institute of Technology",
    campusLine: "Dr. Vishnuvardhan Road, Channasandra, RR Nagar, Bengaluru 560098",
    shortAddress: "Dr. Vishnuvardhan Rd, Channasandra",
    cityCode: "Bengaluru 560098",
    email: "mun@rnsit.ac.in",
    leads: [
      { name: "Zeyan", phone: "+91 91559 73955", href: "tel:+919155973955" },
      { name: "Adith", phone: "+91 89702 62490", href: "tel:+918970262490" },
    ],
    socials: [
      { label: "Instagram", href: "https://www.instagram.com/rnsit.mun/" },
      { label: "LinkedIn", href: "https://www.linkedin.com/company/rnsit-mun-society" },
      { label: "Email", href: "mailto:mun@rnsit.ac.in" },
    ],
  },
};

export const HISTORY_MILESTONES: HistoryMilestone[] = [
  {
    year: "2023",
    indexLabel: "01",
    tag: "Inauguration",
    title: "Society Founded & Inauguration",
    note: "Launched at RNSIT with an official inauguration ceremony, forming our founding cohort and weekly mock-council training sessions open to every experience level.",
    image: "/photos/journey/inauguration-2023.webp",
    imageAlt: "Founding RNSIT MUNSoc inauguration ceremony group photograph",
  },
  {
    year: "2024",
    indexLabel: "02",
    tag: "Nexus 1.0",
    title: "Nexus 1.0 & Atlas 1.0",
    note: "Hosted our inaugural intra-college MUN conference (Nexus 1.0, May 2024) introducing Rules of Procedure and resolution drafting, alongside the first Atlas World Affairs Quiz.",
    image: "/photos/journey/nexus-1-2024.webp",
    imageAlt: "RNSIT MUNSoc organizing team with committee gavel during Nexus 1.0",
  },
  {
    year: "2025",
    indexLabel: "03",
    tag: "Outreach",
    title: "Nexus 2.0, Atlas 2.0 & Outreach",
    note: "Scaled Atlas across 15+ colleges with 170+ participants, completed Nexus 2.0, and expanded beyond debate into cycling drives, nature walks, and campus stormwater audits.",
    image: "/photos/drive/stormwater-audits-01.webp",
    imageAlt: "RNSIT MUNSoc members during a stormwater audit campus initiative",
  },
  {
    year: "2026",
    indexLabel: "04",
    tag: "RNSMUN'26",
    title: "Qlue, RNSMUN'26 & Zero-Waste Drive",
    note: "Founded Qlue Quiz Club, completed Nexus 3.0 (May), hosted flagship RNSMUN'26 (6 committees, 150+ delegates, Oct), and led Plastic-Free Kadalekayi Parishe (2,086 joined, 10,587 bags, Dec).",
    image: "/photos/journey/rnsmun-2026.webp",
    imageAlt: "RNSIT MUNSoc core team on stage behind RNSMUN 2026 block letters",
  },
];

export const EVENTS_LIST: MunEventItem[] = [
  {
    id: "rnsmun-26",
    indexLabel: "01",
    shortNum: "I",
    title: "RNSMUN'26",
    category: "MUN",
    dateLabel: "06 to 07 Oct 2026",
    statusLabel: "Concluded",
    edition: "Flagship Conference",
    location: "RNSIT Campus",
    highlightMeta: "6 Committees | ₹1L+ Prize Pool",
    cardTagline: "Flagship Summit",
    summary:
      "Two-day inter-collegiate Model UN featuring UNSC, UNHRC, DISEC, Lok Sabha, UNODC, and International Press with 150+ delegates.",
    image: "/photos/drive/rnsmun-04.webp",
    imageAlt:
      "RNSMUN 2026 chief guest felicitation on stage with RNSIT faculty and organizing team",
    href: "https://mun-gold.vercel.app/",
    linkLabel: "mun-gold.vercel.app",
    motif: "gavel",
    hasDedicatedSite: true,
  },
  {
    id: "nexus",
    indexLabel: "02",
    shortNum: "II",
    title: "Nexus 3.0",
    category: "MUN",
    dateLabel: "May 2026",
    statusLabel: "3rd Edition",
    edition: "Intra-College MUN",
    location: "RNSIT Campus",
    highlightMeta: "3 Editions Completed",
    cardTagline: "First Gavel",
    summary:
      "Our signature introductory Model UN designed for campus delegates to practice Rules of Procedure, debate, and resolution drafting.",
    image: "/photos/nexus-2.webp",
    imageAlt: "Nexus IntraMUN delegates raising country placards during committee session",
    motif: "flags",
    hasDedicatedSite: false,
  },
  {
    id: "atlas",
    indexLabel: "03",
    shortNum: "III",
    title: "Atlas",
    category: "Quiz",
    dateLabel: "2024 & 2025",
    statusLabel: "2 Editions",
    edition: "World Affairs Quiz",
    location: "RNSIT Campus",
    highlightMeta: "170+ Students | 15+ Colleges",
    cardTagline: "Global Affairs",
    summary:
      "Intercollegiate quiz exploring geopolitics, current affairs, history, and global culture beyond the conventional committee room.",
    image: "/photos/atlas-1.webp",
    imageAlt: "Atlas World Affairs Quiz organizers and guests on stage at RNSIT",
    motif: "globe",
    hasDedicatedSite: false,
  },
  {
    id: "kadalekayi-parishe",
    indexLabel: "04",
    shortNum: "IV",
    title: "Kadalekayi Parishe",
    category: "Impact",
    dateLabel: "02 to 04 Dec 2026",
    statusLabel: "Concluded",
    edition: "Plastic-Free Initiative",
    location: "Mech Block → Basavanagudi",
    highlightMeta: "2,086 Joined | 10,587 Bags",
    cardTagline: "Campus Initiative",
    summary:
      "Zero-waste drive with RNSIT Climate Cell & Zero Waste Collective turning newspapers into eco-friendly bags for Bengaluru's groundnut fair.",
    image: "/photos/drive/kadlekayi-parishe-09.webp",
    imageAlt:
      "Plastic-Free Kadalekayi Parishe 2026 zero-waste drive volunteers and students at RNSIT",
    href: "https://mun-plasticfree.vercel.app/",
    linkLabel: "mun-plasticfree.vercel.app",
    motif: "justice",
    hasDedicatedSite: true,
  },
];

export const COMMITTEE_WINGS: ClubCommitteeWing[] = [
  {
    index: "01",
    shortNum: "I",
    name: "Delegation & Debate Team",
    shortName: "Delegation & Debate",
    roleTag: "Floor & Diplomacy",
    summary:
      "Training sessions, mock councils, intercollegiate representation, and delegate mentorship.",
    motif: "debate",
  },
  {
    index: "02",
    shortNum: "II",
    name: "Editing & Designing",
    shortName: "Editing & Design",
    roleTag: "Visual Identity",
    summary: "Posters, illustrations, banners, event creatives, and video storytelling.",
    motif: "design",
  },
  {
    index: "03",
    shortNum: "III",
    name: "Photography & Videography",
    shortName: "Photo & Video",
    roleTag: "Field Archive",
    summary: "Event photo/video coverage, highlight reels, and society visual archives.",
    motif: "camera",
  },
  {
    index: "04",
    shortNum: "IV",
    name: "Documentation & Content Writing",
    shortName: "Documentation",
    roleTag: "Editorial Desk",
    summary: "Letters, event reports, editorial essays, and official communications.",
    motif: "editorial",
  },
  {
    index: "05",
    shortNum: "V",
    name: "Technical Team",
    shortName: "Technical Team",
    roleTag: "Digital Systems",
    summary: "Maintaining and building society websites, archives, and technical tools.",
    motif: "tech",
  },
  {
    index: "06",
    shortNum: "VI",
    name: "Social Media Management",
    shortName: "Social Media",
    roleTag: "Public Voice",
    summary: "Outreach strategy, partnerships, and digital community engagement.",
    motif: "social",
  },
];

export const IMPACT_HIGHLIGHTS: ImpactHighlight[] = [
  {
    value: "10,587",
    displayLines: ["10,587", "ECO BAGS", "CRAFTED"],
    unit: "newspaper bags crafted",
    context:
      "with 2,086 students joining Plastic-Free Kadalekayi Parishe in December 2026.",
    accentLabel: "Zero-Waste Drive",
  },
  {
    value: "150+",
    displayLines: ["150+", "DELEGATES", "CONVENED"],
    unit: "delegates convened",
    context:
      "across UNSC, UNHRC, DISEC, Lok Sabha, UNODC, and International Press at RNSMUN'26.",
    accentLabel: "Flagship Summit",
  },
  {
    value: "170+",
    displayLines: ["170+", "STUDENTS", "15+ COLLEGES"],
    unit: "intercollegiate quizzers",
    context:
      "competing across geopolitics, history, and global affairs at Atlas & Qlue.",
    accentLabel: "Atlas & Qlue",
  },
  {
    value: "60+",
    displayLines: ["60+", "ACTIVE", "MEMBERS"],
    unit: "active student diplomats",
    context:
      "collaborating across 6 specialized wings and 10+ hosted events since 2023.",
    accentLabel: "Secretariat",
  },
];

export const RESOURCES_LIST: ResourceItem[] = [
  {
    id: "res-brochure",
    index: "01",
    badge: "Conference Dossier",
    title: "RNSMUN'26 Conference Brochure",
    subtitle:
      "Official conference schedule, six committee mandates, executive board structure, and award criteria.",
    href: "https://mun-gold.vercel.app/assets/brochure/RNS%20MUN%202026-%20ConferenceBrochure.pdf",
    label: "Open PDF Brochure",
    image: "/photos/drive/rnsmun-09.webp",
    imageAlt: "RNSMUN 2026 stage awards and closing ceremony",
    status: "Available",
  },
  {
    id: "res-rnsmun",
    index: "02",
    badge: "Flagship Archive",
    title: "RNSMUN'26 Official Conference Microsite",
    subtitle:
      "Complete showcase of committees, agendas, venue schedule, and ₹1L+ prize pool details from our flagship edition.",
    href: "https://mun-gold.vercel.app/",
    label: "Visit mun-gold.vercel.app",
    image: "/photos/drive/rnsmun-01.webp",
    imageAlt: "RNSMUN 2026 committee chamber in session",
    status: "Available",
  },
  {
    id: "res-parishe",
    index: "03",
    badge: "Civic Impact Record",
    title: "Plastic-Free Kadalekayi Parishe 2026 Report",
    subtitle:
      "Field impact record of 2,086 participants and 10,587 handcrafted newspaper bags with RNSIT Climate Cell & Zero Waste Collective.",
    href: "https://mun-plasticfree.vercel.app/",
    label: "Visit mun-plasticfree.vercel.app",
    image: "/photos/drive/kadlekayi-parishe-12.webp",
    imageAlt: "Plastic-Free Kadalekayi Parishe volunteers celebrating zero waste",
    status: "Available",
  },
  {
    id: "res-rop",
    index: "04",
    badge: "Delegate Compendium",
    title: "Rules of Procedure & Resolution Templates",
    subtitle:
      "Parliamentary points, motions, position paper frameworks, and draft resolution clause templates compiled by the Delegation & Debate Team.",
    label: "Being compiled by Secretariat",
    image: "/photos/nexus-2.webp",
    imageAlt: "Delegates raising country placards during committee debate",
    status: "Coming Soon",
  },
];

export const GALLERY_PLATES: GalleryPlate[] = [
  { id: "d37", image: "/photos/drive/kadlekayi-parishe-12.webp", imageAlt: "Kadalekayi Parishe 2026 team group photo with event frame", eventTag: "Kadalekayi Parishe", aspect: "classic" },
  { id: "d38", image: "/photos/drive/kadlekayi-parishe-11.webp", imageAlt: "Kadalekayi Parishe 2026 paper bag submission desk", eventTag: "Kadalekayi Parishe", aspect: "classic" },
  { id: "d01", image: "/photos/drive/rnsmun-01.webp", imageAlt: "RNSMUN 2026 conference committee session", eventTag: "RNSMUN'26", aspect: "wide" },
  { id: "d02", image: "/photos/drive/nexus-01.webp", imageAlt: "Nexus IntraMUN delegates debating", eventTag: "Nexus", aspect: "classic" },
  { id: "d03", image: "/photos/drive/kadlekayi-parishe-01.webp", imageAlt: "Kadalekayi Parishe volunteers folding newspaper bags", eventTag: "Kadalekayi Parishe", aspect: "classic" },
  { id: "d04", image: "/photos/drive/first-meeting-01.webp", imageAlt: "First general meeting of RNSIT MUN Society", eventTag: "General Assembly", aspect: "wide" },
  { id: "d05", image: "/photos/drive/rnsmun-02.webp", imageAlt: "RNSMUN 2026 delegate opening speeches", eventTag: "RNSMUN'26", aspect: "wide" },
  { id: "d06", image: "/photos/drive/kadlekayi-parishe-02.webp", imageAlt: "Volunteers crafting eco-friendly newspaper bags", eventTag: "Kadalekayi Parishe", aspect: "portrait" },
  { id: "d07", image: "/photos/drive/nexus-02.webp", imageAlt: "Nexus committee voting and placards", eventTag: "Nexus", aspect: "classic" },
  { id: "d08", image: "/photos/drive/stormwater-audits-01.webp", imageAlt: "Campus stormwater audit initiative", eventTag: "Civic Outreach", aspect: "wide" },
  { id: "d09", image: "/photos/drive/rnsmun-03.webp", imageAlt: "RNSMUN 2026 delegate discourse at podium", eventTag: "RNSMUN'26", aspect: "classic" },
  { id: "d10", image: "/photos/drive/kadlekayi-parishe-03.webp", imageAlt: "Students preparing eco bags for Basavanagudi fair", eventTag: "Kadalekayi Parishe", aspect: "portrait" },
  { id: "d11", image: "/photos/drive/nexus-03.webp", imageAlt: "Nexus committee caucus debate", eventTag: "Nexus", aspect: "classic" },
  { id: "d12", image: "/photos/drive/rnsmun-04.webp", imageAlt: "RNSMUN 2026 chief guest felicitation on stage", eventTag: "RNSMUN'26", aspect: "wide" },
  { id: "d13", image: "/photos/drive/first-meeting-02.webp", imageAlt: "RNSIT MUN Society cohort orientation", eventTag: "General Assembly", aspect: "classic" },
  { id: "d14", image: "/photos/drive/kadlekayi-parishe-04.webp", imageAlt: "Zero-waste community booth at RNSIT", eventTag: "Kadalekayi Parishe", aspect: "classic" },
  { id: "d15", image: "/photos/drive/rnsmun-05.webp", imageAlt: "RNSMUN 2026 moderated caucus floor", eventTag: "RNSMUN'26", aspect: "wide" },
  { id: "d16", image: "/photos/drive/nexus-04.webp", imageAlt: "Nexus organizing committee and chairs", eventTag: "Nexus", aspect: "classic" },
  { id: "d17", image: "/photos/drive/kadlekayi-parishe-05.webp", imageAlt: "Paper bag drive student participation", eventTag: "Kadalekayi Parishe", aspect: "classic" },
  { id: "d18", image: "/photos/drive/rnsmun-06.webp", imageAlt: "RNSMUN 2026 executive board presiding", eventTag: "RNSMUN'26", aspect: "wide" },
  { id: "d19", image: "/photos/drive/stormwater-audits-02.webp", imageAlt: "Students inspecting campus drainage systems", eventTag: "Civic Outreach", aspect: "classic" },
  { id: "d20", image: "/photos/drive/nexus-05.webp", imageAlt: "Nexus delegates drafting working papers", eventTag: "Nexus", aspect: "classic" },
  { id: "d21", image: "/photos/drive/rnsmun-07.webp", imageAlt: "RNSMUN 2026 international press desk", eventTag: "RNSMUN'26", aspect: "wide" },
  { id: "d22", image: "/photos/drive/kadlekayi-parishe-06.webp", imageAlt: "Kadalekayi Parishe zero-waste awareness volunteers", eventTag: "Kadalekayi Parishe", aspect: "classic" },
  { id: "d23", image: "/photos/drive/first-meeting-03.webp", imageAlt: "RNSIT MUNSoc member orientation workshop", eventTag: "General Assembly", aspect: "wide" },
  { id: "d24", image: "/photos/drive/rnsmun-08.webp", imageAlt: "RNSMUN 2026 assembly speeches", eventTag: "RNSMUN'26", aspect: "classic" },
  { id: "d25", image: "/photos/drive/kadlekayi-parishe-07.webp", imageAlt: "Bag distribution at Basavanagudi groundnut fair", eventTag: "Kadalekayi Parishe", aspect: "classic" },
  { id: "d26", image: "/photos/drive/nexus-06.webp", imageAlt: "Nexus committee closing session", eventTag: "Nexus", aspect: "classic" },
  { id: "d27", image: "/photos/drive/rnsmun-09.webp", imageAlt: "RNSMUN 2026 closing ceremony awards", eventTag: "RNSMUN'26", aspect: "wide" },
  { id: "d28", image: "/photos/drive/kadlekayi-parishe-08.webp", imageAlt: "Plastic-Free Kadalekayi Parishe volunteers in action", eventTag: "Kadalekayi Parishe", aspect: "classic" },
  { id: "d29", image: "/photos/drive/rnsmun-10.webp", imageAlt: "RNSMUN 2026 delegates receiving best delegate awards", eventTag: "RNSMUN'26", aspect: "classic" },
  { id: "d30", image: "/photos/drive/nexus-07.webp", imageAlt: "Nexus delegates group photograph", eventTag: "Nexus", aspect: "wide" },
  { id: "d31", image: "/photos/drive/kadlekayi-parishe-09.webp", imageAlt: "Plastic-Free Kadalekayi Parishe volunteers group", eventTag: "Kadalekayi Parishe", aspect: "classic" },
  { id: "d32", image: "/photos/drive/rnsmun-11.webp", imageAlt: "RNSMUN 2026 plenary hall full house", eventTag: "RNSMUN'26", aspect: "wide" },
  { id: "d33", image: "/photos/drive/first-meeting-04.webp", imageAlt: "RNSIT MUNSoc founding general meeting", eventTag: "General Assembly", aspect: "classic" },
  { id: "d34", image: "/photos/drive/kadlekayi-parishe-10.webp", imageAlt: "Stacks of handcrafted newspaper bags ready for distribution", eventTag: "Kadalekayi Parishe", aspect: "classic" },
  { id: "d35", image: "/photos/drive/rnsmun-12.webp", imageAlt: "RNSMUN 2026 organizing committee celebration", eventTag: "RNSMUN 2026", aspect: "wide" },
  { id: "d36", image: "/photos/drive/rnsmun-13.webp", imageAlt: "RNSMUN 2026 secretariat and organizing team", eventTag: "RNSMUN 2026", aspect: "wide" },
  { id: "e-in-01", image: "/photos/events/inauguration/01.webp", imageAlt: "Founding RNSIT MUNSOC inauguration ceremony group photograph", eventTag: "Inauguration", aspect: "wide" },
  { id: "e-in-02", image: "/photos/events/inauguration/02.webp", imageAlt: "Founding RNSIT MUNSOC crest presentation at inauguration", eventTag: "Inauguration", aspect: "wide" },
  { id: "e-in-03", image: "/photos/events/inauguration/03.webp", imageAlt: "Packed seminar hall during RNSIT MUNSOC inauguration", eventTag: "Inauguration", aspect: "wide" },
  { id: "e-in-04", image: "/photos/events/inauguration/04.webp", imageAlt: "Distinguished faculty patrons at RNSIT MUNSOC inauguration", eventTag: "Inauguration", aspect: "wide" },
  { id: "e-a24-01", image: "/photos/events/atlas-2024/01.webp", imageAlt: "Atlas 1.0 finalists and organizing team on stage", eventTag: "Atlas 1.0", aspect: "wide" },
  { id: "e-a24-02", image: "/photos/events/atlas-2024/02.webp", imageAlt: "Quizzers competing inside RNSIT auditorium at Atlas 1.0", eventTag: "Atlas 1.0", aspect: "classic" },
  { id: "e-a24-03", image: "/photos/events/atlas-2024/03.webp", imageAlt: "Full auditorium wide view during Atlas 1.0", eventTag: "Atlas 1.0", aspect: "classic" },
  { id: "e-a24-04", image: "/photos/events/atlas-2024/04.webp", imageAlt: "Atlas 1.0 winners receiving honors on stage", eventTag: "Atlas 1.0", aspect: "wide" },
  { id: "e-a25-01", image: "/photos/events/atlas-2025/01.webp", imageAlt: "Atlas 2.0 organizing team and faculty before the stage banner", eventTag: "Atlas 2.0", aspect: "classic" },
  { id: "e-a25-02", image: "/photos/events/atlas-2025/02.webp", imageAlt: "Atlas 2.0 quizmaster presenting stage question", eventTag: "Atlas 2.0", aspect: "classic" },
  { id: "e-a25-03", image: "/photos/events/atlas-2025/03.webp", imageAlt: "Packed RNSIT auditorium during Atlas 2.0", eventTag: "Atlas 2.0", aspect: "classic" },
  { id: "e-a25-04", image: "/photos/events/atlas-2025/04.webp", imageAlt: "Collegiate teams deliberating during Atlas 2.0", eventTag: "Atlas 2.0", aspect: "classic" },
  { id: "e-a25-05", image: "/photos/events/atlas-2025/05.webp", imageAlt: "Atlas 2.0 qualifying round answer sheet", eventTag: "Atlas 2.0", aspect: "classic" },
  { id: "e-a25-06", image: "/photos/events/atlas-2025/06.webp", imageAlt: "Atlas 2.0 evaluation desk scoring qualifying sheets", eventTag: "Atlas 2.0", aspect: "classic" },
  { id: "e-a25-07", image: "/photos/events/atlas-2025/07.webp", imageAlt: "Atlas 2.0 stage answer reveal", eventTag: "Atlas 2.0", aspect: "classic" },
  { id: "e-a25-08", image: "/photos/events/atlas-2025/08.webp", imageAlt: "Interactive audience round at Atlas 2.0", eventTag: "Atlas 2.0", aspect: "classic" },
  { id: "e-a25-09", image: "/photos/events/atlas-2025/09.webp", imageAlt: "Atlas 2.0 winners holding certificates on stage", eventTag: "Atlas 2.0", aspect: "classic" },
  { id: "e-n24-01", image: "/photos/events/nexus-2024/01.webp", imageAlt: "Nexus 1.0 delegates in active committee consultation", eventTag: "Nexus 1.0", aspect: "classic" },
  { id: "e-n24-02", image: "/photos/events/nexus-2024/02.webp", imageAlt: "Nexus 1.0 delegate addressing the council", eventTag: "Nexus 1.0", aspect: "classic" },
  { id: "e-n24-03", image: "/photos/events/nexus-2024/03.webp", imageAlt: "Nexus 1.0 diplomatic exchange on the floor", eventTag: "Nexus 1.0", aspect: "classic" },
  { id: "e-n24-04", image: "/photos/events/nexus-2024/04.webp", imageAlt: "Nexus 1.0 Executive Board presiding at dais", eventTag: "Nexus 1.0", aspect: "classic" },
  { id: "e-n24-05", image: "/photos/events/nexus-2024/05.webp", imageAlt: "Nexus 1.0 delegates raising hands for moderated caucus", eventTag: "Nexus 1.0", aspect: "classic" },
  { id: "e-n24-06", image: "/photos/events/nexus-2024/06.webp", imageAlt: "Nexus 1.0 organizing cohort outdoors", eventTag: "Nexus 1.0", aspect: "wide" },
  { id: "e-n24-07", image: "/photos/events/nexus-2024/07.webp", imageAlt: "Nexus 1.0 committee debate session", eventTag: "Nexus 1.0", aspect: "wide" },
  { id: "e-n24-08", image: "/photos/events/nexus-2024/08.webp", imageAlt: "Nexus 1.0 council proceedings and notes", eventTag: "Nexus 1.0", aspect: "wide" },
  { id: "e-n24-09", image: "/photos/events/nexus-2024/09.webp", imageAlt: "Nexus 1.0 delegates preparing opening speeches", eventTag: "Nexus 1.0", aspect: "classic" },
  { id: "e-n25-01", image: "/photos/events/nexus-2025/01.webp", imageAlt: "Nexus 2.0 delegates engaged in committee chamber", eventTag: "Nexus 2.0", aspect: "wide" },
  { id: "e-n25-02", image: "/photos/events/nexus-2025/02.webp", imageAlt: "Nexus 2.0 Executive Board moderating session", eventTag: "Nexus 2.0", aspect: "classic" },
  { id: "e-n25-03", image: "/photos/events/nexus-2025/03.webp", imageAlt: "Nexus 2.0 delegate cohort at RNSIT campus", eventTag: "Nexus 2.0", aspect: "classic" },
  { id: "e-n25-04", image: "/photos/events/nexus-2025/04.webp", imageAlt: "Nexus 2.0 award recipients with certificates", eventTag: "Nexus 2.0", aspect: "wide" },
  { id: "e-n25-05", image: "/photos/events/nexus-2025/05.webp", imageAlt: "Nexus 2.0 delegates raising country placards", eventTag: "Nexus 2.0", aspect: "classic" },
  { id: "e-ped-01", image: "/photos/events/pedaluru/01.webp", imageAlt: "Pedaluru cycling and active mobility showcase at RNSIT", eventTag: "Pedaluru", aspect: "classic" },
];
