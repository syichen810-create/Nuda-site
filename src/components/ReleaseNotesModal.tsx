import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Copy, Sparkles, X } from "lucide-react";
import { SITE_CONFIG } from "../config/siteConfig";
import type { NudaPaletteTokens } from "../context/ThemeContext";
import { useLenisControl } from "./LenisProvider";

interface ReleaseNotesModalProps {
  open: boolean;
  onClose: () => void;
  onCopied: () => void;
  isDark: boolean;
  palette: NudaPaletteTokens;
}

const RELEASE_HIGHLIGHTS = [
  "跨校 Excel / PDF / 图片离线课表导入，支持自动推断节次与冲突提醒",
  "文本与图片教学通知识别，非破坏性调课 / 停课 / 补课一键撤销",
  "考试安排全面联动首页看板、周 / 日课表、多阶段提醒与桌面小组件",
  "教务双层静默续期与登录态保护，新增全屏多倍率扫一扫",
  "纯本地离线优先架构，Keystore 硬件加密，零广告零云端上传",
];

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const EASE_OUT_APPLE = [0.22, 1, 0.36, 1] as const;

/**
 * On-demand release notes modal rendered via portal with AnimatePresence.
 * Scrim and opaque card are sibling motion layers inside a full-opacity wrapper
 * to prevent bleed-through or flicker during enter/exit animations.
 */
