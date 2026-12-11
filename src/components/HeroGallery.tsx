import React, { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { SITE_CONFIG } from "../config/siteConfig";
import type { NudaPaletteTokens } from "../context/ThemeContext";
import type { LightboxImageItem } from "./ImageLightbox";
import { ScreenshotFrame } from "./ScreenshotFrame";

interface HeroGalleryProps {
  isDark: boolean;
  palette: NudaPaletteTokens;
  onOpenLightbox: (item: LightboxImageItem) => void;
}

/**
 * 3-shot depth-of-field floating showcase driven by scroll progress:
 * - Center hero (`home.webp`) elevates & scales gently on scroll
 * - Left (`schedule.webp`) and right (`campus.webp`) wings fan outward & straighten smoothly
 */
export const HeroGallery: React.FC<HeroGalleryProps> = ({
  isDark,
  palette,
  onOpenLightbox,
}) => {
  const galleryRef = useRef<HTMLDivElement | null>(null);
  const { left, center, right } = SITE_CONFIG.heroScreenshots;

  const { scrollYProgress } = useScroll({
    target: galleryRef,
    offset: ["start end", "end start"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.65,
  });

  const centerY = useTransform(smooth, [0, 0.55, 1], [24, -14, -28]);
  const centerScale = useTransform(smooth, [0, 0.55, 1], [0.96, 1.02, 1.0]);

  const leftX = useTransform(smooth, [0, 0.55, 1], [26, -18, -32]);
  const leftY = useTransform(smooth, [0, 0.55, 1], [42, 14, 4]);
  const leftRotate = useTransform(smooth, [0, 0.55, 1], [-8, -3.5, -2]);

  const rightX = useTransform(smooth, [0, 0.55, 1], [-26, 18, 32]);
  const rightY = useTransform(smooth, [0, 0.55, 1], [42, 14, 4]);
  const rightRotate = useTransform(smooth, [0, 0.55, 1], [8, 3.5, 2]);

  return (
    <div
      ref={galleryRef}
      className="relative mx-auto mt-12 w-full max-w-[920px] pt-4 sm:mt-16"
      style={{ perspective: "1400px" }}
    >
      {/* 居中漫反射主题光晕 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[300px] w-[82%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[110px] transition-colors duration-700"
        style={{ background: palette.orb1 }}
      />

      <div className="relative flex items-end justify-center gap-3 sm:gap-5 md:gap-7">
        {/* 左翼副图：schedule.webp */}
        <motion.div
          style={{ x: leftX, y: leftY, rotate: leftRotate }}
          className="hidden w-[30%] max-w-[238px] opacity-92 sm:block"
        >
          <ScreenshotFrame
            src={left.src}
            filename={left.filename}
            alt={`${left.title}真机截图`}
            title={left.title}
            subtitle={left.subtitle}
            isDark={isDark}
            palette={palette}
            onOpenLightbox={() =>
              onOpenLightbox({
                src: left.src,
                alt: `${left.title}真机截图`,
                title: left.title,
                subtitle: left.subtitle,
              })
            }
          />
        </motion.div>

        {/* 居中主图：home.webp */}
        <motion.div
          style={{ y: centerY, scale: centerScale }}
          className="relative z-20 w-[72%] max-w-[282px] sm:w-[36%] sm:max-w-[286px]"
        >
          <ScreenshotFrame
            src={center.src}
            filename={center.filename}
            alt={`${center.title}真机截图`}
            title={center.title}
            subtitle={center.subtitle}
            isDark={isDark}
            palette={palette}
            priority
            onOpenLightbox={() =>
              onOpenLightbox({
                src: center.src,
                alt: `${center.title}真机截图`,
                title: center.title,
                subtitle: center.subtitle,
              })
            }
          />
        </motion.div>

        {/* 右翼副图：campus.webp */}
        <motion.div
          style={{ x: rightX, y: rightY, rotate: rightRotate }}
          className="hidden w-[30%] max-w-[238px] opacity-92 sm:block"
        >
          <ScreenshotFrame
            src={right.src}
            filename={right.filename}
            alt={`${right.title}真机截图`}
            title={right.title}
            subtitle={right.subtitle}
            isDark={isDark}
            palette={palette}
            onOpenLightbox={() =>
              onOpenLightbox({
                src: right.src,
                alt: `${right.title}真机截图`,
                title: right.title,
                subtitle: right.subtitle,
              })
            }
          />
        </motion.div>
      </div>
    </div>
  );
};
