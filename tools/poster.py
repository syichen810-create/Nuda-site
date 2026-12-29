"""Render the campus poster from the landing page, then read the QR from the result."""
import sys, json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
(root/'preview').mkdir(exist_ok=True)
(root/'.checks').mkdir(exist_ok=True)
release=json.loads((root/'version.json').read_text(encoding='utf-8'))
target=json.loads((root/'src/config.json').read_text(encoding='utf-8'))['siteURL']+'?utm_source=poster_home'
with sync_playwright() as p:
 b=p.chromium.launch()
 pg=b.new_page(viewport=dict(width=432,height=768),device_scale_factor=2.5 if 'full' in sys.argv else 1,reduced_motion='reduce',locale='zh-CN',is_mobile=True)
 pg.goto((root/'index.html').as_uri())
 pg.evaluate("document.fonts.ready")
 pg.evaluate("""({release,target})=>{
  const qr=window.qrcode(0,"Q")
  qr.addData(target,"Byte")
  qr.make()
  const template=document.createElement("template")
  template.innerHTML=qr.createSvgTag({cellSize:4,margin:16,scalable:true})
  const code=template.content.firstElementChild
  const pane=document.createElement('div')
  pane.className='poster-action'
  const msg=document.createElement('div')
  const label=document.createElement('strong')
  label.append('扫码进入官网',document.querySelector('.text-link svg').cloneNode(true))
  const small=document.createElement('p')
  small.textContent='v'+release.versionName+'   ·   Android 12+   ·   arm64-v8a'
  const sign=document.createElement('p')
  sign.textContent='个人开发　无广告　非学校官方应用'
  msg.append(label,small,sign)
  pane.append(msg,code)
  document.querySelector('main').append(pane)
 }""",{'release':release,'target':target})
 pg.add_style_tag(content="""
 .bar-in{justify-content:center;min-height:70px}
 .bar{position:absolute}
 .brand{font-size:23px;gap:8px}
 .brand img{width:38px;height:38px}
 .bar-actions,.action,.hero-meta,.down,.ts-flow,.footer{display:none}
 .hero{height:636px}
 .hero .hero-in{width:94%;padding:77px 0 44px;min-height:636px;height:636px;gap:10px;align-content:start}
 .hero .title{font-size:53px;padding-left:.54em;font-weight:865}
 .hero .for-school{font-size:14.5px;margin-bottom:7px}
 .title>span{margin-right:0}
 .hero .context{font-size:15px;line-height:1.69;margin:16px auto 0;color:#334965}
 .hero .hero-art{font-size:7.25px}
 .hero .flight{left:calc(50% - 25em);width:17em;top:4.3em}
 .hero .buddy{width:18.3em;left:calc(50% - 24.1em);bottom:1.25em}
 .hero .class-pop{font-size:9.8px;left:calc(50% + 3.2em);padding:1.12em}
 .hero .class-pop .pop-text{font-size:1.12em}
 .hero .twinkle-b{left:calc(50% + 18.4em)}
 .hero .twinkle-c{left:calc(50% + 16.2em)}
 .hero .landscape{height:79%;object-position:75% bottom}
 .poster-action{height:132px;display:flex;align-items:center;justify-content:space-between;padding:0 18px 0 30px;background:white;position:relative}
 .poster-action>svg{width:118px;height:118px;shape-rendering:crispEdges}
 .poster-action strong{font-size:21px;font-weight:765;line-height:1.5;color:#244ee2;display:flex;align-items:center;gap:6px}
 .poster-action strong svg{width:23px;height:23px;stroke-width:2.4}
 .poster-action p{margin-top:5px;color:#334565;font-size:14px;font-weight:540;white-space:pre}
 .poster-action p+p{font-size:12px;color:#63728d;font-weight:440}
 """)
 pg.evaluate("document.fonts.ready")
 pg.evaluate("Promise.all([...document.querySelectorAll('.hero img,header img')].map(i=>i.decode()))")
 path=root/'preview/合经院班群海报.png' if 'full' in sys.argv else root/'.checks/poster.png'
 pg.screenshot(path=path)
 b.close()
import cv2,numpy as np
detector=cv2.QRCodeDetector()
raw=cv2.imdecode(np.frombuffer(path.read_bytes(),np.uint8),cv2.IMREAD_COLOR)
v=detector.detectAndDecode(raw)[0] or detector.detectAndDecode(raw[round(len(raw)*.826):,int(raw.shape[1]*.67):])[0]
print(path,raw.shape,'QR',v)
assert v==target
