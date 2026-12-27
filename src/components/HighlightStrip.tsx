import React from "react";
import { motion } from "motion/react";
import {
  BellRing,
  Building2,
  ClipboardList,
  Droplets,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { SITE_CONFIG } from "../config/siteConfig";
import type { NudaPaletteTokens } from "../context/ThemeContext";
import { MobileAutoScrollTrack } from "./MobileAutoScrollTrack";

interface HighlightStripProps {
  isDark: boolean;
  palette: NudaPaletteTokens;
}

const HIGHLIGHTS = [
  { icon: Zap, label: `0 开屏广告 · 轻量版 ${SITE_CONFIG.liteApkSize} 秒开` },
  { icon: Droplets, label: "水控三色呼吸灯 · 出门前判忙闲" },
  { icon: BellRing, label: "二课抢报 & 开场双提醒" },
  { icon: Sparkles, label: "HyperOS 超级岛 / 实况通知" },
  { icon: Building2, label: "按节次实时查空教室" },
  { icon: GraduationCap, label: "5.0 制绩点实时演算" },
  { icon: ClipboardList, label: "内置班委 / 协管活动工作台" },
  { icon: ShieldCheck, label: "Keystore 加密 · 纯本地离线" },
];

/**
 * 8-pill highlight strip beneath the Hero gallery:
 * - Mobile (< md): smooth pure-CSS auto-drifting marquee stream (no backdrop-blur)
 * - Desktop (>= md): original 2-col / 4-col grid
 */
export const HighlightStrip: React.FC<HighlightStripProps> = ({ isDark, palette }) => {
  const desktopPillStyle: React.CSSProperties = {
    background: isDark ? "rgba(28, 28, 30, 0.88)" : "#ffffff",
    border: isDark
      ? "1px solid rgba(255, 255, 255, 0.08)"
      : "1px solid rgba(0, 0, 0, 0.06)",
    boxShadow: isDark
      ? "0 4px 16px rgba(0, 0, 0, 0.30)"
      : "0 2px 12px rgba(0, 0, 0, 0.04)",
  };

  return (
    <motion.section
      aria-label="核心亮点速览"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="mt-10 w-full md:mt-18"
    >
      {/* 手机端（< md）：可手动自由滑行 + 30px/s 轻柔自动缓动 */}
      <MobileAutoScrollTrack
        trackId="highlights"
        speedPxPerSec={30}
        gapClassName="gap-2.5"
        itemClassName="shrink-0"
        ariaLabel="核心亮点平推流"
        items={HIGHLIGHTS.map(({ icon: Icon, label }) => (
          <div
            key={label}
            className={`flex items-center gap-2 rounded-2xl px-3.5 py-2 text-left ${
              isDark
                ? "border border-white/[0.08] bg-[#1C1C1E]"
                : "border border-black/[0.06] bg-white shadow-[0_2px_10px_rgba(0,0,0,0.04)]"
            }`}
          >
            <span
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg"
              style={{ background: palette.primarySoft, color: palette.primary }}
            >
              <Icon className="h-3.5 w-3.5" />
            </span>
            <span
              className={`whitespace-nowrap text-xs font-semibold leading-snug ${
                isDark ? "text-zinc-100" : "text-zinc-800"
              }`}
            >
              {label}
            </span>
          </div>
        ))}
      />

      {/* 电脑端（>= md）：保留原版 2 列 / 4 列网格 */}
      <div className="hidden gap-2.5 md:grid md:grid-cols-2 lg:grid-cols-4">
        {HIGHLIGHTS.map(({ icon: Icon, label }) => (
          <div
            key={label}
            className="flex items-center gap-2 rounded-2xl px-3 py-2.5 text-left transition-colors"
            style={desktopPillStyle}
          >
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl"
              style={{ background: palette.primarySoft, color: palette.primary }}
            >
              <Icon className="h-3.5 w-3.5" />
            </span>
            <span
              className={`whitespace-nowrap text-xs font-semibold leading-snug ${
                isDark ? "text-zinc-200" : "text-zinc-800"
              }`}
            >
              {label}
            </span>
          </div>
        ))}
      </div>
    </motion.section>
  );
};
