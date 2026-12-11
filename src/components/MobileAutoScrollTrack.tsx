import React, { useEffect, useRef } from "react";

interface MobileAutoScrollTrackProps {
  items: React.ReactNode[];
  /** Auto-drift speed in px/s (deltaTime-based so 60Hz/120Hz screens move identically). */
  speedPxPerSec?: number;
  /** External pause switch (e.g. inactive tab panel or open lightbox). */
  paused?: boolean;
  /** Tailwind gap class between items (default `gap-3.5`). */
  gapClassName?: string;
  /** Width wrapper class for each item (default `w-[80vw] max-w-[310px] shrink-0`). */
  itemClassName?: string;
  /** Optional horizontal padding override for the scroll track (default `px-5`). */
  paddingClassName?: string;
  ariaLabel?: string;
  /** Optional identifier for automated testing (`data-auto-track`). */
  trackId?: string;
}

const RESUME_DELAY_MS = 2300;

/**
 * Unified mobile-only (< md) native horizontal scroll track with gentle deltaTime auto-drift:
 * - Native `overflow-x-auto no-scrollbar` (ZERO `scroll-snap-*`, ZERO edge fog mask)
 * - Doubled items (`[items, items]`) with full interactive handlers preserved on both copies
 * - Yields immediately to finger/wheel/inertial scroll; syncs `scrollLeft` and resumes 2.3s after stillness
 * - Runs rAF ONLY when intersecting viewport, tab is visible, `paused` is false, and content overflows
 * - Automatically disables auto-drift under `prefers-reduced-motion: reduce` while keeping manual scroll
 */
export const MobileAutoScrollTrack: React.FC<MobileAutoScrollTrackProps> = ({
  items,
  speedPxPerSec = 24,
  paused = false,
  gapClassName = "gap-3.5",
  itemClassName = "w-[80vw] max-w-[310px] shrink-0",
  paddingClassName = "px-5",
  ariaLabel,
  trackId,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const firstSetRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || paused) return;

    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let rafId = 0;
    let lastTime = performance.now();
    let floatScrollLeft = el.scrollLeft;
    let userInteracting = false;
    let inView = true;
    let docHidden = document.hidden;
    let resumeTimer: number | null = null;

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (paused || !inView || docHidden || userInteracting) return;

      const dt = Math.min(50, Math.max(0, now - lastTime));
      lastTime = now;

      const halfWidth = firstSetRef.current?.offsetWidth ?? 0;
      if (halfWidth > 0 && el.scrollWidth > el.clientWidth + 4) {
        floatScrollLeft += (speedPxPerSec * dt) / 1000;
        if (floatScrollLeft >= halfWidth) {
          floatScrollLeft -= halfWidth;
        }
        el.scrollLeft = floatScrollLeft;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId !== 0 || paused || !inView || docHidden || userInteracting) return;
      const halfWidth = firstSetRef.current?.offsetWidth ?? 0;
      if (halfWidth > 0 && el.scrollLeft >= halfWidth) {
        el.scrollLeft = el.scrollLeft % halfWidth;
      }
      floatScrollLeft = el.scrollLeft;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const scheduleResume = () => {
      if (resumeTimer !== null) window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => {
        userInteracting = false;
        startLoop();
      }, RESUME_DELAY_MS);
    };

    const pauseForUser = () => {
      userInteracting = true;
      stopLoop();
      if (resumeTimer !== null) window.clearTimeout(resumeTimer);
    };

    const handleRelease = () => {
      scheduleResume();
    };

    const handleScroll = () => {
      // Ignore browser's async scroll event caused by our own rAF drift
      if (!userInteracting && Math.abs(el.scrollLeft - floatScrollLeft) <= 2.5) return;
      userInteracting = true;
      stopLoop();
      floatScrollLeft = el.scrollLeft;
      scheduleResume();
    };

    const handleWheel = () => {
      userInteracting = true;
      stopLoop();
      floatScrollLeft = el.scrollLeft;
      scheduleResume();
    };

    const handleVisibilityChange = () => {
      docHidden = document.hidden;
      if (docHidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              inView = Boolean(entry?.isIntersecting);
              if (inView) {
                startLoop();
              } else {
                stopLoop();
              }
            },
            { threshold: 0.05 },
          )
        : null;

    io?.observe(el);

    el.addEventListener("pointerdown", pauseForUser, { passive: true });
    el.addEventListener("touchstart", pauseForUser, { passive: true });
    el.addEventListener("pointerup", handleRelease, { passive: true });
    el.addEventListener("touchend", handleRelease, { passive: true });
    el.addEventListener("touchcancel", handleRelease, { passive: true });
    el.addEventListener("wheel", handleWheel, { passive: true });
    el.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    startLoop();

    return () => {
      stopLoop();
      if (resumeTimer !== null) window.clearTimeout(resumeTimer);
      io?.disconnect();
      el.removeEventListener("pointerdown", pauseForUser);
      el.removeEventListener("touchstart", pauseForUser);
      el.removeEventListener("pointerup", handleRelease);
      el.removeEventListener("touchend", handleRelease);
      el.removeEventListener("touchcancel", handleRelease);
      el.removeEventListener("wheel", handleWheel);
      el.removeEventListener("scroll", handleScroll);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [speedPxPerSec, paused, items.length]);

  return (
    <div
      ref={scrollRef}
      data-auto-track={trackId}
      aria-label={ariaLabel}
      className={`no-scrollbar -mx-5 flex overflow-x-auto pb-2 pt-0.5 md:hidden ${paddingClassName}`}
      style={{
        touchAction: "pan-x pan-y",
        WebkitOverflowScrolling: "touch",
      }}
    >
      {/* 第 1 组内容 */}
      <div
        ref={firstSetRef}
        data-track-copy="primary"
        className={`flex shrink-0 items-stretch pr-3.5 ${gapClassName}`}
      >
        {items.map((node, idx) => (
          <div key={`a-${idx}`} className={itemClassName}>
            {node}
          </div>
        ))}
      </div>
      {/* 第 2 组无缝循环副本（完整保留点击与交互回调） */}
      <div
        data-track-copy="clone"
        className={`flex shrink-0 items-stretch pr-3.5 ${gapClassName}`}
      >
        {items.map((node, idx) => (
          <div key={`b-${idx}`} className={itemClassName}>
            {node}
          </div>
        ))}
      </div>
    </div>
  );
};
