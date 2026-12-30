async function installGithub(command,report){
 const match=/^install\s+(?:github:clocteck\/holocubic-apps\/)?([\w-][\w.-]*)$/.exec(command.trim())
 if(!match)throw Error('命令格式为 install ebook')
 const id=match[1]
 if(/^(launcher|cubiclink|devtools)$/i.test(id))throw Error('受保护的应用')
 const dest=validPath('/sd/apps/'+id,true)
 await vacant(dest)
 const repo='clocteck/holocubic-apps'
 async function get(url){
  const response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(45000)})
  if(!response.ok)throw Error('GitHub HTTP '+response.status+'，请检查网络或稍后重试')
  return response
 }
 report('正在获取 GitHub 文件清单')
 const apiRoot='https://api.github.com/repos/'+repo
 const {sha}=await (await get(apiRoot+'/commits/main')).json()
 if(!/^[a-f0-9]{40}$/.test(sha))throw Error('无效的提交编号')
 const tree=await (await get(apiRoot+'/git/trees/'+sha+'?recursive=1')).json()
 if(tree.truncated)throw Error('GitHub 文件清单不完整')
 const prefix=id+'/package/', seen=new Set(), files=new Map()
 let total=0
 for(const item of tree.tree){
  if(!item.path.startsWith(prefix))continue
  const name=item.path.slice(prefix.length)
  validPath(dest+'/'+name,true)
  if(seen.has(name.toLowerCase()))throw Error('文件重名 '+name)
  seen.add(name.toLowerCase())
  if(item.type==='tree')continue
  if(item.type!=='blob'||!/^100(644|755)$/.test(item.mode))throw Error('不支持链接文件 '+name)
  total+=item.size
  if(total>64*1024*1024||files.size>=2000)throw Error('应用超过 64 MiB 或 2000 个文件')
  files.set(name,item)
 }
 if(!files.has('app.info'))throw Error('未找到 '+prefix+'app.info，请检查应用 ID 和大小写')
 // Download before touching the SD card. Local HTTP pages may lack Web Crypto.
 const data=new Map()
 for(const [name,item] of files){
  report('下载 '+(data.size+1)+'/'+files.size+' · '+name)
  const url='https://raw.githubusercontent.com/'+repo+'/'+sha+'/'+item.path.split('/').map(encodeURIComponent).join('/')
  const bytes=new Uint8Array(await (await get(url)).arrayBuffer())
  if(bytes.length!==item.size||new TextDecoder().decode(bytes.subarray(0,42)).startsWith('version https://git-lfs.github.com/spec/v1'))
   throw Error('文件不完整或为 LFS 指针 '+name)
  data.set(name,bytes)
 }
 return await installFiles(dest,data,report)+' · '+sha.slice(0,7)
}

async function installFiles(dest,data,report,debug=false){
 const info=Object.fromEntries(Array.from(new TextDecoder().decode(data.get('app.info')).matchAll(/^[ \t]*(\w+)[ \t]*=([^\r\n]*)/gm),m=>[m[1],m[2].trim()]))
 if(!info.name||(info.kind??'app')!=='app'||!data.get(info.entry??'main.lua')?.length)
  throw Error('仅支持名称和入口有效的前台应用')
 if(debug){
  const entry=info.entry??'main.lua'
  const bytes=data.get(entry)
  const source=bytes[0]===239&&bytes[1]===187&&bytes[2]===191?bytes.subarray(3):bytes
  const helper=await nativeFS('file',{path:'/sd/apps/cubiclink/debug.lua'})
  if(!helper.size)throw Error('缺少调试脚本 debug.lua')
  const prefix=new Uint8Array(await helper.arrayBuffer())
  if(!prefix.every((b,i)=>source[i]===b)){
   data.set(entry,new Uint8Array(await new Blob([prefix,'\n',source]).arrayBuffer()))
  }
 }
 const stage='/sd/link-stage-'+crypto.getRandomValues(new Uint32Array(2)).join('-')
 await direct('mkdir',{path:stage})
 try{
  const dirs=new Set()
  let i=0
  for(const [name,bytes] of data){
   report('写入并校验 '+(++i)+'/'+data.size+' · '+name)
   let dir=stage
   for(const part of name.split('/').slice(0,-1)){
    dir+='/'+part
    if(!dirs.has(dir)){await direct('mkdir',{path:dir});dirs.add(dir)}
   }
   const path=stage+'/'+name
   await nativeFS('upload',{path},'PUT',bytes)
   const read=new Uint8Array(await (await direct('read',{path})).arrayBuffer())
   if(read.length!==bytes.length||read.some((b,j)=>b!==bytes[j]))throw Error('读回校验失败 '+name)
  }
  await direct('rename',{path:stage,to:dest})
 }catch(e){throw Error(e.message+'，请检查暂存目录 '+stage)}
 try{await deviceRPC('scan')}catch{return '已写入 '+dest+'，请手动重新扫描'}
 return '已安装 '+info.name+' · '+data.size+' 个文件'
}

