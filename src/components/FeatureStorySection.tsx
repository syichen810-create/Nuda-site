import React from "react";
import { motion } from "motion/react";
import { Check, Expand } from "lucide-react";
import { SITE_CONFIG } from "../config/siteConfig";
import type { NudaPaletteTokens } from "../context/ThemeContext";
import type { LightboxImageItem } from "./ImageLightbox";
import { MobileAutoScrollTrack } from "./MobileAutoScrollTrack";
import { ScreenshotFrame } from "./ScreenshotFrame";

interface FeatureStorySectionProps {
  isDark: boolean;
  palette: NudaPaletteTokens;
  isLightboxOpen?: boolean;
  onOpenLightbox: (item: LightboxImageItem) => void;
}

/** 移动端精炼完整一句话副文案（控制在 2 行内完整呈现，零省略号截断） */
const MOBILE_STORY_SUMMARIES: Record<string, string> = {
  home: "打开即见今日时间轴与本周进度，用水或临近活动时按需浮现快捷卡。",
  schedule: "重击底栏秒切周/日视图，长按直达学期作息，支持教务一键同步。",
  campus: "三色呼吸灯出门前判忙闲，扫码绑 4G 水控一键开停，通知栏随时结算。",
  erke: "独立全屏畅刷活动广场，右上角一点即扫，内置双提醒与协管工作台。",
  mine: "5 套高定配色自适应深浅模式，支持超级岛实况、桌面小组件与本地加密。",
};

/**
 * 5 real-screenshot narrative showcases:
 * - Mobile (< md): Apple HIG two-tone Product Tour cards (top clean typography + bottom tinted tray showcase stage) inside free-scroll horizontal track
 * - Desktop (>= md): original 5 alternating large-format narrative showcases
 */
