import React, { useEffect, useId, useRef, useState } from "react";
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

/**
 * On-demand native modal <dialog> showing v2.2.0 release notes and Full vs Lite comparison.
 * Never auto-opens on page load; supports Esc, backdrop light-dismiss (with Safari fallback),
 * explicit close button, and opaque Apple HIG surfaces in both light and dark modes.
 */
export const ReleaseNotesModal: React.FC<ReleaseNotesModalProps> = ({
  open,
  onClose,
  onCopied,
  isDark,
  palette,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();
  const { lockScroll, unlockScroll } = useLenisControl();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      setCopied(false);
      if (!dialog.open) {
        dialog.showModal();
      }
      lockScroll();
    } else if (dialog.open) {
      dialog.close();
      unlockScroll();
    }
  }, [open, lockScroll, unlockScroll]);

  useEffect(() => {
    return () => {
      unlockScroll();
    };
  }, [unlockScroll]);

  // Safari fallback for light-dismiss when <dialog closedby="any"> is unsupported
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e) && dialog.open) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog && dialog.open) {
      dialog.close();
    } else {
      unlockScroll();
      onClose();
    }
  };

  const handleNativeClose = () => {
    const dialog = dialogRef.current;
    if (dialog) dialog.returnValue = "";
    unlockScroll();
    onClose();
  };

  const handleCopyGroup = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(SITE_CONFIG.feedbackGroupNumber).catch(() => {});
    }
    setCopied(true);
    onCopied();
    window.setTimeout(() => setCopied(false), 1800);
  };

  const cardStyle: React.CSSProperties = {
    background: isDark ? "#1C1C1E" : "#FFFFFF",
    border: isDark
      ? "1px solid rgba(255, 255, 255, 0.12)"
      : "1px solid rgba(15, 23, 42, 0.08)",
    boxShadow: isDark
      ? "0 28px 64px -16px rgba(0, 0, 0, 0.78)"
      : "0 28px 64px -20px rgba(15, 23, 42, 0.28)",
  };

  const subCardStyle: React.CSSProperties = {
    background: isDark ? "#28282C" : "#F4F5F7",
    border: isDark
      ? "1px solid rgba(255, 255, 255, 0.09)"
      : "1px solid rgba(15, 23, 42, 0.06)",
  };

  const textPrimary = isDark ? "text-zinc-50" : "text-zinc-900";
  const textSecondary = isDark ? "text-zinc-300" : "text-zinc-600";
  const textMuted = isDark ? "text-zinc-400" : "text-zinc-500";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={handleNativeClose}
      {...({ closedby: "any" } as Record<string, string>)}
      className="nuda-release-dialog m-auto w-[calc(100vw-2rem)] max-w-[520px] rounded-[24px] bg-transparent p-0 text-left outline-none"
      style={{ color: isDark ? "#f4f4f5" : "#18181b" }}
    >
      <div className="rounded-[24px] p-5 sm:p-6" style={cardStyle}>
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tnum"
                style={{
                  background: isDark ? "#2C2C30" : palette.primarySoft,
                  color: palette.primary,
                }}
              >
                <Sparkles className="h-3 w-3" />
                <span>2026-12-27 正式发布</span>
              </span>
            </div>
            <h1
              id={titleId}
              className={`mt-2 text-xl font-extrabold tracking-tight tnum sm:text-[22px] ${textPrimary}`}
            >
              {SITE_CONFIG.appName} {SITE_CONFIG.versionLabel}
            </h1>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="关闭弹窗"
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors active:scale-95 ${textSecondary}`}
            style={{
              background: isDark ? "#2C2C30" : "#F0F2F5",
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
                style={{ background: palette.primary }}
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
                  background: palette.primary,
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
                  background: isDark ? "#38383D" : "#E5E7EB",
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
              background: isDark ? "#2C2C30" : "#F0F2F5",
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
            autoFocus
            onClick={handleClose}
            className="inline-flex flex-1 items-center justify-center rounded-2xl px-4 py-2.5 text-sm font-bold transition-transform active:scale-[0.98]"
            style={{
              background: palette.primary,
              color: palette.primaryText,
            }}
          >
            我知道了
          </button>
        </div>
      </div>
    </dialog>
  );
};
