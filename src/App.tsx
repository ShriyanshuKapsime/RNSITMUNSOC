import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { ContactSection } from "./components/ContactSection";
import { DiplomaticDoveOverlay } from "./components/DiplomaticDoveOverlay";
import { EventsDeckSection } from "./components/EventsDeckSection";
import { Footer } from "./components/Footer";
import { GallerySection } from "./components/GallerySection";
import { HeroSection } from "./components/HeroSection";
import { ImpactStatsSection } from "./components/ImpactStatsSection";
import { LandingSectionNav } from "./components/LandingSectionNav";
import { MissionAndChronicle } from "./components/MissionAndChronicle";
import { Navbar, type PageRoute } from "./components/Navbar";
import { getGsap, initSmoothScroll } from "./lib/gsapSetup";

const EventsPage = lazy(() => import("./pages/EventsPage").then((m) => ({ default: m.EventsPage })));
const ResourcesPage = lazy(() =>
  import("./pages/ResourcesPage").then((m) => ({ default: m.ResourcesPage }))
);
const TeamsPage = lazy(() => import("./pages/TeamsPage").then((m) => ({ default: m.TeamsPage })));
const CutoutStudioPage = import.meta.env.DEV
  ? lazy(() => import("./pages/CutoutStudioPage").then((m) => ({ default: m.CutoutStudioPage })))
  : null;

type AppRoute = PageRoute | "cutout-studio";

function parseHashRoute(): AppRoute {
  if (typeof window === "undefined") return "home";
  const clean = window.location.hash.replace(/^#\/?/, "").toLowerCase();
  if (clean === "events" || clean === "teams" || clean === "resources") {
    return clean;
  }
  if (import.meta.env.DEV && clean === "cutout-studio") {
    return "cutout-studio";
  }
  return "home";
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<AppRoute>(parseHashRoute);

  useEffect(() => {
    const cleanupLenis = initSmoothScroll();
    const { ScrollTrigger } = getGsap();

    const onHashChange = () => {
      setCurrentPage(parseHashRoute());
    };
    window.addEventListener("hashchange", onHashChange);

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);

    return () => {
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("load", onLoad);
      cleanupLenis();
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    const { ScrollTrigger } = getGsap();
    const t1 = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    const t2 = window.setTimeout(() => ScrollTrigger.refresh(), 420);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [currentPage]);

  const navigateTo = useCallback((page: PageRoute) => {
    setCurrentPage(page);
    const nextHash = page === "home" ? "#/" : `#/${page}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, "", nextHash);
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  const navPage: PageRoute = currentPage === "cutout-studio" ? "teams" : currentPage;

  return (
    <div className="min-h-screen bg-[#f1ede4] text-[#2a1415] font-body selection:bg-[#d4c8b2] selection:text-[#4e0b0c]">
      <Navbar currentPage={navPage} onNavigate={navigateTo} />

      <main key={currentPage}>
        {currentPage === "home" && (
          <>
            <HeroSection />
            <MissionAndChronicle />
            <EventsDeckSection onOpenEventsPage={() => navigateTo("events")} />
            <GallerySection withCurtainRise />
            <ImpactStatsSection />
            <ContactSection />
            <LandingSectionNav />
          </>
        )}

        {currentPage !== "home" && (
          <Suspense fallback={<div className="min-h-screen bg-[#f1ede4]" />}>
            {currentPage === "events" && (
              <EventsPage onBackHome={() => navigateTo("home")} />
            )}

            {currentPage === "teams" && (
              <TeamsPage onBackHome={() => navigateTo("home")} />
            )}

            {currentPage === "resources" && (
              <ResourcesPage onBackHome={() => navigateTo("home")} />
            )}

            {currentPage === "cutout-studio" && CutoutStudioPage && (
              <CutoutStudioPage onBackHome={() => navigateTo("teams")} />
            )}
          </Suspense>
        )}
      </main>

      <Footer currentPage={navPage} onNavigate={navigateTo} />
      <DiplomaticDoveOverlay />
    </div>
  );
}
