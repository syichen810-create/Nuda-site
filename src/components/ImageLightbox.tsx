import React, { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useLenisControl } from "./LenisProvider";

export interface LightboxImageItem {
  src: string;
  alt: string;
  title: string;
  subtitle?: string;
}

interface ImageLightboxProps {
  item: LightboxImageItem | null;
  onClose: () => void;
}

/**
 * Full-screen spring-scaled HD screenshot lightbox with Escape / backdrop close & Lenis scroll lock.
 */
export const ImageLightbox: React.FC<ImageLightboxProps> = ({ item, onClose }) => {
  const { lockScroll, unlockScroll } = useLenisControl();

  useEffect(() => {
    if (!item) return undefined;
    lockScroll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      unlockScroll();
    };
  }, [item, lockScroll, unlockScroll, onClose]);

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/82 p-4 backdrop-blur-xl sm:p-8"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭大图预览"
            className="fixed right-5 top-5 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/22"
          >
            <X className="h-5 w-5" />
          </button>

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 10 }}
            transition={{ type: "spring", stiffness: 360, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88vh] flex-col items-center gap-4"
          >
            <img
              src={item.src}
              alt={item.alt}
              className="max-h-[76vh] w-auto max-w-[90vw] rounded-[28px] object-contain shadow-2xl"
              style={{
                border: "1px solid rgba(255,255,255,0.18)",
              }}
            />
            <div className="text-center text-white">
              <div className="text-sm font-bold">{item.title}</div>
              {item.subtitle && <div className="mt-0.5 text-xs text-white/70">{item.subtitle}</div>}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
