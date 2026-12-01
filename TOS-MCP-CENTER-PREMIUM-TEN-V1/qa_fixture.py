from playwright.sync_api import sync_playwright
import json
u={'id':'fixture-only','role':'SUPER_ADMIN','status':'ACTIVE','name':'Fixture Admin','email':'fixture@example.invalid'}
conns=[{'name':'SSH-'+str(i),'host':'192.0.2.'+str(i),'username':'root','port':22,'type':'ssh','authKind':'key' if i%3==0 else 'password','readOnly':i%2==0} for i in range(1,15)]+[{'name':'FTP-'+str(i),'host':'198.51.100.'+str(i),'username':'example.user.with.long.host.example.invalid','port':21,'type':'ftp','protocol':'SFTP' if i%4==0 else 'FTP','authKind':'password','readOnly':False} for i in range(1,18)]
s={'ok':True,'csrf':'fixture','connections':conns,'sshKeys':[{'name':'fixture-key','fingerprint':'SHA256:fixture','publicKey':'ssh-ed25519 FIXTURE','usedBy':['SSH-3']}],'profiles':[],'oauth':{'ok':True,'grants':[],'stats':{'authorized':0,'grants':0,'tokenActive':0,'registeredClients':0,'revoked':0}},'gtm':{'configured':True,'connected':False},'youtube':{'configured':True,'connected':False,'channels':[]},'contra':{'service':'online','connected':False,'mode':'read-only','toolCount':0},'meta':{'configured':True,'connections':[],'requestedAccounts':[{'adAccountId':'1234','label':'Fixture','state':'pending'}]},'adminUser':'fixture'}
tabs=['ssh','ftp','connections','oauth','profiles','gtm','youtube','contra','meta','security']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/snap/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for lang in ['ar','en']:
  c=b.new_context(viewport={'width':1440,'height':1000})
  c.add_init_script('localStorage.setItem("tamiyouz_user",'+json.dumps(json.dumps(u))+');localStorage.setItem("tamiyouz-language",'+json.dumps(lang)+');localStorage.setItem("tamiyouz-language-user-choice",'+json.dumps(lang)+');')
  pg=c.new_page();pg.set_default_timeout(4500);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  def route(r):
   url=r.request.url
   if r.request.method!='GET':return r.fulfill(status=200,content_type='application/json',body='{"ok":true,"credentials":[],"passkeys":[]}')
   d=s if '/mcp-center/api/state' in url else u if '/api/auth/me' in url else {'ok':True,'items':[],'data':[],'enabled':False,'credentials':[],'passkeys':[]}
   r.fulfill(status=200,content_type='application/json',body=json.dumps(d))
  pg.route('**/api/**',route);pg.route('**/socket.io/**',lambda r:r.abort())
  pg.goto('https://tos.tamiyouz.com/settings/#mcpcenter-ssh',wait_until='domcontentloaded',timeout=12000)
  h=pg.locator('[data-mcp-native-host]');h.locator('.mcp-premium-ssh').wait_for(timeout=12000)
  print('LANG',lang,'actual',h.locator('.native-shell').get_attribute('lang'),flush=True)
  assert h.locator('.native-shell').get_attribute('lang')==lang
  for tab in tabs:
   pg.evaluate("(tab)=>window.dispatchEvent(new CustomEvent('tos-settings-section-change',{detail:{section:'mcpcenter-'+tab}}))",tab)
   main=h.locator('.mcp-premium-'+tab);main.wait_for()
   pg.set_viewport_size({'width':1440,'height':1000})
   pg.evaluate("document.documentElement.classList.remove('dark');document.documentElement.dataset.theme='light'")
   pg.wait_for_timeout(80)
   desktop=main.evaluate('e=>({w:e.clientWidth,s:e.scrollWidth})')
   if tab in ['ssh','ftp','connections']:
    assert main.locator('.mcp-p-table tbody tr:not([hidden])').count()==5
    main.locator('.mcp-p-page-buttons button').last.click();assert main.locator('.mcp-p-page-label').inner_text().startswith('2 /')
    main.locator('.mcp-p-filter input').fill('SSH-14' if tab!='ftp' else 'FTP-17')
    assert main.locator('.mcp-p-table tbody tr:not([hidden])').count()==1
    main.locator('.mcp-p-filter input').fill('')
    assert main.locator('.mcp-p-table tbody tr:not([hidden])').count()==5
   pg.set_viewport_size({'width':390,'height':844});pg.wait_for_timeout(120)
   mobile=main.evaluate('e=>({w:e.clientWidth,s:e.scrollWidth,host:e.getRootNode().host.clientWidth})')
   pg.evaluate("document.documentElement.classList.add('dark');document.documentElement.dataset.theme='dark'");pg.wait_for_timeout(80)
   dark=main.locator('.top').evaluate('e=>({bg:getComputedStyle(e).backgroundColor,txt:getComputedStyle(e).color})')
   print(lang,tab,'desktop',desktop,'mobile',mobile,'dark',dark,flush=True)
   if mobile['s']>mobile['w']+3:print('OVERFLOW',tab,main.evaluate('e=>[...e.querySelectorAll("*")].filter(x=>x.getBoundingClientRect().width>e.clientWidth+3).map(x=>[x.tagName,x.className,x.getBoundingClientRect().width]).slice(0,8)'),flush=True)
  pg.evaluate("window.dispatchEvent(new CustomEvent('tos-settings-section-change',{detail:{section:'mcpcenter-overview'}}))");h.locator('.mcp-overview-stats').wait_for();assert h.locator('.mcp-premium').count()==0
  print('ERRORS',lang,errs,flush=True);assert not errs
  c.close()
 b.close()
