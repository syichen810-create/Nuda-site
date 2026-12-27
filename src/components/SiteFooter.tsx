import React from "react";
import { FileText, History, ShieldCheck } from "lucide-react";
import { SITE_CONFIG } from "../config/siteConfig";
import { useNudaTheme } from "../context/ThemeContext";

export const SiteFooter: React.FC = () => {
  const { isDark } = useNudaTheme();
  const textPrimary = isDark ? "text-zinc-50" : "text-zinc-900";
  const textSecondary = isDark ? "text-zinc-400" : "text-zinc-600";

  return (
    <footer className="relative z-10 mx-auto w-full max-w-5xl px-5 pb-14 pt-6">
      <div className="border-t border-zinc-500/15 pt-10 text-center">
        <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium">
          <a
            href="./terms.html"
            className={`inline-flex items-center gap-1.5 opacity-80 transition-opacity hover:opacity-100 ${textPrimary}`}
          >
            <FileText className="h-3.5 w-3.5" />
            用户协议
          </a>
          <a
            href="./privacy.html"
            className={`inline-flex items-center gap-1.5 opacity-80 transition-opacity hover:opacity-100 ${textPrimary}`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            隐私政策
          </a>
          <a
            href="./changelog.html"
            className={`inline-flex items-center gap-1.5 opacity-80 transition-opacity hover:opacity-100 ${textPrimary}`}
          >
            <History className="h-3.5 w-3.5" />
            {SITE_CONFIG.versionLabel} 更新日志
          </a>
        </div>

        <p className={`mx-auto mt-5 max-w-xl text-xs leading-relaxed ${textSecondary}`}>
          非官方个人业余学习项目 · 免费无商业盈利 · 纯本地离线运行 · 无开发者云端服务器
        </p>
        <p className={`mt-2 text-[11px] tnum opacity-65 ${textSecondary}`}>
          © 2026 {SITE_CONFIG.appName} · 开发者{" "}
          <a
            href={SITE_CONFIG.developerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-dotted underline-offset-2 transition-opacity hover:opacity-100"
          >
            {SITE_CONFIG.developerName}
          </a>{" "}
          · 反馈 QQ 群 {SITE_CONFIG.feedbackGroupNumber}
        </p>
      </div>
    </footer>
  );
};
