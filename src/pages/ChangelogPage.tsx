import React from "react";
import { motion } from "motion/react";

const RELEASES = [
  {
    version: "v2.0.0 · 正式版架构收官",
    date: "2026-12",
    items: [
      "4-Tab 液态玻璃底栏：收口为「首页 · 课表 · 校园 · 我的」四大主标签，重击底栏「课表」秒切周/日视图，长按直达学期与作息管理。",
      "全解耦校园服务台：整合 4G 宿舍水控直控（三色状态呼吸灯、扫码绑定、通知栏一键停水与账单查询）、实时空闲教室、5.0 制学分绩点与课程进度统计。",
      "独立全屏第二课堂：支持活动广场多维筛选、扫码签到签退、预约抢报与开场双提醒、成绩构成与排行榜、奖项自主申报，以及协管活动管理工作台。",
      "课前与活动双精准提醒：支持桌面「今日课表」小组件与系统实况进度通知，通知与闹钟权限自检一目了然。",
      "体验与引导精修：新增 6 页全景新用户指引（支持随时跳过与重看）、可实时搜索的「使用帮助」中心、多级分类丝滑推页动效，以及 5 套主题配色与本地 JSON 备份。",
    ],
  },
  {
    version: "v2.0.0-alpha · 原生重构起步",
    date: "2026-11",
    items: [
      "基于 Android 原生声明式框架完成课表引擎、学期作息管理与本地离线持久化存储。",
      "支持校园教务系统直连同步、多周次单双周解析、手动增删改课与 5 秒误删撤销。",
      "构建 5 套全局主题色板（极简白、淡紫、柔粉、青绿、晴蓝）与浅/深外观模式联动。",
    ],
  },
];

export const ChangelogPage: React.FC = () => {
  return (
    <div className="mx-auto w-full max-w-[780px] px-4 pb-10 pt-4 sm:px-5">
      <motion.article
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 28 }}
        className="rounded-[26px] p-6 sm:p-9"
        style={{
          background: "var(--surface)",
          backdropFilter: "blur(20px) saturate(165%)",
          WebkitBackdropFilter: "blur(20px) saturate(165%)",
          border: "1px solid var(--border)",
          boxShadow: "inset 0 1px 0 var(--border-highlight), var(--shadow-card)",
        }}
      >
        <span
          className="inline-block rounded-full px-3 py-1 text-[12px] font-semibold"
          style={{ background: "var(--primary-soft)", color: "var(--primary)" }}
        >
          版本演进
        </span>
        <h1 className="mt-3 text-[25px] font-extrabold tracking-tight sm:text-[28px]">更新日志</h1>
        <p className="mt-1.5 text-[13px]" style={{ color: "var(--text-muted)" }}>
          记录 Nuda 简课表 Android 原生版的每一次打磨与进步
        </p>

        <div className="mt-6 flex flex-col gap-4">
          {RELEASES.map((rel) => (
            <section
              key={rel.version}
              className="rounded-[20px] p-5"
              style={{
                background: "var(--surface-sub)",
                border: "1px solid var(--border)",
              }}
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[16.5px] font-bold tnum" style={{ color: "var(--primary)" }}>
                  {rel.version}
                </h2>
                <span className="text-[12px] tnum" style={{ color: "var(--text-muted)" }}>
                  {rel.date}
                </span>
              </div>
              <ul className="list-disc space-y-2 pl-5 text-[13.8px] leading-[1.75]" style={{ color: "var(--text-secondary)" }}>
                {rel.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </motion.article>
    </div>
  );
};
