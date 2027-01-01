import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { ContactSection } from "./components/ContactSection";
import { EventsDeckSection } from "./components/EventsDeckSection";
import { Footer } from "./components/Footer";
import { GallerySection } from "./components/GallerySection";
import { HeroSection } from "./components/HeroSection";
import { ImpactStatsSection } from "./components/ImpactStatsSection";
import { LandingSectionNav } from "./components/LandingSectionNav";
import { MissionAndChronicle } from "./components/MissionAndChronicle";
import { Navbar, type PageRoute } from "./components/Navbar";
import {
  getGsap,
  initSmoothScroll,
  resetSmoothScrollImmediate,
  resizeSmoothScroll,
  smoothScrollTo,
} from "./lib/gsapSetup";
import { prewarmImagesImmediate } from "./utils/imagePreloader";

const loadEventsPage = () => import("./pages/EventsPage");
const loadResourcesPage = () => import("./pages/ResourcesPage");
const loadTeamsPage = () => import("./pages/TeamsPage");
const loadDiplomaticDove = () => import("./components/DiplomaticDoveOverlay");
const loadChronicleGavel = () => import("./components/ChronicleGavel3D");

const EventsPage = lazy(() => loadEventsPage().then((m) => ({ default: m.EventsPage })));
const ResourcesPage = lazy(() => loadResourcesPage().then((m) => ({ default: m.ResourcesPage })));
const TeamsPage = lazy(() => loadTeamsPage().then((m) => ({ default: m.TeamsPage })));
const DiplomaticDoveOverlay = lazy(() =>
  loadDiplomaticDove().then((m) => ({ default: m.DiplomaticDoveOverlay }))
);
const CutoutStudioPage = import.meta.env.DEV
  ? lazy(() => import("./pages/CutoutStudioPage").then((m) => ({ default: m.CutoutStudioPage })))
  : null;

type AppRoute = PageRoute | "cutout-studio";
type RouteTransitionPhase = "idle" | "out" | "in";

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