export const FeatureStorySection: React.FC<FeatureStorySectionProps> = ({
  isDark,
  palette,
  isLightboxOpen = false,
  onOpenLightbox,
}) => {
  const textPrimary = isDark ? "text-zinc-50" : "text-zinc-900";
  const textSecondary = isDark ? "text-zinc-400" : "text-zinc-600";

  const trayBackground = isDark
    ? "#262629"
    : `color-mix(in srgb, ${palette.primary} 6%, #f7f7f9)`;

  return (
    <section id="features" className="mt-20 md:mt-36">
      <div className="mx-auto mb-8 max-w-2xl text-center md:mb-20">
        <span
          className="text-xs font-bold uppercase tracking-widest"
          style={{ color: palette.primary }}
        >
          PRODUCT TOUR
        </span>
        <h2 className={`mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl md:text-4xl ${textPrimary}`}>
          每一屏，都为日常高频场景打磨
        </h2>
        <p
          className={`mx-auto mt-2.5 max-w-[20rem] text-balance text-sm leading-relaxed sm:max-w-xl sm:text-base ${textSecondary}`}
        >
          真实原生界面直出，点击任意画面即可展开高清大图细节。
        </p>
      </div>

      {/* 手机端（< md）：Apple HIG 上文下台双层分镜卡（可手滑 + 19px/s 轻缓自动滚动，灯箱打开时自动暂停） */}
      <MobileAutoScrollTrack
        trackId="stories"
        speedPxPerSec={19}
        paused={isLightboxOpen}
        itemClassName="w-[82vw] max-w-[324px] shrink-0"
        ariaLabel="核心界面分镜一览"
        items={SITE_CONFIG.showcaseStories.map((story, idx) => {
          const mobileDesc = MOBILE_STORY_SUMMARIES[story.id] ?? story.description;
          return (
            <div
              key={story.id}
              className={`flex h-full flex-col overflow-hidden rounded-[28px] transition-transform duration-150 active:scale-[0.985] ${
                isDark
                  ? "border border-white/[0.08] bg-[#1C1C1E] shadow-[0_6px_24px_rgba(0,0,0,0.38)]"
                  : "border border-black/[0.06] bg-white shadow-[0_4px_20px_rgba(0,0,0,0.04)]"
              }`}
            >
              {/* 上半部：纯净文字区（克制 Eyebrow + 标题 + 完整两行文案，零省略号） */}
              <div className="px-5 pb-4 pt-5">
                <div
                  className="text-[12px] font-semibold tracking-wide"
                  style={{ color: palette.primary }}
                >
                  0{idx + 1} · {story.tag}
                </div>

                <h3
                  className={`mt-1.5 text-[19px] font-semibold leading-snug tracking-tight ${textPrimary}`}
                >
                  {story.title}
                </h3>

                <p className={`mt-2 text-[13px] leading-[1.6] ${textSecondary}`}>
                  {mobileDesc}
                </p>
              </div>

              {/* 下半部：柔和主题托盘展示台（彻底告别白卡套白图，点击整块可开灯箱） */}
              <button
                type="button"
                onClick={() =>
                  onOpenLightbox({
                    src: story.imageSrc,
                    alt: story.imageAlt,
                    title: story.title,
                    subtitle: story.description,
                  })
                }
                aria-label={`查看大图：${story.title}`}
                className={`relative mt-auto flex w-full flex-col items-center border-t px-4 pb-5 pt-3.5 text-left ${
                  isDark ? "border-white/[0.06]" : "border-black/[0.05]"
                }`}
                style={{ background: trayBackground }}
              >
                {/* 托盘右上角轻提示药丸（绝不遮挡 App 截图底部栏） */}
                <div className="mb-2.5 flex w-full justify-end">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-medium ${
                      isDark
                        ? "bg-white/[0.08] text-zinc-300"
                        : "bg-white/85 text-zinc-600 shadow-[0_1px_4px_rgba(0,0,0,0.05)]"
                    }`}
                  >
                    <Expand className="h-3 w-3" />
                    <span>查看大图</span>
                  </span>
                </div>

                {/* 放大后的高清真机截图（占卡宽 74%，带细轮廓与多层悬浮投影） */}
                <div
                  className={`w-[74%] overflow-hidden rounded-[22px] ${
                    isDark
                      ? "ring-1 ring-white/[0.12] shadow-[0_14px_30px_-8px_rgba(0,0,0,0.65)]"
                      : "ring-1 ring-black/[0.08] shadow-[0_14px_30px_-10px_rgba(15,23,42,0.16),0_4px_10px_-4px_rgba(15,23,42,0.08)]"
                  }`}
                >
                  <div className="aspect-[9/17.5] w-full overflow-hidden">
                    <img
                      src={story.imageSrc}
                      alt={story.imageAlt}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                </div>
              </button>
            </div>
          );
        })}
      />

      {/* 电脑端（>= md）：100% 保留原有 5 组交替大画幅图文分镜 */}
      <div className="hidden space-y-32 md:block">
        {SITE_CONFIG.showcaseStories.map((story, idx) => {
          const reversed = idx % 2 === 1;
          return (
            <motion.div
              key={story.id}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.18 }}
              transition={{ type: "spring", stiffness: 220, damping: 28 }}
              className={`flex flex-col items-center gap-14 ${
                reversed ? "md:flex-row-reverse" : "md:flex-row"
              }`}
            >
              <div className="flex w-full justify-center md:w-[46%]">
                <div className="w-[296px]">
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

              <div className="flex w-full flex-col items-start text-left md:w-[54%]">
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

                <h3 className={`mt-4 text-3xl font-extrabold tracking-tight ${textPrimary}`}>
                  {story.title}
                </h3>

                <p className={`mt-4 max-w-lg text-[15.5px] leading-[1.8] ${textSecondary}`}>
                  {story.description}
                </p>

                <div className="mt-6 flex flex-wrap justify-start gap-2.5">
                  {story.highlights.map((pill) => (
                    <span
                      key={pill}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${textPrimary} ${
                        isDark
                          ? "border border-white/[0.08] bg-[#1C1C1E]"
                          : "border border-black/[0.06] bg-white shadow-[0_1px_6px_rgba(0,0,0,0.04)]"
                      }`}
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
