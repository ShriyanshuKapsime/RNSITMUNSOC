import { useId } from "react";
import type { TeamMember } from "../data/teamData";

export type OrganicBlobVariant = "bordeaux" | "mauve" | "slate" | "linen";

/**
 * 6 Distinct Hand-Sculpted Organic Pebble/Blob Backing Paths (viewBox="0 0 260 268"):
 * Pure lightweight static vector geometry — ZERO raster `<image>` or `<clipPath>` inside SVG!
 * The portrait itself renders as a crisp native HTML `<img>` over the blob so browsers use
 * full HiDPI hardware Lanczos downsampling with zero SVG rasterization blur or low-end lag.
 */
const ORGANIC_BLOB_PATHS: readonly string[] = [
  "M 42 92 C 48 50, 108 38, 166 48 C 222 58, 244 114, 236 178 C 228 228, 182 252, 126 250 C 66 248, 22 222, 20 172 C 18 134, 34 118, 42 92 Z",
  "M 32 114 C 26 64, 74 34, 136 42 C 198 50, 234 78, 238 142 C 242 204, 202 248, 134 250 C 70 252, 24 226, 22 176 C 20 148, 34 134, 32 114 Z",
  "M 42 82 C 62 42, 130 36, 186 58 C 234 76, 244 134, 232 188 C 218 234, 168 254, 108 248 C 52 242, 20 212, 22 158 C 24 124, 32 102, 42 82 Z",
  "M 36 96 C 46 50, 98 40, 156 44 C 210 48, 242 92, 238 156 C 234 214, 190 250, 128 250 C 66 250, 22 222, 20 172 C 18 136, 28 122, 36 96 Z",
  "M 46 76 C 72 40, 140 40, 192 66 C 238 88, 246 146, 230 198 C 212 240, 158 254, 104 246 C 50 238, 18 206, 24 150 C 28 118, 34 96, 46 76 Z",
  "M 34 108 C 34 60, 84 38, 146 46 C 204 54, 240 98, 236 164 C 232 218, 188 250, 126 250 C 64 250, 20 220, 22 168 C 23 140, 34 128, 34 108 Z",
];

const BLOB_COLORS: Record<
  OrganicBlobVariant,
  { fill: string; fillSecondary: string; silhouetteFill: string; rimStroke: string; initialFill: string }
> = {
  bordeaux: {
    fill: "#4E0B0C",
    fillSecondary: "#6E1518",
    silhouetteFill: "#261011",
    rimStroke: "rgba(241, 237, 228, 0.34)",
    initialFill: "rgba(241, 237, 228, 0.24)",
  },
  mauve: {
    fill: "#6A494A",
    fillSecondary: "#815B5C",
    silhouetteFill: "#2B1819",
    rimStroke: "rgba(241, 237, 228, 0.32)",
    initialFill: "rgba(241, 237, 228, 0.22)",
  },
  slate: {
    fill: "#5F839E",
    fillSecondary: "#7698B2",
    silhouetteFill: "#243645",
    rimStroke: "rgba(241, 237, 228, 0.34)",
    initialFill: "rgba(241, 237, 228, 0.22)",
  },
  linen: {
    fill: "#B9A78C",
    fillSecondary: "#C8B99F",
    silhouetteFill: "#3B1E1F",
    rimStroke: "rgba(78, 11, 12, 0.25)",
    initialFill: "rgba(78, 11, 12, 0.18)",
  },
};

interface OrganicPortraitProps {
  member: TeamMember;
  /** Index selecting one of 6 unique organic blob silhouettes */
  shapeIndex?: number;
  variant?: OrganicBlobVariant;
  /** Editorial B&W-to-color hover on desktop pointers (native full color on touch devices) */
  editorialDuotone?: boolean;
  /** Prioritize decoding for above-the-fold Executive Leadership portraits */
  priority?: boolean;
  className?: string;
}

/**
 * Razor-Sharp, Low-End-Optimized Editorial Cutout Portrait:
 * - Pure static lightweight `<svg>` draws ONLY the organic maroon backdrop & ground shadow.
 * - Portrait renders as a native HTML `<img>` clipped cleanly along the curved bottom edge via
 *   GPU-accelerated CSS `border-radius` (head pops freely above the top edge!).
 * - Zero SVG `<image>` downsampling blur, zero SVG `<clipPath>` rasterization overhead, and
 *   pure GPU opacity crossfade for B&W -> Color hover on desktop pointers.
 */
