"""Exercise the device UI with an in-memory SD card."""
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from playwright.sync_api import sync_playwright

root = Path(__file__).parent / 'device/package'

def route(r):
    path = r.request.url.split('/', 3)[3]
    if path.startswith('api/'):
        return r.fulfill(json={'entries': []})
    if path in ('', 'ui.css', 'main.png', 'device.js', 'ui.js'):
        return r.fulfill(path=root / (path or 'index.html'))
    r.abort()

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='msedge', headless=True)
    page = browser.new_page()
    page.set_default_timeout(5000)
    page.on('pageerror', lambda e: print(e))
    page.route('**/*', route)
    page.goto('http://device.test/')
    page.evaluate("""()=>{
      const fs=new Map()
      deviceRPC=async op=>({items:[{name:'Holo Clock',id:'NixieClock',kind:'app',running:true}]})
      nativeFS=async(op,{path,to},method,data)=>{
        if(op==='list')return {entries:[]}
        if(op==='file')return new Blob([fs.get(path)])
        if(op==='upload')fs.set(path,data)
        if(op==='rename')window.target=to
        if(op==='mkdir')window.created=true
        return {}
      }
    }""")
    page.click('[data-tab=apps]')
    page.wait_for_selector('.appcard')
    search = page.locator('.search input')
    search.focus()
    assert search.evaluate("n=>getComputedStyle(n).outlineStyle==='none' && getComputedStyle(n.parentNode).boxShadow!=='none'")
    page.get_by_text('GitHub 安装', exact=True).click()
    assert page.inner_text('dialog h2') == 'GitHub 安装'
    page.click('#cancel')
    assert page.text_content('.appsection h2') == '设备应用1'
    for invalid in (True, False):
        buf = BytesIO()
        with ZipFile(buf, 'w') as z:
            z.writestr('demo/package/app.info', 'name=Demo')
            z.writestr('demo/package/main.lua', 'print(1)', ZIP_DEFLATED)
            z.writestr('demo/package/'+('../bad' if invalid else 'assets/图.txt'), 'ok')
        with page.expect_file_chooser() as chooser:
            page.get_by_text('文件安装', exact=True).click()
        chooser.value.set_files(dict(name='demo.zip', mimeType='application/zip', buffer=buf.getvalue()))
        page.click('#submit')
        page.wait_for_selector('#submit:enabled', state='attached')
        if invalid:
            assert page.text_content('#err') and not page.evaluate('window.created')
            page.click('#cancel')
        else:
            assert page.evaluate('window.target') == '/sd/apps/demo', page.text_content('#err')
    print('Passed focus, heading, file chooser, unsafe ZIP rejection and nested ZIP install')
    browser.close()
