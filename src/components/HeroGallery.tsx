import React, { useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { Expand } from "lucide-react";
import { SITE_CONFIG } from "../config/siteConfig";
import type { NudaPaletteTokens } from "../context/ThemeContext";
import type { LightboxImageItem } from "./ImageLightbox";
import { ScreenshotFrame } from "./ScreenshotFrame";
import { TactilePressCard } from "./TactilePressCard";

interface HeroGalleryProps {
  isDark: boolean;
  palette: NudaPaletteTokens;
  onOpenLightbox: (item: LightboxImageItem) => void;
}

type HeroTabId = "home" | "schedule" | "campus" | "mine";

interface HeroTabItem {
  id: HeroTabId;
  label: string;
  src: string;
  title: string;
  caption: string;
  subtitle: string;
}

const HERO_TABS: HeroTabItem[] = [
  {
    id: "home",
    label: "首页",
    src: "./screenshots/home.webp",
    title: "首页动态看板",
    caption: "首页动态看板",
    subtitle: "早八一眼锁定下节教室与本周进度",
  },
  {
    id: "schedule",
    label: "课表",
    src: "./screenshots/schedule.webp",
    title: "多视图周课表",
    caption: "多视图周课表",
    subtitle: "周 / 日双视图与顶栏 ··· 快捷配置",
  },
  {
    id: "campus",
    label: "校园",
    src: "./screenshots/campus.webp",
    title: "校园服务与水控",
    caption: "校园服务与水控",
    subtitle: "三色呼吸灯判忙闲，水控一键开停",
  },
  {
    id: "mine",
    label: "我的",
    src: "./screenshots/mine.webp",
    title: "隐私与个性化设置",
    caption: "隐私与个性化设置",
    subtitle: "5 套主题配色与本地加密备份",
  },
];

/**
 * 3-shot depth-of-field floating showcase driven by scroll progress:
 * - Center hero embeds an interactive 4-Tab live-switching phone preview
 *   (all 4 WebP screenshots mounted simultaneously for 0-flicker GPU opacity switching;
 *   bottom 4-Tab pill hotspots calibrated to exact screenshot pixels: left 3.2%, right 3.2%, bottom 2.8%, height 8.2%)
 * - Left (`schedule.webp`) and right (`campus.webp`) wings fan outward on desktop
 */
export const HeroGallery: React.FC<HeroGalleryProps> = ({
  isDark,
  palette,
  onOpenLightbox,
}) => {
  const galleryRef = useRef<HTMLDivElement | null>(null);
  const { left, right } = SITE_CONFIG.heroScreenshots;

  const [activeHeroTab, setActiveHeroTab] = useState<HeroTabId>("home");
  const [hasInteracted, setHasInteracted] = useState(false);

  const activeTabItem = HERO_TABS.find((t) => t.id === activeHeroTab) ?? HERO_TABS[0];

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

  const centerRestShadow = isDark
    ? `inset 0 1px 0 rgba(255,255,255,0.22), 0 28px 64px -18px rgba(0,0,0,0.72), 0 10px 28px -10px ${palette.primary}30`
    : `inset 0 1px 0 rgba(255,255,255,0.92), 0 28px 64px -20px rgba(15,23,42,0.16), 0 12px 32px -12px ${palette.primary}22`;

  const centerPressedShadow = isDark
    ? `inset 0 0 0 1px rgba(255,255,255,0.18), inset 0 1px 0 rgba(255,255,255,0.30), 0 14px 32px -14px rgba(0,0,0,0.68), 0 4px 14px -6px ${palette.primary}24`
    : `inset 0 1px 0 rgba(255,255,255,0.96), 0 14px 32px -14px rgba(15,23,42,0.14), 0 6px 18px -8px ${palette.primary}1C`;

  const openCurrentTabLightbox = () => {
    onOpenLightbox({
      src: activeTabItem.src,
      alt: `${activeTabItem.title}真机截图`,
      title: activeTabItem.title,
      subtitle: activeTabItem.subtitle,
    });
  };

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

        {/* 居中主图：4-Tab 常驻零闪烁交互真机 */}
        <motion.div
          style={{ y: centerY, scale: centerScale }}
          className="relative z-20 w-[72%] max-w-[282px] sm:w-[36%] sm:max-w-[286px]"
        >
          <TactilePressCard
            isDark={isDark}
            maxTilt={8}
            pressScale={0.988}
            deepPressScale={0.972}
            restShadow={centerRestShadow}
            pressedShadow={centerPressedShadow}
            onClick={openCurrentTabLightbox}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openCurrentTabLightbox();
              }
            }}
            aria-label={`查看大图：${activeTabItem.title}`}
            className="group cursor-zoom-in rounded-[30px] sm:rounded-[34px]"
            surfaceStyle={{
              background: isDark ? "#1C1C1E" : "#ffffff",
              border: isDark
                ? "1px solid rgba(255, 255, 255, 0.10)"
                : "1px solid rgba(0, 0, 0, 0.06)",
            }}
          >
            <div
              data-hero-interactive="true"
              data-active-tab={activeHeroTab}
              className="relative aspect-[9/19.5] w-full overflow-hidden"
            >
              {/* 4 张实机截图常驻挂载，纯 GPU opacity 零闪烁切换 */}
              {HERO_TABS.map((tab) => {
                const isActive = tab.id === activeHeroTab;
                return (
                  <img
                    key={tab.id}
                    src={tab.src}
                    alt={`${tab.title}真机截图`}
                    loading="eager"
                    decoding="async"
                    data-hero-tab-img={tab.id}
                    aria-hidden={!isActive}
                    className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-150 ease-out ${
                      isActive ? "z-10 opacity-100" : "z-0 opacity-0"
                    }`}
                  />
                );
              })}

              {/* 顶部 1px 玻璃高光边缘 */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
                style={{
                  boxShadow: isDark
                    ? "inset 0 1px 0 rgba(255,255,255,0.22)"
                    : "inset 0 1px 0 rgba(255,255,255,0.85)",
                }}
              />

              {/* 桌面悬停放大提示图标（位于底栏上方不遮挡 4-Tab） */}
              <div
                className="pointer-events-none absolute bottom-[12%] right-3 z-20 hidden h-8 w-8 items-center justify-center rounded-full opacity-0 shadow-md transition-all duration-200 group-hover:scale-105 group-hover:opacity-100 md:flex"
                style={{
                  background: isDark ? "rgba(15, 18, 26, 0.78)" : "rgba(255, 255, 255, 0.90)",
                  color: isDark ? "#f4f4f5" : "#18181b",
                  border: isDark
                    ? "1px solid rgba(255,255,255,0.20)"
                    : "1px solid rgba(15,23,42,0.10)",
                }}
              >
                <Expand className="h-3.5 w-3.5" />
              </div>

              {/* 精确校准的底部 4-Tab 透明热区（基于 780x1695 实测：left/right 3.2%, bottom 2.8%, height 8.2%） */}
              <div
                role="group"
                aria-label="切换真机预览底部标签"
                className="absolute z-30 grid grid-cols-4 rounded-full"
                style={{
                  left: "3.2%",
                  right: "3.2%",
                  bottom: "2.8%",
                  height: "8.2%",
                }}
              >
                {HERO_TABS.map((tab) => {
                  const selected = tab.id === activeHeroTab;
                  const showPulseHint = !hasInteracted && tab.id === "schedule";
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      data-hero-hotspot={tab.id}
                      aria-label={`切换至${tab.label}`}
                      aria-pressed={selected}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveHeroTab(tab.id);
                        setHasInteracted(true);
                      }}
                      className="relative flex h-full w-full cursor-pointer items-center justify-center rounded-full transition-colors active:bg-black/[0.06]"
                    >
                      {showPulseHint && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-1.5 animate-pulse rounded-full md:hidden"
                          style={{
                            background: `${palette.primary}18`,
                            boxShadow: `0 0 0 1.5px ${palette.primary}55`,
                          }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </TactilePressCard>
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

      {/* 手机端（< md）克制可发现引导文案（桌面端隐藏，零布局改动） */}
      <div
        data-hero-hint="true"
        className="mt-4 flex items-center justify-center gap-2 text-xs font-medium md:hidden"
        style={{ color: isDark ? "#a1a1aa" : "#52525b" }}
      >
        <span className="relative flex h-2 w-2 shrink-0">
          {!hasInteracted && (
            <span
              className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-65"
              style={{ background: palette.primary }}
            />
          )}
          <span
            className="relative inline-flex h-2 w-2 rounded-full"
            style={{ background: palette.primary }}
          />
        </span>
        <span>
          {hasInteracted ? activeTabItem.caption : "轻点手机底栏 · 实时切换 4 大界面"}
        </span>
      </div>
    </div>
  );
};
