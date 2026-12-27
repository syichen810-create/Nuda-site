import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, ClipboardList, Download, ExternalLink, Sparkles } from "lucide-react";
import { SITE_CONFIG } from "../config/siteConfig";
import { useNudaTheme } from "../context/ThemeContext";
import { CampusPainPointSection } from "../components/CampusPainPointSection";
import { FeatureMatrixSection } from "../components/FeatureMatrixSection";
import { FeatureStorySection } from "../components/FeatureStorySection";
import { HeroGallery } from "../components/HeroGallery";
import { HighlightStrip } from "../components/HighlightStrip";
import { ImageLightbox, type LightboxImageItem } from "../components/ImageLightbox";
import { LiquidGlassSurface } from "../components/LiquidGlassSurface";
import { ReleaseNotesModal } from "../components/ReleaseNotesModal";
import { TextBlurReveal } from "../components/TextBlurReveal";
import { WeChatDownloadModal } from "../components/WeChatDownloadModal";

const FAQ_ITEMS = [
  {
    q: "账号密码与课表数据是否安全？会上传到云端吗？",
    a: "不会。Nuda 简课表采用纯本地离线优先架构，无任何开发者云端服务器。课表、作息与提醒均保存在本机；校园教务系统、第二课堂与 4G 宿舍水控会话凭据均经 Android Keystore 硬件级密钥加密存储，仅在你主动操作时直连对应服务端。",
  },
  {
    q: "为什么在微信或 QQ 里直接点击下载没有反应？",
    a: "微信和 QQ 的内置浏览器默认拦截 .apk 安装包直链。点击下载时网站会自动弹出引导提示，只需点击右上角「···」选择「在默认浏览器中打开」，即可满速下载安装。",
  },
  {
    q: "如何确保课前提醒与实况通知准时送达？",
    a: "在「我的 → 课前提醒」开启提醒后，按引导授予通知与精确闹钟权限即可。应用采用单锚点精准唤醒调度，无常驻后台耗电，并原生适配 Android 16 实况进度与 HyperOS 超级岛焦点通知。",
  },
  {
    q: "支持哪些手机与系统版本？",
    a: "支持 Android 12 及以上主流机型，提供完整版（45.85 MB，含离线图片识别）与轻量版（9.27 MB，无 OCR）双版本可选。原生支持浅色 / 深色模式自动切换、5 套主题配色，以及 120Hz 高刷阻尼弹簧动效。",
  },
];