export const ReleaseNotesModal: React.FC<ReleaseNotesModalProps> = ({
  open,
  onClose,
  onCopied,
  isDark,
  palette,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const openRef = useRef(open);
  openRef.current = open;

  const scrollLockedRef = useRef(false);
  const savedStylesRef = useRef({
    htmlOverflow: "",
    bodyOverflow: "",
    bodyPaddingRight: "",
  });
  const copyTimerRef = useRef<number | null>(null);

  const titleId = useId();
  const prefersReducedMotion = useReducedMotion();
  const { lockScroll, unlockScroll } = useLenisControl();
  const [copied, setCopied] = useState(false);

  const clearCopyTimer = useCallback(() => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
  }, []);

  const acquireScrollLock = useCallback(() => {
    if (scrollLockedRef.current) return;
    scrollLockedRef.current = true;
    const html = document.documentElement;
    const body = document.body;
    savedStylesRef.current = {
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
      bodyPaddingRight: body.style.paddingRight,
    };
    const scrollbarWidth = window.innerWidth - html.clientWidth;
    lockScroll();
    html.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }
  }, [lockScroll]);

  const releaseScrollLock = useCallback(() => {
    if (!scrollLockedRef.current) return;
    scrollLockedRef.current = false;
    const html = document.documentElement;
    const body = document.body;
    html.style.overflow = savedStylesRef.current.htmlOverflow;
    body.style.paddingRight = savedStylesRef.current.bodyPaddingRight;
    unlockScroll();
    if (savedStylesRef.current.bodyOverflow) {
      body.style.overflow = savedStylesRef.current.bodyOverflow;
    }
  }, [unlockScroll]);

  const handleExitComplete = useCallback(() => {
    if (!openRef.current) {
      releaseScrollLock();
      previousFocusRef.current?.focus({ preventScroll: true });
      previousFocusRef.current = null;
    }
  }, [releaseScrollLock]);

  useEffect(() => {
    if (!open) return undefined;

    clearCopyTimer();
    setCopied(false);
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    acquireScrollLock();

    const rafId = window.requestAnimationFrame(() => {
      cardRef.current?.focus({ preventScroll: true });
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === "Tab" && cardRef.current) {
        const focusable = Array.from(
          cardRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null || el === document.activeElement);

        if (focusable.length === 0) {
          e.preventDefault();
          cardRef.current.focus({ preventScroll: true });
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;

        if (e.shiftKey) {
          if (active === first || !cardRef.current.contains(active) || active === cardRef.current) {
            e.preventDefault();
            last.focus({ preventScroll: true });
          }
        } else if (active === last || !cardRef.current.contains(active)) {
          e.preventDefault();
          first.focus({ preventScroll: true });
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose, acquireScrollLock, clearCopyTimer]);

  useEffect(() => {
    return () => {
      releaseScrollLock();
      clearCopyTimer();
    };
  }, [releaseScrollLock, clearCopyTimer]);

  const handleCopyGroup = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(SITE_CONFIG.feedbackGroupNumber).catch(() => {});
    }
    setCopied(true);
    onCopied();
    clearCopyTimer();
    copyTimerRef.current = window.setTimeout(() => {
      copyTimerRef.current = null;
      setCopied(false);
    }, 1800);
  };

  if (typeof document === "undefined") return null;

  const cardStyle: React.CSSProperties = {
    backgroundColor: isDark ? "#1C1C1E" : "#FFFFFF",
    color: isDark ? "#f4f4f5" : "#18181b",
    border: isDark
      ? "1px solid rgba(255, 255, 255, 0.12)"
      : "1px solid rgba(15, 23, 42, 0.08)",
    boxShadow: isDark
      ? "0 28px 64px -16px rgba(0, 0, 0, 0.78)"
      : "0 28px 64px -20px rgba(15, 23, 42, 0.28)",
  };

  const subCardStyle: React.CSSProperties = {
    backgroundColor: isDark ? "#28282C" : "#F4F5F7",
    border: isDark
      ? "1px solid rgba(255, 255, 255, 0.09)"
      : "1px solid rgba(15, 23, 42, 0.06)",
  };

  const textPrimary = isDark ? "text-zinc-50" : "text-zinc-900";
  const textSecondary = isDark ? "text-zinc-300" : "text-zinc-600";
  const textMuted = isDark ? "text-zinc-400" : "text-zinc-500";

  const cardMotionProps = prefersReducedMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: { duration: 0.12, ease: "easeOut" as const } },
        exit: { opacity: 0, transition: { duration: 0.1, ease: "easeIn" as const } },
      }
    : {
        initial: { opacity: 0, scale: 0.94, y: 12 },
        animate: {
          opacity: 1,
          scale: 1,
          y: 0,
          transition: { duration: 0.22, ease: EASE_OUT_APPLE },
        },
        exit: {
          opacity: 0,
          scale: 0.96,
          y: 8,
          transition: { duration: 0.15, ease: "easeIn" as const },
        },
      };

  return createPortal(
    <AnimatePresence onExitComplete={handleExitComplete}>
      {open && (
        <div
          key="nuda-release-modal"
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
        >
          {/* Scrim sibling (no backdrop-filter, pure GPU opacity) */}
          <motion.div
            aria-hidden="true"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              transition: { duration: prefersReducedMotion ? 0.1 : 0.18, ease: "easeOut" },
            }}
            exit={{
              opacity: 0,
              transition: { duration: prefersReducedMotion ? 0.08 : 0.14, ease: "easeIn" },
            }}
            className="fixed inset-0 overscroll-none touch-none"
            style={{ backgroundColor: "rgba(0, 0, 0, 0.65)" }}
          />

          {/* Solid opaque dialog card sibling */}
          <motion.div
            ref={cardRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            {...cardMotionProps}
            className="relative z-10 max-h-[calc(100dvh-2rem)] w-full max-w-[520px] overflow-y-auto overscroll-contain rounded-[24px] p-5 text-left outline-none will-change-[transform,opacity] sm:p-6"
            style={cardStyle}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tnum"
                    style={{
                      backgroundColor: isDark ? "#2C2C30" : palette.primarySoft,
                      color: palette.primary,
                    }}
                  >
                    <Sparkles className="h-3 w-3" />
                    <span>2026-12-27 正式发布</span>
                  </span>
                </div>
                <h2
                  id={titleId}
                  className={`mt-2 text-xl font-extrabold tracking-tight tnum sm:text-[22px] ${textPrimary}`}
                >
                  {SITE_CONFIG.appName} {SITE_CONFIG.versionLabel}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="关闭弹窗"
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors active:scale-95 ${textSecondary}`}
                style={{
                  backgroundColor: isDark ? "#2C2C30" : "#F0F2F5",
                  border: isDark
                    ? "1px solid rgba(255,255,255,0.10)"
                    : "1px solid rgba(15,23,42,0.06)",
                }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Highlights */}
            <ul className={`mt-4 space-y-2 text-[13px] leading-[1.6] ${textSecondary}`}>
              {RELEASE_HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: palette.primary }}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* Full vs Lite compact comparison */}
            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div
                className="rounded-2xl p-3.5"
                style={{
                  ...subCardStyle,
                  borderColor: isDark ? `${palette.primary}66` : `${palette.primary}55`,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-[13.5px] font-bold tnum ${textPrimary}`}>
                    完整版（{SITE_CONFIG.apkSize}）
                  </span>
                  <span
                    className="shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-semibold"
                    style={{
                      backgroundColor: palette.primary,
                      color: palette.primaryText,
                    }}
                  >
                    推荐
                  </span>
                </div>
                <p className={`mt-1.5 text-[12px] leading-relaxed ${textMuted}`}>
                  内置端侧 PP-OCRv5 离线引擎，支持图片课表与图片通知识别。
                </p>
              </div>

              <div className="rounded-2xl p-3.5" style={subCardStyle}>
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-[13.5px] font-bold tnum ${textPrimary}`}>
                    轻量版（{SITE_CONFIG.liteApkSize}）
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${textSecondary}`}
                    style={{
                      backgroundColor: isDark ? "#38383D" : "#E5E7EB",
                    }}
                  >
                    省 80%
                  </span>
                </div>
                <p className={`mt-1.5 text-[12px] leading-relaxed ${textMuted}`}>
                  保留 Excel / PDF / 教务 / 通知 / 考试等全部核心功能，适合小存储机型。
                </p>
              </div>
            </div>

            {/* Footer actions */}
            <div
              className="mt-5 rounded-2xl px-3.5 py-2.5 text-xs"
              style={subCardStyle}
            >
              <p className={`font-semibold tnum ${textPrimary}`}>
                {SITE_CONFIG.feedbackGroupName} · QQ {SITE_CONFIG.feedbackGroupNumber}
              </p>
            </div>

            <div className="mt-3.5 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={handleCopyGroup}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl px-4 py-2.5 text-sm font-semibold transition-transform active:scale-[0.98] ${textPrimary}`}
                style={{
                  backgroundColor: isDark ? "#2C2C30" : "#F0F2F5",
                  border: isDark
                    ? "1px solid rgba(255,255,255,0.12)"
                    : "1px solid rgba(15,23,42,0.08)",
                }}
              >
                {copied ? (
                  <Check className="h-4 w-4 shrink-0" style={{ color: palette.primary }} />
                ) : (
                  <Copy className="h-4 w-4 shrink-0" />
                )}
                <span>{copied ? "已复制" : "一键复制群号"}</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex flex-1 items-center justify-center rounded-2xl px-4 py-2.5 text-sm font-bold transition-transform active:scale-[0.98]"
                style={{
                  backgroundColor: palette.primary,
                  color: palette.primaryText,
                }}
              >
                我知道了
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
};
