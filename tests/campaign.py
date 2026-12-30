"""Exercise the GitHub Pages origin locally. Analytics and APK bodies are stubbed.
Optional --live only sends test events, which are isolated from campaign counts.
"""
from pathlib import Path
import json, sys, urllib.parse
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
dist=root/'dist'
home=json.loads((root/'src/config.json').read_text(encoding='utf-8'))['siteURL']
origin=home.rstrip('/').rsplit('/',1)[0]
api='https://nuda-campus-metrics.ngoc-le-9613.chatgpt.site'
keys=["card_day","card_exam","bookmark","planner","tent","poster_day","poster_exam","text_day","text_exam","poster_home","duo_day","duo_exam"]
check=root/'.checks'
check.mkdir(exist_ok=True)
seen=[]
responses=[]
errors=[]
android='Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0 Mobile Safari/537.36'
live='--live' in sys.argv
real='--online' in sys.argv
def new(w=390,h=844,agent=android,dnt=False,blocked=False,offline=False):
 global ctx,t
 ctx=b.new_context(viewport={'width':w,'height':h},locale="zh-CN",device_scale_factor=1,is_mobile=w<610,has_touch=w<610,user_agent=agent,accept_downloads=True,reduced_motion='reduce')
 if dnt:ctx.add_init_script("Object.defineProperty(navigator,'doNotTrack',{get(){return '1'}})")
 if blocked:ctx.add_init_script("Object.defineProperty(window,'sessionStorage',{get(){throw Error('Access blocked')}})")
 t=ctx.new_page()
 t.set_default_timeout(9000)
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('response',lambda r:responses.append((r.url,r.status)) if api in r.url else None)
 def proxy(route):
  url=route.request.url
  if url.startswith(home):
   f=urllib.parse.unquote(url[len(home):].split('?')[0].split('#')[0]) or 'index.html'
   if f.endswith('.apk'):return route.fulfill(body=b'test',status=200,content_type='application/vnd.android.package-archive',headers={'Content-Disposition':'attachment; filename="unit.apk"'})
   if real:return route.continue_()
   return route.fulfill(path=dist/f)
  if url.startswith(api+'/v1/'):
   req=route.request
   seen.append((req.post_data,url,req.headers.get('origin'),req.headers.get('referer'),req.headers.get('cookie')))
   if live and url.endswith('/test'):return route.continue_()
   if offline:return route.abort('connectionfailed')
   return route.fulfill(status=204,body='',headers={'Access-Control-Allow-Origin':origin})
  errors.append('unexpected: '+url)
  route.abort()
 t.route('**/*',proxy)
def arrive(k,extra=''):
 t.goto(home+'?utm_source='+k+extra,wait_until='load',timeout=45000)
 t.wait_for_function("document.fonts.status==='loaded'")
 t.wait_for_timeout(180)
def snap(name):
 t.evaluate("Promise.all([...document.querySelectorAll('.hero img')].map(x=>x.decode()))")
 t.screenshot(path=check/(name+'.png'))
def expected(arr):
 assert [u[0] for u in seen]==arr,seen
 assert all(x[2]==origin and x[3] is None and x[4] is None for x in seen),seen
def close():
 ctx.close(); seen.clear();responses.clear()
def press(sel):
 link=t.locator(sel).first
 assert link.get_attribute("href").endswith('.apk')
 link.evaluate("""el=>{el.dataset.testHref=el.getAttribute('href');el.download='unit.apk';el.href=URL.createObjectURL(new Blob(['test']))}""")
 with t.expect_download() as act:link.click()
 assert act.value.suggested_filename=='unit.apk',act.value.suggested_filename
 link.evaluate("""el=>{URL.revokeObjectURL(el.href);el.href=el.dataset.testHref;el.download=''}""")
 t.wait_for_timeout(160)
