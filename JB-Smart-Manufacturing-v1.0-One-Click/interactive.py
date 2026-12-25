from playwright.sync_api import sync_playwright
import sys,json
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 a=b.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
 a.set_default_timeout(80000)
 errors=[]
 a.on('pageerror',lambda e:(errors.append(str(e)),print(e)))
 a.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3000/manufacturing/')
 def click(key):a.evaluate('k=>document.querySelector("[data-do="+k+"]").click()',key)
 def step():return a.evaluate('JSON.parse(localStorage.mfgRun).step')
 a.wait_for_selector('#card .primary')
 a.wait_for_timeout(1200)
 a.screenshot(path='evidence/mobile.png')
 a.locator('[data-do=interactive]').tap()
 a.locator('[data-do=begin]').tap()
 a.wait_for_function('JSON.parse(localStorage.mfgRun).step>=1')
 print('Detected',step())
 click('pause');held=step()
 a.wait_for_timeout(1500)
 assert step()==held
 click('resume')
 a.wait_for_function('JSON.parse(localStorage.mfgRun).step===6')
 print('Plan ready')
 click('forward')
 click('approve')
 assert step()==6 and a.locator('#validation').inner_text()
 a.fill('#note','Hold for a revised production plan')
 click('revise')
 assert step() in [1,2]
 a.wait_for_function('JSON.parse(localStorage.mfgRun).step===6')
 click('forward')
 a.screenshot(path='evidence/plan.png')
 a.fill('#note','Reviewed evidence for this simulation')
 a.check('#ack')
 click('approve')
 assert step()==7
 click('forward')
 assert step()==8
 click('forward')
 assert step()==9
 click('forward')
 a.fill('#note','Trial accepted')
 a.check('#ack')
 click('release')
 assert step()==10
 click('Reports')
 with a.expect_download() as f:click('audit')
 s=json.loads(f.value.path().read_text())
 assert s['revision']==2 and s['step']==10 and not s['sim'] and len(s['decisions'])==3
 click('close')
 a.reload();a.wait_for_selector('#card .primary')
 click('interactive');click('saved')
 assert step()==10 and not errors
 print('Passed mobile launch, fault, pause, resume, empty approval block, reject, revision, authorization, service, trial, release, downloaded audit, reload and restore')
