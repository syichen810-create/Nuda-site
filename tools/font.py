"""Optional offline font refresh. Re-run after adding Chinese characters to the home page."""
import re,sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
root=Path(__file__).resolve().parents[1]
inputs=[root/'index.html',root/'assets'/'main.js',root/'assets'/'campaign.js',root/'src/config.json']
text=''.join(p.read_text(encoding='utf-8') for p in inputs if p.exists())
text+='一二三四五六七八九十秒分钟下课上课前即将开始结束课间换教室确认变更撤销已加入考试安排恢复预览轻量版完整版加入课表返回下一节正在课中复制链接失败成功系统浏览器打开内置使用微信显示选择下载分享微信浏览器安卓请点击右上角暂未提供安卓手机扫码工作日提醒班级还有共节全学期课程查看教务通知添加图像文字临时变动手动复制地址教室更换安排演示调整需要学分成绩个人备份离线导入学期教学楼本地保存周日试试取消随时核对停课群消息创新中心下一堂空闲铃声进度隐私政策更新日志用户协议里带着早八听课'
chars=''.join(sorted(set(re.findall(r'[\u2e80-\u9fff\uff01-\uffff]',text))))
fontfile=sys.argv[1] if len(sys.argv)>1 else 'C:/Windows/Fonts/NotoSansSC-VF.ttf'
font=TTFont(fontfile)
opts=subset.Options()
opts.layout_features=['kern','ccmp','locl','rvrn']
opts.name_IDs=[0,1,2,3,4,5,6,13,14,25,256]
s=subset.Subsetter(options=opts)
s.populate(text=chars)
s.subset(font)
font.flavor='woff2'
font.save(root/'assets/fonts/nuda-sc.woff2')
print('Characters',len(chars),'size',(root/'assets/fonts/nuda-sc.woff2').stat().st_size)
