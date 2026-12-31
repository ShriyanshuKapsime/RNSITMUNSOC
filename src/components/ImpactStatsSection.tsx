import { useEffect, useRef, useState } from "react";
import { SCRUB_WEIGHT, getGsap, smoothScrollTo } from "../lib/gsapSetup";
import { computePinnedChapterScrollY } from "../utils/motionMath";
import { SteppedTerraceDivider } from "./DiplomaticArt";
import { SafeImage } from "./SafeImage";

const ACHIEVEMENTS = [
  {
    index: "01",
    metric: "10,587",
    title: "Plastic-Free Kadalekayi Parishe",
    meta: "2,086 Participants | Dec 2026",
    detail:
      "Mobilized RNSIT with Climate Cell & Zero Waste Collective to craft 10,587 newspaper bags for Bengaluru's iconic groundnut fair.",
    image: "/photos/drive/kadlekayi-parishe-12.webp",
    imageAlt: "Volunteers celebrating 10,587 eco-friendly newspaper bags for Kadalekayi Parishe",
  },
  {
    index: "02",
    metric: "150+",
    title: "RNSMUN'26 Flagship Summit",
    meta: "6 Committees | ₹1L+ Prize Pool",
    detail:
      "Convened inter-collegiate delegates across UNSC, UNHRC, DISEC, Lok Sabha, UNODC, and International Press over two intense days.",
    image: "/photos/drive/rnsmun-01.webp",
    imageAlt: "Delegates debating across six committees at RNSMUN'26",
  },
  {
    index: "03",
    metric: "170+",
    title: "Atlas Quiz & Qlue Quiz Club",
    meta: "15+ Bengaluru Colleges | 2024 to 2026",
    detail:
      "Expanded intercollegiate geopolitics quizzing across Bengaluru and founded the dedicated Qlue Quiz Club in 2026.",
    image: "/photos/atlas-1.webp",
    imageAlt: "Intercollegiate quizzers on stage at Atlas World Affairs Quiz",
  },
  {
    index: "04",
    metric: "60+",
    title: "Active Student Secretariat",
    meta: "6 Specialized Wings | 10+ Hosted Events",
    detail:
      "Three editions of Nexus IntraMUN, weekly mock-council training sessions, campus stormwater audits, and nature initiatives since 2023.",
    image: "/photos/drive/rnsmun-13.webp",
    imageAlt: "RNSIT MUNSOC Secretariat and active student members",
  },
] as const;

/**
 * Redesigned "Our Achievements" Section (#achievements, Dust-Soft Linen #D4C8B2):
 * - Replaces the sparse "Verified Record" layout with a rich, cohesive 4-row Architectural
 *   Achievement Ledger paired side-by-side with a live Arch-Masked Photographic Stage.
 * - Zero wasted space, zero truncated labels, and smooth expanding Arch-Dome entrance!
 */
