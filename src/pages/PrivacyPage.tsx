import React from "react";
import { motion } from "motion/react";
import { SITE_CONFIG } from "../config/siteConfig";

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
          更新日期：2026 年 12 月 27 日（适用版本：v2.2.0 完整版 / 轻量版）
        </p>

        <div className="mt-6 space-y-6 text-[14px] leading-[1.8]" style={{ color: "var(--text-secondary)" }}>
          <section className="pt-5" style={{ borderTop: "1px solid var(--border)" }}>
            <h2 className="mb-2 text-[16.5px] font-bold" style={{ color: "var(--text)" }}>
              一、核心原则：零开发者后台采集
            </h2>
            <p>
              本应用<strong style={{ color: "var(--text)" }}>不设立任何开发者后台服务器</strong>，不接入任何第三方广告、统计分析或行为追踪 SDK。开发者无法、也不会收集、查看或存储您的姓名、学号、课表内容、考试记录、设备标识或聊天通知原文。
            </p>
          </section>

          <section className="pt-5" style={{ borderTop: "1px solid var(--border)" }}>
            <h2 className="mb-2 text-[16.5px] font-bold" style={{ color: "var(--text)" }}>
              二、本地数据存储、加密与备份
            </h2>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong style={{ color: "var(--text)" }}>课表、调课与考试数据</strong>：学期、课程、节次时间、调课/停课/补课记录、考试安排、桌面小组件配置与提醒设置全部存储于您手机本地的应用私有目录中。
              </li>
              <li>
                <strong style={{ color: "var(--text)" }}>会话与凭据保护</strong>：当您主动使用校园教务系统同步、第二课堂或 4G 宿舍水控功能时，相关本地会话与凭据均采用 Android Keystore 硬件级 AES-GCM 加密保存，并显式排除在系统云端自动备份之外。
              </li>
              <li>
                <strong style={{ color: "var(--text)" }}>JSON 本地备份与导出</strong>：您可主动将学期、课程、作息、调课记录、考试安排与考试提醒配置导出为本地 JSON 文件；导出内容不包含任何账号密码、加密会话或识别模型文件。
              </li>
            </ul>
          </section>

          <section className="pt-5" style={{ borderTop: "1px solid var(--border)" }}>
            <h2 className="mb-2 text-[16.5px] font-bold" style={{ color: "var(--text)" }}>
              三、文件、剪贴板与端侧识别说明
            </h2>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong style={{ color: "var(--text)" }}>主动读取剪贴板</strong>：仅在您主动点击「粘贴通知」时，于前台单次读取一次系统剪贴板用于本地解析教学与考试通知；不后台监听剪贴板，不上传或持久化保存剪贴板原文。
              </li>
              <li>
                <strong style={{ color: "var(--text)" }}>系统选择器访问文件与图片</strong>：课表导入与图片通知截图均通过 Android 系统文件选择器（SAF）或系统图片选择器（Photo Picker）仅访问您主动选中的单个文件，不申请全盘存储权限。
              </li>
              <li>
                <strong style={{ color: "var(--text)" }}>Excel 与 PDF 本地解析</strong>：完整版与轻量版均在手机本地离线解析 Excel（.xls / .xlsx）与文字型 PDF 课表，文件内容不会离开您的设备。
              </li>
              <li>
                <strong style={{ color: "var(--text)" }}>完整版离线图片识别（OCR）</strong>：完整版随安装包内置 PP-OCRv5 离线识别模型（无需联网下载），在独立本地进程中完成课表图片与教学通知截图的文字识别；首次使用时释放至应用内部私有目录（已排除系统云备份），图片副本与临时识别结果在取消、报错或退出预览后自动清理，不上传至任何服务器。
              </li>
              <li>
                <strong style={{ color: "var(--text)" }}>轻量版说明</strong>：轻量版不包含 PP-OCRv5 模型、ONNX Runtime 运行库与图片识别功能；从完整版切换至轻量版时，仅自动清理可再生成的 OCR 模型副本与临时缓存，不会影响您的课表、考试或原始图片。
              </li>
            </ul>
          </section>

          <section className="pt-5" style={{ borderTop: "1px solid var(--border)" }}>
            <h2 className="mb-2 text-[16.5px] font-bold" style={{ color: "var(--text)" }}>
              四、联网范围与系统权限说明
            </h2>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong style={{ color: "var(--text)" }}>网络访问权限（按需直连）</strong>：本应用并非所有功能均完全无需联网。仅在您主动使用教务课表/考试同步、空闲教室与成绩查询、第二课堂或 4G 宿舍水控服务时，由您的手机直连对应的校园或服务提供方接口；不向任何开发者服务器发送请求。
              </li>
              <li>
                <strong style={{ color: "var(--text)" }}>相机权限</strong>：仅在您主动打开「扫一扫」用于绑定水控设备或扫描第二课堂签到码时调用，扫码结果仅在本地内存中实时解码，不保存照片或视频。
              </li>
              <li>
                <strong style={{ color: "var(--text)" }}>通知与精确闹钟权限</strong>：仅用于按您设定的时间触发课前提醒、考试提醒、活动提醒及用水期间的常驻停水通知。
              </li>
              <li>
                <strong style={{ color: "var(--text)" }}>前台定位权限（按需）</strong>：仅在您主动点击需要地理围栏校验的打卡功能时按需申请，不申请后台定位权限，不留存历史轨迹。
              </li>
            </ul>
          </section>

          <section className="pt-5" style={{ borderTop: "1px solid var(--border)" }}>
            <h2 className="mb-2 text-[16.5px] font-bold" style={{ color: "var(--text)" }}>
              五、数据自主管理与彻底清除
            </h2>
            <p>
              您拥有本地数据的完全控制权。您可以在各模块内随时退出登录以清除对应的加密会话，或在「我的 → 数据备份与恢复」中重置本地数据；卸载应用或清除应用数据时，本机私有目录中的全部课表、考试、缓存与识别组件将被系统彻底销毁。
            </p>
          </section>

          <section className="pt-5" style={{ borderTop: "1px solid var(--border)" }}>
            <h2 className="mb-2 text-[16.5px] font-bold" style={{ color: "var(--text)" }}>
              六、联系与反馈
            </h2>
            <p>
              如您对本隐私政策有任何疑问或建议，可通过应用内「关于 → 意见反馈」发送邮件至{" "}
              <a
                href={`mailto:${SITE_CONFIG.feedbackEmail}`}
                className="font-medium underline decoration-dotted underline-offset-4"
                style={{ color: "var(--primary)" }}
              >
                {SITE_CONFIG.feedbackEmail}
              </a>
              ，或加入{SITE_CONFIG.feedbackGroupName}（QQ 群{" "}
              <span className="tnum font-semibold" style={{ color: "var(--text)" }}>
                {SITE_CONFIG.feedbackGroupNumber}
              </span>
              ）与开发者交流。
            </p>
          </section>
        </div>
      </motion.article>
    </div>
  );
};
