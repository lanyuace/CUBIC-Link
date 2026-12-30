from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
url=sys.argv[1].rstrip('/')+'/'
real='--real' in sys.argv
with sync_playwright() as p:
 b=p.chromium.launch(channel='msedge',headless=True)
 page=b.new_page()
 page.on('pageerror',lambda e:print('error',e))
 page.on('requestfailed',lambda r:print('failed',r.url,r.failure))
 page.on('response',lambda r:print(r.status,r.url[:130],flush=True) if r.status>=400 else None)
 if not real:
  for f in ['device.js','ui.js']:
   page.route(url+f,lambda route:route.fulfill(path=Path('device/package',route.request.url.split('/')[-1]),content_type='application/javascript'))
 page.goto(url)
 page.click('[data-tab=apps]')
 page.get_by_text('GitHub 安装',exact=True).first.click(timeout=6000)
 if not real:
  page.evaluate("""()=>{
   const fs=new Map()
   window.corrupt=true
   nativeFS=async(op,{path,from,to},method,data)=>{
    if(op==='list')return {entries:[]}
    if(op==='upload')fs.set(path,data)
    else if(op==='file')return new Blob([window.corrupt?'bad':fs.get(path)])
    else if(op==='rename')window.target=to
    else if(op!=='mkdir')throw Error(op)
    return {}
   }
   deviceRPC=async op=>op==='apps'?{items:[]}:{}
  }""")
 def run(cmd):
  page.fill('dialog input',cmd)
  page.click('#submit')
  page.wait_for_function("!document.querySelector('#submit').disabled",timeout=180000)
  result=page.locator('#err').text_content() or page.locator('#toast').text_content()
  print(cmd,result,flush=True)
  return result
 assert '命令格式' in run('install ../bad')
 assert '受保护' in run('install launcher')
 if not real:
  assert '读回校验失败' in run('install ebook')
  assert not page.evaluate('window.target')
  page.evaluate('window.corrupt=false')
 assert '已安装' in run('install ebook')
 if real:
  page.wait_for_timeout(1200)
  print(page.evaluate("async()=> (await deviceRPC('apps')).items.map(x=>x.id)"))
  page.locator('#actions').get_by_text('GitHub 安装').click()
  assert '目标已存在' in run('install ebook')
 else:assert page.evaluate('window.target')=='/sd/apps/ebook'
 b.close()