function prefetchRouteChunk(page: PageRoute) {
  if (page === "events") {
    void loadEventsPage();
    prewarmImagesImmediate([
      "/art/lady-justice-torso-bare.webp",
      "/art/blindfold-cloth-closed-uv.webp",
      "/art/blindfold-cloth-open-uv.webp",
      "/art/lady-justice-head-mask.webp",
      "/art/lady-justice-laurel-tuck.webp",
      "/art/lady-justice-upper-arm.webp",
      "/art/lady-justice-forearm-hand.webp",
      "/art/lady-justice-sleeve-cuff.webp",
    ]);
  } else if (page === "teams") {
    void loadTeamsPage();
    prewarmImagesImmediate([
      "/photos/team/president.webp?v=2",
      "/photos/team/v-koushik.webp",
    ]);
  } else if (page === "resources") {
    void loadResourcesPage();
  }
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<AppRoute>(parseHashRoute);
  const [visualNavPage, setVisualNavPage] = useState<AppRoute>(parseHashRoute);
  const [transitionPhase, setTransitionPhase] = useState<RouteTransitionPhase>("idle");
  const [mountDoveOverlay, setMountDoveOverlay] = useState(false);

  const transitionTimerRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);

  const clearTransitionTimers = useCallback(() => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
  }, []);

  const performSmoothRouteChange = useCallback(
    (nextRoute: AppRoute, pushHistory: boolean) => {
      // Clicking the active nav link glides smoothly to top via Lenis
      if (nextRoute === currentPage && transitionPhase === "idle") {
        smoothScrollTo(0);
        return;
      }

      if (nextRoute !== "cutout-studio") {
        prefetchRouteChunk(nextRoute);
      }

      // Immediately glide the Navbar pill to the clicked destination for crisp responsiveness
      setVisualNavPage(nextRoute);

      if (pushHistory) {
        const nextHash = nextRoute === "home" ? "#/" : `#/${nextRoute}`;
        if (window.location.hash !== nextHash) {
          window.history.pushState(null, "", nextHash);
        }
      }

      clearTransitionTimers();

      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reducedMotion) {
        resetSmoothScrollImmediate();
        setCurrentPage(nextRoute);
        setTransitionPhase("idle");
        return;
      }

      // Feather-light 190ms exit -> instant zeroed Lenis top -> silky 460ms rise-in
      setTransitionPhase("out");
      transitionTimerRef.current = window.setTimeout(() => {
        resetSmoothScrollImmediate();
        setCurrentPage(nextRoute);
        setTransitionPhase("in");

        settleTimerRef.current = window.setTimeout(() => {
          setTransitionPhase("idle");
          resizeSmoothScroll();
          getGsap().ScrollTrigger.refresh();
        }, 460);
      }, 190);
    },
    [currentPage, transitionPhase, clearTransitionTimers]
  );

  const routeChangeRef = useRef(performSmoothRouteChange);
  routeChangeRef.current = performSmoothRouteChange;

  // Mount Lenis smooth scroll strictly ONCE for the lifetime of the app
  useEffect(() => {
    const cleanupLenis = initSmoothScroll();
    const { ScrollTrigger } = getGsap();

    const onBrowserRouteChange = () => {
      const next = parseHashRoute();
      routeChangeRef.current(next, false);
    };
    window.addEventListener("hashchange", onBrowserRouteChange);
    window.addEventListener("popstate", onBrowserRouteChange);

    // Never run synchronous ScrollTrigger.refresh() inside window.load during the Hero entrance —
    // the post-entrance refresh effect (1350ms or first scroll) handles layout cleanly without stalling frames!
    const onLoad = () => {
      if (window.scrollY > 40) {
        resizeSmoothScroll();
        ScrollTrigger.refresh();
      }
    };
    window.addEventListener("load", onLoad);

    // Quietly pre-warm secondary route bundles + upcoming landing-section assets after Hero entrance completes
    // so scrolling into About/Chronicle/Events shows zero blank frames and zero chunk fetch hiccups!
    const warmId = window.setTimeout(() => {
      void loadChronicleGavel();
      prewarmImagesImmediate([
        "/art/lady-justice-statue.webp",
        "/art/lady-justice-cloak.webp",
        "/art/brass-scale-beam.webp",
        "/art/brass-scale-pan.webp",
        "/art/gavel-walnut-albedo.webp",
        "/art/gavel-walnut-bump.webp",
        "/art/gavel-brass-albedo.webp",
        "/art/gavel-brass-roughness.webp",
        "/photos/journey/inauguration-2023.webp",
        "/photos/journey/nexus-1-2024.webp",
        "/photos/drive/stormwater-audits-01.webp",
        "/photos/journey/rnsmun-2026.webp",
      ]);
      void loadEventsPage();
      void loadTeamsPage();
      void loadResourcesPage();
    }, 1450);

    // Defer Three.js Peace Dove overlay until first scroll or quiet idle so Hero initial JS stays lean
    const mountDove = () => setMountDoveOverlay(true);
    const doveIdleId = window.setTimeout(mountDove, 1800);
    const onFirstScrollForDove = () => {
      if (window.scrollY > 200) {
        window.removeEventListener("scroll", onFirstScrollForDove);
        mountDove();
      }
    };
    window.addEventListener("scroll", onFirstScrollForDove, { passive: true });

    return () => {
      window.clearTimeout(warmId);
      window.clearTimeout(doveIdleId);
      window.removeEventListener("scroll", onFirstScrollForDove);
      window.removeEventListener("hashchange", onBrowserRouteChange);
      window.removeEventListener("popstate", onBrowserRouteChange);
      window.removeEventListener("load", onLoad);
      clearTransitionTimers();
      cleanupLenis();
    };
  }, [clearTransitionTimers]);

  useEffect(() => {
    const { ScrollTrigger } = getGsap();
    let refreshed = false;
    const runRefresh = () => {
      if (refreshed) return;
      refreshed = true;
      resizeSmoothScroll();
      ScrollTrigger.refresh();
    };

    // Wait until Hero/page entrance animation finishes (~1.35s) before running full-page ScrollTrigger layout refresh,
    // or refresh immediately if the user starts scrolling early — zero mid-entrance main-thread stall!
    const idleTimer = window.setTimeout(runRefresh, 1350);
    const onEarlyScroll = () => {
      if (window.scrollY > 40) {
        window.clearTimeout(idleTimer);
        window.removeEventListener("scroll", onEarlyScroll);
        runRefresh();
      }
    };
    window.addEventListener("scroll", onEarlyScroll, { passive: true });

    return () => {
      window.clearTimeout(idleTimer);
      window.removeEventListener("scroll", onEarlyScroll);
    };
  }, [currentPage]);

  const navigateTo = useCallback(
    (page: PageRoute) => {
      performSmoothRouteChange(page, true);
    },
    [performSmoothRouteChange]
  );

  const navPage: PageRoute = visualNavPage === "cutout-studio" ? "teams" : visualNavPage;

  return (
    <div className="min-h-screen bg-[#f1ede4] text-[#2a1415] font-body selection:bg-[#d4c8b2] selection:text-[#4e0b0c]">
      {/* Whisper-Subtle Top Silk Hairline During Route Glide */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 inset-x-0 z-[80] h-[2px] overflow-hidden"
      >
        <div
          className="h-full w-full origin-left bg-gradient-to-r from-[#4e0b0c] via-[#5f839e] to-[#4e0b0c] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            opacity: transitionPhase === "idle" ? 0 : 0.85,
            transform:
              transitionPhase === "out"
                ? "scaleX(0.55)"
                : transitionPhase === "in"
                  ? "scaleX(1)"
                  : "scaleX(0)",
          }}
        />
      </div>

      <Navbar
        currentPage={navPage}
        onNavigate={navigateTo}
        onPrefetch={prefetchRouteChunk}
      />

      <main
        key={currentPage}
        className={transitionPhase === "in" ? "animate-route-silk-enter" : undefined}
        style={{
          opacity: transitionPhase === "out" ? 0 : 1,
          transform: transitionPhase === "out" ? "translate3d(0, -8px, 0)" : undefined,
          transition:
            transitionPhase === "out"
              ? "opacity 190ms cubic-bezier(0.4, 0, 0.2, 1), transform 190ms cubic-bezier(0.4, 0, 0.2, 1)"
              : undefined,
        }}
      >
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
      {mountDoveOverlay && (
        <Suspense fallback={null}>
          <DiplomaticDoveOverlay />
        </Suspense>
      )}
    </div>
  );
}
