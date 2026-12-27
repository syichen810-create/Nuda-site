/**
 * Nuda 简课表官方网站 · 全站集中配置文件
 * 上线前只需修改本文件中的对应字段与 5 张截图文案，重新构建即可全站同步生效。
 */
export interface ShowcaseStoryItem {
  id: string;
  tag: string;
  title: string;
  description: string;
  highlights: string[];
  imageSrc: string;
  imageFilename: string;
  imageAlt: string;
}

export interface NudaSiteConfig {
  appName: string;
  versionLabel: string;
  apkSize: string;
  minAndroid: string;
  /** 国内高速主链（蒲公英分发页 · 完整版） */
  apkDownloadUrl: string;
  /** GitHub Releases 官方归档备链（完整版） */
  apkBackupDownloadUrl: string;
  /** 完整版 APK SHA-256 校验码 */
  apkSha256: string;
  /** 轻量版体积标注 */
  liteApkSize: string;
  /** 国内高速主链（蒲公英分发页 · 轻量版） */
  liteApkDownloadUrl: string;
  /** GitHub Releases 官方归档备链（轻量版） */
  liteApkBackupDownloadUrl: string;
  /** 轻量版 APK SHA-256 校验码 */
  liteApkSha256: string;
  /** 校园内测问卷链接（腾讯问卷） */
  surveyUrl: string;
  developerName: string;
  developerBio: string;
  developerUrl: string;
  feedbackEmail: string;
  feedbackGroupName: string;
  feedbackGroupNumber: string;
  heroScreenshots: {
    left: { src: string; filename: string; title: string; subtitle: string };
    center: { src: string; filename: string; title: string; subtitle: string };
    right: { src: string; filename: string; title: string; subtitle: string };
  };
  showcaseStories: ShowcaseStoryItem[];
}

export const SITE_CONFIG: NudaSiteConfig = {
  appName: "Nuda 简课表",
  versionLabel: "v2.2.0",
  apkSize: "45.85 MB",
  minAndroid: "Android 12+",
  apkDownloadUrl: "https://www.pgyer.com/nudajiankebiaov",
  apkBackupDownloadUrl:
    "https://github.com/syichen810-create/Nuda-site/releases/download/v2.2.0/Nuda-v2.2.0-Full-release.apk",
  apkSha256: "2D9F9F2FF42E30E358C8135BFCB225A89F46643216E3246532DE7F4929D5954E",
  liteApkSize: "9.27 MB",
  liteApkDownloadUrl: "https://www.pgyer.com/4fd9f23565e4b4412274b9c98074cdf6",
  liteApkBackupDownloadUrl:
    "https://github.com/syichen810-create/Nuda-site/releases/download/v2.2.0/Nuda-v2.2.0-Lite-release.apk",
  liteApkSha256: "E29C3A930D0F7793057E5588E6966852634EF5A0776AE0A6CB81049BA38DCAAC",
  surveyUrl: "https://wj.qq.com/s2/29044370/49vu/",
  developerName: "0.17",
  developerBio: "独立开发者 · 个人业余学习作品",
  developerUrl: "https://v.douyin.com/SZXOzkTF1jk/",
  feedbackEmail: "3446770334@qq.com",
  feedbackGroupName: "Nuda简课表反馈群",
  feedbackGroupNumber: "2151113953",

  heroScreenshots: {
    left: {
      src: "./screenshots/schedule.webp",
      filename: "schedule.webp",
      title: "灵动课表",
      subtitle: "周 / 日双视图与顶栏 ··· 快捷配置",
    },
    center: {
      src: "./screenshots/home.webp",
      filename: "home.webp",
      title: "首页动态看板",
      subtitle: "早八一眼锁定下节教室与本周进度",
    },
    right: {
      src: "./screenshots/campus.webp",
      filename: "campus.webp",
      title: "校园服务台",
      subtitle: "三色呼吸灯判忙闲，水控一键开停",
    },
  },

  showcaseStories: [
    {
      id: "home",
      tag: "首页动态看板",
      title: "早八一眼锁定下节教室与时间轴",
      description:
        "打开即见今日课程时间轴与本周学习进度条；平时保持极简干净，仅在正在用水或临近第二课堂活动时才按需浮现动态快捷卡片，零视觉打扰。",
      highlights: ["下节教室一眼锁定", "本周学习进度条", "用水 / 二课按需浮现"],
      imageSrc: "./screenshots/home.webp",
      imageFilename: "home.webp",
      imageAlt: "Nuda 简课表首页动态看板真机截图",
    },
    {
      id: "schedule",
      tag: "灵动课表",
      title: "周 / 日双视图，顺手到像系统自带",
      description:
        "重击底栏「课表」秒切周 / 日双视图，长按直达学期与作息配置，顶栏「···」随时隐藏或展开周末列；支持校园教务系统一键同步与手动灵活编辑。",
      highlights: ["重击底栏秒切视图", "长按直达学期作息", "顶栏 ··· 控制周末列"],
      imageSrc: "./screenshots/schedule.webp",
      imageFilename: "schedule.webp",
      imageAlt: "Nuda 简课表周视图与快捷配置真机截图",
    },
    {
      id: "campus",
      tag: "校园服务台",
      title: "校园高频服务，一屏直控零绕路",
      description:
        "独家三色状态灯出门前即判忙闲（呼吸绿空闲 / 脉动黄使用中 / 稳态红他人占用），支持扫码绑定 4G 宿舍水控设备、手机一键开停与通知栏下拉秒停水。",
      highlights: ["三色呼吸灯判忙闲", "扫码绑 4G 设备", "通知栏一键秒停水"],
      imageSrc: "./screenshots/campus.webp",
      imageFilename: "campus.webp",
      imageAlt: "Nuda 简课表校园服务台真机截图",
    },
    {
      id: "erke",
      tag: "独立全屏二课",
      title: "告别网页嵌套，抢报签到快人一步",
      description:
        "独立全屏畅刷活动广场，右上角一键扫码签到签退，内置抢报前与开场前双重准时提醒；更特别为学生干部打造协管工作台，发起活动、草稿箱与展码签退一站搞定。",
      highlights: ["抢报 & 开场双提醒", "右上角一点即扫", "内置学生干部协管台"],
      imageSrc: "./screenshots/erke.webp",
      imageFilename: "erke.webp",
      imageAlt: "Nuda 简课表第二课堂全屏页面真机截图",
    },
    {
      id: "mine",
      tag: "纯粹本地优先",
      title: "5 套高定配色，数据永远只属于你",
      description:
        "5 套高定主题配色与浅深色全局自适应，原生支持 HyperOS 超级岛实况通知与今日课表桌面小组件；支持 JSON 一键本地备份与 Android Keystore 硬件加密，零云端上传。",
      highlights: ["5 套配色 & 浅深自适应", "实况通知 & 桌面小组件", "JSON 备份 & 硬件加密"],
      imageSrc: "./screenshots/mine.webp",
      imageFilename: "mine.webp",
      imageAlt: "Nuda 简课表个人设置与主题配色真机截图",
    },
  ],
};
