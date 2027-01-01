import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { getGsap } from "../lib/gsapSetup";
import { measureThemeBands, type CachedThemeBand } from "../utils/scrollAnchors";

export type PageRoute = "home" | "events" | "teams" | "resources";
type NavTheme = "alabaster" | "linen" | "sky" | "mauve" | "bordeaux";

const NAV_PAGES: readonly { id: Exclude<PageRoute, "home">; label: string }[] = [
  { id: "events", label: "Events" },
  { id: "teams", label: "Teams" },
  { id: "resources", label: "Resources" },
];

const THEME_STYLES: Record<
  NavTheme,
  {
    isDark: boolean;
    pillBg: string;
    activeLink: string;
    idleLink: string;
    logoFrame: string;
  }
> = {
  alabaster: {
    isDark: false,
    pillBg:
      "bg-[#f8f6f2]/90 border-[#4e0b0c]/16 backdrop-blur-md shadow-[0_10px_26px_-16px_rgba(78,11,12,0.28)]",
    activeLink: "bg-[#4e0b0c] text-[#f1ede4]",
    idleLink: "text-[#4e0b0c] hover:text-[#6a494a]",
    logoFrame:
      "bg-[#f8f6f2]/92 border-[#4e0b0c]/16 backdrop-blur-md shadow-[0_10px_26px_-16px_rgba(78,11,12,0.24)]",
  },
  linen: {
    isDark: false,
    pillBg:
      "bg-[#f8f6f2]/92 border-[#4e0b0c]/18 backdrop-blur-md shadow-[0_10px_26px_-16px_rgba(78,11,12,0.28)]",
    activeLink: "bg-[#4e0b0c] text-[#f1ede4]",
    idleLink: "text-[#4e0b0c] hover:text-[#6a494a]",
    logoFrame:
      "bg-[#f8f6f2]/94 border-[#4e0b0c]/18 backdrop-blur-md shadow-[0_10px_26px_-16px_rgba(78,11,12,0.26)]",
  },
  sky: {
    isDark: false,
    pillBg:
      "bg-[#f8f6f2]/92 border-[#4e0b0c]/16 backdrop-blur-md shadow-[0_10px_26px_-16px_rgba(78,11,12,0.24)]",
    activeLink: "bg-[#4e0b0c] text-[#f1ede4]",
    idleLink: "text-[#4e0b0c] hover:text-[#6a494a]",
    logoFrame:
      "bg-[#f8f6f2]/94 border-[#4e0b0c]/16 backdrop-blur-md shadow-[0_10px_26px_-16px_rgba(78,11,12,0.24)]",
  },
  mauve: {
    isDark: true,
    pillBg:
      "bg-[#360708]/78 border-[#d4c8b2]/32 backdrop-blur-md shadow-[0_12px_28px_-14px_rgba(0,0,0,0.48)]",
    activeLink: "bg-[#f1ede4] text-[#4e0b0c]",
    idleLink: "text-[#f1ede4]/92 hover:text-[#d4c8b2]",
    logoFrame:
      "bg-[#360708]/78 border-[#d4c8b2]/32 backdrop-blur-md shadow-[0_12px_28px_-14px_rgba(0,0,0,0.48)]",
  },
  bordeaux: {
    isDark: true,
    pillBg:
      "bg-[#2a0506]/84 border-[#d4c8b2]/32 backdrop-blur-md shadow-[0_12px_28px_-14px_rgba(0,0,0,0.52)]",
    activeLink: "bg-[#f1ede4] text-[#4e0b0c]",
    idleLink: "text-[#f1ede4]/92 hover:text-[#d4c8b2]",
    logoFrame:
      "bg-[#2a0506]/84 border-[#d4c8b2]/32 backdrop-blur-md shadow-[0_12px_28px_-14px_rgba(0,0,0,0.52)]",
  },
};

interface NavbarProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  onPrefetch?: (page: PageRoute) => void;
}

