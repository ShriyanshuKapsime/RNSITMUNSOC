export type BookPageBlock =
  | {
      kind: "intro";
      eyebrow?: string;
      heading: string;
      lead: string;
      body?: string;
      footnote?: string;
    }
  | {
      kind: "cards";
      eyebrow?: string;
      heading: string;
      intro?: string;
      columns?: 1 | 2;
      items: ReadonlyArray<{
        title: string;
        body: string;
        accent?: "bordeaux" | "slate" | "neutral";
      }>;
    }
  | {
      kind: "flow-diagram";
      eyebrow?: string;
      heading: string;
      steps: readonly string[];
      branches: ReadonlyArray<{
        title: string;
        items: readonly string[];
      }>;
    }
  | {
      kind: "motion-flow";
      eyebrow?: string;
      heading: string;
      intro: string;
      motions: ReadonlyArray<{ title: string; body: string }>;
      sequence: readonly string[];
    }
  | {
      kind: "comparison";
      eyebrow?: string;
      heading: string;
      intro?: string;
      leftTitle: string;
      leftPoints: readonly string[];
      rightTitle: string;
      rightPoints: readonly string[];
    }
  | {
      kind: "verbatim";
      eyebrow?: string;
      heading: string;
      intro: string;
      templates: ReadonlyArray<{ label: string; quote: string }>;
    }
  | {
      kind: "resolution-sample";
      eyebrow?: string;
      heading: string;
      preambs: ReadonlyArray<{ verb: string; text: string }>;
      operatives: ReadonlyArray<{ num: string; verb: string; text: string }>;
    }
  | {
      kind: "voting";
      eyebrow?: string;
      heading: string;
      rules: ReadonlyArray<{ title: string; body: string }>;
      rollCallOptions: readonly string[];
    }
  | {
      kind: "takeaway";
      eyebrow?: string;
      heading: string;
      quote: string;
      body: string;
      motto: string;
    }
  | {
      kind: "toc";
      heading: string;
      items: ReadonlyArray<{
        tabLabel: string;
        title: string;
        subtitle: string;
        targetSpread: number;
        tone: "bordeaux" | "slate" | "mauve" | "ink";
      }>;
    }
  | {
      kind: "download-sheet";
      heading: string;
      subtitle: string;
      fileLabel: string;
      pdfUrl: string;
      fileName: string;
      highlights: readonly string[];
      nextBookId?: string;
      nextBookTitle?: string;
    };

export interface BookPageData {
  pageNumber: string;
  block: BookPageBlock;
}

export interface BookSpreadData {
  id: string;
  tabLabel: string;
  left: BookPageData;
  right: BookPageData;
}

export interface ResourceBook {
  id: string;
  volumeRoman: string;
  volumeLabel: string;
  shortTitle: string;
  coverTitle: string;
  coverSubtitle: string;
  coverTagline: string;
  pageRangeLabel: string;
  pdfUrl: string;
  pdfFileName: string;
  coverBg: string;
  coverAccent: string;
  coverInk: string;
  motif: "gavel" | "compass" | "quill" | "globe";
  spreads: readonly BookSpreadData[];
}

export const COMPLETE_COMPENDIUM_PDF = {
  title: "Complete Rules of Procedure Compendium",
  subtitle: "All four official RNSIT MUNSOC volumes combined in one 27 page handbook",
  pdfUrl: "/resources/RNSIT-MUNSOC-Complete-RoP-Compendium.pdf",
  fileName: "RNSIT-MUNSOC-Complete-RoP-Compendium.pdf",
} as const;

