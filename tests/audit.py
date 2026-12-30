"""Browser integration regression tests. Run with optional CHROME_BINARY."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import threading,http.server,os,functools
root=Path(__file__).resolve().parents[1]/'public'
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv('CHROME_BINARY') or None,args=['--no-sandbox'])
    ctx=b.new_context(viewport={'width':1366,'height':900},accept_downloads=True)
    p=ctx.new_page();p.set_default_timeout(4000);errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    routes=sorted(root.glob('*.html'))
    for path in routes:
        p.goto(url+path.name)
        p.locator('#results .value').wait_for()
        assert p.locator('header').count()==p.locator('footer').count()==1, path
        assert p.locator('#links a').count()==23, path
        assert p.locator('h1').count()==1, path
        assert 'NaN' not in p.locator('#results').inner_text(), path
        for width in (1366,768,390,320):
            p.set_viewport_size({'width':width,'height':850})
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(path,width)
        if path.name in ('index.html','hi-index.html','xirr.html','hi-xirr.html'):
            p.set_viewport_size({'width':1366,'height':900})
            p.screenshot(path='/tmp/paisa-'+path.stem+'.png',full_page=True)
    print(f'{len(routes)} routes x 4 widths: valid default results, one shell, no horizontal overflow')
    p.set_viewport_size({'width':1366,'height':900})
    p.goto(url+'index.html')
    p.evaluate("window.shell=[document.querySelector('header'),document.querySelector('footer')]")
    p.fill('#field-p','5000');p.fill('#field-r','0');p.fill('#field-y','10')
    assert '6,00,000' in p.locator('#results .value').inner_text()
    p.locator('.column').last.click();assert '6,00,000' in p.locator('.chart-tip').inner_text()
    p.locator('#links a[data-tool=emi]').click()
    assert p.url.endswith('emi.html')
    assert p.evaluate("shell[0]===document.querySelector('header')&&shell[1]===document.querySelector('footer')")
    p.fill('#field-n','0');assert not p.locator('#results .value').count()
    assert p.get_by_role('button',name='Export CSV').is_disabled()
    p.fill('#field-n','12');assert p.locator('#results .value').count()
    p.go_back();assert p.url.endswith('index.html') and p.locator('#field-r').input_value()=='0'
    p.go_forward();assert p.url.endswith('emi.html') and p.locator('#field-n').input_value()=='12'
    p.locator('#theme').click();theme=p.locator('html').get_attribute('data-theme')
    p.locator('#language').click();assert p.url.endswith('hi-emi.html') and p.locator('#field-n').input_value()=='12'
    assert p.locator('html').get_attribute('data-theme')==theme
    p.fill('#field-n','0');assert 'मान्य संख्या' in p.locator('#error').inner_text();p.fill('#field-n','12')
    p.locator('#language').click()
    p.fill('#search','xirr');assert p.locator('#links a:visible').count()==1
    p.locator('#links a[data-tool=xirr]').click()
    p.get_by_role('button',name='+ Add cash flow').click()
    assert not p.locator('#results .value').count()
    p.locator('.flow').last.get_by_role('button',name='Remove').click()
    assert p.locator('#results .value').count()
    p.fill('#search','')
    p.locator('#links a[data-tool=loan-prepayment]').click()
    p.fill('#field-a','3000000');assert 'cannot exceed' in p.locator('#error').inner_text()
    p.get_by_role('button',name='Reset').click();assert p.locator('#results .value').count()
    p.get_by_role('button',name='Save plan').click()
    with p.expect_download() as dl:p.get_by_role('button',name='Export CSV').click()
    assert dl.value.suggested_filename=='paisa-paudha-loan-prepayment.csv'
    p.locator('#links a[data-tool=goals]').click();p.fill('#goal-name','Emergency test');p.fill('#field-t','1000');p.fill('#field-b','400')
    p.get_by_role('button',name='Save / update goal').click()
    p.reload();p.locator('.goal-list .goal-open').first.click()
    assert '40%' in p.locator('#results .value').inner_text()
    p.fill('#field-b','650');p.get_by_role('button',name='Save / update goal').click()
    assert '65%' in p.locator('.goal-list').inner_text()
    p.locator('#saved').click();p.locator('#saved-list .goal-open').first.click();assert p.url.endswith('loan-prepayment.html')
    p.goto(url+'index.html#mode=sip&p=5000&y=10&r=0&st=0&inf=0')
    assert '6,00,000' in p.locator('#results .value').inner_text()
    p.set_viewport_size({'width':390,'height':850});p.reload();p.locator('#directory-toggle').click();p.fill('#search','gst');p.locator('#links a[data-tool=gst]').click();assert p.url.endswith('gst.html')
    assert p.locator('#directory-content').is_hidden()
    p.screenshot(path='/tmp/paisa-mobile.png',full_page=True)
    p.evaluate("navigator.serviceWorker.ready");p.wait_for_function("navigator.serviceWorker.controller !== null");ctx.set_offline(True)
    p.goto(url+'hi-fd.html');assert p.locator('#results .value').count();ctx.set_offline(False)
    p.set_viewport_size({'width':1366,'height':900})
    p.goto(url+'index.html');p.pdf(path='/tmp/paisa-print-test.pdf',format='A4')
    assert Path('/tmp/paisa-print-test.pdf').stat().st_size>1000
    p.goto((root/'gst.html').as_uri());assert p.locator('#results .value').count()
    print('Navigation, history, bilingual state/errors, dark mode, search, chart selection, invalid input, reset, saved plan, goal update, CSV, old shared link, mobile, offline, PDF rendering, direct file: passed')
    assert not errors,errors
    b.close()
server.shutdown()