with sync_playwright() as pw:
 b=pw.chromium.launch()
 if live:
  for k in ('card_day','card_exam','duo_day','duo_exam'):
   new()
   with t.expect_response(lambda r:r.url==api+'/v1/test',timeout=35000) as res:
    arrive(k,'&nuda_test=1')
   assert res.value.status==204
   t.wait_for_timeout(150)
   with t.expect_response(lambda r:r.url==api+'/v1/test',timeout=25000) as res:
    press('.hero-cta' if k.endswith('_day') else 'a[data-apk=lite]:visible')
   assert res.value.status==204
   expected([k+'.visit',k+('.full' if k.endswith('_day') else '.lite')])
   assert all(x[1]==api+'/v1/test' for x in seen)
   assert ('哪天考' in t.locator('h1').inner_text())==k.endswith('_exam')
   snap('smoke-'+k)
   print('live diagnostics',k,responses,flush=True)
   close()
 else:
  for k in keys:
   new();arrive(k,'&extra=do_not_send')
   expected([k+'.visit'])
   t.reload();t.wait_for_timeout(150)
   expected([k+'.visit'])
   if k.endswith('_exam'):
    assert t.locator('.hero-phone').get_attribute('data-gallery')=='exams'
    assert '哪天考' in t.locator('h1').inner_text()
    assert t.locator('.pop-text strong').inner_text()=='数据结构'
    if k=='card_exam':snap('exam-390')
    t.locator('.hero-phone').click()
    assert t.locator('#gallery-image').get_attribute('src').endswith('/exams.webp')
    t.keyboard.press('Escape')
   else:assert '下一节课' in t.locator('h1').inner_text()
   if k=='card_day':snap('card-390')
   t.locator('.scan-cta').click()
   expected([k+'.visit'])
   t.keyboard.press('Escape')
   press('.hero-cta')
   press('a[data-apk=lite]:visible')
   expected([k+'.visit',k+'.full'])
   close()
   print('session, dialog, full and repeat',k,flush=True)
  for w,h in [(320,680),(360,778),(430,900),(768,1024),(1024,768),(1366,768),(1500,950)]:
   new(w,h);arrive('card_exam')
   assert t.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
   if w in [320,768,1366,1500]: snap('exam-'+str(w))
   if w==1366:
    t.locator('.scan-cta').click()
    assert t.locator('#code-box svg').count()==1
    t.keyboard.press('Escape')
   close()
  new()
  t.goto(home);press('.hero-cta')
  arrive('bogus');arrive('card_day','&utm_source=card_exam');arrive('card_exam','&preview_wx=1');expected([])
  close()
  for settings in [dict(dnt=True),dict(blocked=True)]:
   new(**settings);arrive('card_day');press('.hero-cta');expected([]);close()
  new();arrive('card_day');arrive('card_exam');press('a[data-apk=lite]:visible')
  expected(['card_day.visit','card_exam.visit','card_exam.lite'])
  t.goto(home+'privacy.html');t.locator('#promo-preference').click()
  assert '允许' in t.locator('#promo-preference').inner_text()
  arrive('bookmark');press('.hero-cta');expected(['card_day.visit','card_exam.visit','card_exam.lite'])
  close()
  new(agent=android+' MicroMessenger/8.0.4');arrive('card_day')
  t.locator('.hero-cta').click();t.wait_for_timeout(80)
  expected(['card_day.visit']);u=t.url
  assert 'utm_source=card_day' in u and 'edition=full' in u and 'nuda_continue=' in u,u
  close()
  new();t.goto(u);t.wait_for_timeout(180);assert 'nuda_continue' not in t.url
  expected([]);press('#picker a[data-apk]');expected(['card_day.full']);close()
  new(agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148')
  arrive('planner');t.locator('.hero-cta').click();expected(['planner.visit']);close()
  new(offline=True);arrive('tent');press('.hero-cta');close()
  new();arrive('bookmark');t.locator('footer a[href="./privacy.html"]').click();t.wait_for_url(home+'privacy.html')
  t.locator('.nav-download').click();press('#picker a[data-apk]');expected(['bookmark.visit','bookmark.full']);close()
  new();arrive('card_exam');t.evaluate("const k='nuda-promo-v1:card_exam'; sessionStorage.setItem(k,JSON.stringify({started:1,visit:true,download:true}))")
  t.reload();t.wait_for_timeout(160);expected(['card_exam.visit','card_exam.visit']);close()
  offline_ctx=b.new_context()
  local=offline_ctx.new_page()
  local.on("request",lambda r:errors.append(r.url) if r.url.startswith('http') else None)
  local.goto((dist/'index.html').as_uri()+'?utm_source=card_day')
  assert local.locator('.hero-cta').is_visible()
  offline_ctx.close()
 assert not errors,errors
 b.close()
 print('PASS',flush=True)
