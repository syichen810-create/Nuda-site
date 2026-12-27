import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Award, Building2, CheckCircle2, Clock, Droplets, X } from "lucide-react";
import { SITE_CONFIG } from "../config/siteConfig";
import { useNudaTheme, type NudaPaletteTokens } from "../context/ThemeContext";
import { MobileAutoScrollTrack } from "./MobileAutoScrollTrack";
import { SpotlightCard } from "./SpotlightCard";

interface CampusPainPointSectionProps {
  isDark: boolean;
  palette: NudaPaletteTokens;
}

type ViewMode = "compare" | "focus";

interface PainPointItem {
  id: string;
  icon: React.FC<{ className?: string }>;
  scene: string;
  before: string;
  afterParts: Array<{ text: string; strong?: boolean }>;
  badgeType: "pill" | "water-dots" | "pulse";
  badgeText?: string;
}

const PAIN_POINTS: PainPointItem[] = [
  {
    id: "morning-class",
    icon: Clock,
    scene: "早八查课",
    before: "翻相册找糊掉的课表截图，或苦等 5 秒开屏广告。",
    afterParts: [
      { text: "桌面小组件", strong: true },
      { text: "与" },
      { text: "实况通知", strong: true },
      { text: "常驻提醒，点开秒进今日时间轴，重击底栏快切周 / 日视图。" },
    ],
    badgeType: "pill",
    badgeText: `轻量版 ${SITE_CONFIG.liteApkSize} · 0 广告`,
  },
  {
    id: "dorm-water",
    icon: Droplets,
    scene: "宿舍打水 / 洗澡",
    before: "走到设备前才发现被占用，洗完忘关水还会白扣余额。",
    afterParts: [
      { text: "校园页看" },
      { text: "三色呼吸灯", strong: true },
      { text: "直辨空闲与占用，手机" },
      { text: "一键开停", strong: true },
      { text: "，通知栏随时点停并实时计费。" },
    ],
    badgeType: "water-dots",
  },
  {
    id: "erke",
    icon: Award,
    scene: "刷第二课堂",
    before: "错过抢报点、现场排队切半天网页才刷出扫码框。",
    afterParts: [
      { text: "抢报 + 开场双重准时提醒", strong: true },
      { text: "，独立全屏流畅刷活动，右上角" },
      { text: "一点即扫", strong: true },
      { text: "，学分构成一目了然。" },
    ],
    badgeType: "pulse",
    badgeText: "抢报 + 开场双提醒",
  },
  {
    id: "study-gpa",
    icon: Building2,
    scene: "找自习室 & 算绩点",
    before: "背书包一层楼一层楼盲找空教室，期末手动拉表算绩点。",
    afterParts: [
      { text: "按当前节次" },
      { text: "实时筛选空教室", strong: true },
      { text: "，内置 " },
      { text: "5.0 制学分绩点演算", strong: true },
      { text: "与本学期课程进度条。" },
    ],
    badgeType: "pill",
    badgeText: "5.0 制 · 实时空教室",
  },
];

const VIEW_MODES: { id: ViewMode; label: string }[] = [
  { id: "compare", label: "对比视图" },
  { id: "focus", label: "纯净聚焦" },
];

/**
 * High-contrast Before vs. After campus scenario comparison section:
 * - Mobile (< md): iOS Segmented Control + pure-CSS auto-drifting card stream
 * - Desktop (>= md): original spring layoutId mode toggle + 2×2 grid
 */
