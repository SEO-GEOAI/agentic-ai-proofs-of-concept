from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 a=b.new_page(viewport=dict(width=1366,height=816))
 a.set_default_timeout(125000)
 errors=[]
 a.on('pageerror',lambda e:(errors.append(str(e)),print(e)))
 a.on('console',lambda m:print(m.text[:220]) if m.type=='error' else None)
 a.add_init_script('localStorage.mfgPrefs=JSON.stringify({duration:30})')
 a.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3000/manufacturing/')
 a.wait_for_timeout(1300)
 a.screenshot(path='evidence/overview.png')
 print('loaded',errors)
 assert a.locator('canvas').count()
 a.locator('#card .primary').click()
 a.wait_for_function("cinema.dataset.key==='0' && cinema.dataset.audio?.includes('Bundled')")
 a.screenshot(path='evidence/intro.png')
 a.wait_for_function("cinema.dataset.key==='2' && cinema.dataset.audio?.includes('Bundled')")
 print('alarm',a.locator('#caption').text_content(),a.evaluate("cinema.dataset.audio"))
 a.screenshot(path='evidence/alarm.png')
 a.wait_for_function("cinema.dataset.complete==='true'")
 print('complete',a.evaluate("JSON.parse(localStorage.mfgFilm).length"))
 a.screenshot(path='evidence/closing.png')
 assert a.locator('#closing a').count()==3
 assert a.evaluate('localStorage.mfgRun===undefined')
 a.keyboard.press('Escape')
 assert not errors
 print('No page errors. Simulated run isolated.')
