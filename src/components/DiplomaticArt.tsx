/**
 * Exclusive Custom-Crafted Monumental "MUNSOC" Sculptural Display Wordmark.
 * Widened viewBox (1220 x 270) so every letter (M through C) has generous breathing room,
 * and shortened top hairlines so they never intersect "RNS INSTITUTE OF TECHNOLOGY".
 */
export function MunsocCrestWordmark({
  fill = "#F1EDE4",
  cutFill = "#4E0B0C",
  accentFill = "#D4C8B2",
  accentSecondary = "#C8D5DE",
  showSubline = true,
  className = "w-full h-auto",
}: {
  fill?: string;
  cutFill?: string;
  accentFill?: string;
  accentSecondary?: string;
  showSubline?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 1220 270"
      fill="none"
      className={`block select-none ${className}`}
      aria-hidden="true"
    >
      {showSubline && (
        <g className="munsoc-accent">
          <line x1="40" y1="22" x2="315" y2="22" stroke={accentFill} strokeWidth="1.2" opacity="0.6" />
          <text
            x="610"
            y="28"
            textAnchor="middle"
            fill={accentFill}
            fontSize="15"
            style={{
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontWeight: 700,
              letterSpacing: "0.34em",
            }}
          >
            RNS INSTITUTE OF TECHNOLOGY
          </text>
          <line x1="905" y1="22" x2="1180" y2="22" stroke={accentFill} strokeWidth="1.2" opacity="0.6" />
        </g>
      )}

      <g transform="translate(20 0)">
        {/* M */}
        <g className="munsoc-letter">
          <path
            d="M28 216 V202 H44 V78 H28 V64 H100 C122 64 137 78 143 102 C149 78 164 64 186 64 H258 V78 H242 V202 H258 V216 H184 V202 H198 V104 C198 92 192 86 182 86 C171 86 164 94 164 110 V202 H174 V216 H112 V202 H122 V110 C122 94 115 86 104 86 C94 86 88 92 88 104 V202 H102 V216 H28 Z"
            fill={fill}
          />
          <circle cx="143" cy="54" r="5.5" fill={accentFill} />
        </g>

        {/* U */}
        <g className="munsoc-letter">
          <path
            d="M284 78 V64 H354 V78 H340 V142 C340 166 355 180 378 180 C401 180 416 166 416 142 V78 H402 V64 H472 V78 H458 V144 C458 192 424 220 378 220 C332 220 298 192 298 144 V78 H284 Z"
            fill={fill}
          />
          <path d="M378 96 L392 114 L378 132 L364 114 Z" fill={accentSecondary} />
        </g>

        {/* N */}
        <g className="munsoc-letter">
          <path
            d="M498 216 V202 H514 V78 H498 V64 H568 L636 154 V78 H620 V64 H684 V78 H668 V216 H620 L548 122 V202 H564 V216 H498 Z"
            fill={fill}
          />
        </g>

        {/* S */}
        <g className="munsoc-letter">
          <path
            d="M712 104 C712 74 740 60 784 60 C818 60 842 68 854 76 V112 H834 C826 92 808 82 782 82 C763 82 752 89 752 100 C752 112 764 118 794 125 C838 135 864 150 864 180 C864 208 834 222 784 222 C744 222 718 212 706 202 V164 H728 C736 186 756 198 786 198 C808 198 820 190 820 179 C820 166 808 159 778 152 C734 142 712 128 712 104 Z"
            fill={fill}
          />
        </g>

        {/* O — Azimuthal UN Meridian Globe */}
        <g className="munsoc-letter">
          <path
            d="M884 141 C884 88 922 58 972 58 C1022 58 1060 88 1060 141 C1060 194 1022 224 972 224 C922 224 884 194 884 141 Z"
            fill={fill}
          />
          <circle cx="972" cy="141" r="46" fill={cutFill} />
          <ellipse cx="972" cy="141" rx="22" ry="44" stroke={accentFill} strokeWidth="2.4" />
          <line x1="928" y1="141" x2="1016" y2="141" stroke={accentFill} strokeWidth="2.4" />
          <line x1="972" y1="97" x2="972" y2="185" stroke={accentFill} strokeWidth="2.4" />
          <circle cx="972" cy="141" r="7" fill={accentSecondary} />
        </g>

        {/* C */}
        <g className="munsoc-letter">
          <path
            d="M1076 141 C1076 88 1108 58 1154 58 V100 C1132 104 1122 119 1122 141 C1122 163 1132 178 1154 182 V224 C1108 224 1076 194 1076 141 Z"
            fill={fill}
          />
          <ellipse cx="1146" cy="126" rx="12" ry="5" transform="rotate(-24 1146 126)" fill={accentFill} />
          <ellipse cx="1146" cy="156" rx="12" ry="5" transform="rotate(24 1146 156)" fill={accentFill} />
        </g>
      </g>

      {showSubline && (
        <g className="munsoc-accent">
          <line x1="40" y1="252" x2="1180" y2="252" stroke={accentFill} strokeWidth="1" opacity="0.45" />
        </g>
      )}
    </svg>
  );
}

