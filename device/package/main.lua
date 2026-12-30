local codec = json or sjson
local route = "/cubic-link/v1"
local old = rawget(_G, "CUBIC_LINK")
if old then old.stop() end
local S = {routes={}}
_G.CUBIC_LINK = S
function S.stop()
  if S.closed then return end
  S.closed = true
  if S.listening then pcall(ipc.listen,"cubiclink-log",nil) end
  for _,r in ipairs(S.routes) do pcall(httpd.unregister,r[1],r[2]) end
  if _G.CUBIC_LINK == S then _G.CUBIC_LINK = nil end
end
S.shutdown = S.stop

local base = assert(app.route_base()):gsub("/+$","") .. "/"
local root = "/sd/apps/cubiclink/" -- fixed installation ID shared with CLI and debugger
local function bind(method,url,fn)
  local err=httpd.dynamic(method,url,fn)
  if err then error(err) end
  S.routes[#S.routes+1]={method,url}
end
local function page(name,mime,url)
  bind(httpd.GET,url or base..(name=="index.html" and "" or name),function()
    local body=file.getcontents(root..name)
    if not body then return {status="404 Not Found",type="text/plain",body="Missing "..name} end
    return {status="200 OK",type=mime,body=body,headers={
      ["cache-control"]="no-store",["x-frame-options"]="SAMEORIGIN"}}
  end)
end

local messages,seq={},0
local function receive(topic,payload)
  if topic~="log" or type(payload)~="string" or #payload>1024 then return end
  local ok,m=pcall(codec.decode,payload)
  if not ok or type(m)~="table" or type(m.text)~="string" then return end
  seq=seq+1
  messages[#messages+1]={seq=seq,at=tmr.time(),source=tostring(m.source or "?"),
    level=tostring(m.level or "INFO"),text=m.text}
  if #messages>48 then table.remove(messages,1) end
end

local function inventory()
  local items,seen={},{}
  local function add(a,service)
    if not a.id or seen[a.id] or (not service and a.source~="sd") then return end
    seen[a.id]=true
    local kind=service and "service" or a.kind or "app"
    local url=a.route_base or a.webui_path or ""
    if a.id=="cubiclink" then url=base end
    if type(url)~="string" or url:sub(1,1)~="/" or a.has_webui==false then url="" end
    if url~="" then url=url:gsub("/+$","").."/" end
    items[#items+1]={id=a.id,name=a.name or a.id,kind=kind,
      version=a.version or "",running=not not a.running,author=a.author or "",
      description=a.description or "",entry=a.entry or "",route=url,
      persistent=not not a.autostart_service}
  end
  if app.services then
    for _,a in ipairs(app.services() or {}) do add(a,true) end
  end
  for _,a in ipairs(app.list({icons=false})) do add(a,false) end
  -- Some firmware versions only report live service instances.
  if file.listdir then
    for _,e in ipairs(file.listdir("/sd/apps") or {}) do
      if e.is_dir and not seen[e.name] and e.name:match("^[%w_%-][%w%.%-%_]*$") then
        local meta=file.getcontents("/sd/apps/"..e.name.."/app.info")
        if meta then
          local a={id=e.name}
          for line in meta:gmatch("[^\r\n]+") do
            local key,value=line:match("^%s*([%w_]+)%s*=%s*(.-)%s*$")
            if key=="kind" or key=="name" or key=="version" or key=="author"
              or key=="entry" or key=="description" then a[key]=value end
          end
          if a.kind=="service" then add(a,true) end
        end
      end
    end
  end
  return items
end

local function manage(q)
  for _,a in ipairs(inventory()) do
    if a.id==q.id and a.kind~="launcher" and a.id~="cubiclink" and a.id~="devtools" then
      if a.kind=="service" then
        if q.op=="stop" then
          assert(not a.persistent,"自启服务停止后会被固件重新启动")
          assert(app.stop_service(a.id))
        else assert(app.start_service(a.id)) end
      elseif q.op=="stop" then
        assert(a.running,"应用未运行")
        local ok=ipc and ipc.send("cubiclink-debug","stop",a.id)
        assert(ok,"此固件需在设备按 HOME 退出普通应用，调试部署支持远程停止")
      else assert(app.launch(a.id)) end
      return {accepted=true}
    end
  end
  error("未知或受保护的应用")
end

local function readRequest(req)
  local body = ""
  while true do
    local part = req.getbody()
    if not part or #part == 0 then break end
    assert(#part + #body <= 2048, "body too large")
    body = body .. part
  end
  return codec.decode(body)
end

local function handle(req)
  local q = readRequest(req)
  if q.op == "list" then
    local p = q.path
    assert((p == "/sd" or p:sub(1,4) == "/sd/") and not (p.."/"):find("/%.%./")
      and not p:find("[\\%c:]"), "invalid path")
    local items = {}
    for _,e in ipairs(assert(file.listdir(p))) do
      items[#items+1] = {name=e.name,size=e.size or 0,dir=not not e.is_dir}
    end
    return {items=items}
  elseif q.op=="apps" then
    return {items=inventory(),errorText=app.last_error() or ""}
  elseif q.op=="logs" then
    return {version="0.3.0",items=messages,uptime=tmr.time(),listening=not not S.listening}
  elseif q.op=="clear" then
    messages={}
  elseif q.op=="scan" then
    assert(app.rescan())
  elseif q.op=="launch" or q.op=="stop" then
    return manage(q)
  elseif q.op=="capture" then
    assert(q.nonce:match("^%x+$") and #q.nonce==16)
    assert(ipc.send("cubiclink-debug","capture",q.nonce))
  elseif q.op=="result" then
    return {result=ram.get("cubiclink.result") or ""}
  else error("unknown action") end
  return {accepted=true}
end

local function deploy(req)
  local q=readRequest(req)
  local id=q.id
  assert(type(id)=="string" and #id<=80 and id:match("^[%w_%-][%w_%.%-]*$")
    and id:sub(-1)~=".","invalid id")
  local key=id:lower()
  assert(key~="launcher" and key~="devtools" and key~="cubiclink","protected id")
  assert(q.replace==nil or type(q.replace)=="boolean","invalid replace")
  assert(type(q.token)=="string" and #q.token==16 and q.token:match("^%x+$"),"invalid token")
  local stage="/sd/link-stage-"..q.token
  local dest="/sd/apps/"..id
  local meta=stage.."/app.info"
  assert(assert(file.stat(meta),"missing app.info").size<=8192,"app.info too large")
  local info={}
  for line in file.getcontents(meta):gsub("^\239\187\191",""):gmatch("[^\r\n]+") do
    local k,v=line:match("^%s*([%w_]+)%s*=%s*(.-)%s*$")
    if k then
      assert(not info[k],"duplicate metadata")
      info[k]=v
    end
  end
  local entry=info.entry or "main.lua"
  assert(info.name and info.name~="" and (not info.kind or info.kind=="app" or info.kind=="service"),"invalid metadata")
  assert(entry:match("^[%w_%.%-/]+%.lua$") and entry:sub(1,1)~="/" and
    not entry:find("//") and not entry:find("%./"),"invalid entry")
  local stat=file.stat(stage.."/"..entry)
  assert(stat and not stat.is_dir and stat.size>0,"missing entry")
  local backup
  for _,e in ipairs(assert(file.listdir("/sd/apps"))) do
    if e.name:lower()==key then
      assert(q.replace and e.name==id and e.is_dir,"destination exists")
      backup="/sd/link-backup-"..id.."-"..q.token
    end
  end
  local stopped=false
  for _,a in ipairs(inventory()) do
    if a.id:lower()==key then
      assert(backup and a.id==id and a.kind=="app" and not a.running and
        (info.kind or "app")=="app","only stopped foreground apps can be replaced")
      stopped=true
    end
  end
  if backup then
    assert(stopped and not file.stat(backup),"cannot back up")
    assert(file.rename(dest,backup),"backup failed")
  end
  local ok,moved=pcall(file.rename,stage,dest)
  if not ok or not moved then
    if backup then
      local restored,done=pcall(file.rename,backup,dest)
      assert(restored and done,"restore failed: "..backup)
    end
    error("deploy failed: "..stage)
  end
  local scanned,done=pcall(app.rescan)
  local result={path=dest,backup=backup}
  if not scanned or not done then result.warning="rescan required" end
  return result
end

local ok,err = pcall(function()
  httpd.start({webroot="/sd",auto_index=httpd.INDEX_NONE,max_handlers=256})
  if ipc and ipc.listen then S.listening=ipc.listen("cubiclink-log",receive) end
  page("ui.css","text/css")
  page("device.js","application/javascript")
  page("ui.js","application/javascript")
  page("main.png","image/png")
  page("index.html","text/html; charset=utf-8")
  page("skill.md","text/plain; charset=utf-8",route.."/skill")
  page("api.md","text/plain; charset=utf-8",route.."/docs")
  page("openapi.json","application/json",route.."/openapi.json")
  bind(httpd.GET,route.."/screenshot",function(req)
    local query=req.query or ""
    local nonce=type(query)=="table" and query.nonce or tostring(query):match("^%??nonce=(%x+)$")
    if type(nonce)~="string" or #nonce~=16 or not nonce:match("^%x+$") or
       not ram or ram.get("cubiclink.result")~=nonce.."ok" then
      return {status="409 Conflict",type="text/plain",body="frame not ready or expired"}
    end
    local png=file.getcontents(root.."frame.png")
    if not png then return {status="404 Not Found",type="text/plain",body="missing frame"} end
    return {status="200 OK",type="image/png",body=png,headers={["cache-control"]="no-store"}}
  end)
  bind(httpd.POST,route.."/deploy",function(req)
    local success,result=pcall(deploy,req)
    return {status=success and "200 OK" or "400 Bad Request",type="application/json",
      body=codec.encode(success and result or {error=tostring(result)})}
  end)
  bind(httpd.POST, route, function(req)
    local success,result=pcall(handle,req)
    if not success then result={error=tostring(result)} end
    return {status="200 OK",type="application/json",body=codec.encode(result)}
  end)

end)
if not ok then S.stop() error(err) end

