"""Exercise real local downloads, offline gallery and sample flows without touching user accounts or clipboard."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os, sys, json, hashlib, urllib.parse
import cv2, numpy as np
root=Path(__file__).resolve().parents[1]
url=sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:4173/Nuda-site/"
meta=json.loads((root/'version.json').read_text(encoding='utf-8'))['editions']
errors=[]
report=[]
checkdir=root/'.checks'
checkdir.mkdir(exist_ok=True)
def passed(*args):
 msg=' '.join(map(str,args))
 report.append(msg)
 print(msg,flush=True)
def shot(name,full=False):
 pg.screenshot(path=checkdir/(name+'.png'),full_page=full)
def context(width,height,ua=None,local=False,motion=False,route=False):
 global pg,ctx
 kwargs=dict(viewport=dict(width=width,height=height),device_scale_factor=1,is_mobile=width<=600,has_touch=width<=600,
  reduced_motion='no-preference' if motion else 'reduce',accept_downloads=True,locale='zh-CN')
 if ua:kwargs['user_agent']=ua
 ctx=b.new_context(**kwargs)
 pg=ctx.new_page()
 pg.set_default_timeout(6500)
 pg.on("pageerror",lambda e:errors.append(str(e)))
 pg.on("console",lambda e:errors.append(e.text) if e.type=='error' else None)
 pg.on("requestfailed",lambda r: errors.append(r.failure+' '+r.url) if 'ERR_ABORTED' not in str(r.failure) else None)
 pg.on("response",lambda res:errors.append(str(res.status)+' '+res.url) if res.status>399 else None)
 pg.add_init_script("""Object.defineProperty(navigator,'clipboard',{value:{writeText: async t=>{window.__copied=t}}})""")
 if route:
  def local_domain(r):
   tail=urllib.parse.urlparse(r.request.url).path.split('/Nuda-site/')[1]
   res=ctx.request.get(url+(tail or 'index.html'))
   r.fulfill(response=res)
  pg.route('https://nuda.example/Nuda-site/**',local_domain)
 local_root=root/'dist' if '--dist' in sys.argv else root
 pg.goto((local_root/'index.html').as_uri() if local else 'https://nuda.example/Nuda-site/' if route else url)
 pg.evaluate("document.fonts.ready")
 if motion:pg.wait_for_timeout(1300)
def loc(selector): return pg.locator(selector).first
def click(selector): loc(selector).click()
def txt(selector):return loc(selector).inner_text().strip()
def press(key):pg.keyboard.press(key)
def apk(btn,name,local=False):
 with pg.expect_download(timeout=9000) as down:
  click(btn)
 f=down.value
 assert f.suggested_filename==meta[name]['backupDownloadUrl'].split('/')[-1],f.suggested_filename
 assert not f.failure(), f.failure()
 data=f.path().read_bytes()
 assert len(data)==meta[name]['apkBytes']
 assert hashlib.sha256(data).hexdigest().upper()==meta[name]['sha256']
 passed('download',('file' if local else 'http'),name,f.suggested_filename,len(data),'SHA-256 correct')
def qr(name,site=False):
 png=loc('#code-box').screenshot()
 data=cv2.imdecode(np.frombuffer(png,dtype=np.uint8),cv2.IMREAD_COLOR)
 value,points,arr=cv2.QRCodeDetector().detectAndDecode(data)
 target=('https://nuda.example/Nuda-site/index.html?edition='+name+'#download') if site else meta[name]['downloadUrl']
 assert target==value,(target,value)
 passed('QR decoded',value)
def check_edition(name):
 assert loc('#picker').is_visible()
 entry=meta[name]
 sel='#picker [data-apk]'
 assert loc(sel).get_attribute('data-apk')==name
 assert loc(sel).get_attribute('href').endswith(entry['backupDownloadUrl'].split('/')[-1])
 assert loc('#sha-code').text_content()==entry['sha256']
 assert loc('#github').get_attribute('href')==entry['backupDownloadUrl']
 assert loc('#pgy').get_attribute('href')==entry['downloadUrl']
def picker(name='full',mobile=False):
 click('.lite-quick' if name=='lite' else '.scan-cta')
 check_edition(name)
 if mobile:
  click('#mobile-qr')
 qr(name)
 click('[data-copy-url]')
 pg.wait_for_timeout(120)
 assert pg.evaluate('window.__copied')==meta[name]['downloadUrl']
 click('.checks summary')
 click('.checks button')
 assert pg.evaluate('window.__copied')==meta[name]['sha256']
 press('Escape')
 assert loc('#picker').is_hidden()
 assert pg.evaluate("document.activeElement.className").find('lite-quick' if name=='lite' else 'scan-cta')!=-1
def tests():
 context(1366,768)
 picker()
 picker('lite')
 passed('Picker, all fallback URLs, clipboard contract, Escape, focus restoration')
 apk('.hero-cta','full')
 click('.nav-download')
 click('[data-edition="lite"]')
 check_edition('lite')
 shot('dialog-lite')
 apk('#picker [data-apk]','lite')
 press('Escape')
 click('.hero-phone')
 assert txt('#shot-counter')=='1 / 8'
 shot('gallery-wide')
 for i in range(8):
  assert txt('#shot-counter')==f'{i+1} / 8'
  pg.wait_for_function("document.querySelector('#gallery-image').naturalWidth > 0")
  press('ArrowRight')
 assert txt('#shot-counter')=='1 / 8'
 press('ArrowLeft')
 assert txt('#shot-counter')=='8 / 8'
 click('#zoom')
 assert loc('#zoom').get_attribute('aria-pressed')=='true'
 assert pg.evaluate("document.querySelector('.shot-window').scrollHeight>document.querySelector('.shot-window').clientHeight")
 press('Escape')
 assert pg.evaluate("document.activeElement.classList.contains('hero-phone')")
 passed("Eight screenshots, circular navigation, zoom and focus return")
 click('.class-pop')
 assert pg.url.endswith('#experience')
 for m,value in [('470','10 分钟后上课'),('505','20 分钟后下课'),('530','5 分钟后继续'),('590','10 分钟后上课')]:
  click(f'[data-minute="{m}"]')
  assert txt('#alarm-count')==value,(m,txt('#alarm-count'))
  assert txt('#mini-clock')==txt('#clock-text')
 for m,title in [(479,'课前提醒'),(480,'上课中'),(524,'上课中'),(525,'课间休息'),(534,'课间休息'),(535,'上课中'),(579,'上课中'),(580,'下一节课')]:
  loc('#clock').evaluate('(el,m)=>{el.value=m;el.dispatchEvent(new Event("input"))}',m)
  assert txt('#alarm-title')==title and txt('#alarm-count')[0]!='0'
 assert txt('#alarm-room')=='求实楼 302'
 passed('Live notification states and 8 time boundaries')
 click('a[href="#campus"]')
 click('[data-slot="1"]')
 assert pg.locator('#room-grid div').count()==3
 click('[data-slot="2"]')
 assert pg.locator('#room-grid div').count()==4
 for n in ['erke','campus','gpa']:
  click(f'[data-service="{n}"]')
  pg.wait_for_function("document.querySelector('.service-shot img').naturalWidth>0 && document.querySelector('.service-shot img').complete")
  assert loc('.service-shot img').get_attribute('src').endswith(n+'.webp')
  if n=='erke': shot('service-erke')
  click('.service-shot')
  assert loc('#gallery-image').get_attribute('src').endswith(n+'.webp')
  press('Escape')
 click('[data-service="rooms"]')
 assert pg.locator('#room-grid div').count()==4
 passed('Campus preview selections, gallery detail, preserved class slot')
 for x in ['cancel','exam','room']:
  click(f'[data-message="{x}"]')
  old=txt('#result-change')
  click('#apply')
  assert txt('#apply')=='撤销'
  assert old!=txt('#result-change')
  click('#apply')
  assert old==txt('#result-change')
 passed('Three notification samples, apply and undo')
 click('.ticket')
 assert txt('#shot-title')=='考试安排'
 assert loc('#gallery-image').get_attribute('src').endswith('exams.webp')
 press('Escape')
 passed('Exam sample opens real exam week UI')
 click('a[href="#questions"]')
 for i in range(6):
  control=pg.locator('.answers summary').nth(i)
  control.click()
  assert pg.locator('.answers details[open]').count()==1
  control.click()
 click('.copy-qq')
 assert pg.evaluate("window.__copied")=='2151113953'
 click('.top-link')
 assert pg.url.endswith('#top')
 click('#navigation a[href="./changelog.html"]')
 assert txt('h1')=='更新日志'
 click('.nav-download')
 check_edition('full')
 press('Escape')
 click('a[href="./privacy.html"]')
 assert txt('h1')=='隐私政策'
 assert loc('article a[href^="mailto:"]').get_attribute('href')=='mailto:3446770334@qq.com'
 click('a[href="./terms.html"]')
 assert txt('h1')=='用户协议'
 click('.back')
 assert loc('.hero').is_visible()
 passed('FAQ, group copy, 3 static documents, anchor and browser navigation')
 ctx.close()
 context(390,844)
 click('.hamburger')
 assert loc('#navigation').is_visible()
 shot('mobile-menu')
 press('Escape')
 assert loc('#navigation').is_hidden()
 picker('lite',True)
 click('.hamburger')
 click('a[href="#campus"]')
 assert loc('#navigation').is_hidden()
 click('[data-service="campus"]')
 pg.wait_for_function("document.querySelector('.service-shot img').naturalWidth>0 && document.querySelector('.service-shot img').complete")
 shot('mobile-service')
 click('.service-shot')
 shot('gallery-mobile')
 assert loc('#gallery').is_visible()
 click('#zoom')
 assert loc('#zoom').get_attribute('aria-pressed')=='true'
 press('Escape')
 click('.nav-download')
 check_edition('full')
 shot('mobile-full')
 click('[data-edition="lite"]')
 shot('mobile-lite')
 apk('#picker [data-apk]','lite')
 ctx.close()
 passed('Mobile menu, QR, preview and APK')
 for app,ua in [('wx','Android 15; MicroMessenger/8.0 WeChat'),('qq','Android 14 Mobile QQ/9.2.0'),('ios','iPhone; CPU iPhone OS 18 like Mac OS X')]:
  context(375,690,'Mozilla/5.0 ('+ua+')')
  click('.hero-cta')
  assert loc('.guide').is_visible()
  assert loc('#picker [data-apk]').is_hidden()
  assert loc('.qr-area').is_hidden()
  click('[data-edition="lite"]')
  if app in ('wx','qq'):
   assert 'edition=lite' in pg.url
   pg.reload()
   check_edition('lite')
  click('[data-copy-url]')
  assert pg.evaluate('window.__copied')==meta['lite']['downloadUrl']
  shot('mobile-'+app)
  if app in ('wx','qq'):
   press('Escape')
   pg.wait_for_function("!location.search.includes('edition=')")
  ctx.close()
 passed("WeChat / QQ / iOS browser identification, guidance, correct edition")
 context(1440,900,route=True)
 click('.scan-cta')
 qr('full',True)
 click('[data-edition="lite"]')
 qr('lite',True)
 click('[data-copy-url]')
 assert pg.evaluate('window.__copied')=='https://nuda.example/Nuda-site/downloads/'+meta['lite']['backupDownloadUrl'].split('/')[-1]
 pg.goto('https://nuda.example/Nuda-site/index.html?edition=lite#download')
 check_edition('lite')
 passed('Hosted QR deep links, preserved edition, public path')
 ctx.close()
 context(1440,900,local=True)
 picker()
 apk('.hero-cta','full',True)
 passed('Double-clicked local index.html')
 ctx.close()
 assert not errors,errors
with sync_playwright() as p:
 b=p.chromium.launch()
 try:
  tests()
  passed('No console, page or network errors')
 except:
  try:shot('failed')
  except:pass
  print('errors:',errors)
  raise
 finally:
  b.close()
(checkdir/'checked.log').write_text('\n'.join(report),encoding='utf-8')


