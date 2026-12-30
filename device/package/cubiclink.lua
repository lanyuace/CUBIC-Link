-- Public log client. Does not require a debug build.
local M={}
local function send(level,...)
  if not ipc or not ipc.send then return nil,"ipc unavailable" end
  local ctx=app.current() or {}
  local fields={}
  for i=1,select("#",...) do fields[i]=tostring(select(i,...)) end
  local value={source=ctx.id or (ctx.entry or ""):match("/apps/([^/]+)") or "?",level=level,text=table.concat(fields," ")}
  local ok,data=pcall((json or sjson).encode,value)
  if not ok then return nil,data end
  if #data>1024 then return nil,"log exceeds 1024 bytes" end
  return ipc.send("cubiclink-log","log",data)
end
function M.info(...) return send("INFO",...) end
function M.warn(...) return send("WARN",...) end
function M.error(...) return send("ERROR",...) end
M.log=M.info
return M
