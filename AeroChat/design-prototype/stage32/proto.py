import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pages=[]
    for n in ['Marina','Coralie']:
        c=b.new_context(viewport={'width':1440,'height':860}); c.route('**/dc.css', lambda r: r.fulfill(path='/tmp/proto/dc.css', content_type='text/css')); c.route('**/dc.js', lambda r: r.fulfill(path='/tmp/proto/dc.js', content_type='text/javascript')); pg=c.new_page()
        pg.goto('http://127.0.0.1:8799/?quiet'); pg.wait_for_timeout(1200)
        pg.evaluate(f"""document.getElementById('modeBtn').click();document.getElementById('pw2In').value='bubbles1';document.getElementById('nameIn').value='{n}';document.getElementById('pwIn').value='bubbles1';document.getElementById('signonBtn').click();""")
        pg.wait_for_timeout(1500); pg.evaluate("document.querySelectorAll('.float .xbtn').forEach(x=>x.click())"); pages.append(pg)
    a,c2=pages
    for w,t in [(c2,'hi, welcome to the lobby'),(c2,'the new layout is so tidy'),(a,'hey Coralie, love the new look'),(c2,'want to see my pet?'),(a,'yes please!')]:
        w.evaluate(f"document.getElementById('msgIn').value={t!r};document.getElementById('sendBtn').click()"); w.wait_for_timeout(350)
    a.wait_for_timeout(800); a.evaluate("document.querySelectorAll('.float .xbtn, #toasts .xbtn').forEach(x=>x.click()); document.getElementById('toasts').innerHTML=''")
    a.evaluate("new Promise(r=>{const l=document.createElement('link');l.rel='stylesheet';l.href='/dc.css';l.onload=r;document.head.append(l)})"); a.evaluate("new Promise(r=>{const s=document.createElement('script');s.src='/dc.js';s.onload=r;document.body.append(s)})"); a.wait_for_timeout(600)
    print(a.evaluate("[document.getElementById('app').getAttribute('style'), getComputedStyle(document.getElementById('app')).gridTemplateColumns, document.body.className]"))
    a.screenshot(path='/tmp/shot/p-light.png')
    a.evaluate("document.documentElement.classList.add('dcdark')"); a.wait_for_timeout(400); a.screenshot(path='/tmp/shot/p-dark.png')
    print(a.evaluate("""(()=>{const t=document.querySelector('#app .titlebar');const r=t.getBoundingClientRect();const e=document.elementFromPoint(r.left+200,r.top+8);const cs=getComputedStyle(t),b=getComputedStyle(t,'::before');return JSON.stringify({hit:e.tagName+'.'+e.className,bg:cs.backgroundImage.slice(0,60),op:cs.opacity,filt:cs.filter,bb:[b.content,b.backgroundImage.slice(0,70),b.opacity,b.zIndex,b.inset],rx:getComputedStyle(document.querySelector('.dc-rx span')).color})})()"""))
    a.evaluate("dcHome(true)"); a.wait_for_timeout(300); a.screenshot(path='/tmp/shot/p-home-dark.png')
    a.evaluate("document.documentElement.classList.remove('dcdark')"); a.wait_for_timeout(300); a.screenshot(path='/tmp/shot/p-home.png')
    a.evaluate("document.documentElement.classList.remove('dc','dc-home','dc-room'); location.reload()"); a.wait_for_timeout(2500); a.evaluate("document.querySelectorAll('.float .xbtn').forEach(x=>x.click()); document.getElementById('toasts').innerHTML=''"); a.wait_for_timeout(300); a.screenshot(path='/tmp/shot/p-classic.png')
