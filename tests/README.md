# 可选的浏览器验证

在项目根目录运行。默认的 `npm test` 与 `npm run build` 不依赖这里的工具。下面的命令只供维护者复测和重新输出宣传图使用。

## 环境

在已有 Python 3 环境中安装浏览器与测试依赖。axe-core 使用本目录的锁文件。

```powershell
python -m pip install playwright opencv-python-headless numpy
python -m playwright install chromium
npm ci --prefix tests --ignore-scripts
npm run build
npm run preview
```

在另一个终端执行检查，浏览器使用临时配置，剪贴板写入由测试替代。结果写入 .checks 文件夹。

```powershell
python -X utf8 tests/verify.py http://127.0.0.1:4173/Nuda-site/ --dist
python -X utf8 tests/edge.py http://127.0.0.1:4173/Nuda-site/
python -X utf8 tests/audit.py http://127.0.0.1:4173/Nuda-site/
python -X utf8 tests/campaign.py
```

- verify 检查两个安装包的下载与 SHA-256、两个版本的二维码、站内交互、截图画廊、文档跳转和移动浏览器提示。公开域名通过请求拦截映射到本地文件。
- campaign 默认离线模拟正式来源，检查十个物料入口、首次点击、重复刷新、微信交接、隐私开关和失败降级。`--live` 专用于线上诊断计数，附加 `--online` 时同时访问已发布的官网，下载仍用本地测试文件代替。
- edge 发送浏览器触摸事件，检查滑动、缩放、受限剪贴板、旧链接、脚本关闭和不同屏幕尺寸。
- audit 对主页、弹窗、校园服务、截图和文档运行 axe-core 检查。自动检查不能替代人工使用辅助技术进行测试。
- 测试场景基于 v2.2.0。画廊数量、文案或反馈方式变化时需同步更新对应断言。

## 宣传图与字体

更新首页文案后，可以从本地页面重新渲染分享图与海报。这些操作会覆盖同名宣传图。poster 脚本会读取最终成图中的二维码并核对目标。最后重新构建，确保 dist 中使用新分享图。

```powershell
npm run render
python -X utf8 tools/preview.py all
python -X utf8 tools/poster.py full
npm run build
```

首页含本地 Noto Sans SC 字体子集。新增文字可以自动回退到系统字体。如果已安装 fonttools 和 brotli，可在 render 后、生成宣传图前运行 `python tools/font.py`，默认读取 Windows 字体目录里的 NotoSansSC-VF.ttf，也可用第一个参数提供同款字体路径。
