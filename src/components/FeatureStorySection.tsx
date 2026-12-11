import React from "react";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import { SITE_CONFIG } from "../config/siteConfig";
import type { NudaPaletteTokens } from "../context/ThemeContext";
import type { LightboxImageItem } from "./ImageLightbox";
import { ScreenshotFrame } from "./ScreenshotFrame";

interface FeatureStorySectionProps {
  isDark: boolean;
  palette: NudaPaletteTokens;
  onOpenLightbox: (item: LightboxImageItem) => void;
}

/**
 * 5 alternating large-format narrative showcases driven by real screenshots.
 */
export const FeatureStorySection: React.FC<FeatureStorySectionProps> = ({
  isDark,
  palette,
  onOpenLightbox,
}) => {
  const textPrimary = isDark ? "text-zinc-50" : "text-zinc-900";
  const textSecondary = isDark ? "text-zinc-400" : "text-zinc-600";

  return (
    <section id="features" className="mt-28 space-y-24 sm:mt-36 sm:space-y-32">
      <div className="mx-auto max-w-2xl text-center">
        <span
          className="text-xs font-bold uppercase tracking-widest"
          style={{ color: palette.primary }}
        >
          PRODUCT TOUR
        </span>
        <h2 className={`mt-2.5 text-3xl font-extrabold tracking-tight sm:text-4xl ${textPrimary}`}>
          每一屏，都为日常高频场景打磨
        </h2>
        <p className={`mt-3 text-sm leading-relaxed sm:text-base ${textSecondary}`}>
          真实原生界面直出，点击任意画面即可展开高清大图细节。
        </p>
      </div>

      <div className="space-y-24 sm:space-y-32">
        {SITE_CONFIG.showcaseStories.map((story, idx) => {
          const reversed = idx % 2 === 1;
          return (
            <motion.div
              key={story.id}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.18 }}
              transition={{ type: "spring", stiffness: 220, damping: 28 }}
              className={`flex flex-col items-center gap-10 md:gap-14 ${
                reversed ? "md:flex-row-reverse" : "md:flex-row"
              }`}
            >
              {/* 真实截图大画框 */}
              <div className="flex w-full justify-center md:w-[46%]">
                <div className="w-[74%] max-w-[290px] sm:w-[296px]">
                  <ScreenshotFrame
                    src={story.imageSrc}
                    filename={story.imageFilename}
                    alt={story.imageAlt}
                    title={story.title}
                    subtitle={story.tag}
                    isDark={isDark}
                    palette={palette}
                    onOpenLightbox={() =>
                      onOpenLightbox({
                        src: story.imageSrc,
                        alt: story.imageAlt,
                        title: story.title,
                        subtitle: story.description,
                      })
                    }
                  />
                </div>
              </div>

              {/* 高密度宣传文案 */}
              <div className="flex w-full flex-col items-center text-center md:w-[54%] md:items-start md:text-left">
                <span
                  className="inline-flex items-center rounded-full px-3.5 py-1 text-xs font-semibold"
                  style={{
                    background: palette.primarySoft,
                    color: palette.primary,
                    border: `1px solid ${palette.primary}25`,
                  }}
                >
                  0{idx + 1} · {story.tag}
                </span>

                <h3
                  className={`mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl ${textPrimary}`}
                >
                  {story.title}
                </h3>

                <p
                  className={`mt-4 max-w-lg text-sm leading-[1.8] sm:text-[15.5px] ${textSecondary}`}
                >
                  {story.description}
                </p>

                <div className="mt-6 flex flex-wrap justify-center gap-2.5 md:justify-start">
                  {story.highlights.map((pill) => (
                    <span
                      key={pill}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${textPrimary}`}
                      style={{
                        background: isDark
                          ? "rgba(255,255,255,0.07)"
                          : "rgba(255,255,255,0.78)",
                        border: isDark
                          ? "1px solid rgba(255,255,255,0.10)"
                          : "1px solid rgba(15,23,42,0.07)",
                        backdropFilter: "blur(12px)",
                      }}
                    >
                      <Check className="h-3.5 w-3.5" style={{ color: palette.primary }} />
                      {pill}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
