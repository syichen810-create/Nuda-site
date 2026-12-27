import React, { useState } from "react";
import { motion } from "motion/react";
import {
  Award,
  BellRing,
  Building2,
  ClipboardList,
  Droplets,
  Feather,
  GraduationCap,
  Hand,
  LayoutGrid,
  Palette,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { SITE_CONFIG } from "../config/siteConfig";
import type { NudaPaletteTokens } from "../context/ThemeContext";
import { MobileAutoScrollTrack } from "./MobileAutoScrollTrack";
import { SpotlightCard } from "./SpotlightCard";

interface FeatureMatrixSectionProps {
  isDark: boolean;
  palette: NudaPaletteTokens;
}

type MatrixTabId = "schedule" | "water" | "erke" | "academic";

interface MatrixCardItem {
  icon: React.FC<{ className?: string }>;
  title: string;
  desc: string;
  showWaterDots?: boolean;
}

const MATRIX_TABS: Array<{ id: MatrixTabId; label: string; cards: MatrixCardItem[] }> = [
  {
    id: "schedule",
    label: "课表与实况",
    cards: [
      {
        icon: Sparkles,
        title: "HyperOS 超级岛 & 实况进度",
        desc: "零厂商 SDK 原生适配，锁屏与状态栏实时掌握上课倒计时与当前节次进度。",
      },
      {
        icon: LayoutGrid,
        title: "桌面今日课表小组件",
        desc: "无需打开 App，在手机桌面即可一眼预览今日剩余课程与上课教室。",
      },
      {
        icon: Hand,
        title: "顺手交互手势",
        desc: "重击底栏「课表」秒切周 / 日视图，长按直达学期与作息配置，顶栏 ··· 一键隐显周末列。",
      },
      {
        icon: RefreshCw,
        title: "一键教务同步 & 灵活编辑",
        desc: "直连校园教务系统自动解析整学期课程，亦支持手动增删改、单双周设置与 5 秒误删撤销。",
      },
    ],
  },
  {
    id: "water",
    label: "宿舍水控",
    cards: [
      {
        icon: Droplets,
        title: "三色状态指示灯",
        desc: "出门前一眼辨别设备忙闲，不再白跑一趟：",
        showWaterDots: true,
      },
      {
        icon: Smartphone,
        title: "校园页直控开停",
        desc: "免进多层菜单，点开「校园」即刻查看账户余额并对常用设备一键开 / 停水。",
      },
      {
        icon: BellRing,
        title: "通知栏常驻停水",
        desc: "用水期间常驻极简计时通知，用完下拉即可一键关水结算，防止忘关多扣费。",
      },
      {
        icon: QrCode,
        title: "扫码绑设备 & 账单查询",
        desc: "支持扫设备码或输入 MAC 快速绑定 4G 水控设备，近 3 个月消费与充值明细随时可查。",
      },
    ],
  },
  {
    id: "erke",
    label: "第二课堂",
    cards: [
      {
        icon: Award,
        title: "独立全屏流畅浏览",
        desc: "告别卡顿内嵌网页，支持多维筛选、分类检索与活动详情流畅浏览。",
      },
      {
        icon: BellRing,
        title: "抢报 & 开场双提醒",
        desc: "本地精确闹钟支持提前预约抢报提醒与活动开场提醒，不再手慢错过学分。",
      },
      {
        icon: QrCode,
        title: "一键扫码与成绩构成",
        desc: "顶栏快捷扫一扫签到签退，直观汇总已获总分、完成活动数、成功申报数与排行榜。",
      },
      {
        icon: ClipboardList,
        title: "学生干部协管工作台",
        desc: "具备协管权限的账号自动解锁：发起活动、草稿暂存、报名审批与展码签退一站搞定。",
      },
    ],
  },
  {
    id: "academic",
    label: "学业与隐私",
    cards: [
      {
        icon: Building2,
        title: "实时空闲教室查询",
        desc: "按校区、教学楼、日期与当前节次快速定位空闲自习教室，支持收藏常用教室。",
      },
      {
        icon: GraduationCap,
        title: "5.0 制绩点 & 课程进度",
        desc: "自动汇总学分绩点、支持模拟改分与目标绩点反推，并直观展示本学期课时完成占比。",
      },
      {
        icon: Palette,
        title: "5 套配色 & 6 页新手指引",
        desc: "极简白、淡紫、柔粉、青绿、晴蓝随心切换，内置 6 页全景新手指引与可搜索「使用帮助」。",
      },
      {
        icon: ShieldCheck,
        title: "极轻体积 & 硬件加密",
        desc: `轻量版仅 ${SITE_CONFIG.liteApkSize}（完整版 ${SITE_CONFIG.apkSize} 含离线 OCR），无广告无追踪，凭据经 Android Keystore 硬件加密，支持本地 JSON 一键备份。`,
      },
    ],
  },
];

/**
 * Interactive 4-category × 4-card (16 features) showcase matrix:
 * - Mobile (< md): pure CSS iOS Segmented Control + all 4 panels permanently mounted in DOM (zero flicker/remount) + free inertial horizontal scroll
 * - Desktop (>= md): original spring layoutId pill + 2-column grid
 */
export const FeatureMatrixSection: React.FC<FeatureMatrixSectionProps> = ({
  isDark,
  palette,
}) => {
  const [activeTab, setActiveTab] = useState<MatrixTabId>("schedule");
  const activeIndex = Math.max(
    0,
    MATRIX_TABS.findIndex((t) => t.id === activeTab),
  );
  const currentGroup = MATRIX_TABS[activeIndex] ?? MATRIX_TABS[0];

  const textPrimary = isDark ? "text-zinc-50" : "text-zinc-900";
  const textSecondary = isDark ? "text-zinc-400" : "text-zinc-600";

  const renderCard = (card: MatrixCardItem, idx: number, mobile = false) => {
    const Icon = card.icon;
    return (
      <SpotlightCard
        key={card.title}
        isDark={isDark}
        primaryColor={palette.primary}
        delay={mobile ? 0 : idx * 0.04}
        instantReveal={mobile}
        className={mobile ? "min-h-[172px]" : ""}
      >
        <div className="mb-3 flex items-center gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl"
            style={{ background: palette.primarySoft, color: palette.primary }}
          >
            <Icon className="h-5 w-5" />
          </div>
          <h3 className={`text-[15.5px] font-bold tracking-tight md:text-base ${textPrimary}`}>
            {card.title}
          </h3>
        </div>
        <p className={`text-[13.5px] leading-relaxed md:text-sm ${textSecondary}`}>
          {card.desc}
        </p>
        {card.showWaterDots && (
          <div
            className="mt-3.5 flex flex-wrap items-center gap-3.5 rounded-2xl px-3.5 py-2.5 text-xs font-semibold"
            style={{
              background: isDark ? "rgba(255,255,255,0.05)" : "rgba(15,23,42,0.035)",
            }}
          >
            <span className={`inline-flex items-center gap-1.5 ${textPrimary}`}>
              <span className="dot-breathe-green h-2.5 w-2.5 rounded-full" />
              空闲可用
            </span>
            <span className={`inline-flex items-center gap-1.5 ${textPrimary}`}>
              <span className="dot-breathe-amber h-2.5 w-2.5 rounded-full" />
              使用中
            </span>
            <span className={`inline-flex items-center gap-1.5 ${textPrimary}`}>
              <span className="dot-steady-red h-2.5 w-2.5 rounded-full" />
              他人占用
            </span>
          </div>
        )}
      </SpotlightCard>
    );
  };

  return (
    <section id="matrix" className="mt-20 sm:mt-28 md:mt-36">
      <div className="mx-auto mb-7 max-w-2xl text-center md:mb-8">
        <span
          className="text-xs font-bold uppercase tracking-widest"
          style={{ color: palette.primary }}
        >
          ALL-IN-ONE CAPABILITIES
        </span>
        <h2 className={`mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl ${textPrimary}`}>
          16 项核心能力，轻量版仅 {SITE_CONFIG.liteApkSize}
        </h2>
        <p className={`mt-2 text-sm leading-relaxed ${textSecondary}`}>
          切换下方分类，探索 Nuda 简课表覆盖的每一个校园细节。
        </p>
      </div>

      {/* 手机端（< md）：标准 iOS Segmented Control（纯 CSS translateX 硬件加速滑块） */}
      <div className="mb-6 flex justify-center md:hidden">
        <div
          role="tablist"
          aria-label="功能亮点分类"
          className={`relative grid w-full max-w-md grid-cols-4 rounded-xl p-1 ${
            isDark ? "bg-white/[0.08]" : "bg-black/[0.05]"
          }`}
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-1 left-1 top-1 w-[calc(25%-2px)] rounded-[9px] transition-transform duration-200 ease-out ${
              isDark
                ? "bg-[#2C2C2E] shadow-sm"
                : "bg-white shadow-[0_1px_4px_rgba(0,0,0,0.08)]"
            }`}
            style={{ transform: `translateX(${activeIndex * 100}%)` }}
          />
          {MATRIX_TABS.map((tab) => {
            const selected = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`relative z-10 whitespace-nowrap py-2 text-center text-[11.5px] font-semibold transition-colors duration-150 ${
                  selected ? textPrimary : textSecondary
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 电脑端（>= md）：保留原版阻尼弹簧切换胶囊 */}
      <div className="mb-8 hidden justify-center md:flex">
        <div
          role="tablist"
          aria-label="功能亮点分类"
          className="inline-flex shrink-0 items-center gap-1 rounded-full p-1.5"
          style={{
            background: isDark ? "rgba(24, 24, 32, 0.72)" : "rgba(255, 255, 255, 0.78)",
            border: isDark
              ? "1px solid rgba(255, 255, 255, 0.09)"
              : "1px solid rgba(255, 255, 255, 0.88)",
            boxShadow: isDark
              ? "inset 0 1px 0 rgba(255,255,255,0.10)"
              : "inset 0 1px 0 #ffffff, 0 8px 24px -12px rgba(15,23,42,0.10)",
            backdropFilter: "blur(18px)",
          }}
        >
          {MATRIX_TABS.map((tab) => {
            const selected = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className="relative whitespace-nowrap rounded-full px-5 py-2 text-[13px] font-semibold transition-colors"
                style={{
                  color: selected
                    ? palette.primaryText
                    : isDark
                      ? "#a1a1aa"
                      : "#52525b",
                }}
              >
                {selected && (
                  <motion.span
                    layoutId="feature-tab-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="pointer-events-none absolute inset-0 rounded-full"
                    style={{ background: palette.primary }}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 手机端（< md）：4 组面板全部常驻 DOM，零卸载重建；非激活 Tab 暂停 rAF，激活 Tab 24px/s 缓动 */}
      <div className="md:hidden">
        {MATRIX_TABS.map((group) => (
          <div
            key={group.id}
            data-matrix-panel={group.id}
            className={group.id === activeTab ? "block" : "hidden"}
          >
            <MobileAutoScrollTrack
              trackId={`matrix-${group.id}`}
              speedPxPerSec={24}
              paused={group.id !== activeTab}
              itemClassName="w-[78vw] max-w-[300px] shrink-0"
              ariaLabel={`${group.label}功能列表`}
              items={group.cards.map((card, idx) => renderCard(card, idx, true))}
            />
          </div>
        ))}
      </div>

      {/* 电脑端（>= md）：保留原版 2 列网格 */}
      <div className="hidden gap-4 md:grid md:grid-cols-2">
        {currentGroup.cards.map((card, idx) => renderCard(card, idx, false))}
      </div>

      {/* 底部极简补充标签 */}
      <div
        className="mt-5 flex items-center justify-center gap-2 text-center text-xs"
        style={{ color: "#71717a" }}
      >
        <Feather className="h-3.5 w-3.5 shrink-0" style={{ color: palette.primary }} />
        <span>
          以上全部功能均已内置于纯净原生安装包（轻量版 {SITE_CONFIG.liteApkSize} / 完整版 {SITE_CONFIG.apkSize}），无需额外插件
        </span>
      </div>
    </section>
  );
};
