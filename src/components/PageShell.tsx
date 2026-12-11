import React from "react";
import { motion } from "motion/react";
import { ThemeProvider, useNudaTheme } from "../context/ThemeContext";
import { LenisProvider } from "./LenisProvider";
import { LiquidGlassDefs } from "./LiquidGlassDefs";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";

interface PageShellProps {
  children: React.ReactNode;
  subPage?: boolean;
}

const ShellBody: React.FC<PageShellProps> = ({ children, subPage = false }) => {
  const { palette, isDark } = useNudaTheme();

  return (
    <div
      className="relative flex min-h-screen flex-col overflow-x-clip transition-colors duration-700 selection:bg-indigo-500/20"
      style={{
        background: `linear-gradient(155deg, ${palette.bgFrom} 0%, ${palette.bgVia} 48%, ${palette.bgTo} 100%)`,
      }}
    >
      <LiquidGlassDefs />

      {/* 顶部微弱径向大气光晕（拉升浅色与极简白主题景深层次） */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[520px] transition-opacity duration-700"
        style={{
          background: isDark
            ? `radial-gradient(65% 55% at 50% 0%, ${palette.orb1}, transparent 75%)`
            : `radial-gradient(68% 58% at 50% 0%, rgba(255,255,255,0.82) 0%, ${palette.orb1} 45%, transparent 78%)`,
        }}
      />

      {/* 多层缓慢呼吸的环境光斑（仅桌面端展示，移动端保持静态零重绘 120Hz 稳态） */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 hidden overflow-hidden md:block">
        <motion.div
          animate={{ scale: [1, 1.08, 1], x: [0, 18, 0], y: [0, -14, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full blur-[90px] transition-colors duration-700"
          style={{ background: palette.orb1 }}
        />
        <motion.div
          animate={{ scale: [1, 1.12, 1], x: [0, -24, 0], y: [0, 20, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -right-24 top-1/4 h-[460px] w-[460px] rounded-full blur-[100px] transition-colors duration-700"
          style={{ background: palette.orb2 }}
        />
        <motion.div
          animate={{ scale: [1, 1.06, 1], y: [0, -22, 0] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-0 left-1/3 h-[360px] w-[360px] rounded-full blur-[95px] transition-colors duration-700"
          style={{ background: palette.orb3 }}
        />
      </div>

      <SiteHeader subPage={subPage} />
      <main className="relative z-10 flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
};

export const PageShell: React.FC<PageShellProps> = ({ children, subPage = false }) => {
  return (
    <ThemeProvider>
      <LenisProvider>
        <ShellBody subPage={subPage}>{children}</ShellBody>
      </LenisProvider>
    </ThemeProvider>
  );
};
