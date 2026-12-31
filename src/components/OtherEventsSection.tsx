import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  OTHER_SOCIETY_EVENTS,
  type OtherSocietyEvent,
} from "../data/eventsTimelineData";
import {
  EventExhibitionModal,
  type ExhibitionModalPayload,
} from "./EventExhibitionModal";
import { SafeImage } from "./SafeImage";

gsap.registerPlugin(ScrollTrigger);

/**
 * Compact, Minimalist, Non-Boxy Old Bordeaux & Sky-Slate Editorial Index:
 * Houses strictly three society initiatives (First General Meeting, Stormwater Drain Audit,
 * Pedaluru Mobility Drive) with an interactive crossfading preview frame and zero card-box clutter.
 */
export function OtherEventsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeHoverIdx, setActiveHoverIdx] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-other-row]", {
        y: 18,
        opacity: 0,
        duration: 0.58,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 85%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const previewItem = OTHER_SOCIETY_EVENTS[activeHoverIdx] ?? OTHER_SOCIETY_EVENTS[0];

  const selectedEvent: OtherSocietyEvent | null = useMemo(
    () => OTHER_SOCIETY_EVENTS.find((item) => item.id === selectedId) ?? null,
    [selectedId]
  );

  const modalPayload: ExhibitionModalPayload | null = useMemo(() => {
    if (!selectedEvent) return null;
    const idx = OTHER_SOCIETY_EVENTS.findIndex((item) => item.id === selectedEvent.id);
    return {
      id: selectedEvent.id,
      title: selectedEvent.title,
      categoryLabel: selectedEvent.categoryLabel,
      chapterIndexLabel: `Initiative 0${idx + 1} of 0${OTHER_SOCIETY_EVENTS.length}`,
      editions: [
        {
          id: selectedEvent.id,
          label: selectedEvent.title,
          year: selectedEvent.yearLabel,
          dateLabel: selectedEvent.dateLabel,
          location: selectedEvent.location,
          highlightMeta: selectedEvent.highlightMeta,
          summary: selectedEvent.summary,
          details: selectedEvent.details,
          image: selectedEvent.coverImage,
          imageAlt: selectedEvent.coverAlt,
          gallery: selectedEvent.gallery,
        },
      ],
    };
  }, [selectedEvent]);

  const stepItem = useCallback(
    (delta: 1 | -1) => {
      if (!selectedId) return;
      const idx = OTHER_SOCIETY_EVENTS.findIndex((item) => item.id === selectedId);
      if (idx === -1) return;
      const nextIdx =
        (idx + delta + OTHER_SOCIETY_EVENTS.length) % OTHER_SOCIETY_EVENTS.length;
      setSelectedId(OTHER_SOCIETY_EVENTS[nextIdx].id);
    },
    [selectedId]
  );

  return (
    <>
      <section
        ref={sectionRef}
        id="other-initiatives"
        data-nav-theme="bordeaux"
        className="relative bg-[#3e090a] text-[#f1ede4] py-12 sm:py-14 lg:py-16 overflow-x-clip border-y border-[#c8d5de]/18"
      >
        {/* Mindful Ambient Sky-Slate & Warm Burgundy Lighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 58% 72% at 16% 24%, rgba(95,131,158,0.22) 0%, transparent 72%), radial-gradient(ellipse 48% 64% at 88% 82%, rgba(200,213,222,0.12) 0%, transparent 70%)",
          }}
        />

        <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* LEFT COLUMN: Compact Header + Interactive Minimalist Preview Plate */}
            <div className="lg:col-span-5 space-y-5">
              <div>
                <span className="inline-block font-arch font-bold text-[10.5px] uppercase tracking-[0.24em] text-[#c8d5de] mb-1.5">
                  Campus and Civic Footprint
                </span>
                <h2 className="font-hero uppercase text-[clamp(1.75rem,3vw,2.6rem)] leading-[0.94] tracking-[0.05em] text-[#f1ede4]">
                  Other <span className="text-[#c8d5de]">Initiatives</span>
                </h2>
              </div>

              {/* Desktop Hover-Synced Preview Photograph (Zero Box Chrome, Clean Sky-Slate Bottom Rule) */}
              <div className="hidden lg:block">
                <div className="relative aspect-[16/10] w-full max-w-[400px] overflow-hidden rounded-[8px] bg-[#240506] shadow-[0_22px_44px_-18px_rgba(8,1,2,0.72)]">
                  <div
                    key={previewItem.id}
                    className="animate-cinema-hero-reveal absolute inset-0"
                  >
                    <SafeImage
                      src={previewItem.coverImage}
                      alt={previewItem.coverAlt}
                      fallbackTitle={previewItem.title}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#240506]/85 to-transparent"
                  />
                  <div className="absolute inset-x-3.5 bottom-2.5 flex items-center justify-between gap-2">
                    <span className="font-arch font-bold text-[10px] uppercase tracking-[0.18em] text-[#c8d5de]">
                      {previewItem.location}
                    </span>
                    <span className="font-hero text-xs tracking-[0.08em] text-[#f1ede4]">
                      {previewItem.yearLabel}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: 3 Ultra-Clean Non-Boxy Hairline Rows */}
            <div className="lg:col-span-7 border-t border-[#f1ede4]/18">
              {OTHER_SOCIETY_EVENTS.map((item, idx) => {
                const isActive = idx === activeHoverIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-other-row
                    onMouseEnter={() => setActiveHoverIdx(idx)}
                    onFocus={() => setActiveHoverIdx(idx)}
                    onClick={() => setSelectedId(item.id)}
                    className="group w-full text-left py-4 sm:py-5 border-b border-[#f1ede4]/18 flex items-center gap-4 sm:gap-6 transition-colors duration-300 cursor-pointer focus:outline-none focus-visible:bg-[#f1ede4]/8"
                  >
                    {/* Index Number in Sky-Slate */}
                    <span
                      className={`font-hero text-sm sm:text-base tracking-[0.1em] shrink-0 transition-colors duration-300 ${
                        isActive ? "text-[#c8d5de]" : "text-[#c8d5de]/55"
                      }`}
                    >
                      {item.indexLabel}
                    </span>

                    {/* Mobile Compact Inline Thumbnail */}
                    <div className="lg:hidden relative w-16 h-11 shrink-0 overflow-hidden rounded-[5px] bg-[#240506]">
                      <SafeImage
                        src={item.coverImage}
                        alt={item.coverAlt}
                        fallbackTitle={item.title}
                        className="w-full h-full object-cover object-center"
                      />
                    </div>

                    {/* Title & Minimal Descriptor */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                        <h3 className="font-hero uppercase text-[1.1rem] sm:text-[1.35rem] leading-[1.1] tracking-[0.04em] text-[#f1ede4] group-hover:text-[#c8d5de] group-hover:translate-x-1 transition-all duration-300">
                          {item.title}
                        </h3>
                        <span className="font-arch font-semibold text-[10px] uppercase tracking-[0.18em] text-[#c8d5de]/78">
                          {item.categoryLabel}
                        </span>
                      </div>
                      <p className="mt-1 font-body text-xs sm:text-sm text-[#e4dccd]/78 truncate">
                        {item.shortLine}
                      </p>
                    </div>

                    {/* Year + Minimal Open Arrow */}
                    <div className="shrink-0 flex items-center gap-3 sm:gap-4">
                      <span className="hidden sm:inline font-hero text-xs tracking-[0.08em] text-[#e4dccd]/72">
                        {item.yearLabel}
                      </span>
                      <span className="w-8 h-8 rounded-full border border-[#c8d5de]/30 text-[#c8d5de] group-hover:bg-[#c8d5de] group-hover:text-[#2a1415] group-hover:border-[#c8d5de] inline-flex items-center justify-center transition-all duration-300">
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <EventExhibitionModal
        event={modalPayload}
        onClose={() => setSelectedId(null)}
        onStepEvent={stepItem}
      />
    </>
  );
}