export const CampusPainPointSection: React.FC<CampusPainPointSectionProps> = ({
  isDark,
  palette,
}) => {
  const { themeId } = useNudaTheme();
  const [mode, setMode] = useState<ViewMode>("compare");
  const modeIndex = mode === "compare" ? 0 : 1;

  const isMonoLight = themeId === "mono" && !isDark;
  const isMonoDark = themeId === "mono" && isDark;

  const textPrimary = isDark ? "text-zinc-50" : "text-zinc-900";
  const textSecondary = isDark ? "text-zinc-400" : "text-zinc-600";

  const renderCard = (item: PainPointItem, idx: number, mobile = false) => {
    const Icon = item.icon;

    const afterBoxStyle: React.CSSProperties = isMonoLight
      ? {
          background: "linear-gradient(145deg, #18181b 0%, #27272a 100%)",
          border: "1px solid rgba(255,255,255,0.12)",
        }
      : isMonoDark
        ? {
            background: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.12)",
          }
        : {
            background: isDark ? `${palette.primary}22` : `${palette.primary}12`,
            border: `1px solid ${palette.primary}2E`,
          };

    const afterLabelColor = isMonoLight ? "#e4e4e7" : palette.primary;
    const afterBodyClass = isMonoLight
      ? "text-zinc-200"
      : isDark
        ? "text-zinc-200"
        : "text-zinc-700";
    const afterStrongClass = isMonoLight
      ? "font-bold text-white"
      : isDark
        ? "font-bold text-white"
        : "font-bold text-zinc-950";

    return (
      <SpotlightCard
        key={item.id}
        isDark={isDark}
        primaryColor={palette.primary}
        delay={mobile ? 0 : idx * 0.06}
        instantReveal={mobile}
        className={`flex flex-col justify-between ${
          mobile ? (mode === "compare" ? "min-h-[252px]" : "min-h-[178px]") : ""
        }`}
      >
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
              style={{ background: palette.primarySoft, color: palette.primary }}
            >
              <Icon className="h-4 w-4" />
            </div>
            <h3 className={`text-[15.5px] font-bold tracking-tight ${textPrimary}`}>
              {item.scene}
            </h3>
          </div>

          {item.badgeType === "water-dots" ? (
            <div
              className="inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-[11px] font-semibold"
              style={{
                background: isDark ? "rgba(255,255,255,0.07)" : "rgba(15,23,42,0.05)",
              }}
              title="呼吸绿=空闲 · 脉动黄=使用中 · 稳态红=他人占用"
            >
              <span className="flex items-center gap-1.5">
                <span className="dot-breathe-green inline-block h-2 w-2 rounded-full" />
                <span className="inline-block h-2 w-2 rounded-full bg-amber-400" />
                <span className="inline-block h-2 w-2 rounded-full bg-rose-500" />
              </span>
              <span className={textSecondary}>三色灯</span>
            </div>
          ) : item.badgeType === "pulse" ? (
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold"
              style={{
                background: palette.primarySoft,
                color: palette.primary,
              }}
            >
              <span className="relative flex h-2 w-2">
                <span
                  className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-70"
                  style={{ background: palette.primary }}
                />
                <span
                  className="relative inline-flex h-2 w-2 rounded-full"
                  style={{ background: palette.primary }}
                />
              </span>
              {item.badgeText}
            </span>
          ) : (
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold tnum ${textSecondary}`}
              style={{
                background: isDark ? "rgba(255,255,255,0.07)" : "rgba(15,23,42,0.05)",
              }}
            >
              {item.badgeText}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col justify-between gap-3">
          {mobile ? (
            mode === "compare" && (
              <div
                className="flex items-start gap-2 rounded-xl border border-dashed px-3 py-2"
                style={{
                  borderColor: isDark
                    ? "rgba(255,255,255,0.12)"
                    : "rgba(15,23,42,0.12)",
                }}
              >
                <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400" />
                <p className="text-xs leading-relaxed text-zinc-400 line-through decoration-zinc-400/50">
                  {item.before}
                </p>
              </div>
            )
          ) : (
            <AnimatePresence initial={false}>
              {mode === "compare" && (
                <motion.div
                  key="before-row"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="overflow-hidden"
                >
                  <div
                    className="flex items-start gap-2 rounded-xl border border-dashed px-3 py-2.5"
                    style={{
                      borderColor: isDark
                        ? "rgba(255,255,255,0.12)"
                        : "rgba(15,23,42,0.13)",
                    }}
                  >
                    <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400" />
                    <p className="text-xs leading-relaxed text-zinc-400 line-through decoration-zinc-400/50">
                      {item.before}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}

          <div className="flex-1 rounded-2xl p-3.5 md:p-4" style={afterBoxStyle}>
            <div
              className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold tracking-wide"
              style={{ color: afterLabelColor }}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>用 Nuda 之后</span>
            </div>
            <p className={`text-[13px] leading-[1.68] ${afterBodyClass}`}>
              {item.afterParts.map((part, pIdx) =>
                part.strong ? (
                  <strong key={pIdx} className={afterStrongClass}>
                    {part.text}
                  </strong>
                ) : (
                  <React.Fragment key={pIdx}>{part.text}</React.Fragment>
                ),
              )}
            </p>
          </div>
        </div>
      </SpotlightCard>
    );
  };

  return (
    <section id="pain-points" className="mx-auto mt-20 max-w-5xl sm:mt-24 md:mt-32">
      <div className="mx-auto mb-7 flex max-w-2xl flex-col items-center text-center md:mb-9">
        <span
          className="text-xs font-bold uppercase tracking-widest"
          style={{ color: palette.primary }}
        >
          BEFORE &amp; AFTER
        </span>
        <h2 className={`mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl ${textPrimary}`}>
          校园日常 · 告别繁琐
        </h2>
        <p className={`mt-2 text-sm leading-relaxed ${textSecondary}`}>
          把每天重复耗神的小事，压缩成一次顺手的轻点。
        </p>

        {/* 手机端（< md）：纯 CSS 硬件加速 iOS Segmented Control */}
        <div
          role="tablist"
          aria-label="对比视图模式"
          className={`relative mt-5 grid w-52 grid-cols-2 rounded-xl p-1 md:hidden ${
            isDark ? "bg-white/[0.08]" : "bg-black/[0.05]"
          }`}
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-1 left-1 top-1 w-[calc(50%-4px)] rounded-[9px] transition-transform duration-200 ease-out ${
              isDark
                ? "bg-[#2C2C2E] shadow-sm"
                : "bg-white shadow-[0_1px_4px_rgba(0,0,0,0.08)]"
            }`}
            style={{ transform: `translateX(${modeIndex * 100}%)` }}
          />
          {VIEW_MODES.map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(m.id)}
                className={`relative z-10 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                  active ? textPrimary : textSecondary
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        {/* 电脑端（>= md）：保留 layoutId 弹簧滑块 */}
        <div
          role="tablist"
          aria-label="对比视图模式"
          className="mt-6 hidden items-center gap-1 rounded-full p-1 md:inline-flex"
          style={{
            background: isDark ? "rgba(24, 24, 30, 0.72)" : "rgba(255, 255, 255, 0.84)",
            border: isDark
              ? "1px solid rgba(255,255,255,0.10)"
              : "1px solid rgba(15,23,42,0.08)",
            boxShadow: isDark
              ? "0 6px 20px -8px rgba(0,0,0,0.45)"
              : "0 6px 20px -10px rgba(15,23,42,0.10)",
            backdropFilter: "blur(14px)",
          }}
        >
          {VIEW_MODES.map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(m.id)}
                className="relative rounded-full px-4 py-1.5 text-xs font-semibold transition-colors"
                style={{
                  color: active ? palette.primaryText : isDark ? "#a1a1aa" : "#52525b",
                }}
              >
                {active && (
                  <motion.span
                    layoutId="ba-mode-pill"
                    transition={{ type: "spring", stiffness: 460, damping: 34 }}
                    className="absolute inset-0 rounded-full"
                    style={{
                      background: palette.primary,
                      boxShadow: `0 4px 14px -4px ${palette.primary}80`,
                    }}
                  />
                )}
                <span className="relative z-10">{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 手机端（< md）：可手动自由滑行 + 24px/s 轻柔自动缓动轨道 */}
      <MobileAutoScrollTrack
        trackId="pain-points"
        speedPxPerSec={24}
        gapClassName="gap-3.5"
        itemClassName="w-[80vw] max-w-[310px] shrink-0"
        ariaLabel="校园日常对比卡片流"
        items={PAIN_POINTS.map((item, idx) => renderCard(item, idx, true))}
      />

      {/* 电脑端（>= md）：保留原版 2×2 紧致高反差卡片网格 */}
      <div className="hidden gap-5 md:grid md:grid-cols-2">
        {PAIN_POINTS.map((item, idx) => renderCard(item, idx, false))}
      </div>
    </section>
  );
};