/**
 * HERO – LIVING DIPLOMATIC BLOOM (Signature Identity Centerpiece for RNSIT MUNSOC).
 * Restores the beloved lush, flowing, continuously breathing botanical flower silhouette and
 * iconic sweeping Sky-Slate silk ribbon ("blue strike"), elevated with museum-grade tactile craft
 * and authentic Model United Nations symbolism woven organically into every layer:
 * - Layer 1: Sweeping Sky-Slate woven-silk treaty ribbon + dashed Bordeaux meridian stitch
 * - Layer 2: Scalloped plush Old Bordeaux canopy subtly engraved with UN General Assembly seating arcs
 * - Layer 3: 8 sculpted, flowing botanical olive-laurel fronds in warm shaded Dust-Soft Linen with fine veins
 * - Layer 4: Layered flowing Velvet Mauve & illuminated Alabaster inner silk petals + brass meridian filaments
 * - Layer 5: Anchored cast-brass & Old Bordeaux enamel medallion framing the 100% authentic, unmodified
 *   official United Nations emblem (`/art/un-emblem-ivory.svg`) — never redrawn, warped, or rotated.
 */
export function LivingDiplomaticBloom({
  className = "w-full max-w-[1160px] h-auto",
}: {
  className?: string;
}) {
  // Hand-sculpted flowing botanical olive-laurel frond angles (Layer 3)
  const linenFronds = [
    { angle: -66, len: 295, w: 34, bend: -10 },
    { angle: -47, len: 318, w: 37, bend: -6 },
    { angle: -28, len: 334, w: 39, bend: -3 },
    { angle: -9.5, len: 344, w: 40, bend: -1 },
    { angle: 9.5, len: 344, w: 40, bend: 1 },
    { angle: 28, len: 334, w: 39, bend: 3 },
    { angle: 47, len: 318, w: 37, bend: 6 },
    { angle: 66, len: 295, w: 34, bend: 10 },
  ];

  // Plush Velvet-Mauve flowing mid petals interleaved cleanly in botanical phyllotaxis (Layer 4a)
  const mauvePetals = [
    { angle: -57, len: 234, w: 36 },
    { angle: -38, len: 254, w: 39 },
    { angle: -19, len: 266, w: 41 },
    { angle: 19, len: 266, w: 41 },
    { angle: 38, len: 254, w: 39 },
    { angle: 57, len: 234, w: 36 },
  ];

  // Illuminated Alabaster inner silk petals with sovereign vertical crown petal (Layer 4b)
  const ivoryPetals = [
    { angle: -44, len: 178, w: 26 },
    { angle: -22, len: 194, w: 29 },
    { angle: 0, len: 204, w: 31 },
    { angle: 22, len: 194, w: 29 },
    { angle: 44, len: 178, w: 26 },
  ];

  return (
    <svg
      viewBox="0 0 1200 610"
      fill="none"
      className={`block select-none pointer-events-none overflow-visible ${className}`}
      aria-hidden="true"
    >
      <defs>
        {/* Woven Sky-Slate silk ribbon gradient */}
        <linearGradient id="heroSkySilk" x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stopColor="#B8C9D6" />
          <stop offset="35%" stopColor="#D4E0E9" />
          <stop offset="68%" stopColor="#C2D2DD" />
          <stop offset="100%" stopColor="#A9BDCC" />
        </linearGradient>

        {/* Plush Velvet Old Bordeaux canopy depth gradient */}
        <radialGradient id="heroBordeauxCanopy" cx="50%" cy="82%" r="68%">
          <stop offset="0%" stopColor="#631214" />
          <stop offset="58%" stopColor="#4E0B0C" />
          <stop offset="100%" stopColor="#380708" />
        </radialGradient>

        {/* Botanical Dust-Soft Linen petal shading (lit left facet -> warm shaded base) */}
        <linearGradient id="heroLinenPetal" x1="0.2" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor="#EDE6D6" />
          <stop offset="48%" stopColor="#D9CEB8" />
          <stop offset="100%" stopColor="#BDAC91" />
        </linearGradient>

        {/* Velvet Mauve silk petal shading */}
        <linearGradient id="heroMauvePetal" x1="0.25" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#8A696A" />
          <stop offset="52%" stopColor="#6E4D4E" />
          <stop offset="100%" stopColor="#523536" />
        </linearGradient>

        {/* Warm Alabaster silk inner petal shading */}
        <linearGradient id="heroIvoryPetal" x1="0.3" y1="0" x2="0.7" y2="1">
          <stop offset="0%" stopColor="#FBF8F1" />
          <stop offset="60%" stopColor="#EFE9DC" />
          <stop offset="100%" stopColor="#D8CCB7" />
        </linearGradient>

        {/* Brushed Antique-Brass medallion bezel (ties Hero directly to Lady Justice & Gavel!) */}
        <linearGradient id="heroBrassBezel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F4E4BE" />
          <stop offset="35%" stopColor="#CDAE72" />
          <stop offset="72%" stopColor="#93733E" />
          <stop offset="100%" stopColor="#5E4620" />
        </linearGradient>

        {/* Deep Bordeaux Enamel Medallion Core */}
        <radialGradient id="heroMedallionEnamel" cx="38%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#681517" />
          <stop offset="62%" stopColor="#4C0B0C" />
          <stop offset="100%" stopColor="#2E0506" />
        </radialGradient>

        {/* Clip path keeping General Assembly amphitheater arcs softly inside the canopy */}
        <clipPath id="heroCanopyClip">
          <path d="M110 604 C136 420, 240 314, 346 294 C418 280, 464 218, 554 206 C638 194, 694 242, 768 242 C858 242, 936 298, 1002 364 C1064 426, 1088 512, 1094 604 Z" />
        </clipPath>

        {/* Soft physically-motivated ambient depth shadows between flowing botanical layers */}
        <filter id="heroSoftShadow" x="-14%" y="-14%" width="128%" height="132%">
          <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#2A1415" floodOpacity="0.18" />
        </filter>
        <filter id="heroPetalShadow" x="-18%" y="-14%" width="136%" height="136%">
          <feDropShadow dx="0" dy="6" stdDeviation="5.5" floodColor="#240809" floodOpacity="0.24" />
        </filter>
        <filter id="heroMedallionDepth" x="-22%" y="-22%" width="144%" height="148%">
          <feDropShadow dx="0" dy="10" stdDeviation="11" floodColor="#240809" floodOpacity="0.36" />
        </filter>
      </defs>

      {/* Floating Upper-Right Sculpted Sky-Slate Olive Crescent */}
      <g className="hero-crescent-float" filter="url(#heroSoftShadow)">
        <path
          d="M938 56 C956 126, 1004 176, 1078 192 C1096 224, 1070 272, 1020 266 C950 256, 904 172, 938 56 Z"
          fill="url(#heroSkySilk)"
        />
        <path
          d="M952 94 C970 154, 1006 200, 1056 222"
          stroke="#4E0B0C"
          strokeWidth="1.9"
          strokeLinecap="round"
          opacity="0.3"
        />
      </g>

      {/* Floating Upper-Left Diplomatic Compass Star & Sky Pearl */}
      <g className="hero-star-drift">
        <path
          d="M156 238 Q182 238 182 210 Q182 238 208 238 Q182 238 182 266 Q182 238 156 238 Z"
          fill="#6A494A"
          opacity="0.88"
        />
        <circle cx="228" cy="196" r="5.5" fill="#A9BDCC" />
      </g>

      {/* LAYER 1: Beloved Flowing Sky-Slate Woven-Silk Treaty Ribbon ("Blue Strike") */}
      <g className="hero-layer-a" filter="url(#heroSoftShadow)">
        <path
          d="M62 574 C92 380, 212 264, 328 240 C406 224, 448 160, 542 148 C632 136, 690 186, 766 184 C858 182, 942 242, 1016 312 C1086 380, 1122 472, 1138 574"
          stroke="url(#heroSkySilk)"
          strokeWidth="34"
          strokeLinecap="round"
        />
        {/* Delicate woven-silk top sheen highlight */}
        <path
          d="M68 566 C98 378, 216 264, 330 241 C408 225, 450 162, 542 150 C630 138, 688 187, 764 185 C854 183, 938 242, 1010 310 C1080 376, 1116 468, 1132 566"
          stroke="#F8F5EE"
          strokeWidth="1.4"
          opacity="0.52"
          strokeLinecap="round"
        />
        {/* Continuous diplomatic meridian dashed stitch */}
        <path
          d="M84 570 C112 390, 226 280, 334 258 C412 242, 454 180, 544 168 C630 156, 688 204, 762 202 C852 200, 932 258, 1004 326 C1070 390, 1106 478, 1120 570"
          stroke="#4E0B0C"
          strokeWidth="1.4"
          strokeDasharray="6 10"
          opacity="0.34"
          strokeLinecap="round"
        />
      </g>

      {/* LAYER 2: Grand Flowing Scalloped Old Bordeaux General Assembly Canopy */}
      <g className="hero-layer-b" filter="url(#heroSoftShadow)">
        <path
          d="M110 604 C136 420, 240 314, 346 294 C418 280, 464 218, 554 206 C638 194, 694 242, 768 242 C858 242, 936 298, 1002 364 C1064 426, 1088 512, 1094 604 Z"
          fill="url(#heroBordeauxCanopy)"
        />
        {/* Subtle engraved UN General Assembly concentric amphitheater tier arcs inside canopy */}
        <g clipPath="url(#heroCanopyClip)" stroke="#D4C8B2" fill="none">
          <circle cx="600" cy="522" r="244" strokeWidth="0.9" opacity="0.18" />
          <circle cx="600" cy="522" r="286" strokeWidth="0.9" strokeDasharray="4 7" opacity="0.22" />
          <circle cx="600" cy="522" r="328" strokeWidth="0.9" opacity="0.16" />
          <circle cx="600" cy="522" r="370" strokeWidth="0.9" strokeDasharray="3 9" opacity="0.18" />
          {/* Subtle radiating assembly aisle meridians */}
          <line x1="600" y1="522" x2="290" y2="270" strokeWidth="0.8" opacity="0.14" />
          <line x1="600" y1="522" x2="430" y2="170" strokeWidth="0.8" opacity="0.14" />
          <line x1="600" y1="522" x2="600" y2="140" strokeWidth="0.8" opacity="0.16" />
          <line x1="600" y1="522" x2="770" y2="170" strokeWidth="0.8" opacity="0.14" />
          <line x1="600" y1="522" x2="910" y2="270" strokeWidth="0.8" opacity="0.14" />
        </g>
        {/* Subtle satin velvet rim light along upper scalloped canopy */}
        <path
          d="M114 598 C140 420, 242 316, 346 296 C418 282, 464 220, 554 208 C638 196, 694 244, 768 244 C858 244, 936 300, 1000 364 C1060 424, 1084 508, 1090 598"
          stroke="#925254"
          strokeWidth="1.6"
          opacity="0.45"
        />
      </g>

      {/* LAYER 3: 8 Sculptural Flowing Botanical Olive-Laurel Petals in Warm Dust-Soft Linen */}
      <g className="hero-layer-c" filter="url(#heroPetalShadow)">
        {linenFronds.map((f, idx) => (
          <g key={`frond-${idx}`} transform={`translate(600 522) rotate(${f.angle})`}>
            {/* Flowing tapered botanical olive-leaf silhouette */}
            <path
              d={`M 0 0 C ${-f.w * 1.15} ${-f.len * 0.28}, ${-f.w * 0.92 + f.bend} ${-f.len * 0.74}, ${f.bend} ${-f.len} C ${f.w * 0.92 + f.bend} ${-f.len * 0.74}, ${f.w * 1.15} ${-f.len * 0.28}, 0 0 Z`}
              fill="url(#heroLinenPetal)"
              stroke="#F6F2E8"
              strokeWidth="1.1"
              strokeOpacity="0.65"
            />
            {/* Delicate botanical central leaf midrib vein + fine lateral nerve ticks */}
            <path
              d={`M 0 -46 Q ${f.bend * 0.6} ${-f.len * 0.56}, ${f.bend} ${-f.len + 14}`}
              stroke="#6A494A"
              strokeWidth="1.1"
              opacity="0.34"
              strokeLinecap="round"
            />
            <path
              d={`M ${f.bend * 0.35} ${-f.len * 0.48} L ${-f.w * 0.45} ${-f.len * 0.6} M ${f.bend * 0.35} ${-f.len * 0.48} L ${f.w * 0.45} ${-f.len * 0.6}`}
              stroke="#6A494A"
              strokeWidth="0.75"
              opacity="0.22"
              strokeLinecap="round"
            />
            <path
              d={`M ${f.bend * 0.62} ${-f.len * 0.68} L ${-f.w * 0.32} ${-f.len * 0.79} M ${f.bend * 0.62} ${-f.len * 0.68} L ${f.w * 0.32} ${-f.len * 0.79}`}
              stroke="#6A494A"
              strokeWidth="0.75"
              opacity="0.2"
              strokeLinecap="round"
            />
          </g>
        ))}
      </g>

      {/* LAYER 4: Flowing Velvet Mauve & Illuminated Warm-Alabaster Inner Silk Petal Crown */}
      <g className="hero-layer-d" filter="url(#heroPetalShadow)">
        {/* 6 Plush Velvet-Mauve Silk Petals */}
        {mauvePetals.map((p, idx) => (
          <g key={`mauve-${idx}`} transform={`translate(600 522) rotate(${p.angle})`}>
            <path
              d={`M 0 0 C ${-p.w * 1.15} ${-p.len * 0.3}, ${-p.w * 0.88} ${-p.len * 0.76}, 0 ${-p.len} C ${p.w * 0.88} ${-p.len * 0.76}, ${p.w * 1.15} ${-p.len * 0.3}, 0 0 Z`}
              fill="url(#heroMauvePetal)"
              stroke="#D4C8B2"
              strokeWidth="0.9"
              strokeOpacity="0.38"
            />
            <path
              d={`M 0 -58 L 0 ${-p.len + 18}`}
              stroke="#F1EDE4"
              strokeWidth="0.85"
              opacity="0.24"
              strokeLinecap="round"
            />
          </g>
        ))}

        {/* Fine antique-brass meridian filigree arc nesting behind the Alabaster inner crown */}
        <path
          d="M 426 522 A 174 174 0 0 1 774 522"
          stroke="url(#heroBrassBezel)"
          strokeWidth="1.4"
          strokeDasharray="3 7"
          opacity="0.72"
        />

        {/* 4 Illuminated Warm-Alabaster Silk Inner Petals */}
        {ivoryPetals.map((p, idx) => (
          <g key={`ivory-${idx}`} transform={`translate(600 522) rotate(${p.angle})`}>
            <path
              d={`M 0 0 C ${-p.w * 1.12} ${-p.len * 0.32}, ${-p.w * 0.84} ${-p.len * 0.78}, 0 ${-p.len} C ${p.w * 0.84} ${-p.len * 0.78}, ${p.w * 1.12} ${-p.len * 0.32}, 0 0 Z`}
              fill="url(#heroIvoryPetal)"
              stroke="#FFFFFF"
              strokeWidth="1"
              strokeOpacity="0.65"
            />
            <path
              d={`M 0 -64 L 0 ${-p.len + 18}`}
              stroke="#C9A86C"
              strokeWidth="0.85"
              opacity="0.45"
              strokeLinecap="round"
            />
          </g>
        ))}
      </g>

      {/* LAYER 5: Sovereign Cast-Brass & Old Bordeaux Medallion + 100% AUTHENTIC UNMODIFIED UN EMBLEM */}
      <g filter="url(#heroMedallionDepth)">
        {/* Turned antique-brass outer rim + sky-slate inlay hairline */}
        <circle cx="600" cy="512" r="95" fill="url(#heroBrassBezel)" />
        <circle cx="600" cy="512" r="89" fill="url(#heroMedallionEnamel)" />
        <circle cx="600" cy="512" r="83" stroke="#E9D6AE" strokeWidth="1" opacity="0.58" />
        <circle cx="600" cy="512" r="78" stroke="#C8D5DE" strokeWidth="0.7" strokeDasharray="2 5" opacity="0.42" />

        {/* Authentic, Unmodified Official United Nations Emblem — Strictly Upright & Undistorted */}
        <image
          href="/art/un-emblem-ivory.svg"
          x="536"
          y="457"
          width="128"
          height="110"
          preserveAspectRatio="xMidYMid meet"
        />
      </g>
    </svg>
  );
}

