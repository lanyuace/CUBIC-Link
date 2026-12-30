const $=s=>document.querySelector(s)
const deviceHost=onDevice?location.hostname:document.querySelector('.device small').textContent
const paths={
 copy:'M9 9h12v12H9zM5 15H3V3h12v2',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5M12 8h.01',
 external:'M14 4h6v6M20 4l-10 10M10 5H5v14h14v-5',
 keyboard:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM6 9h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M6 12h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M8 15h8',
 sliders:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',
 warning:'M12 3 2 20h20ZM12 9v4m0 3v.2',
 font:'M2 19 8 5l6 14M5 14h6M16 10h6m-3 0v9',
 audio:'M9 17V6l11-2v11M9 10l11-2M9 17a3.5 3 0 1 1-7 0 3.5 3 0 0 1 7 0M20 15a3.5 3 0 1 1-7 0 3.5 3 0 0 1 7 0',
 video:'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM10 9l5 3-5 3Z',
 zip:'M6 3h12q2 0 2 2v14q0 2-2 2H6q-2 0-2-2V5q0-2 2-2ZM10 6h2m0 3h2m-4 3h2m-2 3h4v3h-4Z',
 list:'M4 6h.5M4 12h.5M4 18h.5M9 6h11M9 12h11M9 18h11',stop:'M5 5h14v14H5z',
 folder:'M2 7q0-2 2-2h5l3 3h8q2 0 2 2v8q0 2-2 2H4q-2 0-2-2ZM2 11h20',
 grid:'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',
 up:'M5 11l7-7 7 7M12 4v16',more:'M5 12h.2m6.7 0h.2m6.7 0h.2',check:'M4 12l5 5L20 6',chevron:'M6 9l6 6 6-6',right:'M9 6l6 6-6 6',
 rename:'M9 3h6M12 3v18M9 21h6M8 7H3v10h5m8-10h5v10h-5',
 move:'M10 19H4q-2 0-2-2V6q0-2 2-2h5l3 3h8q2 0 2 2v3M13 16h8m-4-4 4 4-4 4',
 terminal:'M3 4h18v16H3z M7 9l3 3-3 3m6 0h4',
 close:'M6 6l12 12M6 18L18 6',plus:'M12 4v16M4 12h16',
 upload:'M4 15v5h16v-5M12 15V3m-5 5 5-5 5 5',
 down:'M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5',
 edit:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
 trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
 play:'M6 4v16l14-8z', refresh:'M20 10a8 8 0 1 0-1 7M20 4v6h-6',
 photo:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM3 17l6-6 5 5 3-3 4 4M17 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
 file:'M7 3h7l5 5v11q0 2-2 2H7q-2 0-2-2V5q0-2 2-2ZM14 3v5h5M9 13h6M9 17h4',
 code:'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
 drive:'M5 9l6-6h6q2 0 2 2v14q0 2-2 2H7q-2 0-2-2ZM12 6v4m3-4v4'}
