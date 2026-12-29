"""Check touch, graceful fallbacks, old links and small screen layout."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys
root=Path(__file__).resolve().parents[1]
url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4173/Nuda-site/'
(root/'.checks').mkdir(exist_ok=True)
status=[]
err=[]
def ok(msg):
 print(msg,flush=True)
 status.append(msg)
def action(selector):
 pg.locator(selector).first.tap()
def start(w=390,h=844,manual=False,script=True,anim=False):
 global pg,ctx
 ctx=b.new_context(viewport=dict(width=w,height=h),device_scale_factor=1,is_mobile=True,has_touch=True,java_script_enabled=script,reduced_motion="no-preference" if anim else "reduce",locale="zh-CN")
 pg=ctx.new_page()
 pg.set_default_timeout(4500)
 if manual:
  pg.add_init_script("""Object.defineProperty(navigator,'clipboard',{value: {writeText:async()=>{throw Error('disabled')}}});document.execCommand=()=>false""")
 pg.on("pageerror",lambda e:err.append(str(e)))
 pg.on('console',lambda c:err.append(c.text) if c.type=='error' else None)
 pg.goto(url)
 if script: pg.evaluate("document.fonts.ready")
def swipe(x1,y1,x2,y2):
 s=ctx.new_cdp_session(pg)
 for i in range(9):
  s.send("Input.dispatchTouchEvent",{"type":"touchStart" if i==0 else "touchMove","touchPoints":[dict(x=x1+(x2-x1)*i/8,y=y1+(y2-y1)*i/8)]})
 s.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
 s.detach()
 pg.wait_for_timeout(230)
def body():
 start(anim=True)
 pg.wait_for_timeout(1100)
 action('.hero-phone')
 pg.wait_for_timeout(450)
 assert pg.inner_text('#shot-title')=='一周课表'
 swipe(295,408,91,408)
 assert pg.inner_text('#shot-title')=='一天的安排',pg.inner_text('#shot-title')
 swipe(102,397,290,399)
 assert pg.inner_text('#shot-title')=='一周课表'
 pg.wait_for_timeout(450)
 action('#zoom')
 assert pg.get_attribute('#zoom','aria-pressed')=='true'
 swipe(233,526,234,220)
 assert pg.locator('.shot-window').evaluate('e=>e.scrollTop>0')
 assert pg.inner_text('#shot-title')=='一周课表'
 action('#gallery [data-close]')
 action('.class-pop')
 pg.wait_for_timeout(1150)
 r=pg.locator('#clock').bounding_box()
 y=r['y']+r['height']/2
 swipe(r['x']+10,y,r['x']+r['width']*.5,y)
 val=int(pg.input_value('#clock'))
 assert 523<=val<=538,val
 ok('Actual touch events: swipe both ways, zoom, pan and notification slider '+pg.inner_text('#mini-clock'))
 ctx.close()
 start(320,568,manual=True)
 action('.lite-quick')
 action('[data-copy-url]')
 assert pg.locator('#url-manual').is_visible()
 assert 'pgyer.com/' in pg.input_value('#url-manual')
 assert pg.evaluate('document.activeElement.id')=='url-manual'
 action('[data-edition="full"]')
 assert pg.locator('#url-manual').is_hidden()
 action('.checks summary')
 action('.checks button')
 assert pg.input_value('#url-manual')==pg.text_content('#sha-code')
 pg.keyboard.press('Escape')
 action('.copy-qq')
 assert pg.input_value('#value-manual')=='2151113953'
 assert pg.evaluate('document.activeElement.id')=='value-manual'
 pg.keyboard.press('Escape')
 ok('Denied clipboard -> manual selection of links, SHA-256 and group number on 320px')
 for slug,target in [('features','experience'),('faq','questions'),('matrix','campus'),('pain-points','experience')]:
  pg.goto(url+'#'+slug)
  pg.wait_for_function('id=>Math.abs(document.getElementById(id).getBoundingClientRect().top-64)<8',arg=target)
 pg.goto(url+'?preview_wx=1')
 assert pg.locator('#picker .guide').is_visible()
 ok('Previous shared anchors and built-in browser preview link')
 ctx.close()
 start(375,812,script=False)
 assert pg.locator('.hero-cta').is_visible()
 assert pg.locator('.hero-cta').get_attribute('href').endswith('Full-release.apk')
 assert pg.locator('.editions a[download]').count()==2
 assert not pg.locator('#picker').is_visible()
 ok('JavaScript disabled: both static download links remain available')
 ctx.close()
 start()
 for w,h in [(320,568),(320,710),(344,882),(360,650),(360,723),(375,667),(375,812),(390,844),(393,873),(412,915),(430,932),(480,800),(540,720),(568,320),(600,960),(601,900),(650,360),(720,530),(730,1024),(731,1024),(768,1024),(812,375),(844,390),(900,1080),(901,692),(912,1368),(1024,768),(1070,800),(1151,768),(1280,720),(1366,768),(1440,900),(1536,864),(1920,1080),(2560,1440)]:
  pg.set_viewport_size(dict(width=w,height=h))
  out=pg.evaluate("""() => {
   let issues=[]
   if(document.documentElement.scrollWidth>innerWidth+1)issues.push(['width',document.documentElement.scrollWidth])
   for(let sel of ['.action','.brand','.nav-download','.title>span','.hero-meta','.class-pop','.hero-phone','.ticket','.room-title','.result','.trust-symbol','.hero-cta','.folder','.room-grid','.copy-qq']){
    let node=document.querySelector(sel),r=node.getBoundingClientRect()
    if(r.left < -1||r.right>innerWidth+1)issues.push([sel,r.x,r.right])
    if(sel==='.hero-cta' && r.bottom>innerHeight)issues.push(['cta offscreen',r.bottom])
   }
   let r=document.querySelector('.class-pop').getBoundingClientRect(),t=document.querySelector('.hero-phone').getBoundingClientRect()
   if(r.left>t.right)issues.push('floating popup separated')
   return issues
  }""")
  if out:err.append([w,h,out])
 ok('35 viewport checks for overflow and above-fold primary actions, from 320 to 2560px')
 ctx.close()
 assert not err,err
with sync_playwright() as p:
 b=p.chromium.launch()
 try: body()
 except:
  if not pg.is_closed():pg.screenshot(path='.checks/edge-failed.png')
  print(err)
  raise
 finally:b.close()
(root/'.checks'/'edge.log').write_text('\n'.join(status),encoding='utf-8')
