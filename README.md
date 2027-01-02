# Nuda 简课表官网

面向合肥经济学院同学，配套 [Nuda 最新正式版](https://github.com/syichen810-create/Nuda-site/releases/latest) 的 Android 下载站。整个站点可离线浏览，演示只使用示例数据，无需登录教务或连接任何校园系统。

## 蒲公英自动同步

在蒲公英原应用下上传同一新版的两个正式包并填写说明。官网按半小时检查，验签后一起发布。首次获取代码先运行 `npm run build`，它会自动补齐本机缺少的新版 APK。详见[同步说明](./蒲公英自动同步.md)和[执行记录](https://github.com/syichen810-create/Nuda-site/actions/workflows/sync.yml)。

## 直接使用

- 在电脑上双击 [index.html](./index.html) 即可预览。请保留相邻的 assets、screenshots 和 downloads 文件夹。
- [部署包](./Nuda-官网-v2.2.0.zip) 里已包含完整静态站点、两个 APK、[版本清单](./version.json)、[隐私政策](./privacy.html)、[用户协议](./terms.html) 与 [更新日志](./changelog.html)。
- [电脑首屏](./preview/电脑首页.jpg) · [手机首屏](./preview/手机首页.png) · [网页长图](./preview/官网长图.jpg) · [横版分享图](./assets/share.jpg) · [班群海报](./preview/合经院班群海报.png)
- [原始插画和生成提示词](./设计素材/插画与提示词.md) 单独保存，未放进公开部署包。

## 上线时

[正式站点](https://syichen810-create.github.io/Nuda-site/) 在 GitHub Pages 运行。仅公开构建结果，当前版本以[线上清单](https://syichen810-create.github.io/Nuda-site/version.json)为准。

1. 解压部署包，将里面的全部内容放到静态网站目录，保持 index.html 在站点根层。也可以直接使用 [dist](./dist/) 的内容。请保留 .nojekyll，并允许 downloads 下两个 APK 文件下载。服务器可为 .apk 设置 `application/vnd.android.package-archive`。
2. 页面地址默认沿用 [原 GitHub Pages 位置](https://syichen810-create.github.io/Nuda-site/)，链接与下载支持子目录。若使用其他域名或路径，先改 [src/config.json](./src/config.json) 里的 siteURL，再运行 `npm run build`，以便分享图和规范网址指向新站。若希望搜索引擎收录，将同一文件的 allowSearchIndex 改为 true。默认沿用旧站的 noindex、nofollow。
3. 发布后确认首页、version.json、assets/share.jpg 和两份安装包都能访问。沿用原仓库的构建流程时，构建命令是 `npm run build`，发布目录是 dist。请勿把整个开发项目作为静态目录公开。
4. 如果另开域名，请同时保留 App 现用的更新清单地址。旧应用是否能获取更新取决于它访问的原网址。

### 下载与二维码

下面是随仓库保留的 2.2.0 基线文件。日常下载请使用[官网](https://syichen810-create.github.io/Nuda-site/)。

| 版本 | 大小 | 使用建议 |
| --- | --- | --- |
| [完整版](./downloads/Nuda-v2.2.0-Full-release.apk) | 45.85 MB | 支持在本机识别课表图片和通知截图 |
| [轻量版](./downloads/Nuda-v2.2.0-Lite-release.apk) | 9.27 MB | 用教务、Excel、文字版 PDF 导入或粘贴通知，不含图片识别 |

两款均适用 Android 12 及以上的 64 位 ARM 设备。下载按钮直接读取本站安装包。弹窗可切换版本、复制链接、查看 SHA-256 或转到蒲公英、GitHub。

- 从本地文件、回环地址或局域网预览时，二维码与复制链接使用相应的蒲公英地址，这样手机也能打开。蒲公英的轻量版页面可能提示换到最新版，下载轻量版时应保留约 9.3 MB 的包。
- 从公开域名访问时，二维码打开当前站点并选中相应版本，复制链接指向本站对应 APK。微信和 QQ 中会显示前往系统浏览器的指引。
- 本站导出的通用班群海报指向官网，使用独立的 `poster_home` 来源。

### 校园宣传

纸卡和周边直达官网。链接的 `utm_source` 可取 `card_day`、`card_exam`、`duo_day`、`duo_exam`、`bookmark`、`planner`、`tent`、`poster_day`、`poster_exam`、`text_day`、`text_exam` 或 `poster_home`。日夜覆膜卡正面使用 `duo_day`，背面使用 `duo_exam`，与原有两款纸卡分开汇总。考试相关的入口展示考试安排，其他入口展示课表。不要把可识别个人的信息写入参数。

[宣传来源脚本](./assets/campaign.js) 仅在本站正式域名与路径启用。按照来源和北京时间日期汇总页面访问，以及首次有效下载点击。下载按钮在微信打开操作提示、打开选择框、复制链接等操作均不算下载。浏览器同一标签页同一来源 30 分钟内尽量去重。跨设备打开、浏览器限制、网络故障和链接转发会影响结果。访问和点击均无法证明实际安装。汇总服务不可用时下载仍能独立完成。用户可在[官网隐私说明](./privacy.html#promotion)关闭统计。Android 应用不使用这项网页统计。

在带来源的官网地址末尾添加 `&nuda_test=1` 可测试独立的诊断通道。正式报表排除诊断请求。换域名需要同步调整计数端允许的来源和已经印出的二维码指向。

## 日常维护

使用 Node.js 20 或更新版本即可在项目目录执行下列命令。网页运行和常规构建均不依赖外部包。

| 命令 | 用途 |
| --- | --- |
| `npm run dev` | 从模板生成四页并启动本机预览，默认地址为 http://127.0.0.1:4173/ |
| `npm run render` | 更新页面，不启动服务 |
| `npm test` | 检查页面引用、锚点、图片、脚本、分享信息及安装包大小和哈希 |
| `npm run build` | 生成、验证并复制到 dist，保留开发目录里的原文件 |
| `npm run preview` | 在本机预览已构建的 dist |

修改 [src](./src/) 中的模板、[页面样式](./assets/nuda.css) 和 [界面交互](./assets/main.js)。直接编辑根目录的 HTML 会被下一次构建覆盖。日常发版由同步流程更新版本清单、下载文件和[更新日志源](./src/history.json)。新增功能的页面文案请按需另行调整。

主视觉取材于提供的图标和校园场景，课表、考试、二课等 8 张截图存放在 [screenshots](./screenshots/)。课程、空教室、教学通知与考试卡片为官网交互示例。App 内的实际安排以使用者录入和学校通知为准。网页只提供个人作品的下载及说明。

## 检查与素材

常规构建不需要 Python。可选的浏览器测试和宣传图生成方法见 [测试说明](./tests/README.md)。本次在 Chromium 里检查了 35 种窗口尺寸、触摸和键盘操作、微信及 QQ 等浏览器标识、双版本下载与二维码。检查覆盖本地文件、HTTP 子路径及模拟公开域名。使用的是浏览器模拟，未在真实手机上安装 APK 或操作校园账户。

字体和图标许可证与网站一起分发，包括 [Figtree](./assets/fonts/OFL.txt)、[Noto Sans SC 子集](./assets/fonts/Noto-OFL.txt)、[Lucide](./assets/vendor/Lucide-LICENSE.txt) 和 [qrcode-generator](./assets/vendor/QR-LICENSE.txt)。