const onDevice=document.querySelector('meta[name=token]').content==='__TOKEN__'
if(onDevice)document.querySelector('.device small').textContent=location.hostname

const crcTable=Uint32Array.from({length:256},(_,v)=>{
 for(let i=0;i<8;i++)v=(v>>>1)^((v&1)?0xedb88320:0)
 return v
})

async function unpackEntry(bytes,method,size,crc){
 const out=new Uint8Array(size)
 let length=0,sum=0xffffffff
 const add=chunk=>{
  if(length+chunk.length>size)throw Error('ZIP 文件大小异常')
  out.set(chunk,length);length+=chunk.length
  for(const b of chunk)sum=crcTable[(sum^b)&255]^(sum>>>8)
 }
 if(method===0)add(bytes)
 else{
  let inflate
  try{inflate=new DecompressionStream('deflate-raw')}
  catch{throw Error('请使用支持 ZIP 解压的新版浏览器')}
  const reader=new Blob([bytes]).stream().pipeThrough(inflate).getReader()
  try{
   while(true){
    const {done,value}=await reader.read()
    if(done)break
    add(value)
   }
  }finally{await reader.cancel().catch(()=>{})}
 }
 if(length!==size||(~sum>>>0)!==crc)throw Error('ZIP 文件校验失败')
 return out
}

