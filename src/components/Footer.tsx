import { useEffect, useRef } from "react";
import { SOCIETY_COPY } from "../data/societyData";
import { CINEMA_EASE, getGsap } from "../lib/gsapSetup";
import { MunsocCrestWordmark, SteppedTerraceDivider } from "./DiplomaticArt";
import type { PageRoute } from "./Navbar";

interface FooterProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
}

/**
 * Luxury Old Bordeaux (#4E0B0C) Wine-Cellar Footer:
 * Clean header (no street address or pin code above MUNSOC), fixed custom MUNSOC wordmark,
 * strictly Instagram, LinkedIn, Email links, and two-tone Linen+Gold logo.
 */
export function Footer({ currentPage, onNavigate }: FooterProps) {
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      gsap.from(".munsoc-letter", {
        y: 56,
        opacity: 0,
        duration: 1.0,
        stagger: 0.08,
        ease: CINEMA_EASE,
        clearProps: "transform",
        scrollTrigger: {
          trigger: footerRef.current,
          start: "top 80%",
          once: true,
        },
      });

      gsap.from(".munsoc-accent", {
        opacity: 0,
        duration: 0.9,
        delay: 0.35,
        ease: CINEMA_EASE,
        scrollTrigger: {
          trigger: footerRef.current,
          start: "top 80%",
          once: true,
        },
      });
    }, footerRef);

    return () => ctx.revert();
  }, []);

  const topDividerColor =
    currentPage === "teams"
      ? "#C8D5DE"
      : currentPage === "resources"
        ? "#D4C8B2"
        : "#F1EDE4";

  return (
    <div className="relative z-40">
      <SteppedTerraceDivider topColor={topDividerColor} bottomColor="#4E0B0C" />
      <footer
        ref={footerRef}
        data-nav-theme="bordeaux"
        className="relative bg-[#4e0b0c] text-[#f1ede4] pt-10 sm:pt-16 pb-10 sm:pb-12 px-4 sm:px-10 overflow-x-clip"
      >
        <div className="max-w-[1360px] 2xl:max-w-[1480px] mx-auto flex flex-col">
          {/* Clean minimal top bar (no street address or pin code above MUNSOC) */}
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 pb-4 sm:pb-6 border-b border-[#d4c8b2]/24 font-arch font-bold text-[11px] sm:text-sm uppercase tracking-[0.15em] sm:tracking-[0.18em] text-[#d4c8b2]">
            <span>RNSIT MUNSOC</span>
            <span>Bengaluru · Est. 2023</span>
          </div>

          {/* Bold Custom-Crafted Monumental MUNSOC Vector Wordmark (Live Dove Perch Target) */}
          <div className="py-6 sm:py-12">
            <div data-dove-wordmark="true" className="w-full">
              <MunsocCrestWordmark
                fill="#F1EDE4"
                cutFill="#4E0B0C"
                accentFill="#D4C8B2"
                accentSecondary="#C8D5DE"
                showSubline={true}
                className="w-full h-auto"
              />
            </div>
          </div>

          {/* Strictly Instagram, LinkedIn, and Email in Dust-Soft Linen Italic Serif */}
          <div className="flex flex-wrap items-center justify-center gap-x-7 min-[400px]:gap-x-10 sm:gap-x-20 gap-y-3 sm:gap-y-4 pb-8 sm:pb-10 border-b border-[#d4c8b2]/24">
            {SOCIETY_COPY.contact.socials.map((soc) => (
              <a
                key={soc.label}
                href={soc.href}
                target={soc.href.startsWith("http") ? "_blank" : undefined}
                rel={soc.href.startsWith("http") ? "noreferrer" : undefined}
                className="editorial-link font-serif italic font-semibold text-2xl min-[400px]:text-3xl sm:text-[2.45rem] leading-none text-[#d4c8b2] hover:text-[#f1ede4] transition-colors"
              >
                {soc.label}
              </a>
            ))}
          </div>

          {/* Bottom Two-Color Logo, 3 Page Links & Copyright Row */}
          <div className="pt-6 sm:pt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs sm:text-sm font-body text-[#f1ede4]/80">
            <div className="flex items-center justify-center sm:justify-start gap-4">
              <button
                type="button"
                onClick={() => onNavigate("home")}
                aria-label="Return to RNSIT MUNSOC home"
                className="inline-flex items-center cursor-pointer hover:opacity-85 transition-opacity"
              >
                <img
                  src="/rnsit-munsoc-logo-linen-slate.webp"
                  alt="RNSIT Model United Nations Society"
                  loading="lazy"
                  decoding="async"
                  className="h-7 sm:h-8 w-auto object-contain select-none"
                />
              </button>
              <span className="hidden md:inline text-[#d4c8b2]/80">
                RNS Institute of Technology
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-5 sm:gap-x-6 gap-y-2 font-arch font-bold text-xs uppercase tracking-[0.14em] sm:tracking-[0.16em]">
              <button
                type="button"
                onClick={() => onNavigate("events")}
                className="hover:text-[#d4c8b2] transition-colors cursor-pointer"
              >
                Events
              </button>
              <button
                type="button"
                onClick={() => onNavigate("teams")}
                className="hover:text-[#d4c8b2] transition-colors cursor-pointer"
              >
                Teams
              </button>
              <button
                type="button"
                onClick={() => onNavigate("resources")}
                className="hover:text-[#d4c8b2] transition-colors cursor-pointer"
              >
                Resources
              </button>
              <span className="text-[#d4c8b2]/60 font-normal">2026 © RNSIT MUNSOC</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
