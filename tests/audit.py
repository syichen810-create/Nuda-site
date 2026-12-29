from playwright.sync_api import sync_playwright
from pathlib import Path
import sys, json
address=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4173/'
Path('.checks').mkdir(exist_ok=True)
issues={}
with sync_playwright() as p:
 b=p.chromium.launch()
 for width,height in [(1440,900),(390,844)]:
  c=b.new_context(viewport={'width':width,'height':height},is_mobile=width<600,has_touch=width<600,reduced_motion="reduce",locale="zh-CN")
  pg=c.new_page()
  for path in ['','privacy.html','terms.html','changelog.html']:
   pg.goto(address+path)
   pg.evaluate('document.fonts.ready')
   pg.add_script_tag(path='tests/node_modules/axe-core/axe.min.js')
   checks=[('baseline',None)]
   if not path:checks+=[('download','.scan-cta'),('lite','.lite-quick'),('gallery','.hero-phone'),('campus','[data-service=erke]'),('faq','.answers summary')]
   for name,click in checks:
    if click:pg.locator(click).first.click()
    resp=pg.evaluate('''async () => {
      const res=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa','best-practice']}});
      return res.violations.map(v=>({id:v.id,desc:v.help,where:v.nodes.map(n=>[n.target,n.failureSummary])}))
    }''')
    if resp: issues[str(width)+' '+path+' '+name]=resp
    if pg.locator("dialog[open]").count():pg.keyboard.press('Escape')
  c.close()
 b.close()
Path('.checks/axe-debug.json').write_text(json.dumps(issues,ensure_ascii=False,indent=1),encoding='utf-8')
print(json.dumps(issues,ensure_ascii=False)[:3100])
print(list(issues.keys()))

if issues: raise SystemExit(1)
