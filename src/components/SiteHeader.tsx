import React from "react";
import { motion } from "motion/react";
import { ChevronLeft, Moon, Sun } from "lucide-react";
import { SITE_CONFIG } from "../config/siteConfig";
import { NUDA_THEME_LIST, useNudaTheme } from "../context/ThemeContext";
import { LiquidGlassSurface } from "./LiquidGlassSurface";

interface SiteHeaderProps {
  subPage?: boolean;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({ subPage = false }) => {
  const { themeId, isDark, palette, setThemeId, toggleDark } = useNudaTheme();
  const textPrimary = isDark ? "text-zinc-50" : "text-zinc-900";
  const textSecondary = isDark ? "text-zinc-400" : "text-zinc-600";

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <header className="sticky top-4 z-40 mx-auto w-full max-w-5xl px-4">
      <LiquidGlassSurface isDark={isDark} rounded="rounded-full" className="px-2.5 py-2 sm:px-5">
        <div className="flex items-center justify-between gap-1.5 sm:gap-2">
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
              className="flex shrink-0 items-center gap-2 text-left sm:gap-2.5"
            >
              <img
                src="./app-icon.png"
                alt={`${SITE_CONFIG.appName}图标`}
                width={32}
                height={32}
                className="h-7 w-7 shrink-0 rounded-xl object-cover shadow-sm sm:h-8 sm:w-8"
              />
              <span className={`whitespace-nowrap text-[13px] font-bold tracking-tight sm:text-sm ${textPrimary}`}>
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
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div
              className="flex items-center gap-0.5 rounded-full p-1 sm:gap-1"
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
                    className="relative flex h-5 w-5 items-center justify-center rounded-full sm:h-6 sm:w-6"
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
                      className="h-3 w-3 rounded-full shadow-inner sm:h-3.5 sm:w-3.5"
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
              className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors sm:h-8 sm:w-8 ${textPrimary}`}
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
  );
};