export function OrganicPortrait({
  member,
  shapeIndex = 0,
  variant = "bordeaux",
  editorialDuotone = true,
  priority = false,
  className = "w-full",
}: OrganicPortraitProps) {
  const uid = useId().replace(/:/g, "");
  const gradId = `organic-blob-grad-${uid}`;
  const blobPath = ORGANIC_BLOB_PATHS[Math.abs(shapeIndex) % ORGANIC_BLOB_PATHS.length];
  const colors = BLOB_COLORS[variant];

  return (
    <div
      className={`relative select-none ${className}`}
      style={{ aspectRatio: "260 / 268" }}
      role="img"
      aria-label={`${member.name} — ${member.role}`}
    >
      {/* Unified Hover Container: Crisp integer vertical lift (zero fractional scale blur, zero unhover snap!) */}
      <div className="relative w-full h-full transition-transform duration-300 ease-out group-hover:-translate-y-1.5">
        {/* Lightweight Pure-Vector Sculpted Organic Backdrop Blob */}
        <svg
          viewBox="0 0 260 268"
          fill="none"
          className="absolute inset-0 w-full h-full block pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradId} x1="0.1" y1="0" x2="0.9" y2="1">
              <stop offset="0%" stopColor={colors.fillSecondary} />
              <stop offset="100%" stopColor={colors.fill} />
            </linearGradient>
          </defs>
          <ellipse cx="130" cy="254" rx="72" ry="7.5" fill="#360708" opacity="0.12" />
          <path d={blobPath} fill={`url(#${gradId})`} />
        </svg>

        {/* Native Crisp HTML <img> Layer — Curved Bottom Matches Blob Perimeter, Head Pops Freely Above */}
        {member.photo ? (
          <div
            className="absolute inset-x-[3.8%] top-[-4%] bottom-[6.7%] overflow-hidden pointer-events-none"
            style={{
              borderBottomLeftRadius: "50% 24%",
              borderBottomRightRadius: "50% 24%",
            }}
          >
            {/* Primary Crisp Full-Color Native HTML Image (Direct HiDPI rasterization — zero GPU layer blur!) */}
            <img
              src={member.photo}
              alt={`${member.name} — ${member.role}`}
              loading={priority ? "eager" : "lazy"}
              decoding="async"
              fetchPriority={priority ? "high" : "auto"}
              draggable={false}
              className="w-full h-full object-contain object-bottom"
            />
            {/* Desktop-Only Static B&W Layer Crossfaded Purely via Opacity (Razor-Sharp in B&W AND Color!) */}
            {editorialDuotone && (
              <img
                src={member.photo}
                alt=""
                aria-hidden="true"
                loading={priority ? "eager" : "lazy"}
                decoding="async"
                draggable={false}
                className="hidden md:block absolute inset-0 w-full h-full object-contain object-bottom grayscale-[86%] contrast-[1.05] sepia-[10%] transition-opacity duration-300 ease-out opacity-100 group-hover:opacity-0"
              />
            )}
          </div>
        ) : (
          <svg
            viewBox="0 0 260 268"
            fill="none"
            className="absolute inset-0 w-full h-full block pointer-events-none"
            aria-hidden="true"
          >
            <text
              x="130"
              y="112"
              textAnchor="middle"
              fill={colors.initialFill}
              fontSize="50"
              style={{ fontFamily: '"Forum", Georgia, serif', letterSpacing: "0.08em" }}
            >
              {member.initials}
            </text>
            <path
              d="M 52 246 C 58 198, 84 174, 111 168 L 116 150 C 103 139, 96 120, 96 99 C 96 70, 110 50, 130 50 C 150 50, 164 70, 164 99 C 164 120, 157 139, 144 150 L 149 168 C 176 174, 202 198, 208 246 C 184 252, 76 252, 52 246 Z"
              fill={colors.silhouetteFill}
              stroke={colors.rimStroke}
              strokeWidth="1.35"
            />
            <path
              d="M 111 169 L 130 210 L 149 169"
              stroke={colors.rimStroke}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>
    </div>
  );
}
