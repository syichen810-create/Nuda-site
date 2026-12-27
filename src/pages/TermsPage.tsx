import React from "react";
import { motion } from "motion/react";

export const TermsPage: React.FC = () => {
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
          协议条款
        </span>
        <h1 className="mt-3 text-[25px] font-extrabold tracking-tight sm:text-[28px]">
          Nuda 简课表用户协议
        </h1>
        <p className="mt-1.5 text-[12.5px] tnum" style={{ color: "var(--text-muted)" }}>
          更新日期：2026 年 12 月 27 日
        </p>

        <div className="mt-6 space-y-6 text-[14px] leading-[1.8]" style={{ color: "var(--text-secondary)" }}>
          <section className="pt-5" style={{ borderTop: "1px solid var(--border)" }}>
            <h2 className="mb-2 text-[16.5px] font-bold" style={{ color: "var(--text)" }}>
              一、软件性质与非官方声明
            </h2>
            <p>
              Nuda 简课表（以下简称「本应用」）是由个人开发者业余学习与实践所编写的免费效率工具，完全免费且无任何商业盈利行为。本应用并非任何高校、校园教务系统、第二课堂平台或宿舍水控服务商的官方客户端，亦与上述机构不存在任何隶属或授权关系。
            </p>
          </section>

          <section className="pt-5" style={{ borderTop: "1px solid var(--border)" }}>
            <h2 className="mb-2 text-[16.5px] font-bold" style={{ color: "var(--text)" }}>
              二、使用规范
            </h2>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>您应仅在个人合法拥有的账号与设备范围内使用本应用提供的课表查看、同步、提醒及辅助功能。</li>
              <li>请勿利用本应用实施高频异常请求、自动化刷取或任何违反校园网络管理规定及法律法规的行为。</li>
              <li>涉及考勤签到、活动报名、水控开停等重要操作时，请以对应官方系统最终记录为准。</li>
              <li>v2.2.0 提供完整版（含离线图片识别）与轻量版（纯课表核心功能），所有解析结果（课表、通知与考试安排）均需用户自行核对确认。</li>
            </ul>
          </section>

          <section className="pt-5" style={{ borderTop: "1px solid var(--border)" }}>
            <h2 className="mb-2 text-[16.5px] font-bold" style={{ color: "var(--text)" }}>
              三、本地数据自管与备份建议
            </h2>
            <p>
              本应用采用纯本地离线架构，不设立开发者云端服务器，不会也无法为您在云端保存或找回数据。因卸载应用、清理系统存储或更换设备导致本地课表丢失的，开发者无法代为恢复。建议您定期在应用内使用「数据备份与恢复」功能导出本地 JSON 文件妥善保管。
            </p>
          </section>

          <section className="pt-5" style={{ borderTop: "1px solid var(--border)" }}>
            <h2 className="mb-2 text-[16.5px] font-bold" style={{ color: "var(--text)" }}>
              四、第三方校园服务变动免责
            </h2>
            <p>
              本应用中涉及校园教务系统同步、第二课堂及 4G 宿舍水控设备的辅助功能，均在您主动触发时由本机直接向对应服务发起请求。若外部系统发生接口调整、维护停机、网络限制或规则变更导致部分功能暂时不可用，开发者将尽力在业余时间适配，但不对由此造成的间接影响承担法律责任。
            </p>
          </section>

          <section className="pt-5" style={{ borderTop: "1px solid var(--border)" }}>
            <h2 className="mb-2 text-[16.5px] font-bold" style={{ color: "var(--text)" }}>
              五、知识产权与联系反馈
            </h2>
            <p>
              本应用的界面设计、原创代码归开发者个人所有；所引用的开源组件均严格遵守其各自的开源许可证并在应用「关于 → 引用」中完整署名。如您对本协议有任何疑问、侵权提醒或改进建议，可通过应用内「关于 → 意见反馈」与开发者联系，我们将在核实后第一时间响应处理。
            </p>
          </section>
        </div>
      </motion.article>
    </div>
  );
};