export const HomePage: React.FC = () => {
  const { isDark, palette } = useNudaTheme();
  const [openFaq, setOpenFaq] = useState(0);
  const [releaseModalOpen, setReleaseModalOpen] = useState(false);
  const [wxModalOpen, setWxModalOpen] = useState(false);
  const [pendingDownloadUrl, setPendingDownloadUrl] = useState(SITE_CONFIG.apkDownloadUrl);
  const [lightboxItem, setLightboxItem] = useState<LightboxImageItem | null>(null);
  const [toastMsg, setToastMsg] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("preview_wx") === "1") {
      setWxModalOpen(true);
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? "" : prev));
    }, 2600);
  };

  const handleDownloadClick = (targetUrl: string = SITE_CONFIG.apkDownloadUrl) => {
    const params = new URLSearchParams(window.location.search);
    const isPreviewWx = params.get("preview_wx") === "1";
    const isInApp = /MicroMessenger|QQ\//i.test(navigator.userAgent);
    const url = targetUrl.trim();

    if (isPreviewWx) {
      setPendingDownloadUrl(url || SITE_CONFIG.apkDownloadUrl);
      setWxModalOpen(true);
      return;
    }
    if (!url) {
      showToast("安装包链接配置中，请稍后再试");
      return;
    }
    if (isInApp) {
      setPendingDownloadUrl(url);
      setWxModalOpen(true);
      return;
    }
    window.location.href = url;
  };

  const handleBackupDownloadClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetUrl: string = SITE_CONFIG.apkBackupDownloadUrl,
  ) => {
    e.preventDefault();
    handleDownloadClick(targetUrl);
  };

  const handleCopyDownloadLink = () => {
    const targetUrl =
      pendingDownloadUrl.trim() || SITE_CONFIG.apkDownloadUrl.trim() || window.location.href;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(targetUrl).catch(() => {});
    }
    showToast("已复制链接，请粘贴到系统浏览器打开");
    setWxModalOpen(false);
  };

  const scrollToFeatures = () => {
    const el = document.getElementById("features");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const textPrimary = isDark ? "text-zinc-50" : "text-zinc-900";
  const textSecondary = isDark ? "text-zinc-400" : "text-zinc-600";

  return (
    <>
      {/* 顶部液态玻璃 Toast */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: -24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.94 }}
            className="fixed left-1/2 top-20 z-50 -translate-x-1/2"
          >
            <LiquidGlassSurface isDark={isDark} className="px-4 py-2">
              <span className={`text-xs font-medium ${textPrimary}`}>{toastMsg}</span>
            </LiquidGlassSurface>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto max-w-5xl px-5 pb-12 pt-10 sm:pt-16">
        {/* ================================================================
            1. 首屏 Hero：高转化副文案 + 三图景深画廊 + 8 枚亮点速览带
           ================================================================ */}
        <section className="flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className="mb-5 flex flex-col items-center gap-3.5"
          >
            <img
              src="./app-icon.png"
              alt={`${SITE_CONFIG.appName}图标`}
              width={64}
              height={64}
              className="h-16 w-16 rounded-[18px] object-cover shadow-lg"
              style={{
                border: isDark
                  ? "1px solid rgba(255,255,255,0.16)"
                  : "1px solid rgba(255,255,255,0.85)",
              }}
            />

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              aria-haspopup="dialog"
              onClick={() => setReleaseModalOpen(true)}
              className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold tnum transition-shadow hover:shadow-sm"
              style={{
                background: palette.primarySoft,
                color: palette.primary,
                border: `1px solid ${palette.primary}30`,
              }}
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>Android · {SITE_CONFIG.versionLabel} · 查看更新与版本 ›</span>
            </motion.button>
          </motion.div>

          <TextBlurReveal
            lines={["离线专注的", "跨校智能课表"]}
            className={`text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-[60px] lg:leading-[1.1] ${textPrimary}`}
          />

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24 }}
            className={`mx-auto mt-5 max-w-2xl text-balance text-sm leading-relaxed sm:text-base ${textSecondary}`}
          >
            支持跨校 Excel、PDF 与图片课表端侧离线识别，智能解析教学通知与调课，联动考试提醒与桌面组件，并内置校园实用工具；提供{" "}
            <span className={`font-semibold tnum ${textPrimary}`}>完整版 ({SITE_CONFIG.apkSize})</span>{" "}
            与{" "}
            <span className={`font-semibold tnum ${textPrimary}`}>轻量版 ({SITE_CONFIG.liteApkSize})</span>{" "}
            可选，零开屏广告、零云端上传。
          </motion.p>

          {/* 主 CTA + 校园内测问卷次级胶囊 */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.34 }}
            className="mt-8 flex w-full max-w-[340px] flex-col items-center justify-center gap-3 sm:max-w-none sm:w-auto sm:flex-row sm:flex-wrap"
          >
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleDownloadClick(SITE_CONFIG.apkDownloadUrl)}
              className="btn-glow-breathe group flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-2xl px-6 py-3.5 text-sm font-bold transition-all sm:w-auto sm:px-7"
              style={{
                background: palette.primary,
                color: palette.primaryText,
              }}
            >
              <Download className="h-4 w-4 shrink-0 transition-transform group-hover:translate-y-0.5" />
              <span>立即下载完整版 ({SITE_CONFIG.versionLabel})</span>
            </motion.button>

            <motion.a
              href={SITE_CONFIG.surveyUrl}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className={`flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-medium opacity-90 transition-all hover:opacity-100 sm:w-auto ${textSecondary}`}
              style={{
                background: isDark ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.58)",
                border: isDark ? "1px solid rgba(255,255,255,0.10)" : "1px solid rgba(15,23,42,0.07)",
              }}
            >
              <ClipboardList className="h-3.5 w-3.5 shrink-0 opacity-80" style={{ color: palette.primary }} />
              <span>欢迎反馈使用体验（选填）</span>
            </motion.a>
          </motion.div>

          {/* 版本参数行 + 轻量版入口 + GitHub Releases 备用链接 + 微信/QQ指引 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.46 }}
            className={`mt-4 flex flex-col items-center gap-2 text-xs ${textSecondary}`}
          >
            <p className="tnum text-balance leading-relaxed">
              {SITE_CONFIG.versionLabel} 完整版（含离线图片识别）· {SITE_CONFIG.apkSize} · {SITE_CONFIG.minAndroid} · 零广告纯本地离线
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5">
              <button
                type="button"
                onClick={() => handleDownloadClick(SITE_CONFIG.liteApkDownloadUrl)}
                className={`inline-flex items-center gap-1 font-medium underline decoration-dotted underline-offset-4 transition-opacity hover:opacity-100 ${textPrimary} opacity-85`}
              >
                <Download className="h-3 w-3 shrink-0" />
                <span>轻量版下载（{SITE_CONFIG.liteApkSize}，无 OCR）</span>
              </button>
              <span className="opacity-40">·</span>
              <span className="inline-flex items-center gap-1">
                <span>GitHub 备用下载（</span>
                <a
                  href={SITE_CONFIG.apkBackupDownloadUrl}
                  onClick={(e) => handleBackupDownloadClick(e, SITE_CONFIG.apkBackupDownloadUrl)}
                  className={`font-medium underline decoration-dotted underline-offset-4 transition-opacity hover:opacity-100 ${textPrimary} opacity-80`}
                >
                  完整版
                </a>
                <span className="opacity-50">/</span>
                <a
                  href={SITE_CONFIG.liteApkBackupDownloadUrl}
                  onClick={(e) => handleBackupDownloadClick(e, SITE_CONFIG.liteApkBackupDownloadUrl)}
                  className={`font-medium underline decoration-dotted underline-offset-4 transition-opacity hover:opacity-100 ${textPrimary} opacity-80`}
                >
                  轻量版
                </a>
                <span>）</span>
              </span>
              <span className="opacity-40">·</span>
              <button
                type="button"
                onClick={() => {
                  setPendingDownloadUrl(SITE_CONFIG.apkDownloadUrl);
                  setWxModalOpen(true);
                }}
                className="inline-flex items-center gap-1 underline decoration-dotted underline-offset-4 opacity-80 transition-opacity hover:opacity-100"
              >
                <ExternalLink className="h-3 w-3 shrink-0" />
                <span>微信 / QQ 下载指引</span>
              </button>
              <span className="hidden opacity-40 sm:inline">·</span>
              <button
                type="button"
                onClick={scrollToFeatures}
                className="hidden underline decoration-dotted underline-offset-4 opacity-80 transition-opacity hover:opacity-100 sm:inline"
              >
                浏览界面
              </button>
            </div>
          </motion.div>

          {/* 三图景深悬浮陈列（真实截图，非假手机壳） */}
          <HeroGallery
            isDark={isDark}
            palette={palette}
            onOpenLightbox={setLightboxItem}
          />

          {/* 8 枚硬核亮点速览带 */}
          <HighlightStrip isDark={isDark} palette={palette} />
        </section>

        {/* ================================================================
            2. 校园日常 · 告别繁琐（4 张痛点对比卡）
           ================================================================ */}
        <CampusPainPointSection isDark={isDark} palette={palette} />

        {/* ================================================================
            3. 5 组交替大画幅真机图文分镜
           ================================================================ */}
        <FeatureStorySection
          isDark={isDark}
          palette={palette}
          isLightboxOpen={lightboxItem !== null}
          onOpenLightbox={setLightboxItem}
        />

        {/* ================================================================
            4. 全功能亮点矩阵（4 分类 × 4 卡 = 16 项真实功能）
           ================================================================ */}
        <FeatureMatrixSection isDark={isDark} palette={palette} />

        {/* ================================================================
            5. 常见问题 FAQ 手风琴
           ================================================================ */}
        <section id="faq" className="mx-auto mt-24 max-w-2xl sm:mt-32">
          <div className="mb-8 text-center">
            <h2 className={`text-2xl font-extrabold tracking-tight sm:text-3xl ${textPrimary}`}>
              常见问题
            </h2>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className={`overflow-hidden rounded-[22px] transition-colors ${
                    isDark
                      ? "border border-white/[0.08] bg-[#1C1C1E]"
                      : "border border-black/[0.06] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.04)]"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className={`text-sm font-semibold ${textPrimary}`}>{item.q}</span>
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                      className={`shrink-0 ${textSecondary}`}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 360, damping: 32 }}
                        className="overflow-hidden"
                      >
                        <div className={`px-5 pb-4 text-sm leading-relaxed ${textSecondary}`}>
                          {item.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>

        {/* ================================================================
            6. 底部行动召唤卡（CTA）
           ================================================================ */}
        <section className="mt-24 sm:mt-32">
          <LiquidGlassSurface
            isDark={isDark}
            rounded="rounded-[32px]"
            className="px-6 py-12 text-center sm:px-12 sm:py-14"
          >
            <h2 className={`text-2xl font-extrabold tracking-tight sm:text-3xl ${textPrimary}`}>
              准备好迎接更轻快的学期了吗？
            </h2>
            <p className={`mx-auto mt-3 max-w-md text-sm leading-relaxed ${textSecondary}`}>
              免费、无广告、纯本地离线运行，几秒完成安装与课表同步。
            </p>
            <div className="mx-auto mt-7 flex w-full max-w-[340px] flex-col items-center justify-center gap-3 sm:max-w-none sm:w-auto sm:flex-row sm:flex-wrap">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleDownloadClick(SITE_CONFIG.apkDownloadUrl)}
                className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-2xl px-6 py-3.5 text-sm font-bold shadow-lg sm:w-auto sm:px-7"
                style={{
                  background: palette.primary,
                  color: palette.primaryText,
                  boxShadow: `0 12px 30px -8px ${palette.primary}80`,
                }}
              >
                <Download className="h-4 w-4 shrink-0" />
                <span>立即下载完整版 ({SITE_CONFIG.versionLabel})</span>
              </motion.button>

              <motion.a
                href={SITE_CONFIG.surveyUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className={`inline-flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-medium opacity-90 transition-all hover:opacity-100 sm:w-auto ${textSecondary}`}
                style={{
                  background: isDark ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.60)",
                  border: isDark ? "1px solid rgba(255,255,255,0.10)" : "1px solid rgba(15,23,42,0.07)",
                }}
              >
                <ClipboardList className="h-3.5 w-3.5 shrink-0 opacity-80" style={{ color: palette.primary }} />
                <span>欢迎反馈使用体验（选填）</span>
              </motion.a>
            </div>
            <div className={`mt-4 flex flex-col items-center gap-1.5 text-xs ${textSecondary}`}>
              <p className="tnum text-balance leading-relaxed">
                {SITE_CONFIG.versionLabel} 完整版（含离线图片识别）· {SITE_CONFIG.apkSize} · {SITE_CONFIG.minAndroid} · 零广告纯本地离线
              </p>
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5">
                <button
                  type="button"
                  onClick={() => handleDownloadClick(SITE_CONFIG.liteApkDownloadUrl)}
                  className={`inline-flex items-center gap-1 font-medium underline decoration-dotted underline-offset-4 transition-opacity hover:opacity-100 ${textPrimary} opacity-85`}
                >
                  <Download className="h-3 w-3 shrink-0" />
                  <span>轻量版下载（{SITE_CONFIG.liteApkSize}，无 OCR）</span>
                </button>
                <span className="opacity-40">·</span>
                <span className="inline-flex items-center gap-1">
                  <span>GitHub 备用下载（</span>
                  <a
                    href={SITE_CONFIG.apkBackupDownloadUrl}
                    onClick={(e) => handleBackupDownloadClick(e, SITE_CONFIG.apkBackupDownloadUrl)}
                    className={`font-medium underline decoration-dotted underline-offset-4 transition-opacity hover:opacity-100 ${textPrimary} opacity-80`}
                  >
                    完整版
                  </a>
                  <span className="opacity-50">/</span>
                  <a
                    href={SITE_CONFIG.liteApkBackupDownloadUrl}
                    onClick={(e) => handleBackupDownloadClick(e, SITE_CONFIG.liteApkBackupDownloadUrl)}
                    className={`font-medium underline decoration-dotted underline-offset-4 transition-opacity hover:opacity-100 ${textPrimary} opacity-80`}
                  >
                    轻量版
                  </a>
                  <span>）</span>
                </span>
              </div>
            </div>
          </LiquidGlassSurface>
        </section>
      </div>

      {/* 按需弹出的 v2.2.0 更新与双版本对比弹窗 */}
      <ReleaseNotesModal
        open={releaseModalOpen}
        onClose={() => setReleaseModalOpen(false)}
        onCopied={() => showToast(`已复制 QQ 群号 ${SITE_CONFIG.feedbackGroupNumber}`)}
        isDark={isDark}
        palette={palette}
      />

      {/* 微信 / QQ 防拦截下载遮罩 */}
      <WeChatDownloadModal
        open={wxModalOpen}
        onClose={() => setWxModalOpen(false)}
        onCopyLink={handleCopyDownloadLink}
        palette={palette}
      />

      {/* 全站高清真机截图灯箱 */}
      <ImageLightbox item={lightboxItem} onClose={() => setLightboxItem(null)} />
    </>
  );
};
