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
