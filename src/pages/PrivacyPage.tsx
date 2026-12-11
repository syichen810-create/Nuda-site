import React from "react";
import { motion } from "motion/react";

export const PrivacyPage: React.FC = () => {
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
          本地优先 · 零云端采集
        </span>
        <h1 className="mt-3 text-[25px] font-extrabold tracking-tight sm:text-[28px]">
          Nuda 简课表隐私政策
        </h1>
        <p className="mt-1.5 text-[12.5px] tnum" style={{ color: "var(--text-muted)" }}>
          更新日期：2026 年 12 月
        </p>

        <div className="mt-6 space-y-6 text-[14px] leading-[1.8]" style={{ color: "var(--text-secondary)" }}>
          <section className="pt-5" style={{ borderTop: "1px solid var(--border)" }}>
            <h2 className="mb-2 text-[16.5px] font-bold" style={{ color: "var(--text)" }}>
              一、核心原则：零云端采集
            </h2>
            <p>
              本应用是纯本地离线运行的个人工具，<strong style={{ color: "var(--text)" }}>不设立任何开发者后台服务器</strong>，不接入任何第三方广告、统计分析或行为追踪 SDK。开发者无法、也不会收集、查看或存储您的姓名、学号、课表内容、设备标识或任何个人隐私信息。
            </p>
          </section>

          <section className="pt-5" style={{ borderTop: "1px solid var(--border)" }}>
            <h2 className="mb-2 text-[16.5px] font-bold" style={{ color: "var(--text)" }}>
              二、本地数据存储与加密方式
            </h2>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong style={{ color: "var(--text)" }}>课表与作息数据</strong>：课程、学期、节次时间、桌面小组件配置与提醒设置全部存储于您手机本地的应用私有目录中。
              </li>
              <li>
                <strong style={{ color: "var(--text)" }}>会话与凭据保护</strong>：当您主动使用校园教务系统同步、第二课堂或 4G 宿舍水控功能时，相关本地会话与凭据均采用 Android Keystore 硬件级 AES-GCM 加密保存，并显式排除在系统云端自动备份之外。
              </li>
            </ul>
          </section>

          <section className="pt-5" style={{ borderTop: "1px solid var(--border)" }}>
            <h2 className="mb-2 text-[16.5px] font-bold" style={{ color: "var(--text)" }}>
              三、系统权限最小化说明
            </h2>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong style={{ color: "var(--text)" }}>网络访问权限</strong>：仅在您主动点击同步课表、刷新校园服务或操作水控设备时，由本机直连对应的目标服务端，不向任何开发者服务器发送请求。
              </li>
              <li>
                <strong style={{ color: "var(--text)" }}>相机权限</strong>：仅在您主动打开「扫一扫」用于绑定水控设备或扫描第二课堂签到码时调用，扫码结果仅在本地内存中实时解码，不保存照片或视频。
              </li>
              <li>
                <strong style={{ color: "var(--text)" }}>通知与精确闹钟权限</strong>：仅用于按您设定的时间准时触发课前提醒、活动提醒以及用水期间的常驻停水通知。
              </li>
              <li>
                <strong style={{ color: "var(--text)" }}>前台定位权限（按需）</strong>：仅在您主动点击需要地理围栏校验的打卡功能时按需弹窗申请，不申请后台定位权限，亦不留存历史轨迹。
              </li>
            </ul>
          </section>

          <section className="pt-5" style={{ borderTop: "1px solid var(--border)" }}>
            <h2 className="mb-2 text-[16.5px] font-bold" style={{ color: "var(--text)" }}>
              四、数据自主管理与彻底清除
            </h2>
            <p>
              您拥有本地数据的完全控制权。您可以在各模块内随时退出登录以立即清除对应的加密会话；当您卸载本应用或通过系统设置清除应用数据时，保存在本机私有目录中的全部数据与加密凭据将被系统彻底销毁。
            </p>
          </section>
        </div>
      </motion.article>
    </div>
  );
};
