import React, { createContext, useCallback, useContext, useEffect, useRef } from "react";
import Lenis from "lenis";

interface LenisContextValue {
  lockScroll: () => void;
  unlockScroll: () => void;
}

const LenisContext = createContext<LenisContextValue>({
  lockScroll: () => {},
  unlockScroll: () => {},
});

export const LenisProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const isTouchOrMobile =
      window.matchMedia?.("(pointer: coarse)").matches || window.innerWidth < 768;
    if (prefersReduced || isTouchOrMobile) return;

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const lockScroll = useCallback(() => {
    lenisRef.current?.stop();
    document.body.style.overflow = "hidden";
  }, []);

  const unlockScroll = useCallback(() => {
    document.body.style.overflow = "";
    lenisRef.current?.start();
  }, []);

  return (
    <LenisContext.Provider value={{ lockScroll, unlockScroll }}>
      {children}
    </LenisContext.Provider>
  );
};

export function useLenisControl(): LenisContextValue {
  return useContext(LenisContext);
}