async function installZip(file,id,report,debug=false){
 if(!/^[\w-][\w.-]*$/.test(id)||/^(launcher|cubiclink|devtools)$/i.test(id))throw Error('应用 ID 无效或受保护')
 const dest=validPath('/sd/apps/'+id,true),limit=64*1024*1024
 if(file.size>limit)throw Error('压缩包超过 64 MiB')
 report('正在检查 ZIP')
 const buf=await file.arrayBuffer(),view=new DataView(buf)
 const u16=i=>view.getUint16(i,true),u32=i=>view.getUint32(i,true)
 // Read the ZIP central directory first to bound output before inflating.
 let end=file.size-22
 while(end>=Math.max(0,file.size-65557)){
  if(u32(end)===0x06054b50&&end+22+u16(end+20)===file.size)break
  end--
 }
 if(end<Math.max(0,file.size-65557)||u32(end+4)||u16(end+8)!==u16(end+10))throw Error('请选择完整的单卷 ZIP')
 const start=u32(end+16),entries=[],seen=new Set(),decoder=new TextDecoder('utf-8',{fatal:true})
 let p=start,total=0
 if(start+u32(end+12)!==end)throw Error('ZIP 目录无效或不支持 ZIP64')
 for(let i=0;i<u16(end+10);i++){
  if(p+46>end||u32(p)!==0x02014b50)throw Error('ZIP 目录损坏')
  const n=u16(p+28),next=p+46+n+u16(p+30)+u16(p+32)
  if(next>end||!n||u16(p+8)&1||(u16(p+40)&0xf000)===0xa000)throw Error('ZIP 条目无效、加密或包含链接')
  const name=decoder.decode(new Uint8Array(buf,p+46,n))
  const method=u16(p+10),size=u32(p+24),packed=u32(p+20),crc=u32(p+16),local=u32(p+42)
  p=next
  validPath(dest+'/'+name.replace(/\/$/,''),true)
  if(name.endsWith('/'))continue
  if(![0,8].includes(method))throw Error('仅支持存储或 Deflate 压缩的 ZIP')
  total+=size
  if(total>limit||entries.length>=2000)throw Error('解压后超过 64 MiB 或 2000 个文件')
  if(seen.has(name.toLowerCase()))throw Error('ZIP 文件重名 '+name)
  seen.add(name.toLowerCase())
  if(local+30>start||u32(local)!==0x04034b50||u16(local+8)!==method)throw Error('ZIP 文件头损坏')
  const offset=local+30+u16(local+26)+u16(local+28)
  if(offset+packed>start)throw Error('ZIP 数据不完整')
  entries.push({name,method,size,crc,offset,packed})
 }
 const roots=entries.filter(e=>e.name.split('/').pop()==='app.info')
 if(roots.length!==1)throw Error('请选择仅含一个 app.info 的应用包')
 const prefix=roots[0].name.slice(0,-8),data=new Map()
 await vacant(dest)
 for(const {name,method,size,crc,offset,packed} of entries){
  if(!name.startsWith(prefix))continue
  const path=name.slice(prefix.length)
  report('解压并校验 '+path)
  data.set(path,await unpackEntry(new Uint8Array(buf,offset,packed),method,size,crc))
 }
 return installFiles(dest,data,report,debug)
}
function validPath(p,write=false){
 const parts=p.split('/')
 if(parts[0]!==''||parts[1]!=='sd'||parts.slice(2).some(s=>!s||s.trim()!==s||s.endsWith('.')||/[\\:*?"<>|\x00-\x1f]/.test(s)))throw Error('无效的 SD 路径')
 if(/^\/sd\/apps\/cubiclink(?:\/|$)/i.test(p)||write&&/^\/sd(?:\/apps)?$/i.test(p))throw Error('受保护的目录')
 return p
}
async function nativeFS(op,params,method='GET',body){
 const q=Object.entries(params).map(([k,v])=>k+'='+encodeURIComponent(v)).join('&')
 const response=await fetch('/api/system/fs/'+op+'?'+q,{method,body,cache:'no-store'})
 if(!response.ok)throw Error('设备文件请求失败 HTTP '+response.status)
 if(op==='file')return response.blob()
 const result=await response.json()
 if(result.ok===false||result.error)throw Error(result.error||'设备拒绝操作')
 return result
}
async function deviceRPC(op,params={},signal){
 const res=await fetch('/cubic-link/v1',{signal,method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,...params})})
 if(!res.ok)throw Error('Link 服务 HTTP '+res.status)
 const result=await res.json()
 if(result.error){

  throw Error(result.error)
 }
 if(op==='apps'&&!Array.isArray(result.items))result.items=[]
 return result
}
async function vacant(p){
 validPath(p,true)
 const i=p.lastIndexOf('/')
 const entries=await direct('list',{path:p.slice(0,i)})
 if(entries.some(e=>e.name.toLowerCase()===p.slice(i+1).toLowerCase()))throw Error('目标已存在')
}
async function direct(op,q){
 const path=q.path
 if(op==='list'){
  const result=await nativeFS('list',{path:validPath(path)})
  return result.entries.map(e=>({name:e.name,dir:e.is_dir,size:e.size}))
 }
 if(op==='read')return nativeFS('file',{path:validPath(path)})
 if(['apps','scan','logs','clear'].includes(op))return deviceRPC(op)
 if(op==='capture'){
  const nonce=Array.from(crypto.getRandomValues(new Uint8Array(8)),v=>v.toString(16).padStart(2,'0')).join('')
  const signal=AbortSignal.timeout(10000)
  await deviceRPC('capture',{nonce},signal)
  for(let i=0;i<20;i++){
   await new Promise(resolve=>setTimeout(resolve,250))
   const status=(await deviceRPC('result',{},signal)).result
   if(status.startsWith(nonce)){
    if(status.slice(16)!=='ok')throw Error(status.slice(16))
    const frame=await fetch('/cubic-link/v1/screenshot?nonce='+nonce,{cache:'no-store',signal})
    if(!frame.ok)throw Error('截图读取失败 HTTP '+frame.status)
    return frame.blob()
   }
  }
  throw Error('截图超时')
 }
 if(['launch','stop','icon','uninstall'].includes(op)){
  const id=q.id
  if(!/^[\w-][\w.-]*$/.test(id)||/^(launcher|cubiclink|devtools)$/i.test(id))throw Error('受保护的应用')
  if(op==='launch'||op==='stop')return deviceRPC(op,{id})
  if(op==='icon')return nativeFS('file',{path:'/sd/apps/'+id+'/main.png'})
  const item=(await deviceRPC('apps')).items.find(a=>a.id===id)
  if(!item||item.running||item.kind!=='app')throw Error('只能卸载已停止的前台应用')
  const backup='/sd/link-backup-'+id+'-'+Date.now()
  await direct('rename',{path:'/sd/apps/'+id,to:backup})
  try{await deviceRPC('scan')}catch{return {backup,warning:'，请手动重扫'}}
  return {backup}
 }
 validPath(path,true)
 if(op==='rename'){
  await vacant(q.to)
  return nativeFS('rename',{from:path,to:q.to},'POST')
 }
 if(op==='delete')return nativeFS(q.dir?'rmdir':'remove',{path},'DELETE')
 if(op==='mkdir'){await vacant(path);return nativeFS('mkdir',{path},'POST')}
 if(op==='write'){
  if(!q.overwrite)await vacant(path)
  const data=Uint8Array.from(atob(q.data),c=>c.charCodeAt(0))
  const result=await nativeFS('upload',{path},'PUT',data)
  const entry=result.entry||(await nativeFS('stat',{path})).entry
  if(Number(entry.size)!==data.length)throw Error('写入大小不符')
  return result
 }
 throw Error('请在电脑端使用此功能')
}
