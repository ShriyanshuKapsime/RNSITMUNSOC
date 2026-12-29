import { useEffect, useState } from "react";
import { Compass, X } from "lucide-react";

interface JumpSection {
  id: string;
  label: string;
}

const SECTIONS: JumpSection[] = [
  { id: "top", label: "Overview" },
  { id: "mission", label: "Mission" },
  { id: "journey", label: "Journey" },
  { id: "events", label: "Events" },
  { id: "team", label: "Team" },
  { id: "impact", label: "Impact" },
  { id: "gallery", label: "Gallery" },
  { id: "resources", label: "Resources" },
  { id: "contact", label: "Contact" },
];

export function SectionJumpRail() {
  const [activeId, setActiveId] = useState("top");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const marker = window.scrollY + window.innerHeight * 0.38;
      let current = SECTIONS[0].id;
      for (const sec of SECTIONS) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (marker >= top) {
          current = sec.id;
        }
      }
      setActiveId(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const jumpTo = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <>
      {/* Frameless right-edge hairline rail visible over both dark and light bands */}
      <aside
        aria-label="Quick section navigation"
        className="hidden lg:flex fixed right-3.5 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-2.5"
      >
        {SECTIONS.map((sec) => {
          const active = activeId === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => jumpTo(sec.id)}
              aria-current={active ? "location" : undefined}
              aria-label={`Jump to ${sec.label}`}
              className="group relative flex items-center justify-end py-1 pl-2 cursor-pointer"
            >
              <span className="pointer-events-none absolute right-9 whitespace-nowrap rounded-md bg-[#072f2a] text-[#fff1eb] border border-[#f0c653]/50 px-2.5 py-1 font-mono text-[10px] tracking-[0.08em] uppercase shadow-lg opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-200">
                {sec.label}
              </span>
              <span
                className={`block transition-all duration-300 rounded-full ${
                  active
                    ? "w-7 h-[3px] bg-[#f0c653] ring-1 ring-[#072f2a]/60"
                    : "w-3 h-[2px] bg-[#fff1eb]/80 ring-1 ring-[#072f2a]/40 group-hover:w-5 group-hover:bg-[#f0c653]"
                }`}
              />
            </button>
          );
        })}
      </aside>

      <div className="lg:hidden fixed bottom-4 right-4 z-40">
        {mobileOpen && (
          <div
            role="menu"
            aria-label="Jump to section"
            className="mb-2 w-48 rounded-xl bg-[#072f2a] text-[#fff1eb] border border-[#f0c653]/40 shadow-2xl py-2"
          >
            {SECTIONS.map((sec) => {
              const active = activeId === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  role="menuitem"
                  onClick={() => jumpTo(sec.id)}
                  className={`w-full text-left px-4 py-2 text-xs font-mono flex items-center justify-between cursor-pointer ${
                    active
                      ? "text-[#f0c653] bg-[#fff1eb]/10"
                      : "text-[#fff1eb]/85 hover:bg-[#fff1eb]/6"
                  }`}
                >
                  <span>{sec.label}</span>
                  {active && <span className="w-3 h-[2px] bg-[#f0c653]" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close section jump menu" : "Jump to a section"}
          className="h-11 px-4 rounded-full bg-[#072f2a] text-[#fff1eb] border border-[#f0c653]/45 shadow-xl inline-flex items-center gap-2 text-xs font-mono cursor-pointer"
        >
          {mobileOpen ? (
            <X size={15} aria-hidden="true" />
          ) : (
            <Compass size={15} className="text-[#f0c653]" aria-hidden="true" />
          )}
          <span>Sections</span>
        </button>
      </div>
    </>
  );
}