/**
 * Silky-smooth plush organic Bloom Wave SVG (viewBox 1800 x 1240).
 * Transitions About (#D4C8B2) seamlessly into Sky-Slate Chronicle (#C8D5DE).
 */
export function OrganicBloomWaveSvg({
  fill = "#C8D5DE",
  className = "w-full h-auto block",
}: {
  fill?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 1800 1240"
      fill="none"
      className={`select-none pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <rect x="0" y="610" width="1800" height="630" fill={fill} />
      <g fill={fill}>
        <path d="M-80 680 C-110 470, 30 330, 178 392 C310 448, 392 590, 445 720 L-80 720 Z" />
        <path d="M168 680 C92 430, 118 205, 272 178 C422 152, 520 355, 588 670 L168 680 Z" />
        <path d="M472 670 C420 380, 476 112, 648 92 C824 72, 916 320, 932 665 L472 670 Z" />
        <path d="M862 665 C878 320, 976 76, 1152 96 C1324 116, 1378 380, 1326 670 L862 665 Z" />
        <path d="M1212 670 C1280 355, 1378 152, 1528 178 C1682 205, 1708 430, 1632 680 L1212 670 Z" />
        <path d="M1355 720 C1408 590, 1490 448, 1622 392 C1770 330, 1910 470, 1880 680 L1880 720 Z" />
      </g>
    </svg>
  );
}

/**
 * Realistic PBR-Shaded Cast-Brass & Plush Velvet UN Olive-Laurel Convening Crest
 * (Chronicle -> Flagship Events).
 * Features sculpted botanical olive leaves with central veins & multi-stop metallic antique-brass
 * specular gradients, real cast shadows onto satin-lit velvet fabric, and an embossed enamel-and-brass
 * UN azimuthal globe medallion seal — zero flat cartoon ovals!
 */
export function RealisticUnLaurelTransitionSvg({
  className = "w-full h-full block",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 1800 220"
      preserveAspectRatio="xMidYMax slice"
      fill="none"
      className={`select-none pointer-events-none overflow-visible ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="brassLeafGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F5E5C0" />
          <stop offset="32%" stopColor="#D3B479" />
          <stop offset="72%" stopColor="#9A7A43" />
          <stop offset="100%" stopColor="#654B23" />
        </linearGradient>
        <linearGradient id="brassRimGrad" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#FAF0D4" />
          <stop offset="40%" stopColor="#C9A86C" />
          <stop offset="85%" stopColor="#7C5F30" />
          <stop offset="100%" stopColor="#4F3B1B" />
        </linearGradient>
        <linearGradient id="velvetCurtainGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7B5859" />
          <stop offset="28%" stopColor="#6F4D4E" />
          <stop offset="100%" stopColor="#6A494A" />
        </linearGradient>
        <radialGradient id="enamelCoreGrad" cx="38%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#641517" />
          <stop offset="65%" stopColor="#460A0B" />
          <stop offset="100%" stopColor="#2A0506" />
        </radialGradient>
        <filter id="brassDropShadow" x="-15%" y="-25%" width="130%" height="165%">
          <feDropShadow dx="2" dy="6" stdDeviation="4.5" floodColor="#230708" floodOpacity="0.46" />
        </filter>
      </defs>

      <path
        className="laurel-meridian-arc"
        d="M160 176 Q900 22 1640 176"
        stroke="url(#brassRimGrad)"
        strokeWidth="1.4"
        strokeDasharray="5 9"
        opacity="0.62"
      />

      <path
        d="M0 164 C360 154, 620 98, 900 88 C1180 98, 1440 154, 1800 164 L1800 220 L0 220 Z"
        fill="url(#velvetCurtainGrad)"
      />
      <path
        d="M0 164 C360 154, 620 98, 900 88 C1180 98, 1440 154, 1800 164"
        stroke="#A48482"
        strokeWidth="1.4"
        opacity="0.55"
      />

      <g className="laurel-bough-left" filter="url(#brassDropShadow)">
        <path
          d="M862 88 C752 86, 634 112, 500 150"
          stroke="url(#brassRimGrad)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {[
          { x: 822, y: 80, rot: -16, s: 1.04 },
          { x: 768, y: 87, rot: -20, s: 1.06 },
          { x: 714, y: 98, rot: -24, s: 1.04 },
          { x: 658, y: 112, rot: -26, s: 0.98 },
          { x: 604, y: 126, rot: -28, s: 0.92 },
          { x: 552, y: 140, rot: -25, s: 0.84 },
        ].map((leaf, i) => (
          <g key={`lu-${i}`} transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.rot}) scale(${leaf.s})`}>
            <path d="M-24 0 C-12 -9, 10 -8, 24 0 C10 8, -12 9, -24 0 Z" fill="url(#brassLeafGrad)" />
            <path d="M-19 0 Q0 -1.2 19 0" stroke="#5A421D" strokeWidth="0.9" opacity="0.55" />
          </g>
        ))}
        {[
          { x: 804, y: 103, rot: 26, s: 0.92 },
          { x: 750, y: 113, rot: 24, s: 0.94 },
          { x: 696, y: 125, rot: 21, s: 0.9 },
          { x: 642, y: 138, rot: 18, s: 0.86 },
          { x: 588, y: 150, rot: 15, s: 0.78 },
        ].map((leaf, i) => (
          <g key={`ll-${i}`} transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.rot}) scale(${leaf.s})`}>
            <path d="M-22 0 C-11 -8, 9 -7, 22 0 C9 7, -11 8, -22 0 Z" fill="url(#brassLeafGrad)" />
            <path d="M-17 0 Q0 1 17 0" stroke="#5A421D" strokeWidth="0.85" opacity="0.5" />
          </g>
        ))}
      </g>

      <g className="laurel-bough-right" filter="url(#brassDropShadow)">
        <path
          d="M938 88 C1048 86, 1166 112, 1300 150"
          stroke="url(#brassRimGrad)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {[
          { x: 978, y: 80, rot: 16, s: 1.04 },
          { x: 1032, y: 87, rot: 20, s: 1.06 },
          { x: 1086, y: 98, rot: 24, s: 1.04 },
          { x: 1142, y: 112, rot: 26, s: 0.98 },
          { x: 1196, y: 126, rot: 28, s: 0.92 },
          { x: 1248, y: 140, rot: 25, s: 0.84 },
        ].map((leaf, i) => (
          <g key={`ru-${i}`} transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.rot}) scale(${leaf.s})`}>
            <path d="M-24 0 C-12 -9, 10 -8, 24 0 C10 8, -12 9, -24 0 Z" fill="url(#brassLeafGrad)" />
            <path d="M-19 0 Q0 -1.2 19 0" stroke="#5A421D" strokeWidth="0.9" opacity="0.55" />
          </g>
        ))}
        {[
          { x: 996, y: 103, rot: -26, s: 0.92 },
          { x: 1050, y: 113, rot: -24, s: 0.94 },
          { x: 1104, y: 125, rot: -21, s: 0.9 },
          { x: 1158, y: 138, rot: -18, s: 0.86 },
          { x: 1212, y: 150, rot: -15, s: 0.78 },
        ].map((leaf, i) => (
          <g key={`rl-${i}`} transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.rot}) scale(${leaf.s})`}>
            <path d="M-22 0 C-11 -8, 9 -7, 22 0 C9 7, -11 8, -22 0 Z" fill="url(#brassLeafGrad)" />
            <path d="M-17 0 Q0 1 17 0" stroke="#5A421D" strokeWidth="0.85" opacity="0.5" />
          </g>
        ))}
      </g>

      {/* EMBOSSED CAST-BRASS & BORDEAUX ENAMEL MEDALLION WITH 100% AUTHENTIC UNMODIFIED UN EMBLEM */}
      <g className="laurel-center-crest" filter="url(#brassDropShadow)">
        <circle cx="900" cy="86" r="40" fill="url(#brassRimGrad)" />
        <circle cx="900" cy="86" r="34.5" fill="url(#enamelCoreGrad)" stroke="#F5E5C0" strokeWidth="1" opacity="0.96" />
        <image
          href="/art/un-emblem-brass.svg"
          x="872"
          y="62"
          width="56"
          height="48"
          preserveAspectRatio="xMidYMid meet"
        />
      </g>
    </svg>
  );
}

