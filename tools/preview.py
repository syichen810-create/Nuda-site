"""Render previews from the website DOM. No external resources."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
(root/'preview').mkdir(exist_ok=True)
(root/'.checks').mkdir(exist_ok=True)
src=(root/'index.html').as_uri()
def render(w,h,density=1):
 pg=b.new_page(viewport=dict(width=w,height=h),device_scale_factor=density,locale='zh-CN',is_mobile=w<=600,has_touch=w<=600,reduced_motion="reduce")
 pg.goto(src)
 pg.evaluate("document.fonts.ready")
 pg.evaluate("Promise.all([...document.querySelectorAll('.hero img,.bar img')].map(i=>i.decode()))")
 return pg
with sync_playwright() as p:
 b=p.chromium.launch()
 pg=render(1200,630)
 pg.add_style_tag(content="""
 .bar-in {display:block;padding:0;min-height:0}
 .bar {position:absolute;top:54px}
 .brand{font-size:31px;gap:11px;letter-spacing:-.9px}
 .brand img{width:51px;height:51px}
 .bar nav,.bar-actions,.action,.hero-meta,.down,.ts-flow,.footer,.context{display:none}
 .hero{--hero-size:630px}
 .hero-in {min-height:630px;height:630px;padding:77px 0 83px;grid-template-columns:49% 51%}
 .hero-art {font-size:11.62px;height:41em}
 .intro{margin-left:0;padding:48px 0 0}
 .for-school{font-size:22px;margin-bottom:16px;color:#23488d}
 .title{font-size:78px;letter-spacing:-.045em}
 .flight{left:calc(49.5% - 28em);width:17.1em;top:2.05em}
 .class-pop{font-size:1.1em;left:calc(49.5% + 3.7em)}
 .buddy{bottom:.75em;width:16.8em;left:calc(49.5% - 22em)}
 .landscape{width:100%;left:0}
 .summary{font-size:24px;line-height:1.38;margin-top:30px;display:flex;align-items:center;gap:10px;font-weight:630;color:#24486d}
 .summary svg{width:31px}
 """)
 pg.evaluate("""() => {
   let p = document.createElement('p');p.className='summary';
   p.append(document.querySelector('.hero-cta svg'), '免费无广告　·　Android 12+');
   document.querySelector('.intro').append(p);
 }""")
 pg.evaluate("document.fonts.ready")
 pg.screenshot(path=root/'assets/share.jpg',type='jpeg',quality=93)
 pg.close()
 if 'all' in sys.argv:
  pg=render(1440,900)
  pg.screenshot(path=root/'preview/电脑首页.jpg',type='jpeg',quality=96)
  pg.evaluate("""async()=>{const imgs=[...document.images].filter(i=>i.getAttribute('src'));imgs.forEach(i=>{i.loading='eager'});await Promise.all(imgs.map(im=>im.decode()))}""")
  pg.screenshot(path=root/'preview/官网长图.jpg',type='jpeg',quality=91,full_page=True)
  pg.close()
  pg=render(390,844,2)
  pg.screenshot(path=root/'preview/手机首页.png')
  pg.close()
 b.close()
