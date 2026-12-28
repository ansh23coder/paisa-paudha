from playwright.sync_api import sync_playwright
import pathlib,threading,http.server,statistics
import os
os.chdir(pathlib.Path(__file__).resolve().parents[1] / "public")
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),H)
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%d/'%server.server_port
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=__import__('os').getenv('CHROME_BINARY'))
 p=b.new_page();p.set_default_timeout(3000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 for path in sorted(pathlib.Path('.').glob('*.html')):
  p.goto(url+path.name)
  for width in [360,1366]:
   p.set_viewport_size(dict(width=width,height=860))
   if not p.evaluate("document.documentElement.scrollWidth<=innerWidth"):print('Overflow',path,width)
  if p.locator('#results').count():assert p.locator('#results b').count(),path
  elif 'index' not in path.name:assert p.is_visible('#co'),path
  assert p.title()
 print('errors',errors);assert not errors
 p.goto(url+'goals.html');p.click('#inputs button');p.reload();p.click('#history button:first-child');p.fill('#inputs input:nth-of-type(1) >> nth=0','400000');assert '50.00%' in p.inner_text('#results')
 p.goto(url+'index.html')
 for j,expected in enumerate(['1,79,085','25.00%','12,668','1,41,478','3,56,829','7,46,315','40,68,209','71,82,119','1,180','14.47%','1,00,000','1,46,933','110.00']):
  p.click('[data-v=tools]');p.select_option('#cs',index=j);assert expected in p.inner_text('#co')
 for path in ['index','hi-index','xirr','income-tax','goals']:
  times=[]
  for _ in range(5):
   p.goto(url+path+'.html');p.wait_for_timeout(100)
   times.append(p.evaluate("""()=>[performance.getEntriesByType('navigation')[0].loadEventEnd,performance.getEntriesByName('first-contentful-paint')[0]?.startTime||0]"""))
  print(path,[round(statistics.median(v),1) for v in zip(*times)])
 print('errors',errors);assert not errors
