import React, { useState } from "react";
import { Expand, Image as ImageIcon } from "lucide-react";
import type { NudaPaletteTokens } from "../context/ThemeContext";
import { TactilePressCard } from "./TactilePressCard";

interface ScreenshotFrameProps {
  src: string;
  filename: string;
  alt: string;
  title: string;
  subtitle?: string;
  isDark: boolean;
  palette: NudaPaletteTokens;
  className?: string;
  priority?: boolean;
  onOpenLightbox?: () => void;
}

/**
 * Bezel-less Apple/Linear-style glass screenshot frame wrapped in TactilePressCard:
 * - Zero fake phone bezel, zero fake notch, zero fake UI
 * - Tactile 3D press-down tilt (maxTilt=8, pressScale=0.988) stacked cleanly inside outer scroll parallax
 * - Tightened desk-contact shadow + glass/metallic flowing sheen on hover
 * - Graceful frosted-glass placeholder when screenshot file is missing
 */
export const ScreenshotFrame: React.FC<ScreenshotFrameProps> = ({
  src,
  filename,
  alt,
  title,
  subtitle,
  isDark,
  palette,
  className = "",
  priority = false,
  onOpenLightbox,
}) => {
  const [failed, setFailed] = useState(false);

  const canZoom = !failed && Boolean(onOpenLightbox);

  const restShadow = isDark
    ? `inset 0 1px 0 rgba(255,255,255,0.22), 0 28px 64px -18px rgba(0,0,0,0.72), 0 10px 28px -10px ${palette.primary}30`
    : `inset 0 1px 0 rgba(255,255,255,0.92), 0 28px 64px -20px rgba(15,23,42,0.16), 0 12px 32px -12px ${palette.primary}22`;

  const pressedShadow = isDark
    ? `inset 0 0 0 1px rgba(255,255,255,0.18), inset 0 1px 0 rgba(255,255,255,0.30), 0 14px 32px -14px rgba(0,0,0,0.68), 0 4px 14px -6px ${palette.primary}24`
    : `inset 0 1px 0 rgba(255,255,255,0.96), 0 14px 32px -14px rgba(15,23,42,0.14), 0 6px 18px -8px ${palette.primary}1C`;

  return (
    <TactilePressCard
      isDark={isDark}
      maxTilt={8}
      pressScale={0.988}
      deepPressScale={0.972}
      restShadow={restShadow}
      pressedShadow={pressedShadow}
      onClick={canZoom ? onOpenLightbox : undefined}
      role={canZoom ? "button" : undefined}
      tabIndex={canZoom ? 0 : undefined}
      onKeyDown={
        canZoom
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onOpenLightbox?.();
              }
            }
          : undefined
      }
      aria-label={canZoom ? `查看大图：${title}` : undefined}
      className={`group rounded-[30px] sm:rounded-[34px] ${
        canZoom ? "cursor-zoom-in" : ""
      } ${className}`}
      surfaceStyle={{
        background: isDark
          ? "linear-gradient(165deg, rgba(28, 30, 40, 0.82) 0%, rgba(18, 20, 28, 0.72) 100%)"
          : "linear-gradient(165deg, rgba(255, 255, 255, 0.86) 0%, rgba(255, 255, 255, 0.62) 100%)",
        border: isDark
          ? "1px solid rgba(255, 255, 255, 0.13)"
          : "1px solid rgba(15, 23, 42, 0.06)",
        backdropFilter: "blur(20px) saturate(165%)",
        WebkitBackdropFilter: "blur(20px) saturate(165%)",
      }}
    >
      {!failed ? (
        <div className="relative aspect-[9/19.5] w-full overflow-hidden">
          <img
            src={src}
            alt={alt}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover object-top"
          />
          {/* 顶部 1px 玻璃高光边缘 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
            style={{
              boxShadow: isDark
                ? "inset 0 1px 0 rgba(255,255,255,0.22)"
                : "inset 0 1px 0 rgba(255,255,255,0.85)",
            }}
          />
          {canZoom && (
            <div
              className="pointer-events-none absolute bottom-3 right-3 z-30 flex h-8 w-8 items-center justify-center rounded-full opacity-0 shadow-md transition-all duration-200 group-hover:scale-105 group-hover:opacity-100"
              style={{
                background: isDark ? "rgba(15, 18, 26, 0.78)" : "rgba(255, 255, 255, 0.90)",
                color: isDark ? "#f4f4f5" : "#18181b",
                backdropFilter: "blur(12px)",
                border: isDark
                  ? "1px solid rgba(255,255,255,0.20)"
                  : "1px solid rgba(15,23,42,0.10)",
              }}
            >
              <Expand className="h-3.5 w-3.5" />
            </div>
          )}
        </div>
      ) : (
        /* 优雅毛玻璃占位卡（未放入截图时绝不显示浏览器裂图） */
        <div className="relative flex aspect-[9/19.5] w-full flex-col items-center justify-center p-6 text-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              background: `radial-gradient(80% 55% at 50% 25%, ${palette.primarySoft}, transparent 75%)`,
            }}
          />
          <div className="relative z-10 flex flex-col items-center">
            <div
              className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl"
              style={{
                background: palette.primarySoft,
                color: palette.primary,
                border: `1px solid ${palette.primary}25`,
              }}
            >
              <ImageIcon className="h-5 w-5" />
            </div>
            <div
              className={`text-sm font-bold tracking-tight ${
                isDark ? "text-zinc-100" : "text-zinc-900"
              }`}
            >
              {title}
            </div>
            {subtitle && (
              <p
                className={`mt-1.5 max-w-[180px] text-xs leading-relaxed ${
                  isDark ? "text-zinc-400" : "text-zinc-500"
                }`}
              >
                {subtitle}
              </p>
            )}
            <span
              className="mt-4 inline-flex items-center rounded-full px-3 py-1 font-mono text-[10.5px] font-medium"
              style={{
                background: isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.06)",
                color: isDark ? "#d4d4d8" : "#52525b",
              }}
            >
              public/screenshots/{filename}
            </span>
          </div>
        </div>
      )}
    </TactilePressCard>
  );
};
