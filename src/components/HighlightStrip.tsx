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
import type { NudaPaletteTokens } from "../context/ThemeContext";

interface HighlightStripProps {
  isDark: boolean;
  palette: NudaPaletteTokens;
}

const HIGHLIGHTS = [
  { icon: Zap, label: "0 开屏广告 · 约 5.6 MB 秒开" },
  { icon: Droplets, label: "水控三色呼吸灯 · 出门前判忙闲" },
  { icon: BellRing, label: "二课抢报 & 开场双提醒" },
  { icon: Sparkles, label: "HyperOS 超级岛 / 实况通知" },
  { icon: Building2, label: "按节次实时查空教室" },
  { icon: GraduationCap, label: "5.0 制绩点实时演算" },
  { icon: ClipboardList, label: "内置班委 / 协管活动工作台" },
  { icon: ShieldCheck, label: "Keystore 加密 · 纯本地离线" },
];

/**
 * Restrained 8-pill highlight strip placed right beneath the Hero 3-shot depth gallery.
 */
export const HighlightStrip: React.FC<HighlightStripProps> = ({ isDark, palette }) => {
  return (
    <motion.section
      aria-label="核心亮点速览"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ type: "spring", stiffness: 260, damping: 28 }}
      className="mt-14 w-full sm:mt-18"
    >
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {HIGHLIGHTS.map(({ icon: Icon, label }) => (
          <div
            key={label}
            className="flex items-center gap-2 rounded-2xl px-3 py-2.5 text-left transition-colors"
            style={{
              background: isDark ? "rgba(24, 24, 32, 0.62)" : "rgba(255, 255, 255, 0.72)",
              border: isDark
                ? "1px solid rgba(255, 255, 255, 0.08)"
                : "1px solid rgba(255, 255, 255, 0.86)",
              boxShadow: isDark
                ? "inset 0 1px 0 rgba(255,255,255,0.08)"
                : "inset 0 1px 0 rgba(255,255,255,0.95), 0 6px 20px -12px rgba(15,23,42,0.08)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
            }}
          >
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl"
              style={{ background: palette.primarySoft, color: palette.primary }}
            >
              <Icon className="h-3.5 w-3.5" />
            </span>
            <span
              className={`whitespace-nowrap text-[11.5px] font-semibold leading-snug sm:text-xs ${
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