export const RESOURCE_BOOKS: readonly ResourceBook[] = [
  /* ======================================================================= */
  /* VOLUME I: FOUNDATIONS & COMMITTEE STRUCTURE                             */
  /* ======================================================================= */
  {
    id: "vol-1-foundations",
    volumeRoman: "I",
    volumeLabel: "Volume I",
    shortTitle: "Foundations",
    coverTitle: "Model United Nations",
    coverSubtitle: "Foundations and Committee Structure",
    coverTagline: "Debate. Diplomacy. Discussion.",
    pageRangeLabel: "Pages 01 to 03",
    pdfUrl: "/resources/RNSIT-MUNSOC-Vol-1-Foundations-and-Structure.pdf",
    pdfFileName: "RNSIT-MUNSOC-Vol-1-Foundations-and-Structure.pdf",
    coverBg: "#4E0B0C",
    coverAccent: "#C8D5DE",
    coverInk: "#F1EDE4",
    motif: "gavel",
    spreads: [
      {
        id: "v1-toc",
        tabLabel: "Contents",
        left: {
          pageNumber: "01",
          block: {
            kind: "intro",
            eyebrow: "Rules of Procedure",
            heading: "Debate, Diplomacy, Discussion",
            lead: "Model United Nations brings students together as diplomats representing nations across real global agendas.",
            body: "This opening volume introduces how committee allotments work, how collaborative problem solving unfolds inside a chamber, and the distinct responsibilities of delegates and the Executive Board.",
            footnote: "RNSIT MUNSOC Official Handbook Series",
          },
        },
        right: {
          pageNumber: "02",
          block: {
            kind: "toc",
            heading: "Inside Volume I",
            items: [
              {
                tabLabel: "01",
                title: "How Does a MUN Work",
                subtitle: "Delegate allotment, committee process, and a live UNHRC example",
                targetSpread: 1,
                tone: "bordeaux",
              },
              {
                tabLabel: "02",
                title: "Committee Structure",
                subtitle: "Roles of Delegates, Chairperson, Vice Chair, and Moderator",
                targetSpread: 1,
                tone: "slate",
              },
              {
                tabLabel: "03",
                title: "Download Official PDF",
                subtitle: "Save Volume I or the complete 27 page RoP compendium",
                targetSpread: 2,
                tone: "mauve",
              },
            ],
          },
        },
      },
      {
        id: "v1-structure",
        tabLabel: "Structure",
        left: {
          pageNumber: "03",
          block: {
            kind: "cards",
            eyebrow: "Orientation",
            heading: "How Does a MUN Work",
            columns: 1,
            items: [
              {
                title: "Delegate Allotment",
                body: "You are allotted a country, a committee, and an agenda. Your responsibility is to represent that country's policies and national interests throughout every debate and negotiation.",
                accent: "bordeaux",
              },
              {
                title: "Committee Process",
                body: "Committees deliberate the assigned agenda through formal speeches, caucuses, and lobbying to craft collaborative, actionable solutions.",
                accent: "slate",
              },
              {
                title: "Worked Example",
                body: "Country: India | Committee: UNHRC | Agenda: Protection of Refugee Rights.",
                accent: "neutral",
              },
            ],
          },
        },
        right: {
          pageNumber: "04",
          block: {
            kind: "cards",
            eyebrow: "Chamber Roles",
            heading: "Committee Structure",
            columns: 2,
            items: [
              {
                title: "Delegates",
                body: "Represent their assigned nations by debating, negotiating, and drafting resolutions aligned with foreign policy.",
                accent: "bordeaux",
              },
              {
                title: "Chairperson",
                body: "Leads the committee, maintains parliamentary order, recognizes speakers, rules on points, and enforces procedure.",
                accent: "slate",
              },
              {
                title: "Vice Chair",
                body: "Supports the Chairperson, guides debate sessions, and assists in managing committee flow and delegate queries.",
                accent: "slate",
              },
              {
                title: "Moderator",
                body: "Records proceedings, manages documentation, tracks the speakers' list, and handles administrative duties.",
                accent: "bordeaux",
              },
            ],
          },
        },
      },
      {
        id: "v1-download",
        tabLabel: "Download",
        left: {
          pageNumber: "05",
          block: {
            kind: "takeaway",
            eyebrow: "Volume I Complete",
            heading: "Step Onto the Floor",
            quote: "Every great delegate begins by understanding the chamber, the mandate, and the country they serve.",
            body: "Continue directly into Volume II to master Roll Call, formal and informal debate, verbatim motions, procedural points, and the Right of Reply.",
            motto: "FOUNDATIONS OF DIPLOMACY",
          },
        },
        right: {
          pageNumber: "06",
          block: {
            kind: "download-sheet",
            heading: "Download Volume I",
            subtitle: "Keep the official RNSIT MUNSOC Foundations and Committee Structure PDF for offline conference prep.",
            fileLabel: "Official PDF Handbook (3 Slides)",
            pdfUrl: "/resources/RNSIT-MUNSOC-Vol-1-Foundations-and-Structure.pdf",
            fileName: "RNSIT-MUNSOC-Vol-1-Foundations-and-Structure.pdf",
            highlights: [
              "How delegate allotment and committee mandates operate",
              "Executive Board and Delegate role breakdown",
              "Print ready reference for first time delegates",
            ],
            nextBookId: "vol-2-procedure",
            nextBookTitle: "Open Volume II: Flow of Debate",
          },
        },
      },
    ],
  },

  /* ======================================================================= */
  /* VOLUME II: FLOW OF DEBATE, MOTIONS, POINTS & RIGHTS                     */
  /* ======================================================================= */
  {
    id: "vol-2-procedure",
    volumeRoman: "II",
    volumeLabel: "Volume II",
    shortTitle: "Procedure",
    coverTitle: "Flow of Debate",
    coverSubtitle: "Motions, Caucuses, Points and Rights",
    coverTagline: "Procedure is power in MUN.",
    pageRangeLabel: "Pages 04 to 16",
    pdfUrl: "/resources/RNSIT-MUNSOC-Vol-2-Debate-Motions-and-Points.pdf",
    pdfFileName: "RNSIT-MUNSOC-Vol-2-Debate-Motions-and-Points.pdf",
    coverBg: "#274357",
    coverAccent: "#E6DFD1",
    coverInk: "#F1EDE4",
    motif: "compass",
    spreads: [
      {
        id: "v2-toc",
        tabLabel: "Contents",
        left: {
          pageNumber: "01",
          block: {
            kind: "intro",
            eyebrow: "Volume II",
            heading: "Mastering the Chamber Floor",
            lead: "Knowing when and how to raise motions, yield speaking time, and invoke procedural points gives you strategic control over debate.",
            body: "This volume covers the full progression of a committee session: Roll Call attendance, formal and informal debate modes, GSL yields, moderated and unmoderated caucuses, exact motion verbatim, and the boundary between a Point of Order and a Right of Reply.",
            footnote: "Procedure is power in MUN",
          },
        },
        right: {
          pageNumber: "02",
          block: {
            kind: "toc",
            heading: "Inside Volume II",
            items: [
              {
                tabLabel: "01",
                title: "Flow of Debate and Roll Call",
                subtitle: "Session sequence, Present vs Present and Voting",
                targetSpread: 1,
                tone: "slate",
              },
              {
                tabLabel: "02",
                title: "Motions and Debate Modes",
                subtitle: "Motion sequence and Formal vs Informal Debate",
                targetSpread: 2,
                tone: "bordeaux",
              },
              {
                tabLabel: "03",
                title: "GSL, Yields and Caucuses",
                subtitle: "General Speakers' List, yielding time, Mod vs Unmod",
                targetSpread: 3,
                tone: "mauve",
              },
              {
                tabLabel: "04",
                title: "Verbatim and Procedural Points",
                subtitle: "Exact floor phrases, Points, and Point of Order types",
                targetSpread: 4,
                tone: "ink",
              },
              {
                tabLabel: "05",
                title: "Right of Reply and PDF",
                subtitle: "When to invoke Right of Reply and download Volume II",
                targetSpread: 5,
                tone: "slate",
              },
            ],
          },
        },
      },
      {
        id: "v2-flow-rollcall",
        tabLabel: "Flow",
        left: {
          pageNumber: "03",
          block: {
            kind: "flow-diagram",
            eyebrow: "Committee Progression",
            heading: "Flow of Debate",
            steps: ["Roll Call", "Setting the Agenda", "Debate"],
            branches: [
              {
                title: "Formal Debate",
                items: ["GSLs", "PSLs (only in Crisis)", "SSLs (only in Crisis)"],
              },
              {
                title: "Informal Debate",
                items: ["Moderated Caucus", "Unmoderated Caucus", "Round Robins"],
              },
            ],
          },
        },
        right: {
          pageNumber: "04",
          block: {
            kind: "cards",
            eyebrow: "Attendance Status",
            heading: "Roll Call and Attendance",
            columns: 1,
            items: [
              {
                title: "Present",
                body: "Declaring Present during Roll Call means you retain the option to abstain during substantive voting on draft resolutions. This offers flexibility when your country's position may evolve.",
                accent: "slate",
              },
              {
                title: "Present and Voting",
                body: "Declaring Present and Voting commits you to vote either Yes or No on all substantive matters without abstaining. Choose this when your nation holds a clear, definitive stance on the agenda.",
                accent: "bordeaux",
              },
            ],
          },
        },
      },
      {
        id: "v2-motions-modes",
        tabLabel: "Motions",
        left: {
          pageNumber: "05",
          block: {
            kind: "motion-flow",
            eyebrow: "Procedural Control",
            heading: "Motions and Motion Flow",
            intro: "Every motion must be seconded (or opposed, per committee rules) before the Chair puts it to a procedural vote.",
            motions: [
              {
                title: "Open GSL",
                body: "Opens main formal debate where delegates deliver broad policy speeches.",
              },
              {
                title: "Moderated Caucus",
                body: "Structured debate on a focused sub topic with set speaking times.",
              },
              {
                title: "Unmoderated Caucus",
                body: "Free floor movement for lobbying, bloc formation, and drafting.",
              },
              {
                title: "Set Agenda",
                body: "Establishes the order of agenda items or pauses the session.",
              },
            ],
            sequence: [
              "Raise placard",
              "Chair recognition",
              "State motion clearly",
              "Seconds and oppositions",
              "Voting by committee",
            ],
          },
        },
        right: {
          pageNumber: "06",
          block: {
            kind: "comparison",
            eyebrow: "Two Modes of Chamber Time",
            heading: "Formal vs Informal Debate",
            intro: "Committee time splits between two distinct modes, and recognizing which mode you are in changes how you engage.",
            leftTitle: "Formal Debate",
            leftPoints: [
              "Governed by strict Rules of Procedure with no cross talk",
              "Delegates speak only when recognized by the Chair",
              "Conducted through the General Speakers' List (GSL)",
              "Official and on record with tracked minutes and time",
              "Establishes national policy positions on the floor",
            ],
            rightTitle: "Informal Debate",
            rightPoints: [
              "Takes the form of moderated or unmoderated caucuses",
              "Fluid delegate to delegate negotiation and persuasion",
              "Primary space for bloc formation and resolution drafting",
              "Less rigid than formal GSL record keeping",
              "Where real lobbying and alliance building happen",
            ],
          },
        },
      },
      {
        id: "v2-gsl-caucus",
        tabLabel: "Caucuses",
        left: {
          pageNumber: "07",
          block: {
            kind: "cards",
            eyebrow: "Formal Backbone",
            heading: "General Speakers' List and Yields",
            intro: "The GSL runs throughout the conference unless closed. Identify root causes and affected populations, then yield any remaining seconds strategically:",
            columns: 2,
            items: [
              {
                title: "Yield to Delegate",
                body: "Pass remaining time to an ally to amplify bloc messaging and coalitions.",
                accent: "bordeaux",
              },
              {
                title: "Yield to Chair",
                body: "Return remaining seconds neutrally once your point is cleanly delivered.",
                accent: "slate",
              },
              {
                title: "Yield to POIs",
                body: "Open the floor to brief questions, demonstrating command and openness.",
                accent: "slate",
              },
              {
                title: "Yield to Comments",
                body: "Invite brief responses on your speech to spark active engagement.",
                accent: "bordeaux",
              },
            ],
          },
        },
        right: {
          pageNumber: "08",
          block: {
            kind: "comparison",
            eyebrow: "Caucus Strategy",
            heading: "Moderated vs Unmoderated Caucus",
            leftTitle: "Moderated Caucus (Mod)",
            leftPoints: [
              "Structured discussion focused on one specific sub topic",
              "Motion must state topic, total duration, and speaker time",
              "Chair calls speakers in order within strict time limits",
              "Ideal for building consensus and showcasing expertise",
            ],
            rightTitle: "Unmoderated Caucus (Unmod)",
            rightPoints: [
              "Delegates leave seats to move freely across the chamber",
              "Core arena for networking, lobbying, and negotiating",
              "Form coalitions with allies and bridge opposing blocs",
              "Draft working papers and refine resolution clauses",
            ],
          },
        },
      },
      {
        id: "v2-verbatim-points",
        tabLabel: "Points",
        left: {
          pageNumber: "09",
          block: {
            kind: "verbatim",
            eyebrow: "Exact Floor Language",
            heading: "Verbatim of Motions",
            intro: "Raise your placard, wait to be recognized by the Chair, and state your motion verbatim:",
            templates: [
              {
                label: "Opening the GSL",
                quote: "The Delegate of X would like to raise a motion to open the General Speakers' List, allocating Y seconds per speaker.",
              },
              {
                label: "Moderated Caucus",
                quote: "The Delegate of X would like to suspend formal debate and move into a Moderated Caucus on the topic ABC, allocating a total time of Y minutes with Z seconds per speaker.",
              },
              {
                label: "Unmoderated Caucus",
                quote: "The Delegate of X would like to suspend formal debate and move into an Unmoderated Caucus of a total time period of Y minutes.",
              },
              {
                label: "Extending a Caucus",
                quote: "The Delegate of X would like to extend the moderated or unmoderated caucus by Y minutes.",
              },
              {
                label: "Setting the Agenda",
                quote: "The Delegate of X would like to set the agenda for the committee as Y.",
              },
              {
                label: "Roll Call",
                quote: "The Delegate of X would like to begin with Roll Call.",
              },
            ],
          },
        },
        right: {
          pageNumber: "10",
          block: {
            kind: "cards",
            eyebrow: "Points and Order",
            heading: "Points and Types of Point of Order",
            intro: "Procedural tools protect accuracy, clarity, and comfort. Contentions may also be raised if the EB rules incorrectly on a Point of Order.",
            columns: 2,
            items: [
              {
                title: "Point of Order",
                body: "Corrects factual inaccuracies (e.g. objectively false statements), logical fallacies (rarely accepted as subjective), or procedural errors on the EB.",
                accent: "bordeaux",
              },
              {
                title: "Point of Inquiry",
                body: "Ask the Chair directly for clarification on parliamentary rules or procedure.",
                accent: "slate",
              },
              {
                title: "Personal Privilege",
                body: "Address physical discomfort such as audibility, microphone volume, or room temperature.",
                accent: "slate",
              },
              {
                title: "Point of Information",
                body: "Pose a direct question to a delegate immediately following their formal speech.",
                accent: "bordeaux",
              },
            ],
          },
        },
      },
      {
        id: "v2-ror-download",
        tabLabel: "Reply & PDF",
        left: {
          pageNumber: "11",
          block: {
            kind: "comparison",
            eyebrow: "Defending National Dignity",
            heading: "Point of Order vs Right of Reply",
            intro: "Only the affected delegate may request a Right of Reply, granted at the Chair's discretion for a short, controlled response.",
            leftTitle: "When Right of Reply Applies",
            leftPoints: [
              "Derogatory or insulting remark against your nation, head of state, or delegate personally",
              "Offending remark unmistakably identifies your delegation",
              "Crosses beyond policy criticism into national or sovereign insult",
              "Not for policy disagreement or blunt foreign policy criticism",
            ],
            rightTitle: "Point of Order Instead",
            rightPoints: [
              "Used for procedural violations or objective factual errors",
              "Any delegate in committee may raise it regardless of nation",
              "Corrects false data or rule lapses without escalating hostility",
              "Right of Reply defends sovereignty; Point of Order defends accuracy",
            ],
          },
        },
        right: {
          pageNumber: "12",
          block: {
            kind: "download-sheet",
            heading: "Download Volume II",
            subtitle: "Download the complete 13 slide Rules of Procedure, Motions, Points and Rights handbook.",
            fileLabel: "Official PDF Handbook (13 Slides)",
            pdfUrl: "/resources/RNSIT-MUNSOC-Vol-2-Debate-Motions-and-Points.pdf",
            fileName: "RNSIT-MUNSOC-Vol-2-Debate-Motions-and-Points.pdf",
            highlights: [
              "Complete Flow of Debate and Motion Flow diagrams",
              "All six spoken Verbatim Motion templates",
              "Point of Order, Contentions, and Right of Reply rules",
            ],
            nextBookId: "vol-3-documentation",
            nextBookTitle: "Open Volume III: Documentation & Voting",
          },
        },
      },
    ],
  },

  /* ======================================================================= */
  /* VOLUME III: DOCUMENTATION, AMENDMENTS & VOTING                          */
  /* ======================================================================= */
  {
    id: "vol-3-documentation",
    volumeRoman: "III",
    volumeLabel: "Volume III",
    shortTitle: "Documentation",
    coverTitle: "Resolutions & Voting",
    coverSubtitle: "Documentation, Amendments and Ballots",
    coverTagline: "From working paper to adopted charter.",
    pageRangeLabel: "Pages 17 to 22",
    pdfUrl: "/resources/RNSIT-MUNSOC-Vol-3-Documentation-and-Voting.pdf",
    pdfFileName: "RNSIT-MUNSOC-Vol-3-Documentation-and-Voting.pdf",
    coverBg: "#5B2A30",
    coverAccent: "#C8D5DE",
    coverInk: "#F1EDE4",
    motif: "quill",
    spreads: [
      {
        id: "v3-toc",
        tabLabel: "Contents",
        left: {
          pageNumber: "01",
          block: {
            kind: "intro",
            eyebrow: "Volume III",
            heading: "Writing Binding Consensus",
            lead: "Mastering resolution writing separates strong speakers from award winning delegates.",
            body: "Learn how informal Working Papers mature into formal Draft Resolutions, study an authentic UN formatted resolution sample, navigate friendly and unfriendly amendments, and understand procedural, substantive, and Bengaluru Circuit additional documentation.",
            footnote: "Focus on clear, actionable operative clauses",
          },
        },
        right: {
          pageNumber: "02",
          block: {
            kind: "toc",
            heading: "Inside Volume III",
            items: [
              {
                tabLabel: "01",
                title: "Working Papers and Draft Structure",
                subtitle: "Sponsors, Signatories, Preambulatory and Operative clauses",
                targetSpread: 1,
                tone: "mauve",
              },
              {
                tabLabel: "02",
                title: "Draft Resolution Example Format",
                subtitle: "Authentic UN Charter clause formatting and amendments",
                targetSpread: 2,
                tone: "bordeaux",
              },
              {
                tabLabel: "03",
                title: "Voting and Additional Docs",
                subtitle: "Procedural vs Substantive voting, Roll Call, Treaties and MoUs",
                targetSpread: 3,
                tone: "slate",
              },
              {
                tabLabel: "04",
                title: "Download Official PDF",
                subtitle: "Save Volume III for drafting clauses in committee",
                targetSpread: 4,
                tone: "ink",
              },
            ],
          },
        },
      },
      {
        id: "v3-docs-structure",
        tabLabel: "Drafting",
        left: {
          pageNumber: "03",
          block: {
            kind: "cards",
            eyebrow: "Formal vs Informal Texts",
            heading: "Final Documentation in MUN",
            columns: 1,
            items: [
              {
                title: "Working Paper",
                body: "An informal document used to collect and organize early ideas from delegates. No fixed legal format is required, making it the ideal starting point for collaboration and bloc formation.",
                accent: "slate",
              },
              {
                title: "Draft Resolution",
                body: "The formal committee document capturing proposed solutions and decisions. Includes Sponsors, Signatories, Preambulatory Clauses, and Operative Clauses, and serves as the text committees vote upon.",
                accent: "bordeaux",
              },
            ],
          },
        },
        right: {
          pageNumber: "04",
          block: {
            kind: "cards",
            eyebrow: "Anatomy of a Resolution",
            heading: "Draft Resolution Structure",
            columns: 1,
            items: [
              {
                title: "Sponsors and Signatories",
                body: "Sponsors are the primary authors who drafted and defend the text. Signatories support bringing the draft to the floor without being bound to vote in favor.",
                accent: "bordeaux",
              },
              {
                title: "Preambulatory Clauses",
                body: "Establish historical context, treaties, and past UN actions. Begin with italicized phrases like Noting, Recognizing, or Deeply concerned, and end with commas.",
                accent: "slate",
              },
              {
                title: "Operative Clauses",
                body: "The action oriented heart of the resolution outlining concrete solutions. Begin with underlined verbs like Calls upon, Recommends, or Decides, end with semicolons, and close the final clause with a period.",
                accent: "bordeaux",
              },
            ],
          },
        },
      },
      {
        id: "v3-sample-amendments",
        tabLabel: "Format",
        left: {
          pageNumber: "05",
          block: {
            kind: "resolution-sample",
            eyebrow: "Reference Formatting",
            heading: "Draft Resolution Example Format",
            preambs: [
              {
                verb: "Reaffirming",
                text: "the purposes and principles of the Charter of the United Nations,",
              },
              {
                verb: "Recalling",
                text: "Article 2(4) of the Charter of the United Nations, which prohibits the use of force against the territorial integrity or political independence of any State,",
              },
              {
                verb: "Expressing its deep concern",
                text: "over the current military escalation in the Middle East and beyond,",
              },
              {
                verb: "Mourning the tragic loss of life",
                text: "throughout the ongoing hostilities in the region,",
              },
            ],
            operatives: [
              {
                num: "1.",
                verb: "Urges",
                text: "all parties to immediately stop their military activities and refrain from further escalation in the Middle East and beyond;",
              },
              {
                num: "2.",
                verb: "Condemns",
                text: "in the strongest terms all attacks against civilians and civilian infrastructure, and calls for their protection under international humanitarian law;",
              },
              {
                num: "3.",
                verb: "Underlines",
                text: "the importance of ensuring security of all States in the region and beyond;",
              },
              {
                num: "4.",
                verb: "Strongly encourages",
                text: "all parties concerned to return to negotiations without further delay and make full use of diplomatic means.",
              },
            ],
          },
        },
        right: {
          pageNumber: "06",
          block: {
            kind: "cards",
            eyebrow: "Shaping Committee Outcomes",
            heading: "Amendments in a Document",
            intro: "Formal changes proposed during debate to strengthen your draft or challenge an opposing bloc:",
            columns: 2,
            items: [
              {
                title: "Addition",
                body: "Inserts new operative or preambulatory clauses into the draft resolution.",
                accent: "slate",
              },
              {
                title: "Deletion & Modification",
                body: "Deletion removes clauses or phrases; modification rewrites existing language to shift scope.",
                accent: "bordeaux",
              },
              {
                title: "Friendly Amendments",
                body: "Supported by every sponsor and incorporated automatically without requiring a vote.",
                accent: "slate",
              },
              {
                title: "Unfriendly Amendments",
                body: "Face opposition from one or more sponsors and require a substantive committee vote to pass.",
                accent: "bordeaux",
              },
            ],
          },
        },
      },
      {
        id: "v3-voting-additional",
        tabLabel: "Voting",
        left: {
          pageNumber: "07",
          block: {
            kind: "voting",
            eyebrow: "Deciding the Floor",
            heading: "Voting in MUN",
            rules: [
              {
                title: "Procedural Voting",
                body: "Used for motions and procedural matters. Requires a simple majority to pass, and every delegate must vote to keep committee moving efficiently.",
              },
              {
                title: "Substantive Voting",
                body: "Used for draft resolutions and unfriendly amendments. Requires a 2/3 majority. Only Present and Voting delegates cannot abstain.",
              },
            ],
            rollCallOptions: [
              "Yes",
              "No",
              "Yes with Rights",
              "No with Rights",
              "Pass",
              "Abstain",
            ],
          },
        },
        right: {
          pageNumber: "08",
          block: {
            kind: "cards",
            eyebrow: "Bengaluru Circuit Norm",
            heading: "Additional Documentation",
            intro: "Accepted entirely at the Executive Board's discretion when legal instruments complement the agenda:",
            columns: 2,
            items: [
              {
                title: "Treaty or Convention",
                body: "A formal, legally binding agreement between states establishing rights and obligations.",
                accent: "bordeaux",
              },
              {
                title: "Protocol",
                body: "A supplementary legal instrument that amends, expands, or adds commitments to an existing treaty.",
                accent: "slate",
              },
              {
                title: "Statute",
                body: "A legal instrument defining the structure, powers, and jurisdiction of an international court or institution.",
                accent: "slate",
              },
              {
                title: "Memorandum (MoU)",
                body: "An agreement outlining mutual intentions or commitments, less formal and generally non binding.",
                accent: "bordeaux",
              },
            ],
          },
        },
      },
      {
        id: "v3-download",
        tabLabel: "Download",
        left: {
          pageNumber: "09",
          block: {
            kind: "takeaway",
            eyebrow: "Volume III Complete",
            heading: "Draft With Precision",
            quote: "Clear operative clauses and disciplined coalition building turn ideas into adopted resolutions.",
            body: "Move ahead to Volume IV for deep country and legal research frameworks, quiet lobbying strategy, core delegate skills, and beginner pitfalls to avoid.",
            motto: "CONSENSUS IN WRITING",
          },
        },
        right: {
          pageNumber: "10",
          block: {
            kind: "download-sheet",
            heading: "Download Volume III",
            subtitle: "Save the Documentation, Draft Resolution Format, Amendments, and Voting guide as a PDF.",
            fileLabel: "Official PDF Handbook (6 Slides)",
            pdfUrl: "/resources/RNSIT-MUNSOC-Vol-3-Documentation-and-Voting.pdf",
            fileName: "RNSIT-MUNSOC-Vol-3-Documentation-and-Voting.pdf",
            highlights: [
              "Working Paper vs Draft Resolution breakdown",
              "Formatted Preambulatory & Operative clause sample",
              "Voting thresholds and Bengaluru Circuit documentation",
            ],
            nextBookId: "vol-4-mastery",
            nextBookTitle: "Open Volume IV: Research & Mastery",
          },
        },
      },
    ],
  },

  /* ======================================================================= */
  /* VOLUME IV: RESEARCH, LOBBYING & DELEGATE MASTERY                        */
  /* ======================================================================= */
  {
    id: "vol-4-mastery",
    volumeRoman: "IV",
    volumeLabel: "Volume IV",
    shortTitle: "Mastery",
    coverTitle: "Delegate Mastery",
    coverSubtitle: "Research, Lobbying and Committee Strategy",
    coverTagline: "Debate. Diplomacy. Decision Making.",
    pageRangeLabel: "Pages 23 to 27",
    pdfUrl: "/resources/RNSIT-MUNSOC-Vol-4-Research-and-Mastery.pdf",
    pdfFileName: "RNSIT-MUNSOC-Vol-4-Research-and-Mastery.pdf",
    coverBg: "#2E0C0F",
    coverAccent: "#C8D5DE",
    coverInk: "#F1EDE4",
    motif: "globe",
    spreads: [
      {
        id: "v4-toc",
        tabLabel: "Contents",
        left: {
          pageNumber: "01",
          block: {
            kind: "intro",
            eyebrow: "Volume IV",
            heading: "The Craft of a Strong Delegate",
            lead: "Strong content paired with strong delivery and quiet diplomacy defines every standout committee performance.",
            body: "This concluding volume distills the four pillars of serious MUN research, informal lobbying away from the podium, core delegate competencies, and the three most frequent mistakes beginners must avoid.",
            footnote: "Strong content + strong delivery + strong diplomacy",
          },
        },
        right: {
          pageNumber: "02",
          block: {
            kind: "toc",
            heading: "Inside Volume IV",
            items: [
              {
                tabLabel: "01",
                title: "Four Pillars of Research",
                subtitle: "Country, Committee, Agenda, and Legal research frameworks",
                targetSpread: 1,
                tone: "slate",
              },
              {
                tabLabel: "02",
                title: "Lobbying and Alliances",
                subtitle: "Strategic discussions, bloc building, and quiet influence",
                targetSpread: 1,
                tone: "bordeaux",
              },
              {
                tabLabel: "03",
                title: "Delegate Skills and Pitfalls",
                subtitle: "Core strengths and three beginner traps to avoid",
                targetSpread: 2,
                tone: "mauve",
              },
              {
                tabLabel: "04",
                title: "Final Takeaway and PDF",
                subtitle: "Closing philosophy and full compendium download",
                targetSpread: 3,
                tone: "ink",
              },
            ],
          },
        },
      },
      {
        id: "v4-research-lobbying",
        tabLabel: "Research",
        left: {
          pageNumber: "03",
          block: {
            kind: "cards",
            eyebrow: "The Most Important Skill",
            heading: "Research Frameworks",
            intro: "Thorough preparation turns opinions into credible authority on the floor:",
            columns: 2,
            items: [
              {
                title: "Country Research",
                body: "Study foreign policy stances, historical alliances, rivalries, economic interests, and natural committee partners.",
                accent: "slate",
              },
              {
                title: "Committee Research",
                body: "Learn your committee's exact mandate, jurisdiction, powers, and past resolutions so proposals stay realistic.",
                accent: "bordeaux",
              },
              {
                title: "Agenda Research",
                body: "Examine root causes, regional impacts, existing frameworks, and actionable policy solutions.",
                accent: "bordeaux",
              },
              {
                title: "Legal Research",
                body: "Verify UN Charter provisions, treaties, and binding standing so no resolution exceeds committee authority.",
                accent: "slate",
              },
            ],
          },
        },
        right: {
          pageNumber: "04",
          block: {
            kind: "cards",
            eyebrow: "Away From the Podium",
            heading: "Lobbying: Where the Real Game Begins",
            intro: "Real diplomacy takes shape in informal conversations before and during formal committee sessions:",
            columns: 1,
            items: [
              {
                title: "Strategic Discussions",
                body: "Informal talks before and during sessions let you gauge positions, test proposals, and build genuine rapport with potential allies.",
                accent: "bordeaux",
              },
              {
                title: "Alliance Building",
                body: "Form resilient blocs with regional groups, economic partners, and like minded nations who form your voting network.",
                accent: "slate",
              },
              {
                title: "Negotiation and Influence",
                body: "Secure lasting support for your clauses with disciplined tact: reveal less, learn more, and build influence quietly.",
                accent: "bordeaux",
              },
            ],
          },
        },
      },
      {
        id: "v4-skills-mistakes",
        tabLabel: "Mastery",
        left: {
          pageNumber: "05",
          block: {
            kind: "cards",
            eyebrow: "Complete Profile",
            heading: "Strong Delegate Skills",
            intro: "The strongest delegates balance substantive mastery with poised delivery:",
            columns: 2,
            items: [
              {
                title: "Research",
                body: "Deep country, committee, and agenda command powering every speech and clause.",
                accent: "slate",
              },
              {
                title: "Diplomacy & Negotiation",
                body: "Forging alliances, finding common ground, and winning broad consensus.",
                accent: "bordeaux",
              },
              {
                title: "Public Speaking",
                body: "Clear articulation, poised delivery, and persuasive rhetoric that holds the room.",
                accent: "bordeaux",
              },
              {
                title: "Crisis & Strategy",
                body: "Staying composed under pressure, adapting fast, and anticipating bloc moves.",
                accent: "slate",
              },
            ],
          },
        },
        right: {
          pageNumber: "06",
          block: {
            kind: "cards",
            eyebrow: "What to Avoid",
            heading: "Common Mistakes Beginners Make",
            intro: "MUN rewards strategic influence over airtime; quality always outweighs quantity:",
            columns: 1,
            items: [
              {
                title: "Speaking Without Research",
                body: "Delivering speeches without knowing your nation's stance or the agenda damages credibility with both the Chair and peers.",
                accent: "bordeaux",
              },
              {
                title: "Ignoring Foreign Policy",
                body: "Voicing personal opinions instead of your assigned nation's documented foreign policy violates your core diplomatic role.",
                accent: "slate",
              },
              {
                title: "Being Aggressive, Not Diplomatic",
                body: "Overusing Points and Rights, dominating unmods without substance, or attacking delegates loses allies. Diplomacy wins awards.",
                accent: "bordeaux",
              },
            ],
          },
        },
      },
      {
        id: "v4-takeaway-download",
        tabLabel: "Takeaway",
        left: {
          pageNumber: "07",
          block: {
            kind: "takeaway",
            eyebrow: "Final Takeaway",
            heading: "Beyond the Chamber",
            quote: "Diplomacy is not the art of winning arguments, but the art of building solutions.",
            body: "Model United Nations is more than a conference or a debate. It teaches leadership, negotiation, critical thinking, and composure while representing ideas larger than yourself, extending far beyond committee rooms into careers and real world decision making.",
            motto: "DEBATE. DIPLOMACY. DECISION MAKING.",
          },
        },
        right: {
          pageNumber: "08",
          block: {
            kind: "download-sheet",
            heading: "Download Volume IV",
            subtitle: "Download Volume IV or grab the complete 27 page RNSIT MUNSOC Rules of Procedures compendium.",
            fileLabel: "Official PDF Handbook (5 Slides)",
            pdfUrl: "/resources/RNSIT-MUNSOC-Vol-4-Research-and-Mastery.pdf",
            fileName: "RNSIT-MUNSOC-Vol-4-Research-and-Mastery.pdf",
            highlights: [
              "Country, Committee, Agenda & Legal research checklist",
              "Quiet lobbying and coalition building playbook",
              "Delegate skills matrix and beginner pitfalls guide",
            ],
            nextBookId: "vol-1-foundations",
            nextBookTitle: "Return to Volume I: Foundations",
          },
        },
      },
    ],
  },
] as const;
