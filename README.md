# RNSIT Model United Nations Society (RNSIT MUNSOC)

The official web portal for **RNSIT Model United Nations Society**, the student-run parliamentary debate, diplomacy, world-affairs quizzing, and civic action society at **RNS Institute of Technology, Bengaluru** (Est. 2023).

---

## Visual Identity & Design System

Built around a warm, editorial diplomatic aesthetic — strictly non-sans-serif typography paired with an **Old Bordeaux** color palette and physically inspired motion:

| Token | Hex | Usage |
| --- | --- | --- |
| Alabaster Linen | `#F1EDE4` | Primary light editorial canvas |
| Dust-Soft Linen | `#D4C8B2` | About, Achievements, Core Committee, and secondary surfaces |
| Sky Slate | `#C8D5DE` / `#5F839E` | Chronicle stage, diplomatic accents, and `MUN` highlight |
| Velvet Mauve | `#6A494A` | Flagship Events stage and muted editorial accents |
| Deep Old Bordeaux | `#4E0B0C` | Primary ink, monumental headings, crest frames, and Footer |

**Typography:** `Forum` (Hero display), `Fraunces` (editorial headings & metrics), `Cormorant Garamond` (italic accents, labels, and `Our Team` display), `Newsreader` (body prose), and custom vector `MunsocCrestWordmark`.

---

## Pages & Signature Features

### Landing Page (`#/`)
- **Hero (`HeroSection` + `HeroAssemblyBloom`)**: Monumental `RNS MUN SOCIETY` SplitText entrance, animated `MUNSOC` architectural watermarks, full-bleed infinitely flowing Sky-Slate calligraphic brushstroke, 7 real-time waving silk diplomatic flags on turned-brass poles, animated UN General Assembly amphitheater tiers, and the unmodified official UN emblem.
- **About (`MissionAndChronicle` + `LadyJusticeScales`)**: Single-screen three-pillar MUN guide paired with a studio-lit carved limestone Lady Justice sculpture holding touch- and click-sensitive physically simulated antique-brass scales (coupled spring-pendulum physics, dynamic cast shadow, and subtle wool cloak breeze).
- **Our Chronicle (`2023–2026`)**: Interactive timeline framed by a 4-chapter orbital arc and a standalone **3D WebGL PBR walnut-and-brass Gavel** (`ChronicleGavel3D`) that physically strikes the sounding block to advance chapters.
- **Flagship Events (`EventsDeckSection`)**: Pinned 4-card dossier deck on desktop (`RNSMUN'26`, `Nexus 3.0`, `Atlas`, `Kadalekayi Parishe`) with an unfurling cast-brass UN olive-laurel transition, touch-swipe & quick switcher tabs on mobile, and portaled event dossier modals.
- **Photographic Gallery (`GallerySection`)**: Circular spotlight carousel, dual opposite-scroll parallax filmstrips with scroll-velocity inertia, full-screen photographic archive modal, and keyboard-navigable lightbox.
- **Our Achievements (`ImpactStatsSection`)**: Single-screen 4-row achievement ledger (`10,587`, `150+`, `170+`, `60+`) paired with an arch-framed photographic showcase.
- **Secretariat Contact & Living Peace Dove (`ContactSection` + `DiplomaticDoveOverlay`)**: Inquiry form above a semicircular diplomatic horizon where a theme-graded **3D WebGL Peace Dove** glides scroll-responsively along the arc, then swoops into the **Footer** to perch and hop randomly across the letters of **`MUNSOC`**.

### Dedicated Subpages
- **Events (`#/events`)**: Filterable event dossiers (`All`, `MUN`, `Quiz`, `Impact`) plus full gallery archive.
- **Teams (`#/teams`)**:
  - **Core Committee (19 Members)**: Strict hierarchy spotlighting the **President** and **Vice President** above a 17-member Core Secretariat gallery with 3-column opposing-speed GSAP parallax on desktop and a crisp 2-column grid on mobile.
  - **Six Committees (`Our Team`)**: Interactive showcase of all six specialized committees (`Delegation & Debate`, `Editing & Design`, `Photo & Video`, `Documentation`, `Technical Team`, `Social Media`) featuring each committee's **Team Lead** and members in an editorial typographic portrait collage (vertical directory on desktop, 3×2 selector grid on mobile).
- **Resources (`#/resources`)**: Official conference brochures, archived microsites, civic impact records, and delegate guides.

---

## Performance & Responsiveness

- **Optimized WebP Media**: All raster photographs, PBR cutouts, and logos are served as resized, alpha-preserved `.webp` assets with `decoding="async"`.
- **Zero Off-Screen Render Waste**: `IntersectionObserver` pausing and demand-driven scroll wake-up halt off-screen WebGL renderers, `requestAnimationFrame` loops, and CSS animations automatically.
- **Code Splitting**: Lazy-loaded subpages (`EventsPage`, `TeamsPage`, `ResourcesPage`) and split vendor chunks (`react-vendor`, `motion-vendor`, `three-vendor`).
- **All Screen Sizes**: Responsive from compact mobile devices (including iPhone SE `375×667`) to laptops and ultrawide displays (`2560px+`), with `gsap.matchMedia()` replacing heavy desktop scroll pins with smooth tap/swipe interactions on mobile.

---

## Tech Stack

- **Framework:** React 19, TypeScript, Vite 8
- **Styling:** Tailwind CSS v4
- **Motion & Smooth Scroll:** GSAP 3 (`ScrollTrigger`), Lenis
- **3D & Physics:** Three.js (`MeshPhysicalMaterial`, `RoomEnvironment`, vertex-deformed 3D feathered dove mesh) + custom spring-pendulum & wave cloth solvers
- **Icons:** Lucide React

---

## Getting Started

**Prerequisites:** Node.js 18+

```bash
# Install dependencies
npm install

# Start development server on http://localhost:3000
npm run dev

# Type-check with TypeScript
npm run lint

# Build production bundle
npm run build

# Preview production build
npm run preview
```

### Running Unit Tests

```bash
npx tsx --test src/utils/deckLogic.test.ts src/utils/motionMath.test.ts src/utils/springPhysics.test.ts src/utils/flagWave.test.ts src/utils/doveFlight.test.ts src/utils/teamHierarchy.test.ts
```

---

## Updating Team Photos & Names

All 19 Core Committee members and Six Committee rosters live in [`src/data/teamData.ts`](src/data/teamData.ts).

1. Add optimized `.webp` portraits under `public/photos/team/` (e.g. `public/photos/team/president.webp`).
2. Update the member's `name`, `role`, `initials`, and optional `photo` field in `src/data/teamData.ts`:
   ```ts
   {
     id: "core-01",
     seatNo: "01",
     name: "Member Name",
     role: "President · RNSIT MUNSOC",
     wing: "Executive Secretariat",
     initials: "MN",
     photo: "/photos/team/president.webp",
     coreTier: "president",
     isLead: true,
   }
   ```
   Any member without a `photo` automatically displays the theme-matched diplomatic portrait placeholder via `src/components/MemberPortrait.tsx`.

---

## Connect with RNSIT MUNSOC

- **Email:** mun@rnsit.ac.in
- **Instagram:** [@rnsit.mun](https://www.instagram.com/rnsit.mun/)
- **LinkedIn:** [RNSIT MUN Society](https://www.linkedin.com/company/rnsit-mun-society)
- **Campus:** RNS Institute of Technology, Bengaluru
