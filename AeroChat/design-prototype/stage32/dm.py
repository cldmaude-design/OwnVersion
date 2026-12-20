import json
from playwright.sync_api import sync_playwright
TOK={}
with sync_playwright() as p:
    b=p.chromium.launch(); pages={}
    for n in ['Marina','Coralie','Tavi']:
        c=b.new_context(viewport={'width':1440,'height':860})
        c.route('**/dc.css', lambda r: r.fulfill(path='/tmp/proto/dc.css', content_type='text/css')); c.route('**/dc.js', lambda r: r.fulfill(path='/tmp/proto/dc.js', content_type='text/javascript'))
        pg=c.new_page()
        def grab(req, n=n):
            if req.url.endswith('/api') and req.post_data:
                try:
                    s=json.loads(req.post_data).get('s')
                    if s: TOK[n]=s
                except Exception: pass
        pg.on('request', grab)
        pg.goto('http://127.0.0.1:8799/?quiet'); pg.wait_for_timeout(1200)
        pg.evaluate(f"""document.getElementById('modeBtn').click();document.getElementById('pw2In').value='bubbles1';document.getElementById('nameIn').value='{n}';document.getElementById('pwIn').value='bubbles1';document.getElementById('signonBtn').click();""")
        pg.wait_for_timeout(1800); pg.evaluate("document.querySelectorAll('.float .xbtn').forEach(x=>x.click())"); pages[n]=pg
    def api(n, **d):
        d['s']=TOK[n]; return pages[n].evaluate("d=>fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}).then(r=>r.text())", d)
    print(api('Marina',type='friend',action='request',name='Coralie'), api('Coralie',type='friend',action='accept',name='Marina'))
    print(api('Marina',type='friend',action='request',name='Tavi'), api('Tavi',type='friend',action='accept',name='Marina'))
    for who,t in [('Coralie','are you on tonight for the raid?'),('Marina','yes! give me ten minutes'),('Coralie','I saved you a spot next to my colony'),('Coralie','bring Titanium if you have any'),('Marina','I have 200, sending now')]:
        to='Marina' if who=='Coralie' else 'Coralie'; api(who,type='dm',to=to,text=t); pages['Marina'].wait_for_timeout(250)
    for w,t in [('Coralie','hi, welcome to the lobby'),('Marina','hey Coralie, love the new look'),('Coralie','want to see my pet?')]:
        pages[w].evaluate(f"document.getElementById('msgIn').value={t!r};document.getElementById('sendBtn').click()"); pages[w].wait_for_timeout(300)
    a=pages['Marina']; a.wait_for_timeout(800)
    a.evaluate("document.querySelectorAll('.float .xbtn').forEach(x=>x.click()); document.getElementById('toasts').innerHTML=''")
    a.evaluate("new Promise(r=>{const l=document.createElement('link');l.rel='stylesheet';l.href='/dc.css';l.onload=r;document.head.append(l)})"); a.evaluate("new Promise(r=>{const s=document.createElement('script');s.src='/dc.js';s.onload=r;document.body.append(s)})")
    a.wait_for_timeout(400)
    # open Coralie's DMs the normal way (Buddy List row), then move them into the layout
    a.evaluate("[...document.querySelectorAll('#buddies li')].find(l=>/Coralie/.test(l.textContent)).click()"); a.wait_for_timeout(1200)
    print(a.evaluate("dcDM('Coralie')")); a.wait_for_timeout(500)
    a.screenshot(path='/tmp/shot/p-dm.png')
    # an IM arrives: it still opens in its own window, as today
    api('Tavi',type='im',to='Marina',text='quick question, are you free?'); a.wait_for_timeout(1500)
    a.evaluate("document.documentElement.classList.add('dcdark')"); a.wait_for_timeout(400); a.screenshot(path='/tmp/shot/p-dm-dark.png')
    a.evaluate("document.documentElement.classList.remove('dcdark')"); a.wait_for_timeout(300); a.screenshot(path='/tmp/shot/p-dm-im.png')