/**
 * Serene Sunlit Morning-Mist Horizon Wave (Flagship Events -> Photographic Gallery).
 * Retained smooth dual-layer wave welcoming the reader back into bright Alabaster.
 */
export function MorningMistHorizonSvg({
  veilColor = "#C8D5DE",
  fillColor = "#F1EDE4",
  className = "w-full h-full block",
}: {
  veilColor?: string;
  fillColor?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 1800 180"
      preserveAspectRatio="none"
      fill="none"
      className={`select-none pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <path
        d="M0 54 C320 130, 680 16, 1040 94 C1360 162, 1600 44, 1800 92 L1800 180 L0 180 Z"
        fill={veilColor}
        opacity="0.54"
      />
      <path
        d="M0 84 C340 148, 700 44, 1080 112 C1390 166, 1610 68, 1800 114 L1800 180 L0 180 Z"
        fill={fillColor}
      />
    </svg>
  );
}

export function SteppedTerraceDivider({
  topColor = "#F1EDE4",
  bottomColor = "#4E0B0C",
  className = "w-full h-12 sm:h-16 block",
}: {
  topColor?: string;
  bottomColor?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 1440 80"
      preserveAspectRatio="none"
      className={`select-none pointer-events-none ${className}`}
      style={{ backgroundColor: topColor }}
      aria-hidden="true"
    >
      <path
        d="M0 80 V56 H220 V34 H460 V14 H980 V34 H1220 V56 H1440 V80 Z"
        fill={bottomColor}
      />
    </svg>
  );
}

export function EngravedMeridianDial({
  stroke = "#4E0B0C",
  className = "w-[560px] h-[560px]",
}: {
  stroke?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 600 600"
      fill="none"
      className={`block select-none pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <g stroke={stroke}>
        <circle cx="300" cy="300" r="286" strokeWidth="0.8" strokeDasharray="3 9" opacity="0.5" />
        <circle cx="300" cy="300" r="244" strokeWidth="0.7" opacity="0.24" />
        <circle cx="300" cy="300" r="192" strokeWidth="0.6" strokeDasharray="1 7" opacity="0.32" />
        <circle cx="300" cy="300" r="136" strokeWidth="0.6" opacity="0.2" />
        <line x1="300" y1="8" x2="300" y2="592" strokeWidth="0.6" opacity="0.2" />
        <line x1="8" y1="300" x2="592" y2="300" strokeWidth="0.6" opacity="0.2" />
        <line x1="300" y1="6" x2="300" y2="26" strokeWidth="1.3" opacity="0.6" />
        <line x1="300" y1="574" x2="300" y2="594" strokeWidth="1.3" opacity="0.6" />
        <line x1="6" y1="300" x2="26" y2="300" strokeWidth="1.3" opacity="0.6" />
        <line x1="574" y1="300" x2="594" y2="300" strokeWidth="1.3" opacity="0.6" />
      </g>
    </svg>
  );
}

export function WingCardIllustration({
  motif,
  stroke = "#F1EDE4",
  accent = "#D4C8B2",
  className = "w-44 h-44",
}: {
  motif: "debate" | "design" | "camera" | "editorial" | "tech" | "social";
  stroke?: string;
  accent?: string;
  className?: string;
}) {
  switch (motif) {
    case "debate":
      return (
        <svg viewBox="0 0 220 220" fill="none" className={className} aria-hidden="true">
          <circle cx="110" cy="110" r="88" stroke={accent} strokeWidth="1" opacity="0.45" />
          <image
            href="/art/un-emblem-ivory.svg"
            x="40"
            y="50"
            width="140"
            height="120"
            preserveAspectRatio="xMidYMid meet"
          />
        </svg>
      );

    case "design":
      return (
        <svg viewBox="0 0 220 220" fill="none" className={className} aria-hidden="true">
          <path d="M58 178 V96 C58 64 81 42 110 42 C139 42 162 64 162 96 V178 H58 Z" stroke={stroke} strokeWidth="1.3" />
          <circle cx="110" cy="96" r="28" stroke={accent} strokeWidth="1.1" strokeDasharray="3 5" />
          <path d="M110 74 L132 132 L110 154 L88 132 Z" stroke={stroke} strokeWidth="1.3" />
          <line x1="110" y1="74" x2="110" y2="122" stroke={accent} strokeWidth="1.1" />
          <circle cx="110" cy="126" r="4" fill={accent} />
        </svg>
      );

    case "camera":
      return (
        <svg viewBox="0 0 220 220" fill="none" className={className} aria-hidden="true">
          <rect x="44" y="76" width="132" height="90" rx="12" stroke={stroke} strokeWidth="1.3" />
          <path d="M84 76 L96 58 H124 L136 76" stroke={stroke} strokeWidth="1.3" />
          <circle cx="110" cy="121" r="32" stroke={accent} strokeWidth="1.3" />
          <circle cx="110" cy="121" r="19" stroke={stroke} strokeWidth="1" strokeDasharray="2 4" />
          <circle cx="110" cy="121" r="6" stroke={accent} strokeWidth="1.2" />
          <circle cx="154" cy="94" r="4" fill={accent} />
        </svg>
      );

    case "editorial":
      return (
        <svg viewBox="0 0 220 220" fill="none" className={className} aria-hidden="true">
          <rect x="52" y="42" width="96" height="136" rx="4" stroke={stroke} strokeWidth="1.3" />
          <line x1="68" y1="74" x2="132" y2="74" stroke={accent} strokeWidth="1.1" />
          <line x1="68" y1="92" x2="126" y2="92" stroke={accent} strokeWidth="1.1" />
          <line x1="68" y1="110" x2="132" y2="110" stroke={accent} strokeWidth="1.1" />
          <line x1="68" y1="128" x2="108" y2="128" stroke={accent} strokeWidth="1.1" />
          <circle cx="86" cy="154" r="11" stroke={accent} strokeWidth="1.2" />
          <path d="M122 164 C144 114, 168 72, 190 46 C182 94, 162 136, 130 164 Z" stroke={stroke} strokeWidth="1.3" />
          <line x1="114" y1="178" x2="178" y2="62" stroke={accent} strokeWidth="1.2" />
        </svg>
      );

    case "tech":
      return (
        <svg viewBox="0 0 220 220" fill="none" className={className} aria-hidden="true">
          <circle cx="110" cy="110" r="62" stroke={accent} strokeWidth="1" strokeDasharray="3 6" />
          <ellipse cx="110" cy="110" rx="62" ry="24" transform="rotate(-28 110 110)" stroke={stroke} strokeWidth="1.2" />
          <ellipse cx="110" cy="110" rx="62" ry="24" transform="rotate(28 110 110)" stroke={stroke} strokeWidth="1.2" />
          <circle cx="110" cy="110" r="10" stroke={accent} strokeWidth="1.4" />
          <circle cx="58" cy="86" r="4" fill={accent} />
          <circle cx="162" cy="134" r="4" fill={accent} />
          <circle cx="136" cy="54" r="4" fill={stroke} />
          <circle cx="84" cy="166" r="4" fill={stroke} />
        </svg>
      );

    case "social":
      return (
        <svg viewBox="0 0 220 220" fill="none" className={className} aria-hidden="true">
          <path d="M74 68 A48 48 0 0 0 74 134" stroke={accent} strokeWidth="1.2" strokeLinecap="round" />
          <path d="M56 54 A70 70 0 0 0 56 148" stroke={accent} strokeWidth="0.9" strokeDasharray="3 5" strokeLinecap="round" />
          <path d="M146 68 A48 48 0 0 1 146 134" stroke={accent} strokeWidth="1.2" strokeLinecap="round" />
          <path d="M164 54 A70 70 0 0 1 164 148" stroke={accent} strokeWidth="0.9" strokeDasharray="3 5" strokeLinecap="round" />
          <rect x="92" y="54" width="36" height="66" rx="18" stroke={stroke} strokeWidth="1.4" />
          <line x1="96" y1="76" x2="124" y2="76" stroke={accent} strokeWidth="1" />
          <line x1="94" y1="88" x2="126" y2="88" stroke={accent} strokeWidth="1" />
          <line x1="96" y1="100" x2="124" y2="100" stroke={accent} strokeWidth="1" />
          <path d="M80 96 V106 A30 30 0 0 0 140 106 V96" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
          <line x1="110" y1="136" x2="110" y2="174" stroke={stroke} strokeWidth="1.4" />
          <line x1="82" y1="176" x2="138" y2="176" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
  }
}

export function EventMotifChip({
  motif,
  className = "w-5 h-5",
}: {
  motif: "gavel" | "flags" | "globe" | "justice";
  className?: string;
}) {
  if (motif === "gavel") {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <line x1="7" y1="24" x2="25" y2="24" stroke="#4E0B0C" strokeWidth="1.8" strokeLinecap="round" />
        <rect x="11" y="7" width="8" height="12" rx="2" transform="rotate(-34 11 7)" stroke="#4E0B0C" strokeWidth="1.6" />
        <line x1="16" y1="13" x2="26" y2="22" stroke="#6A494A" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (motif === "flags") {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <line x1="8" y1="6" x2="8" y2="26" stroke="#4E0B0C" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M9 8 C14 6, 18 10, 24 8 V18 C18 20, 14 16, 9 18 Z" stroke="#4E0B0C" strokeWidth="1.5" />
      </svg>
    );
  }
  if (motif === "globe") {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <circle cx="16" cy="16" r="10" stroke="#4E0B0C" strokeWidth="1.5" />
        <ellipse cx="16" cy="16" rx="5" ry="10" stroke="#6A494A" strokeWidth="1.2" />
        <line x1="6" y1="16" x2="26" y2="16" stroke="#6A494A" strokeWidth="1.2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <line x1="16" y1="6" x2="16" y2="25" stroke="#4E0B0C" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="7" y1="11" x2="25" y2="11" stroke="#4E0B0C" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M5 19 H13 C12 22 10 23 9 23 C8 23 6 22 5 19 Z" stroke="#6A494A" strokeWidth="1.4" />
      <path d="M19 19 H27 C26 22 24 23 23 23 C22 23 20 22 19 19 Z" stroke="#6A494A" strokeWidth="1.4" />
    </svg>
  );
}
