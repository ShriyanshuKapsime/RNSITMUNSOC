import {
  animate,
  cubicBezier,
  motion,
  useMotionValue,
  wrap,
} from "motion/react";
import {
  createContext,
  memo,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils";

export type GridVariant = "default" | "masonry" | "polaroid";

interface GridContextValue {
  variant?: GridVariant;
  wasRecentlyDragged: () => boolean;
}

const GridVariantContext = createContext<GridContextValue>({
  variant: "default",
  wasRecentlyDragged: () => false,
});

export function useInfiniteGridDragGuard() {
  return useContext(GridVariantContext).wasRecentlyDragged;
}

const rowVariants = {
  initial: { opacity: 0, scale: 0.72 },
  animate: (index: number) => ({
    opacity: 1,
    scale: 1,
    transition: {
      delay: 0.08 + ((index * 17) % 12) * 0.055,
      duration: 0.88,
      ease: cubicBezier(0.18, 0.71, 0.11, 1),
    },
  }),
};

interface DraggableContainerProps {
  className?: string;
  viewportClassName?: string;
  children: React.ReactNode;
  variant?: GridVariant;
  /** Gently self-drift the infinite canvas continuously when idle */
  autoDrift?: boolean;
  /** Horizontal & vertical drift velocity in px/sec */
  driftSpeed?: { x: number; y: number };
  /** Pause ambient drift (e.g. while an image lightbox is open) */
  paused?: boolean;
  /** Allow mouse wheel to glide the infinite canvas (best inside full-screen modal) */
  enableWheelScroll?: boolean;
}

export const DraggableContainer = ({
  className,
  viewportClassName,
  children,
  variant = "masonry",
  autoDrift = true,
  driftSpeed = { x: -24, y: -13 },
  paused = false,
  enableWheelScroll = false,
}: DraggableContainerProps) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const [isDragging, setIsDragging] = useState(false);
  const isDraggingRef = useRef(false);
  const isHoveringRef = useRef(false);
  const isVisibleRef = useRef(true);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const draggedDistanceRef = useRef(0);
  const lastDragEndTsRef = useRef(0);
  const sizeRef = useRef<{ width: number; height: number }>({ width: 0, height: 0 });
  const wheelAnimXRef = useRef<{ stop: () => void } | null>(null);
  const wheelAnimYRef = useRef<{ stop: () => void } | null>(null);

  const wasRecentlyDragged = () => {
    return (
      isDraggingRef.current ||
      draggedDistanceRef.current > 7 ||
      performance.now() - lastDragEndTsRef.current < 180
    );
  };

  // Measure tiled grid dimensions cleanly & keep wrap bounds updated across resizes
  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        sizeRef.current = { width: rect.width, height: rect.height };
      }
    };

    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(el);

    const xSub = x.on("change", (latest) => {
      const { width } = sizeRef.current;
      if (width > 10) {
        const wrappedX = wrap(-(width / 2), 0, latest);
        if (wrappedX !== latest) x.set(wrappedX);
      }
    });

    const ySub = y.on("change", (latest) => {
      const { height } = sizeRef.current;
      if (height > 10) {
        const wrappedY = wrap(-(height / 2), 0, latest);
        if (wrappedY !== latest) y.set(wrappedY);
      }
    });

    return () => {
      ro?.disconnect();
      xSub();
      ySub();
    };
  }, [x, y]);

  // Pause offscreen drift automatically via IntersectionObserver so page stays lightweight
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: "120px 0px" }
    );
    io.observe(vp);
    return () => io.disconnect();
  }, []);

  // Optional smooth wheel panning (enabled in full-screen gallery modal, off on page flow to avoid scroll trap)
  useEffect(() => {
    if (!enableWheelScroll) return;
    const vp = viewportRef.current;
    if (!vp) return;

    const handleWheelScroll = (event: WheelEvent) => {
      if (paused || isDraggingRef.current) return;
      event.preventDefault();
      if (Math.abs(event.deltaY) > 0.1) {
        wheelAnimYRef.current?.stop();
        wheelAnimYRef.current = animate(y, y.get() - event.deltaY * 1.9, {
          type: "tween",
          duration: 0.95,
          ease: cubicBezier(0.18, 0.71, 0.11, 1),
        });
      }
      if (Math.abs(event.deltaX) > 0.1) {
        wheelAnimXRef.current?.stop();
        wheelAnimXRef.current = animate(x, x.get() - event.deltaX * 1.9, {
          type: "tween",
          duration: 0.95,
          ease: cubicBezier(0.18, 0.71, 0.11, 1),
        });
      }
    };

    vp.addEventListener("wheel", handleWheelScroll, { passive: false });
    return () => {
      vp.removeEventListener("wheel", handleWheelScroll);
      wheelAnimXRef.current?.stop();
      wheelAnimYRef.current?.stop();
    };
  }, [enableWheelScroll, paused, x, y]);

  // Continuous buttery self-moving infinite drift (pauses on drag, hover, lightbox, or reduced motion)
  useEffect(() => {
    if (!autoDrift || paused) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      if (
        isVisibleRef.current &&
        !isDraggingRef.current &&
        !isHoveringRef.current &&
        sizeRef.current.width > 10
      ) {
        x.set(x.get() + driftSpeed.x * dt);
        y.set(y.get() + driftSpeed.y * dt);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [autoDrift, driftSpeed.x, driftSpeed.y, paused, x, y]);

  return (
    <GridVariantContext.Provider value={{ variant, wasRecentlyDragged }}>
      <div
        ref={viewportRef}
        onMouseEnter={() => {
          isHoveringRef.current = true;
        }}
        onMouseLeave={() => {
          isHoveringRef.current = false;
        }}
        onPointerDown={(e) => {
          pointerStartRef.current = { x: e.clientX, y: e.clientY };
          draggedDistanceRef.current = 0;
        }}
        onPointerMove={(e) => {
          if (!pointerStartRef.current) return;
          const dist = Math.hypot(
            e.clientX - pointerStartRef.current.x,
            e.clientY - pointerStartRef.current.y
          );
          if (dist > draggedDistanceRef.current) {
            draggedDistanceRef.current = dist;
          }
        }}
        onPointerUp={() => {
          if (draggedDistanceRef.current > 7) {
            lastDragEndTsRef.current = performance.now();
          }
          pointerStartRef.current = null;
        }}
        className={cn(
          "relative h-dvh w-full overflow-hidden select-none touch-none",
          viewportClassName
        )}
      >
        <motion.div
          ref={gridRef}
          className={cn(
            "grid h-fit w-fit cursor-grab grid-cols-[repeat(2,1fr)] bg-[#2a0708] active:cursor-grabbing will-change-transform",
            isDragging && "cursor-grabbing",
            className
          )}
          drag
          dragMomentum={true}
          dragTransition={{
            timeConstant: 210,
            power: 0.28,
            restDelta: 0,
            bounceStiffness: 0,
          }}
          onDragStart={() => {
            wheelAnimXRef.current?.stop();
            wheelAnimYRef.current?.stop();
            isDraggingRef.current = true;
            setIsDragging(true);
          }}
          onDragEnd={() => {
            isDraggingRef.current = false;
            setIsDragging(false);
            lastDragEndTsRef.current = performance.now();
          }}
          style={{ x, y }}
        >
          {children}
        </motion.div>
      </div>
    </GridVariantContext.Provider>
  );
};

export const GridItem = ({
  children,
  className,
  itemIndex = 0,
}: {
  children: React.ReactNode;
  className?: string;
  itemIndex?: number;
}) => {
  const { variant } = useContext(GridVariantContext);

  const gridItemStyles = cva(
    "overflow-hidden hover:cursor-pointer w-full h-full",
    {
      variants: {
        variant: {
          default: "rounded-[8px]",
          masonry: "even:mt-[42%] rounded-[10px]",
          polaroid:
            "border-8 border-b-24 border-[#f1ede4] shadow-xl even:rotate-2 odd:-rotate-2 hover:rotate-0 transition-transform ease-out duration-300 even:mt-[42%]",
        },
      },
      defaultVariants: {
        variant: "default",
      },
    }
  );

  return (
    <motion.div
      className={cn(gridItemStyles({ variant, className }))}
      variants={rowVariants}
      custom={itemIndex}
      initial="initial"
      animate="animate"
    >
      {children}
    </motion.div>
  );
};

export const GridBody = memo(
  ({
    children,
    className,
  }: {
    children: React.ReactNode;
    className?: string;
  }) => {
    const { variant } = useContext(GridVariantContext);

    const gridBodyStyles = cva("grid grid-cols-[repeat(6,1fr)] h-fit w-fit", {
      variants: {
        variant: {
          default: "gap-8 p-4 md:gap-14 md:p-7",
          masonry: "gap-x-8 gap-y-7 px-4 py-4 md:gap-x-14 md:gap-y-10 md:px-7 md:py-6",
          polaroid: "gap-x-10 gap-y-8 px-5 py-5 md:gap-x-16 md:gap-y-12 md:px-8 md:py-7",
        },
      },
      defaultVariants: {
        variant: "default",
      },
    });

    return (
      <>
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className={cn(gridBodyStyles({ variant, className }))}
          >
            {children}
          </div>
        ))}
      </>
    );
  }
);

GridBody.displayName = "GridBody";
