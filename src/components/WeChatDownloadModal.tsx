import React, { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Copy, ExternalLink } from "lucide-react";
import type { NudaPaletteTokens } from "../context/ThemeContext";
import { useLenisControl } from "./LenisProvider";

interface WeChatDownloadModalProps {
  open: boolean;
  onClose: () => void;
  onCopyLink: () => void;
  palette: NudaPaletteTokens;
}

export const WeChatDownloadModal: React.FC<WeChatDownloadModalProps> = ({
  open,
  onClose,
  onCopyLink,
  palette,
}) => {
  const { lockScroll, unlockScroll } = useLenisControl();

  useEffect(() => {
    if (!open) return undefined;
    lockScroll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      unlockScroll();
    };
  }, [open, lockScroll, unlockScroll, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="wx-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/75 p-6 backdrop-blur-md"
          onClick={onClose}
        >
          {/* 右上角动态弯曲虚线箭头指向微信/QQ菜单 */}
          <motion.div
            initial={{ opacity: 0, y: 12, x: -8 }}
            animate={{ opacity: 1, y: [0, -6, 0], x: 0 }}
            transition={{
              y: { repeat: Infinity, duration: 1.8, ease: "easeInOut" },
              opacity: { duration: 0.3 },
            }}
            className="pointer-events-none fixed right-6 top-5 flex flex-col items-end text-white"
          >
            <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true">
              <path
                d="M14 58 C 28 50, 48 36, 56 12"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="5 5"
              />
              <path
                d="M46 16 L56 10 L60 22"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="mt-1 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-md">
              点击右上角 ···
            </span>
          </motion.div>

          {/* 居中提示卡 */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl border border-white/15 bg-zinc-900/90 p-6 text-center text-white shadow-2xl"
          >
            <div
              className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl"
              style={{ background: palette.primary }}
            >
              <ExternalLink className="h-6 w-6" style={{ color: palette.primaryText }} />
            </div>
            <h3 id="wx-modal-title" className="text-lg font-bold">
              微信 / QQ 内置浏览器限制直接下载
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-300">
              微信/QQ 内置浏览器限制直接下载，请点击右上角{" "}
              <span className="font-semibold text-white">⋯</span> 选择
              <span className="font-semibold text-white">「在浏览器打开」</span>
              即可高速下载安装。
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onCopyLink}
                className="flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold transition-transform active:scale-95"
                style={{ background: palette.primary, color: palette.primaryText }}
              >
                <Copy className="h-4 w-4" />
                一键复制下载链接
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-2xl bg-white/10 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/15"
              >
                我知道了
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