function icon(key){
 const el=document.createElementNS('http://www.w3.org/2000/svg','svg')
 el.setAttribute('viewBox','0 0 24 24')
 el.setAttribute('aria-hidden','true')
 el.setAttribute('fill','none')
 el.innerHTML=key==='directory'?
  '<path fill="#ed9b26" d="M1 6a2 2 0 0 1 2-2h6l2.5 2.5H21a2 2 0 0 1 2 2V18H1Z"/><rect x="2.5" y="8" width="19" height="9" rx="1" fill="#fff3d1"/><rect x="1" y="9.5" width="22" height="11" rx="2" fill="#ffc451"/>':
  '<path stroke="currentColor" stroke-width="'+(key==='more'?3:'1.8')+'" stroke-linecap="round" stroke-linejoin="round" d="'+paths[key]+'"/>'
 return el
}
function el(tag,cls='',text=''){
 const node=document.createElement(tag)
 node.className=cls
 node.textContent=text
 return node
}
function box(cls,...kids){const node=el('div',cls);node.append(...kids);return node}
function btn(text,key,fn,cls='',title=text){
 const node=el('button',cls,text)
 node.type='button'
 if(key) node.prepend(icon(key))
 node.title=title
 node.setAttribute('aria-label',title)
 node.onclick=async()=>{node.disabled=true;try{await fn()}catch(e){toast(e.message)}finally{node.disabled=false}}
 return node
}
const tool=(title,key,fn,cls='')=>btn('',key,fn,'ghost '+cls,title)
const actions=$('#actions'), tools=$('#tools'), content=$('#content'), dialog=$('dialog'), fields=$('#fields')
let tab='files',dir='/sd',items=[],query='',sort='name',generation=0,timer
function toast(message){
 if(tab==='files')return modal('操作失败',[el('p','danger',message)],'',null)
 clearTimeout(timer);$('#toast').textContent=message;$('#toast').hidden=false
 timer=setTimeout(()=>$('#toast').hidden=true,5500)
}
async function api(op,args={}){
 if(onDevice)return direct(op,args)
 const res=await fetch('/api',{method:'POST',headers:{'X-Link':$('meta[name=token]').content,'Content-Type':'application/json'},body:JSON.stringify({op,...args})})
 if(!res.ok)throw Error((await res.json()).error)
 return ['read','capture','icon'].includes(op)?res.blob():res.json()
}
function modal(title,nodes,submit,run){
 dialog.querySelector('h2').textContent=title;fields.replaceChildren(...nodes)
 $('#submit').textContent=submit;$('#submit').hidden=!run;$('#err').textContent=''
 $('#cancel').textContent=run?'取消':'关闭'
 $('form').onsubmit=async e=>{
  e.preventDefault();if(!run||$('#submit').disabled)return
  const missing=fields.querySelector('input:invalid')
  if(missing){$('#err').textContent='请填写必填项';missing.focus();return}
  $('#submit').disabled=true
  try{const result=await run();dialog.close();if(tab!=='files')toast(result||'操作完成');await load()}
  catch(e){$('#err').textContent=e.message}
  finally{$('#submit').disabled=false}
 }
 $('form').noValidate=true
 dialog.showModal()
}
function input(value='',placeholder=''){
 const n=el('input');n.value=value;n.required=true;n.placeholder=placeholder;return n
}
function encode(file){
 if(file.size>64*1024*1024)throw Error('文件超过 64 MiB')
 return new Promise((resolve,reject)=>{
  const reader=new FileReader()
  reader.onload=()=>resolve(reader.result.split(',')[1]||'')
  reader.onerror=()=>reject(reader.error)
  reader.readAsDataURL(file)
 })
}
function create(folder){
 const name=input('',folder?'文件夹名称':'文件名，例如 hello.txt')
 const body=el('textarea')
 modal(folder?'新建文件夹':'新建文件',folder?[name]:[name,body],'创建',async()=>{
  const path=dir+'/'+fileName(name.value)
  await api(folder?'mkdir':'write',{path,data:await encode(new Blob([body.value]))})
 })
 name.focus()
}
function pick(install){
 const picker=$('#picker')
 picker.accept=install?'.zip':'';picker.value=''
 picker.onchange=()=>{
  const file=picker.files[0];if(!file)return
  const name=input(install?file.name.replace(/\.zip$/i,''):file.name)
  const label=el('label'),debug=el('input');debug.type='checkbox'
  label.append(debug,' 调试部署，启用前台截图和日志')
  const status=el('p','dim',file.name)
  modal(install?'安装应用包':'上传文件',[el('p','dim',install?'仅安装可信 ZIP。填写应用 ID，已存在的应用不会被覆盖。':dir),name,...(install?(onDevice?[label,status]:[label]):[])],install?'安装':'上传',async()=>{
   if(install&&onDevice){
    name.disabled=$('#cancel').disabled=$('#close').disabled=true
    dialog.oncancel=e=>e.preventDefault()
    try{return await installZip(file,name.value.trim(),message=>status.textContent=message,debug.checked)}
    catch(e){status.textContent=file.name;throw e}
    finally{
     name.disabled=$('#cancel').disabled=$('#close').disabled=false
     dialog.oncancel=null
    }
   }
   const data=await encode(file)
   if(install){
    const result=await api('install',{id:name.value,data,debug:debug.checked})
    return result.warning||'已安装到 '+result.path
   }
   await api('write',{path:dir+'/'+fileName(name.value),data})
  })
 }
 picker.click()
}
function size(n){return n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(1)+' MB'}
function download(blob,name){
 const a=el('a');a.href=URL.createObjectURL(blob);a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function picture(blob,cls='preview'){
 const img=el('img',cls),url=URL.createObjectURL(blob)
 img.onload=img.onerror=()=>URL.revokeObjectURL(url);img.src=url
 return img
}
let mode=localStorage.getItem('cubic-view')||'grid',selected=null

const types={folder:'文件夹',photo:'图片',code:'文本',video:'视频',audio:'音频',file:'文件',zip:'压缩包'}
function kind(item){
 if(item.dir)return 'folder'
 for(const [key,ext] of Object.entries({photo:'png jpg jpeg gif webp bmp avif',video:'mp4 webm mov m4v ogv mkv avi',audio:'mp3 wav ogg m4a flac aac',code:'lua php ts jsx tsx sh txt json log md html css js info ini csv yaml yml xml py c h cpp conf',zip:'zip rar 7z tar gz'}))
  if(ext.split(' ').includes(item.name.split('.').pop().toLowerCase()))return key
 return 'file'
}
const mediaTypes={webm:'video/webm',mp4:'video/mp4',m4v:'video/mp4',mov:'video/quicktime',ogv:'video/ogg',mkv:'video/x-matroska',avi:'video/x-msvideo',wav:'audio/wav',mp3:'audio/mpeg',m4a:'audio/mp4',flac:'audio/flac',ogg:'audio/ogg',aac:'audio/aac'}
async function mediaURL(path){
 const blob=await api('read',{path})
 return URL.createObjectURL(blob.slice(0,blob.size,mediaTypes[path.split('.').pop().toLowerCase()]||blob.type))
}
function mediaSource(path){
 return 'http://'+deviceHost+'/api/system/fs/file?path='+encodeURIComponent(path)
}
function getFile(item,path){
 if(onDevice||item.size>64*1024*1024){
  const a=el('a');a.href=mediaSource(path);a.download=item.name;a.click()
 }else return api('read',{path}).then(blob=>download(blob,item.name))
}
function surface(cls){
 const win=el('dialog','surface '+cls)
 document.body.append(win)
 win.addEventListener('close',()=>win.remove(),{once:true})
 return win
}
async function view(item,path){
 const type=kind(item)
 if(item.dir)return navigate('files',path)
 if(type==='code'&&item.size<=524288)return editor(item,path)
 if(!['photo','audio','video'].includes(type))
  return modal(item.name,[el('small','',types[type]+' · '+size(item.size))],'',null)
 const win=surface('viewer '+type+'View'),media=el(type==='photo'?'img':type)
 const title=el('strong','',item.name),bar=box('viewbar',title),stage=box('stage',media)
 const fail=()=>stage.replaceChildren(el('small','','无法预览此文件'))
 media.onerror=fail
 win.append(bar,stage)
 if(type==='photo'){
  const zoom=btn('100%',null,()=>scale(1)),fit=btn('适应',null,()=>scale(0))
  let ratio=0
  function scale(value){
   ratio=value
   media.style.width=value?Math.round(media.naturalWidth*value)+'px':''
   media.classList.toggle('scaled',!!value)
   zoom.textContent=value?Math.round(value*100)+'%':'100%'
   fit.classList.toggle('active',!value)
  }
  function step(n){
   if(media.naturalWidth)scale(Math.max(.1,Math.min(8,(ratio||media.width/media.naturalWidth)*n)))
  }
  bar.append(btn('−',null,()=>step(.8),'','缩小'),zoom,btn('+',null,()=>step(1.25),'','放大'),fit)
  media.alt=item.name
  media.onclick=()=>scale(ratio?0:1)
  media.onload=()=>{win.style.setProperty('--mediaWidth',Math.max(420,Math.min(1100,media.naturalWidth+48))+'px');scale(0)}
  media.src=mediaSource(path)
 }else{
  media.controls=true;media.playsInline=true;media.controlsList?.add('nodownload')
  if(type==='audio')stage.prepend(icon('audio'))
  win.addEventListener('close',()=>{
   media.pause();media.onerror=null
   if(media.src.startsWith('blob:'))URL.revokeObjectURL(media.src)
   media.removeAttribute('src');media.load()
  })
 }
 bar.append(tool('关闭','close',()=>win.close()))
 win.showModal()
 if(type!=='photo'){
  try{
   const src=item.size<=64*1024*1024?await mediaURL(path):mediaSource(path)
   if(win.open)media.src=src
   else if(src.startsWith('blob:'))URL.revokeObjectURL(src)
  }catch{fail()}
 }
}
async function editor(item,path){
 const win=surface('editor'),docs=new Map(),tabs=box('tabs'),tree=box('tree')
 const folder=box('treeCrumbs'),filter=input('','搜索文件'),side=box('sidebar'),body=box('work')
 const status=el('span'),position=el('span'),info=box('info',status,position),panel=box('edPanel')
 const toolbar=box('edTools')
 let current,base=dir,version=0,busy=false,changed=false,font=14,indent=4
 const run=fn=>async()=>{
  problem.textContent=''
  try{await fn()}catch(e){notify(e.message,true)}
 }
 const action=(label,key,fn,cls='')=>btn(label,key,run(fn),cls)
 function update(){
  const a=current.area,pre=a.value.slice(0,a.selectionStart)
  position.textContent='行 '+pre.split('\n').length+'，列 '+(pre.length-pre.lastIndexOf('\n'))+'   '+current.eol+'   UTF-8'
 }
 function dirty(d){return d.area.value!==d.original}
 function mark(d){
  d.tab.classList.toggle('dirty',dirty(d))
  if(d===current)update()
 }
 function select(d){
  if(current!==d)panel.replaceChildren()
  current=d
  for(const doc of docs.values()){
   doc.pane.hidden=doc!==d
   doc.tab.classList.toggle('active',doc===d)
  }
  status.textContent=d.path
  d.tab.scrollIntoView({block:'nearest',inline:'nearest'})
  d.area.focus();d.area.onscroll();update()
  highlight()
 }
 function highlight(){
  for(const b of tree.querySelectorAll('button'))b.classList.toggle('active',b.dataset.path===current?.path)
 }
 async function readDoc(d){
  const blob=await api('read',{path:d.path})
  if(blob.size>524288)throw Error('文件超过 512 KiB')
  let text
  try{text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await blob.arrayBuffer())}
  catch{throw Error('无法按 UTF-8 打开此文件')}
  d.bom=text.startsWith('\uFEFF')?'\uFEFF':''
  d.eol=text.includes('\r\n')?'CRLF':'LF'
  d.area.value=text.slice(d.bom.length)
  d.area.setSelectionRange(0,0);d.area.scrollTop=0
  d.original=d.area.value
  d.area.oninput()
 }
 async function open(name,target,fresh=false){
  if(docs.has(target))return select(docs.get(target))
  const area=el('textarea'),lines=el('div','lines'),paint=el('div','paint'),pane=box('pane',lines,box('source',paint,area))
  const tab=box('docTab',action(name,null,()=>select(d)),tool('关闭标签','close',()=>discard(d)))
  tab.title=target
  const d={path:target,area,lines,pane,tab,original:null,eol:'LF',bom:'',fresh}
  paint.setAttribute('aria-hidden','true')
  function colorize(){
   const code=area.value
   const enabled=code.length<100000&&!/\.(log|txt|csv)$/i.test(name)
   area.classList.toggle('ink',enabled)
   paint.replaceChildren()
   if(!enabled)return
   const pattern=/(\/\/[^\n]*|--[^\n]*|#[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(\b(?:local|function|end|if|then|else|elseif|for|do|while|return|in|and|or|not|let|const|var|class|def|import|from|async|await|new|break|true|false|null|nil)\b)|(\b\d+(?:\.\d+)?\b)|(<\/?[\w:-]+|\b\w+(?=\s*\())/g
   const frag=document.createDocumentFragment()
   let i=0
   for(const m of code.matchAll(pattern)){
    frag.append(code.slice(i,m.index),el('span',m[1]?'comment':m[2]?'string':m[3]?'keyword':m[4]?'number':'call',m[0]))
    i=m.index+m[0].length
   }
   frag.append(code.slice(i)+'\n')
   paint.append(frag)
  }
  area.wrap='off';area.spellcheck=false;area.setAttribute('aria-label',name)
  area.oninput=()=>{
   colorize()
   const count=area.value.split('\n').length
   if(count!==d.count){
    d.count=count;lines.textContent=Array.from({length:count},(_,i)=>i+1).join('\n')
   }
   area.onscroll();mark(d)
  }
  area.onscroll=()=>{lines.scrollTop=area.scrollTop;paint.style.transform='translate('+-area.scrollLeft+'px,'+-area.scrollTop+'px)'}
  area.onkeyup=area.onclick=area.onselect=()=>{if(current===d)update()}
  area.onkeydown=e=>{
   if(e.key==='Tab'&&!e.shiftKey){
    e.preventDefault();area.setRangeText(' '.repeat(indent),area.selectionStart,area.selectionEnd,'end');area.oninput()
   }
  }
  if(fresh)area.oninput()
  else await readDoc(d)
  if(docs.has(target))return select(docs.get(target))
  docs.set(target,d);tabs.append(tab);body.append(pane);select(d)
 }
 async function browse(target){
  const id=++version,entries=await api('list',{path:target})
  if(id!==version)return
  base=target;folder.replaceChildren();folder.title=target
  parentButton.disabled=target==='/sd'
  target.slice(1).split('/').forEach((part,i,parts)=>{
   const dest='/'+parts.slice(0,i+1).join('/')
   if(i)folder.append(icon('right'))
   const b=action(i?part:'SD 卡',null,()=>browse(dest))
   if(dest===target)b.setAttribute('aria-current','location')
   folder.append(b)
  })
  folder.scrollLeft=folder.scrollWidth
  filter.value='';tree.replaceChildren()
  entries.sort((a,b)=>Number(b.dir)-Number(a.dir)||a.name.localeCompare(b.name,'zh'))
  for(const f of entries){
   const p=base+'/'+f.name
   const b=action(f.name,f.dir?'directory':kind(f),()=>f.dir?browse(p):open(f.name,p))
   b.dataset.path=p;if(!f.dir)b.addEventListener('click',()=>win.classList.remove('showTree'));b.disabled=!f.dir&&(kind(f)!=='code'||f.size>524288)
   tree.append(b)
  }
  highlight()
 }
 filter.oninput=()=>{for(const b of tree.children)b.hidden=!b.textContent.toLowerCase().includes(filter.value.toLowerCase())}
 const sheet=el('dialog','edSheet'),problem=el('div','sheetProblem')
 const note=box('edNote')
 note.setAttribute('role','status');problem.setAttribute('role','alert')
 let noteTimer
 function notify(text,failed=false){
  clearTimeout(noteTimer)
  if(failed&&sheet.open){problem.textContent=text;return}
  note.classList.toggle('failed',failed)
  note.replaceChildren(icon(failed?'warning':'check'),el('span','',text),tool('关闭提示','close',()=>note.replaceChildren()))
  noteTimer=setTimeout(()=>note.replaceChildren(),failed?6500:2400)
 }
 function hide(){
  if(sheet.open)sheet.close()
  panel.replaceChildren()
  current.area.focus()
 }
 sheet.oncancel=e=>{e.preventDefault();hide()}
 function present(title,key,...nodes){
  panel.replaceChildren();note.replaceChildren();problem.textContent=''
  sheet.setAttribute('aria-label',title)
  sheet.replaceChildren(box('sheetTitle',icon(key),el('strong','',title),tool('关闭弹窗','close',hide)),...nodes,problem)
  sheet.showModal()
 }
 function ask(message,fn){
  present('未保存的修改','warning',el('p','',message),box('sheetFoot',action('取消',null,hide),action('放弃修改',null,()=>{hide();return fn()},'danger')))
  sheet.querySelector('.sheetFoot button').focus()
 }
 function shortcuts(){
  const rows=box('keyRows')
  for(const [name,combo] of [['保存','S'],['全部保存','Shift S'],['查找','F'],['替换','H'],['跳转行','G'],['关闭浮窗','Esc']]){
   const keys=combo==='Esc'?['Esc']:[/Mac/.test(navigator.platform)?'⌘':'Ctrl',...combo.split(' ')]
   rows.append(box('keyRow',el('span','',name),...keys.map(k=>el('kbd','',k))))
  }
  present('快捷键','keyboard',rows)
 }
 function discard(d){
  if(busy)return
  const remove=()=>{
   docs.delete(d.path);d.tab.remove();d.pane.remove()
   if(!docs.size)win.close()
   else if(current===d)select([...docs.values()].pop())
  }
  if(dirty(d))ask(d.path+' 尚未保存，放弃后将丢失修改。',remove)
  else remove()
 }
 function exit(){
  if(busy)return
  if([...docs.values()].some(dirty))ask('关闭编辑器将丢失所有未保存的修改。',()=>win.close())
  else win.close()
 }
 async function save(all=false){
  if(busy)return
  busy=true
  let saved=0
  try{
   for(const d of all?docs.values():[current]){
    if(!dirty(d))continue
    const value=d.area.value,text=d.eol==='CRLF'?value.replaceAll('\n','\r\n'):value
    const blob=new Blob([d.bom,text])
    if(blob.size>524288)throw Error('文件超过 512 KiB，无法保存 '+d.path)
    const data=await encode(blob)
    await api('write',{path:d.path,data,overwrite:!d.fresh})
    saved++;changed=true;d.original=value;d.fresh=false;mark(d)
   }
   notify(saved?(all?'已保存 '+saved+' 个文件':'文件已保存'):'没有需要保存的修改')
   if(saved)await browse(base)
  }finally{busy=false}
 }
 function reload(){
  const d=current
  if(busy)return
  if(d.fresh)return notify('请先保存新文件',true)
  const read=async()=>{d.area.readOnly=true;busy=true
   try{await readDoc(d);notify('文件已刷新')}finally{d.area.readOnly=false;busy=false}
  }
  if(dirty(d))ask('重新读取将覆盖当前修改',read)
  else return read()
 }
 function find(replace){
  const a=current.area,q=input(a.value.slice(a.selectionStart,a.selectionEnd),'查找'),r=input('','替换为')
  const count=el('small')
  function next(){
   const t=current.area,s=q.value
   if(!s)return
   let i=t.value.indexOf(s,t.selectionEnd)
   if(i<0)i=t.value.indexOf(s)
   count.textContent=i<0?'未找到':''
   if(i>=0)jump(t,i,i+s.length)
  }
  function apply(all){
   const t=current.area,s=q.value
   if(!s)return
   if(all){
    const total=t.value.split(s).length-1
    if(t.value.length+total*(r.value.length-s.length)>524288)throw Error('替换结果过大')
    t.value=t.value.replaceAll(s,()=>r.value)
   }
   else if(t.value.slice(t.selectionStart,t.selectionEnd)===s)t.setRangeText(r.value,t.selectionStart,t.selectionEnd,'end')
   t.oninput()
   q.oninput()
   if(!all)next()
  }
  q.onkeydown=e=>{if(e.key==='Enter')next()}
  const first=box('findRow',q,count,action('下一个',null,next),tool('收起','close',hide))
  panel.replaceChildren(first)
  if(replace)panel.append(box('findRow',r,action('替换',null,()=>apply(false)),action('全部替换',null,()=>apply(true),'primary')))
  q.oninput=()=>{count.textContent=q.value?(current.area.value.split(q.value).length-1)+' 项':''}
  q.oninput()
  q.focus();q.select()
 }
 function jump(a,start,end){
  a.focus();a.setSelectionRange(start,end)
  const line=a.value.slice(0,start).split('\n').length-1
  a.scrollTop=line*font*1.65-a.clientHeight/2
  a.scrollLeft=Math.max(0,(start-a.value.lastIndexOf('\n',start-1)-1)*font*.6-a.clientWidth/2)
  update()
 }
 function go(){
  const n=input('','行号')
  function move(){
   const a=current.area,rows=a.value.split('\n'),i=Number(n.value)
   if(!Number.isInteger(i)||i<1||i>rows.length)throw Error('行号范围 1–'+rows.length)
   const start=rows.slice(0,i-1).join('\n').length+(i>1?1:0)
   hide();jump(a,start,start)
  }
  n.inputMode='numeric';n.placeholder='行号 (1–'+current.count+')'
  present('跳转行','list',box('entryRow',n,action('跳转',null,move,'primary')));n.focus()
  n.onkeydown=e=>{if(e.key==='Enter')run(move)()}
 }
 function createDoc(){
  const name=input('','文件名'),parent=base
  const add=async()=>{
   const n=fileName(name.value),p=parent+'/'+n
   if(kind({name:n})!=='code')throw Error('请使用文本文件扩展名')
   if(docs.has(p)||(await api('list',{path:parent})).some(f=>f.name===n))throw Error('文件已存在')
   hide();await open(n,p,true);win.classList.remove('showTree')
  }
  present('新建文件','file',el('small','',parent),box('entryRow',name,action('新建',null,add,'primary')));name.focus()
  name.onkeydown=e=>{if(e.key==='Enter')run(add)()}
 }
 function settings(fontOnly=false){
  const value=el('strong'),down=action('−',null,()=>adjust(-1)),up=action('+',null,()=>adjust(1))
  function adjust(n){
   font=Math.min(24,Math.max(11,font+n));win.style.setProperty('--fs',font+'px')
   value.textContent=font+' px';down.disabled=font===11;up.disabled=font===24
   current.area.onscroll()
  }
  adjust(0)
  const sizing=box('prefRow',el('span','','字号'),box('segments',down,value,up))
  if(fontOnly)return present('字体大小','font',sizing)
  const options=box('segments')
  for(const n of [2,4,8]){
   const b=action(String(n),null,()=>{
    indent=n;win.style.setProperty('--indent',n)
    for(const choice of options.children)choice.classList.toggle('active',choice===b)
   },indent===n?'active':'')
   options.append(b)
  }
  const lines=action('',null,()=>{
   win.classList.toggle('noLines')
   lines.setAttribute('aria-checked',String(!win.classList.contains('noLines')))
  },'switch')
  lines.setAttribute('aria-label','显示行号');lines.setAttribute('role','switch')
  lines.setAttribute('aria-checked',String(!win.classList.contains('noLines')))
  present('编辑器设置','sliders',sizing,box('prefRow',el('span','','缩进空格数'),options),box('prefRow',el('span','','显示行号'),lines))
 }
 const keys={s:e=>save(e.shiftKey),f:()=>find(false),h:()=>find(true),g:go}
 win.onkeydown=e=>{
  if(sheet.open)return
  const fn=keys[e.key.toLowerCase()]
  if((e.ctrlKey||e.metaKey)&&fn){e.preventDefault();run(()=>fn(e))()}
 }
 win.oncancel=e=>{e.preventDefault();if(panel.children.length)hide();else exit()}
 win.onclose=()=>{clearTimeout(noteTimer);if(changed)load()}
 const toggle=()=>win.classList.toggle(matchMedia('(max-width:720px)').matches?'showTree':'noTree')
 toolbar.append(tool('目录','folder',toggle),action('保存','check',()=>save(),'primary'),action('全部保存',null,()=>save(true)),
  action('刷新','refresh',reload),el('i'),action('查找','search',()=>find(false)),action('替换',null,()=>find(true)),
  action('跳转行',null,go),el('i'),action('字号','font',()=>settings(true)),action('主题','moon',()=>win.classList.toggle('night')),
  action('设置','sliders',settings),action('快捷键','keyboard',shortcuts))
 const parentButton=tool('上一级','up',()=>{})
 parentButton.onclick=run(()=>{if(base!=='/sd')return browse(base.slice(0,base.lastIndexOf('/')))})
 const refresh=tool('刷新目录','refresh',run(async()=>{await browse(base);notify('目录已刷新')}))
 const add=tool('新建文件','plus',createDoc)
 side.append(box('treeTitle',el('strong','','文件目录'),refresh,add),box('treePath',parentButton,folder),box('treeFilter',icon('search'),filter),tree)
 body.append(tabs)
 win.append(box('viewbar',toolbar,tool('关闭','close',exit)),box('desk',side,body,panel),info,note,sheet)
 try{await open(item.name,path)}catch(e){win.remove();throw e}
 win.showModal();select(current)
 await run(()=>browse(base))()
}
function fileName(value){
 if(!value.trim()||/[/\\]/.test(value)||['.','..'].includes(value))throw Error('请输入有效名称，不能包含路径分隔符')
 return value
}
function renameItem(item,path,row){
 const label=row.querySelector('.name'),art=label.firstChild,name=input(item.name)
 const warning=el('small','danger'),wrap=box('name renaming',art,box('newName',name,warning))
 const parent=dir
 name.setAttribute('aria-label','重命名')
 label.replaceWith(wrap)
 let done=false
 function restore(){
  done=true;label.prepend(art);wrap.replaceWith(label)
 }
 async function commit(){
  if(done)return
  if(name.value===item.name)return restore()
  done=true
  try{
   const n=fileName(name.value)
   if(items.some(f=>f!==item&&f.name.toLowerCase()===n.toLowerCase()))throw Error('名称已存在')
   name.readOnly=true
   await api('rename',{path,to:parent+'/'+n})
   if(tab==='files'&&dir===parent)await load()
  }catch(e){
   done=false;name.readOnly=false;warning.textContent=e.message;name.focus()
  }
 }
 name.onkeydown=e=>{
  if(e.isComposing)return
  if(e.key==='Escape'){restore();label.focus()}
  if(e.key==='Enter'){e.preventDefault();commit()}
 }
 name.onblur=commit
 wrap.ondblclick=wrap.oncontextmenu=e=>e.stopPropagation()
 name.focus()
 name.setSelectionRange(0,item.dir||item.name.lastIndexOf('.')<1?item.name.length:item.name.lastIndexOf('.'))
}
function moveItem(item,path){
 const target=el('strong'),folders=box('destinations')
 let dest=null,serial=0
 modal('移动到',[el('p','dim',item.name),target,folders],'移动到这里',async()=>{
  if(!dest||dest===dir)throw Error('请选择其他目录')
  await api('rename',{path,to:dest+'/'+item.name})
 })
 async function browse(next){
  const id=++serial
  dest=null;target.textContent=next
  folders.replaceChildren(el('small','','正在读取…'))
  $('#err').textContent=''
  try{
   const entries=await api('list',{path:next})
   if(id!==serial||!folders.isConnected)return
   dest=next
   folders.replaceChildren()
   if(next!=='/sd')folders.append(btn('上一级','up',()=>browse(next.slice(0,next.lastIndexOf('/')))))
   const dirs=entries.filter(a=>a.dir&&next+'/'+a.name!==path)
   for(const a of dirs)folders.append(btn(a.name,'directory',()=>browse(next+'/'+a.name)))
   if(!dirs.length)folders.append(el('small','','没有可进入的子文件夹'))
  }catch(e){
   if(id!==serial||!folders.isConnected)return
   $('#err').textContent=e.message
   folders.replaceChildren(btn('返回原目录','up',()=>browse(dir)))
  }
 }
 browse(dir)
}
let popup,sub,anchor,menuScroll
function closeMenu(restore=false){
 sub?.remove();popup?.remove()
 anchor?.setAttribute('aria-expanded','false')
 if(restore)anchor?.focus({preventScroll:true})
 popup=sub=anchor=null
}
function place(menu,x,y,rect){
 document.body.append(menu)
 const w=menu.offsetWidth,h=menu.offsetHeight
 if(rect&&x+w>innerWidth-8)x=rect.left-w+2
 menu.style.left=Math.max(8,Math.min(x,innerWidth-w-8))+'px'
 menu.style.top=Math.max(8,Math.min(y,innerHeight-h-8))+'px'
}
function showMenu(trigger,entries,event){
 if(anchor===trigger&&!event){closeMenu();return}
 closeMenu()
 anchor=trigger;menuScroll=scrollY
 trigger.setAttribute('aria-expanded','true')
 function build(list,parent){
  const menu=box('popup')
  menu.setAttribute('role','menu')
  function collapse(){
   sub?.remove();sub=null
   popup.querySelector('[aria-expanded=true]')?.setAttribute('aria-expanded','false')
  }
  for(const entry of list){
   if(!entry){menu.append(el('hr'));continue}
   const [label,key,action,cls]=entry,children=Array.isArray(action)
   function expand(){
    if(b.getAttribute('aria-expanded')==='true')return
    collapse()
    b.setAttribute('aria-expanded','true')
    const r=b.getBoundingClientRect()
    sub=build(action,b)
    place(sub,r.right-2,r.top-5,r)
   }
   const b=btn(label,key,()=>{
    closeMenu(true);return action()
   },cls)
   if(children)b.onclick=()=>{expand();sub.querySelector('button').focus()}
   b.removeAttribute('title')
   b.setAttribute('role','menuitem')
   if(children){
    b.append(icon('right'));b.setAttribute('aria-haspopup','menu');b.setAttribute('aria-expanded','false')
   }
   if(!parent)b.onpointerenter=e=>{if(e.pointerType==='mouse')children?expand():collapse()}
   menu.append(b)
  }
  menu.onkeydown=e=>{
   const buttons=[...menu.querySelectorAll('button')],i=buttons.indexOf(e.target)
   if(e.key==='ArrowLeft'&&parent){collapse();parent.focus()}
   else if(e.key==='ArrowRight'&&e.target.hasAttribute('aria-haspopup'))e.target.click()
   else if(['ArrowDown','ArrowUp'].includes(e.key))buttons[(i+(e.key==='ArrowUp'?-1:1)+buttons.length)%buttons.length].focus()
   else return
   e.preventDefault()
  }
  return menu
 }
 popup=build(entries)
 const r=trigger.getBoundingClientRect()
 if(!event)popup.style.minWidth=Math.min(innerWidth-16,Math.max(146,r.width))+'px'
 const above=r.bottom+popup.offsetHeight+5>innerHeight-8&&r.top>popup.offsetHeight+12
 place(popup,event?event.clientX:r.left,event?event.clientY:above?r.top-popup.offsetHeight-5:r.bottom+5)
 const initial=popup.querySelector('.active')||popup.querySelector('button')
 initial.focus({preventScroll:true})
 if(initial.offsetTop>popup.clientHeight)popup.scrollTop=initial.offsetTop-5
}
document.addEventListener('pointerdown',e=>{
 if(popup&&!e.target.closest('.popup')&&(anchor===content||!anchor.contains(e.target)))closeMenu()
})
document.addEventListener('keydown',e=>{
 if(popup&&['Escape','Tab'].includes(e.key)){closeMenu(true);if(e.key==='Escape')e.preventDefault()}
})
window.addEventListener('resize',()=>closeMenu())
window.addEventListener('scroll',()=>{if(popup&&scrollY!==menuScroll)closeMenu()})
content.addEventListener('scroll',e=>{if(popup&&e.target.matches('.panel'))closeMenu()},true)
function dropdown(select){
 const label=el('span')
 const sync=()=>{label.textContent=select.selectedOptions[0]?.text||'暂无应用'}
 const trigger=btn('',null,()=>showMenu(trigger,[...select.options].map(o=>[
  o.text,o.selected?'check':null,()=>{select.value=o.value;sync();select.onchange?.()},o.selected?'active':''
 ])),'dropdown')
 trigger.removeAttribute('title');trigger.removeAttribute('aria-label')
 trigger.setAttribute('aria-haspopup','menu')
 trigger.append(label,icon('chevron'));sync()
 if(!select.options.length)trigger.disabled=true
 return trigger
}
const newItems=[['新建文件','file',()=>create(false)],['新建文件夹','folder',()=>create(true)]]
function fileMenu(item,path,row){
 const edit=kind(item)==='code'&&item.size<=524288
 const entries=[[item.dir?'打开':edit?'编辑':'预览',item.dir?'folder':edit?'edit':'search',()=>view(item,path)],
  ['重命名','rename',()=>renameItem(item,path,row)],['移动','move',()=>moveItem(item,path)]]
 if(!item.dir)entries.push(['下载','down',()=>getFile(item,path)])
 entries.push(null,['新建','plus',newItems],null,['删除','trash',()=>modal('删除'+(item.dir?'空文件夹':'文件'),[path,el('p','dim','此操作无法撤销。')],'确认删除',async()=>{await api('delete',{path,dir:item.dir})}),'danger'])
 return entries
}
function choose(item,row){
 selected=item
 content.querySelector('.chosen')?.classList.remove('chosen')
 row.classList.add('chosen')
}
const lazy=new IntersectionObserver(entries=>{
 for(const e of entries){
  if(!e.isIntersecting)continue
  const n=e.target;lazy.unobserve(n)
  const video=n.dataset.type==='video'
  const m=el(video?'video':'img','thumb')
  if(video){m.muted=true;m.preload='metadata';m.playsInline=true}
  m[video?'onloadeddata':'onload']=()=>{if(n.isConnected)n.replaceChildren(m)}
  if(video&&Number(n.dataset.size)<=4194304){
   mediaURL(n.dataset.path).then(url=>{
    m.onloadeddata=()=>{
     if(n.isConnected){
      const canvas=el('canvas','thumb')
      canvas.width=148;canvas.height=128
      canvas.getContext('2d').drawImage(m,0,0,148,128)
      n.replaceChildren(canvas)
     }
     URL.revokeObjectURL(url)
    }
    m.onerror=()=>URL.revokeObjectURL(url)
    m.preload='auto';m.src=url
   }).catch(()=>{})
  }else m.src=mediaSource(n.dataset.path)+(video?'#t=0.1':'')
 }
})
function fileRow(item){
 const path=dir+'/'+item.name,type=kind(item),grid=mode==='grid'
 const name=btn(item.name,null,()=>{},'name')
 const art=box('file '+type,icon(item.dir?'directory':type))
 if(grid&&['photo','video'].includes(type)){
  art.dataset.path=path;art.dataset.type=type;art.dataset.size=item.size;lazy.observe(art)
 }else if(grid&&!item.dir)art.append(el('b','',item.name.split('.').pop().slice(0,6).toUpperCase()))
 name.replaceChildren(art,el('span','',item.name))
 const more=tool('更多操作','more',()=>{choose(item,row);showMenu(more,fileMenu(item,path,row))},'more')
 more.setAttribute('aria-haspopup','menu')
 const row=grid?box('tile',name,el('small','',item.dir?'文件夹':size(item.size)),more):box('row',name,el('span','dim',types[type]),el('span','dim',item.dir?'—':size(item.size)),more)
 if(selected===item)row.classList.add('chosen')
 const open=()=>view(item,path).catch(e=>toast(e.message))
 name.onclick=e=>{if(e.detail===0)open()}
 row.onclick=()=>choose(item,row)
 row.ondblclick=e=>{if(!more.contains(e.target)&&!row.querySelector('.renaming'))open()}
 row.oncontextmenu=e=>{
  e.preventDefault();if(row.querySelector('.renaming'))return;choose(item,row)
  showMenu(name,fileMenu(item,path,row),e)
 }
 return row
}
const cachedIcons=new Map()
const iconObserver=new IntersectionObserver(entries=>{
 for(const e of entries){
  if(!e.isIntersecting)continue
  const node=e.target,id=node.dataset.id
  iconObserver.unobserve(node)
  if(!cachedIcons.has(id))cachedIcons.set(id,api('icon',{id}).catch(()=>null))
  cachedIcons.get(id).then(blob=>{if(blob&&node.isConnected)node.replaceWith(picture(blob,'logo'))})
 }
})
async function details(a){
 const node=el('dl','facts'),meta={}
 try{
  const raw=await api('read',{path:'/sd/apps/'+a.id+'/app.info'})
  for(const line of (await raw.text()).split(/\r?\n/)){
   const m=line.match(/^\s*(\w+)\s*=\s*(.*)$/)
   if(m)meta[m[1]]=m[2]
  }
 }catch{}
 for(const [k,v] of Object.entries({'应用 ID':a.id,'版本':meta.version||a.version,'作者':meta.author||a.author,'类型':a.kind==='service'?'后台服务':'前台应用','状态':a.running?'运行中':'未运行','安装目录':'/sd/apps/'+a.id,'入口':meta.entry||a.entry,'简介':meta.description_zh_cn||meta.description||a.description,'服务地址':a.route})){
  node.append(el('dt','dim',k),el('dd','',v||'—'))
 }
 modal(a.name,[node],'',null)
}
async function stopApp(a){
 await api('stop',{id:a.id})
 toast('已请求停止 '+a.name)
 setTimeout(load,850)
}
function appCard(a){
 const logo=box('file '+['photo','code','file'][a.id.length%3],a.name.slice(0,1).toUpperCase())
 logo.dataset.id=a.id
 const safe=!['launcher','cubiclink','devtools'].includes(a.id.toLowerCase())&&a.kind!=='launcher'
 if(safe)iconObserver.observe(logo)
 if(a.id==='cubiclink'){const img=el('img','logo');img.src='main.png';logo.replaceChildren(img)}
 const name=el('h3','',a.name)
 const meta=el('small','',a.id+(a.version?' · '+a.version:''))
 name.title=a.name;meta.title=meta.textContent
 const state=el('span','pill'+(a.running?' online':''),a.running?'运行中':'已停止')
 const head=box('apphead',logo,box('appmeta',name,meta),state,tool('应用详情','info',()=>details(a)))
 const card=box('card appcard',head)
 const ops=box('appops'),foot=el('footer')
 if(safe){
  ops.append(btn(a.running?'重启':'启动','play',()=>launch(a.id),'primary'))
  if(a.running)ops.append(a.persistent?el('small','','固件自启'):btn('停止','stop',()=>stopApp(a),'danger'))
  foot.append(tool('打开应用目录','folder',()=>navigate('files','/sd/apps/'+a.id)))
  if(!a.running&&a.kind==='app')foot.append(tool('卸载','trash',()=>modal('卸载 '+a.name,['应用及其数据会移到 /sd 下的备份目录，仍占用存储空间。'],'确认卸载',async()=>{
   const r=await api('uninstall',{id:a.id});return '备份位置 '+r.backup+(r.warning||'')
  }),'danger'))
 }else ops.append(el('small','','受保护'))
 foot.prepend(ops)
 if(a.running&&/^\/[\w./-]+$/.test(a.route||'')&&!a.route.startsWith('//')){
  const link=el('a','service','打开')
  link.title='打开服务页面';link.append(icon('external'))
  link.href='http://'+deviceHost+a.route;link.target='_blank';link.rel='noopener'
  ops.append(link)
  if(onDevice)fetch(a.route,{cache:'no-store'}).then(res=>{if(!res.ok)link.remove();return res.body?.cancel()}).catch(()=>link.remove())
 }
 card.append(foot)
 return card
}
function empty(title,hint,button){
 const node=box('panel empty',el('h2','',title),el('p','dim',hint))
 if(button)node.append(button);return node
}
function appSection(title,apps){
 const section=el('section','appsection')
 const heading=el('h2','',title)
 heading.append(el('span','',apps.length))
 section.append(heading,apps.length?box('cards',...apps.map(appCard)):el('p','dim',query?'没有匹配的'+title:'暂无'+title))
 return section
}
function render(){ closeMenu(); iconObserver.disconnect();lazy.disconnect()
 const list=items.filter(e=>(e.name+' '+(e.id||'')).toLowerCase().includes(query.toLowerCase()))
 list.sort((a,b)=>Number(!!b.dir)-Number(!!a.dir)||(sort==='size'?b.size-a.size:0)||a.name.localeCompare(b.name,'zh'))
 const files=tab==='files'
 content.tabIndex=-1
 if(!files){
  content.oncontextmenu=null
  content.replaceChildren(appSection('设备应用',list.filter(a=>a.kind!=='service')),
                          appSection('设备服务',list.filter(a=>a.kind==='service')))
  return
 }
 const panel=box(mode==='grid'?'panel tiles':'panel')
 if(mode==='list')panel.append(box('row head',...['名称','类型','大小','操作'].map(t=>el('div','',t))))
 panel.append(...list.map(fileRow))
 content.oncontextmenu=e=>{
  if(e.defaultPrevented)return
  e.preventDefault()
  showMenu(content,[['新建','plus',newItems],['上传文件','upload',()=>pick(false)],['刷新','refresh',load]],e)
 }
 content.replaceChildren(list.length?panel:empty(query?'未找到结果':'空文件夹',query?'试试其他关键词':'上传文件或新建文件夹'),el('p','dim count','共 '+list.length+' 项'))
}
async function launch(id){
 await api('launch',{id});toast('启动请求已发送')
 setTimeout(load,650)
}
function debug(data){
 const url='http://'+deviceHost+'/api/system/fs/file?path='+encodeURIComponent('/sd/apps/cubiclink/cubic_self_config.md')
 const intro='请先下载并读取以下文件：'
 const stages=[
  ['【获取阶段】','该 Markdown 文件是本次任务的执行依据。下载或读取失败时，不得直接停止，应继续排查并尝试合理的下载方式，直到成功获取并读取，或确认当前环境确实无法获取。','不得修改目标 URL、伪造或自行生成文件内容。'],
  ['【执行阶段】','成功读取 Markdown 后，严格按照其中内容及步骤执行，不得擅自修改、遗漏或添加操作。','从此阶段开始，如遇错误，立即停止，不得重试、绕过或继续后续步骤，并输出错误步骤、完整错误信息、可能原因及解决建议。','执行完成后汇总结果。涉及 Token、密钥、密码等敏感信息时，必须脱敏展示，禁止泄露。']
 ]
 const prompt=[intro,url,...stages.flat()].join('\n')
 const copyPrompt=tool('复制 AI 提示词','copy',async()=>{
  try{await navigator.clipboard.writeText(prompt)}
  catch{
   const area=el('textarea','copy-buffer')
   area.value=prompt;document.body.append(area);area.select()
   try{if(!document.execCommand('copy'))return show('AI 首次对接提示词',prompt)}
   finally{area.remove()}
  }
  toast('已复制 AI 提示词')
 })
 const link=el('a','guide-url',url)
 link.href=url;link.target='_blank';link.rel='noopener'
 const body=box('guide-body',el('p','',intro),link)
 for(const [heading,...paragraphs] of stages){
  body.append(el('h4','',heading),...paragraphs.map(text=>el('p','',text)))
 }
 const init=box('card connect',box('bar',el('h3','','AI 首次对接提示词'),copyPrompt),body)
 const snippet='local link = assert(loadfile("/sd/apps/cubiclink/cubiclink.lua"))()\nlink.info("开始加载")  -- 普通信息，link.log 为同一函数\nlink.warn("资源不足")  -- 警告\nlink.error("读取失败") -- 错误'
 function show(title,text){
  const area=el('textarea');area.readOnly=true;area.value=text
  const copy=btn('复制',null,async()=>{
   area.select()
   try{await navigator.clipboard.writeText(text)}catch{if(!document.execCommand('copy'))return toast('按 Ctrl+C 复制选中的内容')}
   copy.textContent='已复制'
  },'primary')
  modal(title,[el('small','',title==='公共日志函数'?'在应用中加载 cubiclink.lua，调用以下函数即可输出日志。单条消息编码后不得超过 1024 字节。':''),area,copy],'',null)
 }
 const level=el('select'),source=el('select'),out=el('div','console'),status=el('small')
 level.append(new Option('全部级别',''),...['INFO','WARN','ERROR'].map(l=>new Option(l,l)))
 source.append(new Option('全部应用',''))
 let paused=false,lines=[],epoch=0
 function draw(){
  const shown=lines.filter(m=>(!level.value||m.level===level.value)&&(!source.value||m.source===source.value))
  out.replaceChildren(...shown.map(m=>el('div',['INFO','WARN','ERROR'].includes(m.level)?m.level:'','['+new Date(epoch+m.at*1000).toLocaleTimeString()+'] '+m.level+' · '+m.source+'  '+m.text)))
  if(!shown.length)out.textContent='等待应用输出日志…'
  out.scrollTop=out.scrollHeight
 }
 level.onchange=source.onchange=draw
 const pause=btn('暂停',null,()=>{paused=!paused;pause.textContent=paused?'继续':'暂停'})
 const logtools=box('logtools',dropdown(source),dropdown(level),pause,btn('清空',null,async()=>{await api('clear');lines=[];draw()}),btn('复制',null,()=>show('当前日志',out.innerText)),btn('导出','down',()=>download(new Blob([out.innerText]),'cubic.log')))
 const help=tool('查看公共日志函数用法','info',()=>show('公共日志函数',snippet))
 const right=box('card debug-log',box('bar',el('h3','','日志'),help),out,logtools,status)
 if(data.errorText)right.append(el('p','danger',data.errorText))
 content.replaceChildren(box('debug',init,right))
 async function poll(){
  if(!out.isConnected)return
  if(!paused&&!document.hidden){
   try{
    const result=await api('logs')
    epoch=Date.now()-result.uptime*1000
    const next=Array.isArray(result.items)?result.items:[]
    for(const m of next)if(!Array.from(source.options).some(o=>o.value===m.source))source.append(new Option(m.source,m.source))
    if(!out.textContent||JSON.stringify(next)!==JSON.stringify(lines)){lines=next;draw()}
    status.textContent=result.listening?'已连接 · 最近 '+lines.length+' 条 · 每 2 秒刷新':'未连接日志通道'
   }catch(e){status.textContent=e.message}
  }
  if(out.isConnected)setTimeout(poll,2000)
 }
 poll()
}
async function load(){
 const n=++generation,files=tab==='files'
 closeMenu();content.oncontextmenu=null;selected=null;tools.replaceChildren()
 if(tab==='apps')actions.querySelector('input').disabled=true
 content.replaceChildren(empty('正在读取设备…',''))
 try{
  const data=await api(files?'list':'apps',files?{path:dir}:{})
  if(n!==generation)return
  $('#status').textContent='已连接';$('#status').className='online'
  items=files?data:data.items
  if(tab==='debug')return debug(data)
  if(!files){
   actions.querySelector('input').disabled=false
   actions.querySelector('strong').textContent='已安装 · '+items.length
   return render()
  }
  const search=input('','搜索当前目录')
  search.type='search';search.value=query;search.oninput=()=>{query=search.value;render()}
  const right=box('group',box('search',icon('search'),search))
  const crumbs=box('crumbs')
  dir.slice(1).split('/').forEach((part,i,arr)=>{
   const target='/'+arr.slice(0,i+1).join('/')
   if(i)crumbs.append(' / ')
   crumbs.append(btn(i?part:'SD 卡',i?null:'drive',()=>navigate('files',target)))
  })
  tools.append(crumbs)
  const order=el('select')
  order.append(new Option('按名称','name'),new Option('按大小','size'));order.value=sort
  order.onchange=()=>{sort=order.value;render()}
  const toggle=btn('',null,()=>{
   mode=mode==='grid'?'list':'grid'
   localStorage.setItem('cubic-view',mode)
   updateToggle();render()
  })
  function updateToggle(){
   const grid=mode==='grid'
   toggle.replaceChildren(icon(grid?'list':'grid'),grid?'列表':'图标')
   toggle.title='切换到'+(grid?'列表':'图标')+'视图'
   toggle.setAttribute('aria-label',toggle.title)
  }
  updateToggle()
  const add=btn('新建','plus',()=>showMenu(add,newItems))
  add.setAttribute('aria-haspopup','menu')
  right.classList.add('filetools')
  right.append(dropdown(order),btn('','refresh',load,'reload','刷新'),toggle,add,btn('上传文件','upload',()=>pick(false),'primary'))
  tools.append(right)
  render()
 }catch(e){
  if(n!==generation)return
  $('#status').textContent='读取失败';$('#status').className=''
  content.replaceChildren(empty('暂时无法读取',e.message+' · 请检查设备网络和 Link 服务',btn('重试','refresh',load)))
 }
}
function githubDialog(){
 const command=input('','install ebook')
 const status=el('p','dim','从 clocteck/holocubic-apps 安装前台应用。不会覆盖已有应用，安装期间请保持页面打开。')
 status.setAttribute('role','status')
 modal('GitHub 安装',[el('p','','输入命令，例如 install ebook'),command,status],'执行安装',async()=>{
  command.disabled=$('#cancel').disabled=$('#close').disabled=true
  document.querySelector('#err').textContent=''
  dialog.oncancel=e=>e.preventDefault()
  try{
   return await installGithub(command.value,message=>status.textContent=message)
  }catch(e){
   status.textContent='安装未完成'
   throw e
  }finally{
   command.disabled=$('#cancel').disabled=$('#close').disabled=false
   dialog.oncancel=null
  }
 })
 command.focus()
}
function navigate(next,path='/sd'){
 $('#toast').hidden=true
 tab=next;dir=path;query=''
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab))
 document.title=$('nav .active').textContent+' · CUBIC Link'
 actions.replaceChildren()
 actions.classList.toggle('apptools',tab==='apps')
 if(tab==='apps'){
  const search=input('','搜索应用或服务')
  search.type='search'
  search.oninput=()=>{query=search.value;render()}
  search.disabled=true
  actions.append(el('strong','','已安装'),box('search',icon('search'),search))
 }
 if(tab==='apps')actions.append(btn('重新扫描','refresh',async()=>{await api('scan');cachedIcons.clear();await load()}),btn('文件安装','plus',()=>pick(true),'primary'))
 if(tab==='apps'&&onDevice)actions.append(btn('GitHub 安装','terminal',githubDialog,'primary'))
 return load()
}
document.querySelectorAll('[data-i]').forEach(n=>n.prepend(icon(n.dataset.i)))
document.querySelectorAll('[data-tab]').forEach(n=>n.onclick=()=>navigate(n.dataset.tab))
$('#close').onclick=$('#cancel').onclick=()=>dialog.close()
navigate('files')

