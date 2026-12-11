import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, Moon, Sun } from "lucide-react";
import { SITE_CONFIG } from "../config/siteConfig";
import { NUDA_THEME_LIST, useNudaTheme } from "../context/ThemeContext";
import { LiquidGlassSurface } from "./LiquidGlassSurface";

interface SiteHeaderProps {
  subPage?: boolean;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({ subPage = false }) => {
  const { themeId, themeObj, isDark, palette, setThemeId, toggleDark } = useNudaTheme();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const mobileBarRef = useRef<HTMLElement | null>(null);

  const textPrimary = isDark ? "text-zinc-50" : "text-zinc-900";
  const textSecondary = isDark ? "text-zinc-400" : "text-zinc-600";

  useEffect(() => {
    if (!paletteOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (mobileBarRef.current && !mobileBarRef.current.contains(e.target as Node)) {
        setPaletteOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPaletteOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside, { passive: true });
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [paletteOpen]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      {/* ================================================================
          手机端（< md）：M3 / HIG 全宽直角贴顶毛玻璃 Top App Bar
         ================================================================ */}
      <header
        ref={mobileBarRef}
        className="sticky top-0 z-40 w-full md:hidden"
        style={{
          paddingTop: "env(safe-area-inset-top)",
          background: isDark ? "rgba(18, 20, 28, 0.78)" : "rgba(255, 255, 255, 0.78)",
          backdropFilter: "blur(20px) saturate(180%)",
          WebkitBackdropFilter: "blur(20px) saturate(180%)",
          borderBottom: isDark
            ? "1px solid rgba(255, 255, 255, 0.09)"
            : "1px solid rgba(15, 23, 42, 0.08)",
        }}
      >
        <div className="flex h-[52px] items-center justify-between px-4">
          {subPage ? (
            <a
              href="./index.html"
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold active:scale-95 ${textPrimary}`}
              style={{
                background: isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.05)",
              }}
            >
              <ChevronLeft className="h-4 w-4" />
              <span>返回首页</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="flex shrink-0 items-center gap-2.5 text-left"
            >
              <img
                src="./app-icon.png"
                alt={`${SITE_CONFIG.appName}图标`}
                width={32}
                height={32}
                className="h-8 w-8 shrink-0 rounded-xl object-cover shadow-sm"
              />
              <span className={`whitespace-nowrap text-[15px] font-bold tracking-tight ${textPrimary}`}>
                {SITE_CONFIG.appName}
              </span>
            </button>
          )}

          {/* 右侧 2 枚 40×40px 标准触控按钮：配色浮层触发器 + 深浅色切换 */}
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => setPaletteOpen((o) => !o)}
              aria-label="展开配色选择"
              aria-expanded={paletteOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full transition-colors active:scale-95"
              style={{
                background: paletteOpen
                  ? palette.primarySoft
                  : isDark
                    ? "rgba(255,255,255,0.06)"
                    : "rgba(15,23,42,0.04)",
              }}
            >
              <span
                className="h-5 w-5 rounded-full shadow-inner"
                style={{
                  background: themeObj.dotGradient,
                  boxShadow: `0 0 0 2px ${isDark ? "rgba(18,20,28,0.9)" : "#ffffff"}, 0 0 0 3.5px ${palette.ring}`,
                }}
              />
            </button>

            <button
              type="button"
              onClick={toggleDark}
              aria-label="切换浅色或深色模式"
              className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors active:scale-95 ${textPrimary}`}
              style={{
                background: isDark ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.04)",
              }}
            >
              {isDark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
            </button>
          </div>
        </div>

        {/* 顶栏正下方紧凑 5 色选择浮层 */}
        <AnimatePresence>
          {paletteOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.96 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              role="menu"
              aria-label="选择主题配色"
              className="absolute right-4 top-[calc(100%+8px)] z-50 rounded-2xl p-2 shadow-xl"
              style={{
                background: isDark ? "rgba(24, 26, 36, 0.94)" : "rgba(255, 255, 255, 0.95)",
                backdropFilter: "blur(24px) saturate(180%)",
                WebkitBackdropFilter: "blur(24px) saturate(180%)",
                border: isDark
                  ? "1px solid rgba(255,255,255,0.12)"
                  : "1px solid rgba(15,23,42,0.08)",
              }}
            >
              <div className="flex items-center gap-1.5">
                {NUDA_THEME_LIST.map((t) => {
                  const selected = t.id === themeId;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={selected}
                      aria-label={`切换${t.name}配色`}
                      onClick={() => {
                        setThemeId(t.id);
                        setPaletteOpen(false);
                      }}
                      className="flex flex-col items-center gap-1 rounded-xl px-2.5 py-2 transition-colors"
                      style={{
                        background: selected ? palette.primarySoft : "transparent",
                      }}
                    >
                      <span
                        className="flex h-6 w-6 items-center justify-center rounded-full"
                        style={{
                          border: selected ? `2px solid ${palette.ring}` : "2px solid transparent",
                        }}
                      >
                        <span
                          className="h-4 w-4 rounded-full shadow-inner"
                          style={{ background: t.dotGradient }}
                        />
                      </span>
                      <span
                        className={`whitespace-nowrap text-[10.5px] font-semibold ${
                          selected ? textPrimary : textSecondary
                        }`}
                      >
                        {t.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ================================================================
          电脑端（>= md）：100% 保留原有悬浮圆角毛玻璃胶囊顶栏
         ================================================================ */}
      <header className="sticky top-4 z-40 mx-auto hidden w-full max-w-5xl px-4 md:block">
        <LiquidGlassSurface isDark={isDark} rounded="rounded-full" className="px-5 py-2">
          <div className="flex items-center justify-between gap-2">
            {subPage ? (
              <a
                href="./index.html"
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-transform active:scale-95 ${textPrimary}`}
                style={{
                  background: isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.05)",
                }}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>返回首页</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="flex shrink-0 items-center gap-2.5 text-left"
              >
                <img
                  src="./app-icon.png"
                  alt={`${SITE_CONFIG.appName}图标`}
                  width={32}
                  height={32}
                  className="h-8 w-8 shrink-0 rounded-xl object-cover shadow-sm"
                />
                <span className={`whitespace-nowrap text-sm font-bold tracking-tight ${textPrimary}`}>
                  {SITE_CONFIG.appName}
                </span>
              </button>
            )}

            {!subPage && (
              <nav className={`hidden items-center gap-5 text-xs font-medium lg:flex ${textSecondary}`}>
                <button
                  type="button"
                  onClick={() => scrollToSection("pain-points")}
                  className="opacity-80 transition-opacity hover:opacity-100"
                >
                  痛点对比
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("features")}
                  className="opacity-80 transition-opacity hover:opacity-100"
                >
                  界面一览
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("matrix")}
                  className="opacity-80 transition-opacity hover:opacity-100"
                >
                  全部亮点
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("faq")}
                  className="opacity-80 transition-opacity hover:opacity-100"
                >
                  常见问题
                </button>
                <a
                  href="./changelog.html"
                  className="opacity-80 transition-opacity hover:opacity-100"
                >
                  更新日志
                </a>
              </nav>
            )}

            {/* 右侧 5 套配色阻尼弹簧切换器 + 深浅色切换 */}
            <div className="flex shrink-0 items-center gap-2">
              <div
                className="flex items-center gap-1 rounded-full p-1"
                style={{
                  background: isDark ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.04)",
                }}
                role="group"
                aria-label="切换主题配色"
              >
                {NUDA_THEME_LIST.map((t) => {
                  const selected = t.id === themeId;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setThemeId(t.id)}
                      aria-label={`切换${t.name}配色`}
                      title={t.name}
                      aria-pressed={selected}
                      className="relative flex h-6 w-6 items-center justify-center rounded-full"
                    >
                      {selected && (
                        <motion.span
                          layoutId="nuda-theme-ring"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-full border-2"
                          style={{ borderColor: palette.ring }}
                        />
                      )}
                      <span
                        className="h-3.5 w-3.5 rounded-full shadow-inner"
                        style={{ background: t.dotGradient }}
                      />
                    </button>
                  );
                })}
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={toggleDark}
                aria-label="切换浅色或深色模式"
                title="切换浅色或深色模式"
                className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${textPrimary}`}
                style={{
                  background: isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.05)",
                }}
              >
                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </motion.button>
            </div>
          </div>
        </LiquidGlassSurface>
      </header>
    </>
  );
};
