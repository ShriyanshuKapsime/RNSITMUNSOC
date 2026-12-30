import type { TeamMember } from "../data/teamData";
import { SafeImage } from "./SafeImage";

interface MemberPortraitProps {
  member: TeamMember;
  /** Visual backdrop variant matching our Old Bordeaux / Velvet Mauve / Sky-Slate palette */
  variant?: "bordeaux" | "mauve" | "linen" | "slate";
  loading?: "eager" | "lazy";
  className?: string;
}

const VARIANT_PALETTES = {
  bordeaux: {
    bg: "linear-gradient(155deg, #7A1417 0%, #4E0B0C 58%, #320607 100%)",
    glow: "rgba(212, 200, 178, 0.24)",
    silhouetteFill: "#2A0506",
    silhouetteStroke: "rgba(241, 237, 228, 0.34)",
    ringStroke: "rgba(212, 200, 178, 0.26)",
    initialColor: "rgba(241, 237, 228, 0.24)",
  },
  mauve: {
    bg: "linear-gradient(155deg, #7F5A5B 0%, #6A494A 58%, #472D2E 100%)",
    glow: "rgba(241, 237, 228, 0.2)",
    silhouetteFill: "#3B2223",
    silhouetteStroke: "rgba(241, 237, 228, 0.3)",
    ringStroke: "rgba(241, 237, 228, 0.22)",
    initialColor: "rgba(241, 237, 228, 0.22)",
  },
  linen: {
    bg: "linear-gradient(155deg, #DFD5C2 0%, #C8B99F 62%, #B1A084 100%)",
    glow: "rgba(255, 252, 245, 0.45)",
    silhouetteFill: "#5E3B3C",
    silhouetteStroke: "rgba(78, 11, 12, 0.28)",
    ringStroke: "rgba(78, 11, 12, 0.2)",
    initialColor: "rgba(78, 11, 12, 0.16)",
  },
  slate: {
    bg: "linear-gradient(155deg, #8DA9BE 0%, #5F839E 58%, #3F5D75 100%)",
    glow: "rgba(241, 237, 228, 0.25)",
    silhouetteFill: "#283E50",
    silhouetteStroke: "rgba(241, 237, 228, 0.32)",
    ringStroke: "rgba(241, 237, 228, 0.24)",
    initialColor: "rgba(241, 237, 228, 0.22)",
  },
} as const;

/**
 * Renders a member's real photograph when supplied (`member.photo`), or a high-craft
 * studio-lit diplomatic placeholder portrait matched seamlessly to the Old Bordeaux theme
 * until photos are provided.
 */
export function MemberPortrait({
  member,
  variant = "bordeaux",
  loading = "lazy",
  className = "w-full h-full",
}: MemberPortraitProps) {
  if (member.photo) {
    return (
      <div className="relative w-full h-full overflow-hidden">
        <SafeImage
          src={member.photo}
          alt={`${member.name} — ${member.role}`}
          loading={loading}
          fallbackTitle={member.name}
          className={`${className} object-cover`}
        />
        {/* Subtle warm Old Bordeaux tonal glaze so real portraits sit harmoniously inside the site palette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-soft-light opacity-25"
          style={{
            background:
              "linear-gradient(160deg, rgba(241,237,228,0.45) 0%, rgba(106,73,74,0.22) 55%, rgba(78,11,12,0.55) 100%)",
          }}
        />
      </div>
    );
  }

  const pal = VARIANT_PALETTES[variant];

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      style={{ background: pal.bg }}
      role="img"
      aria-label={`${member.name} — ${member.role} (portrait placeholder)`}
    >
      {/* Subtle overhead studio portrait rim light */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle at 50% 28%, ${pal.glow} 0%, transparent 66%)`,
        }}
      />

      {/* Refined Engraved Arch + Monogram + Sculpted Diplomatic Bust Silhouette */}
      <svg
        viewBox="0 0 240 280"
        fill="none"
        className="w-full h-full block"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
      >
        {/* Subtle fine architectural frame arch */}
        <path
          d="M 28 276 V 112 A 92 92 0 0 1 212 112 V 276"
          stroke={pal.ringStroke}
          strokeWidth="1"
        />
        {/* Quiet meridian crosshair dot at crown */}
        <circle cx="120" cy="36" r="2.2" fill={pal.silhouetteStroke} />

        {/* Watermark Monogram Initials behind silhouette */}
        <text
          x="120"
          y="108"
          textAnchor="middle"
          fill={pal.initialColor}
          fontSize="58"
          style={{
            fontFamily: '"Forum", Georgia, serif',
            letterSpacing: "0.08em",
          }}
        >
          {member.initials}
        </text>

        {/* Classical Tailored Blazer & Shoulders Bust Silhouette */}
        <path
          d="M 38 282 C 42 228, 72 200, 102 194 L 106 178 C 96 168, 92 152, 92 134 C 92 110, 104 94, 120 94 C 136 94, 148 110, 148 134 C 148 152, 144 168, 134 178 L 138 194 C 168 200, 198 228, 202 282 Z"
          fill={pal.silhouetteFill}
          fillOpacity="0.88"
          stroke={pal.silhouetteStroke}
          strokeWidth="1.2"
        />
        {/* Formal blazer lapel lines signaling MUN diplomatic attire */}
        <path
          d="M 103 196 L 120 232 L 137 196"
          stroke={pal.silhouetteStroke}
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <line
          x1="120"
          y1="232"
          x2="120"
          y2="282"
          stroke={pal.silhouetteStroke}
          strokeWidth="1"
          opacity="0.55"
        />
      </svg>
    </div>
  );
}
