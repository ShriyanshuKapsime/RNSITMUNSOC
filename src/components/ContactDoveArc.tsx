/**
 * Architectural Semicircular Diplomatic Horizon directly above the Old Bordeaux Footer.
 * Pairs with `<DiplomaticDoveOverlay />` (`data-dove-arc="true"` & `#contact-dove-shadow`):
 * as the visitor scrolls past this arc, the theme-matched 3D Peace Dove glides smoothly along
 * the dashed Sky-Slate semicircle before swooping down to perch and hop across `MUNSOC` in the footer!
 */
export function ContactDoveArc({ className = "" }: { className?: string }) {
  return (
    <div
      data-dove-arc="true"
      className={`relative w-full max-w-[760px] mx-auto select-none pointer-events-none ${className}`}
      style={{ aspectRatio: "760 / 265" }}
      role="img"
      aria-label="Semicircular diplomatic horizon guiding the peace dove toward the MUNSOC footer"
    >
      <svg
        viewBox="0 0 760 265"
        fill="none"
        className="w-full h-full block overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="doveHorizonGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#D4C8B2" stopOpacity="0" />
            <stop offset="20%" stopColor="#D4C8B2" stopOpacity="0.92" />
            <stop offset="50%" stopColor="#C1AF93" />
            <stop offset="80%" stopColor="#D4C8B2" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#D4C8B2" stopOpacity="0" />
          </linearGradient>
          <filter id="doveShadowBlur" x="-30%" y="-60%" width="160%" height="220%">
            <feGaussianBlur stdDeviation="4.5" />
          </filter>
        </defs>

        {/* Exact semicircular Sky-Slate flight path guiding the scroll-responsive peace dove */}
        <path
          d="M 137.5 206.2 A 278 196 0 0 1 622.5 206.2"
          stroke="#9BB6C9"
          strokeWidth="1.2"
          strokeDasharray="4 8"
          opacity="0.62"
          strokeLinecap="round"
        />

        {/* Refined Semicircular Diplomatic Horizon Dome rising cleanly above the Footer */}
        <path d="M 110 254 A 295 142 0 0 1 650 254" fill="#E5DCCB" opacity="0.45" />
        <path
          d="M 108 252 A 295 142 0 0 1 652 252"
          stroke="url(#doveHorizonGrad)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M 140 254 A 262 124 0 0 1 620 254"
          stroke="#4E0B0C"
          strokeWidth="0.9"
          opacity="0.26"
          strokeLinecap="round"
        />
        {/* Quiet cardinal horizon registration ticks seated flush on the dome */}
        <circle cx="380" cy="165" r="2.4" fill="#4E0B0C" opacity="0.42" />
        <circle cx="242" cy="181.5" r="1.9" fill="#6A494A" opacity="0.36" />
        <circle cx="518" cy="181.5" r="1.9" fill="#6A494A" opacity="0.36" />

        {/* Soft Gaussian-blurred cast shadow driven live by DiplomaticDoveOverlay */}
        <ellipse
          id="contact-dove-shadow"
          cx="380"
          cy="173"
          rx="30"
          ry="5.5"
          fill="#4E0B0C"
          opacity="0"
          filter="url(#doveShadowBlur)"
        />
      </svg>
    </div>
  );
}