export function Navbar({ currentPage, onNavigate, onPrefetch }: NavbarProps) {
  const [theme, setTheme] = useState<NavTheme>("alabaster");

  useEffect(() => {
    const { ScrollTrigger } = getGsap();
    let bands: CachedThemeBand[] = [];
    let rafPending = false;

    const refreshBands = () => {
      bands = measureThemeBands();
    };

    const runCheck = () => {
      rafPending = false;
      if (bands.length === 0) refreshBands();
      const docProbeY = window.scrollY + 44;
      for (let i = bands.length - 1; i >= 0; i--) {
        const b = bands[i];
        if (b.top <= docProbeY && b.bottom >= docProbeY) {
          const next = b.theme as NavTheme;
          if (next in THEME_STYLES) {
            setTheme((prev) => (prev === next ? prev : next));
          }
          return;
        }
      }
      setTheme((prev) => (prev === "alabaster" ? prev : "alabaster"));
    };

    const onScroll = () => {
      if (!rafPending) {
        rafPending = true;
        window.requestAnimationFrame(runCheck);
      }
    };

    const onLayoutChange = () => {
      refreshBands();
      onScroll();
    };

    refreshBands();
    runCheck();
    const t = window.setTimeout(onLayoutChange, 360);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onLayoutChange, { passive: true });
    ScrollTrigger.addEventListener("refresh", onLayoutChange);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onLayoutChange);
      ScrollTrigger.removeEventListener("refresh", onLayoutChange);
    };
  }, [currentPage]);

  const styles = THEME_STYLES[theme];

  return (
    <header
      className="fixed top-0 inset-x-0 z-[70] pointer-events-none"
      style={{ transform: "translateZ(0)" }}
    >
      <div className="max-w-[1440px] 2xl:max-w-[1560px] mx-auto px-2.5 min-[400px]:px-3.5 sm:px-8 h-16 sm:h-20 flex items-center justify-between gap-1.5 min-[400px]:gap-2.5 sm:gap-3">
        {/* Top-Left: High-Pop Two-Color Official RNSIT MUNSOC Logo inside subtle theme-adaptive capsule */}
        <button
          type="button"
          onClick={() => onNavigate("home")}
          aria-label="RNSIT Model United Nations Society, return to home"
          title="Return to RNSIT MUNSOC Home"
          className={`pointer-events-auto inline-flex items-center px-2.5 min-[400px]:px-3 sm:px-4 py-1 sm:py-1.5 rounded-full border transition-all duration-400 hover:scale-[1.02] cursor-pointer shrink-0 ${styles.logoFrame}`}
        >
          <img
            src={
              styles.isDark
                ? "/rnsit-munsoc-logo-linen-slate.webp"
                : "/rnsit-munsoc-logo-bordeaux-slate.webp"
            }
            alt="RNSIT Model United Nations Society"
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="h-5 min-[400px]:h-6 sm:h-8 w-auto max-w-[114px] min-[400px]:max-w-[146px] sm:max-w-[235px] object-contain select-none"
          />
        </button>

        {/* Top-Right: Strictly the 3 next-page options in exact order — Events, Teams, Resources */}
        <nav
          aria-label="Primary navigation"
          className={`pointer-events-auto inline-flex items-center gap-0.5 sm:gap-1.5 px-1 sm:px-1.5 py-1 sm:py-1.5 rounded-full border transition-colors duration-400 ${styles.pillBg}`}
        >
          {NAV_PAGES.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                onMouseEnter={() => onPrefetch?.(item.id)}
                onFocus={() => onPrefetch?.(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`relative px-2 min-[400px]:px-2.5 sm:px-5 py-1.5 rounded-full font-arch font-bold text-[0.66rem] min-[400px]:text-[0.74rem] sm:text-[0.88rem] uppercase tracking-[0.06em] min-[400px]:tracking-[0.09em] sm:tracking-[0.14em] transition-colors duration-300 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? styles.isDark
                      ? "text-[#4e0b0c]"
                      : "text-[#f1ede4]"
                    : styles.idleLink
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="munsoc-nav-active-pill"
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 32,
                      mass: 0.78,
                    }}
                    className={`absolute inset-0 rounded-full ${
                      styles.isDark ? "bg-[#f1ede4]" : "bg-[#4e0b0c]"
                    }`}
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