export function ImpactStatsSection() {
  const outerRef = useRef<HTMLDivElement>(null);
  const pedimentRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const triggerBoundsRef = useRef<{ start: number; end: number } | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const { gsap, ScrollTrigger } = getGsap();
    const ctx = gsap.context(() => {
      // Distinct Classical 3-Tier Stepped Podium Pediment unfolding horizontally from center!
      if (pedimentRef.current) {
        gsap.fromTo(
          pedimentRef.current,
          { scaleX: 0.72, opacity: 0.55 },
          {
            scaleX: 1,
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: outerRef.current,
              start: "top 95%",
              end: "top 25%",
              scrub: 0.3,
            },
          }
        );
      }

      // Pin Achievements ledger ONLY on Desktop/Laptop (>= 1024px) — instant tap-to-inspect on Mobile/Tablet!
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const st = ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * 2.0)}`,
          pin: true,
          scrub: SCRUB_WEIGHT,
          anticipatePin: 1,
          onUpdate: (self) => {
            const idx = Math.min(
              ACHIEVEMENTS.length - 1,
              Math.round(self.progress * (ACHIEVEMENTS.length - 1))
            );
            setActiveIndex(idx);
          },
        });

        triggerBoundsRef.current = { start: st.start, end: st.end };
        const onRefresh = () => {
          triggerBoundsRef.current = { start: st.start, end: st.end };
        };
        ScrollTrigger.addEventListener("refresh", onRefresh);
        return () => {
          triggerBoundsRef.current = null;
          ScrollTrigger.removeEventListener("refresh", onRefresh);
        };
      });
    }, outerRef);

    return () => ctx.revert();
  }, []);

  const handleSelect = (idx: number) => {
    setActiveIndex(idx);
    const bounds = triggerBoundsRef.current;
    if (bounds) {
      const y = computePinnedChapterScrollY(
        bounds.start,
        bounds.end,
        idx,
        ACHIEVEMENTS.length
      );
      smoothScrollTo(y);
    }
  };

  const activeItem = ACHIEVEMENTS[activeIndex];

  return (
    <div id="achievements" ref={outerRef} className="relative z-40 bg-[#f1ede4] overflow-hidden">
      {/* Classical 3-Tier Stepped Diplomatic Podium Pediment (distinct from Events & Gallery!) */}
      <div
        ref={pedimentRef}
        style={{ transformOrigin: "center bottom" }}
        className="w-full will-change-transform"
      >
        <SteppedTerraceDivider
          topColor="#F1EDE4"
          bottomColor="#D4C8B2"
          className="w-full h-10 sm:h-12 block"
        />
      </div>

      <section
        ref={sectionRef}
        data-nav-theme="linen"
        className="relative lg:h-[100svh] lg:max-h-[100svh] bg-[#d4c8b2] flex items-center py-12 sm:py-16 lg:pt-20 lg:pb-5 px-4 sm:px-10 md:pr-14 overflow-hidden text-[#4e0b0c]"
      >
        <div className="relative z-10 max-w-[1320px] 2xl:max-w-[1440px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Mobile Compact Active Milestone Photo (< sm only) so phone visitors see every milestone image */}
          <div className="sm:hidden relative w-full aspect-[16/10] rounded-2xl overflow-hidden bg-[#4e0b0c] shadow-[0_18px_40px_-20px_rgba(78,11,12,0.42)]">
            <SafeImage
              src={activeItem.image}
              alt={activeItem.imageAlt}
              loading="eager"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#360708]/78 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3 right-3 bg-[#f1ede4]/94 rounded-xl px-3 py-2 text-[#4e0b0c]">
              <p className="font-arch font-bold text-[10px] uppercase tracking-[0.14em] text-[#6a494a]">
                {activeItem.meta}
              </p>
              <p className="font-display font-bold text-sm leading-snug text-[#4e0b0c]">
                {activeItem.title}
              </p>
            </div>
          </div>

          {/* Left 7 cols: Compact Single-Screen 4-Row Achievement Ledger (Zero Bottom Cutoff!) */}
          <div className="lg:col-span-7 flex flex-col items-start gap-3">
            <div className="flex flex-wrap items-baseline gap-2.5 sm:gap-3">
              <span className="inline-block -rotate-1 bg-[#f1ede4] text-[#4e0b0c] font-serif italic font-semibold text-base sm:text-lg px-3.5 py-0.5 rounded-[3px]">
                Our Achievements
              </span>
              <h2 className="font-display font-bold text-[clamp(1.45rem,5.5vw,2rem)] sm:text-[clamp(1.55rem,2.6vw,2.35rem)] leading-[1.08] text-[#4e0b0c]">
                Milestones across{" "}
                <span className="font-serif italic font-semibold text-[#6a494a]">
                  debate &amp; campus.
                </span>
              </h2>
            </div>

            <div className="w-full divide-y divide-[#4e0b0c]/16 border-y border-[#4e0b0c]/22">
              {ACHIEVEMENTS.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.index}
                    type="button"
                    onClick={() => handleSelect(idx)}
                    onMouseEnter={() => setActiveIndex(idx)}
                    aria-current={isActive ? "true" : undefined}
                    className={`w-full text-left py-2.5 sm:py-3 px-2.5 sm:px-3.5 -mx-1 rounded-xl transition-all duration-350 cursor-pointer grid grid-cols-12 gap-2.5 sm:gap-3 items-start ${
                      isActive
                        ? "bg-[#f1ede4]/94 shadow-[0_12px_28px_-18px_rgba(78,11,12,0.28)]"
                        : "hover:bg-[#f1ede4]/45 opacity-80 hover:opacity-100"
                    }`}
                  >
                    <span className="col-span-4 sm:col-span-3 font-monument font-bold text-lg min-[400px]:text-xl sm:text-2xl leading-tight text-[#4e0b0c] pt-0.5">
                      {item.metric}
                    </span>
                    <div className="col-span-8 sm:col-span-9 flex flex-col gap-0.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                        <h3 className="font-display font-bold text-[0.95rem] sm:text-[1.08rem] leading-snug text-[#4e0b0c]">
                          {item.title}
                        </h3>
                        <span className="font-arch font-bold text-[10px] sm:text-[10.5px] uppercase tracking-[0.11em] sm:tracking-[0.12em] text-[#6a494a]">
                          {item.meta}
                        </span>
                      </div>
                      <p
                        className={`font-body text-[0.82rem] sm:text-[0.89rem] leading-[1.46] text-[#2a1415]/88 ${
                          isActive ? "" : "line-clamp-1 opacity-75"
                        }`}
                      >
                        {item.detail}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 5 cols: Balanced Framed Photographic Showcase fitting cleanly in single screen */}
          <div className="lg:col-span-5 hidden sm:flex flex-col items-center justify-center">
            <div className="relative w-full max-w-[375px] h-[min(430px,62vh)]">
              <div
                aria-hidden="true"
                className="absolute -inset-2.5 rounded-t-[170px] rounded-b-[16px] border border-[#4e0b0c]/26 pointer-events-none"
              />
              <div className="relative w-full h-full rounded-t-[164px] rounded-b-[14px] overflow-hidden bg-[#4e0b0c] shadow-[0_28px_60px_-28px_rgba(78,11,12,0.42)]">
                {ACHIEVEMENTS.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <div
                      key={item.index}
                      style={{
                        opacity: isActive ? 1 : 0,
                        clipPath: isActive
                          ? "inset(0% 0% 0% 0%)"
                          : "inset(14% 0% 0% 0%)",
                        transform: `scale(${isActive ? 1 : 1.08})`,
                        transition:
                          "opacity 0.6s ease, clip-path 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.85s cubic-bezier(0.16, 1, 0.3, 1)",
                      }}
                      className="absolute inset-0"
                    >
                      <SafeImage
                        src={item.image}
                        alt={item.imageAlt}
                        loading={idx === 0 ? "eager" : "lazy"}
                        className="w-full h-full object-cover object-center"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#360708]/76 via-transparent to-transparent" />
                    </div>
                  );
                })}

                {/* Anchored Highlight Caption */}
                <div className="absolute bottom-3.5 left-3.5 right-3.5 bg-[#f1ede4]/94 backdrop-blur-sm rounded-xl px-3.5 py-2.5 text-[#4e0b0c] shadow-md">
                  <p className="font-arch font-bold text-[10.5px] uppercase tracking-[0.14em] text-[#6a494a]">
                    {activeItem.meta}
                  </p>
                  <p className="font-display font-bold text-base leading-snug text-[#4e0b0c]">
                    {activeItem.title}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
