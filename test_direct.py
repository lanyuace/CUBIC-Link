"""Offline regression test using the project's Lua 5.4 test runtime."""
import json
import sys
from pathlib import Path

sys.path.insert(0, ".codex/deps")
from lupa.lua54 import LuaRuntime

package = Path(__file__).parent / "device/package"
assert len(json.loads((package/"openapi.json").read_bytes())["paths"]) == 10
lua = LuaRuntime()
lua.execute("""
handlers={}
httpd={GET=1,POST=2,start=function()end,
 dynamic=function(m,path,h) handlers[path]=h end,
 unregister=function(m,path) handlers[path]=nil end}
app={route_base=function() return "/link" end,list=function()return apps end,
 rescan=function()return true end,last_error=function()return "" end}
json={decode=function()return request end,encode=function(t)return t end}
ram={get=function()return "0123456789abcdefok" end}
file={getcontents=function(p)
 if p:match("app.info$") then return meta end
 return "data"
end,stat=function(p)if not p:find("backup") then return {size=20} end end,
listdir=function()return listing end,
rename=function(a,b) moves[#moves+1]={a,b};return #moves~=fail end}
""")
lua.execute((package/"main.lua").read_bytes())
lua.execute("""
local base="/cubic-link/v1"
for _,suffix in ipairs({"/docs","/openapi.json","/skill"}) do
 assert(handlers[base..suffix]().body=="data")
end
local shot=handlers[base.."/screenshot"]
assert(shot({query="nonce=0123456789abcdef"}).type=="image/png")
assert(shot({query="nonce=0123456789abcdee"}).status=="409 Conflict")
local function run(id,replace)
 moves={}
 request={id=id,token="0123456789abcdef",replace=replace}
 return handlers[base.."/deploy"]({getbody=function()end}).body
end
apps={}
listing={}
meta="name = demo"
assert(run("demo").path=="/sd/apps/demo" and #moves==1)
for _,name in ipairs({"..","../a","DEVTOOLS","launcher","CubicLink","foo."}) do
 assert(run(name).error and #moves==0)
end
meta="name = demo\\nentry = ../main.lua"
assert(run("demo").error and #moves==0)
meta="name = demo"
listing={{name="demo",is_dir=true}}
apps={{id="demo",source="sd",running=true}}
assert(run("demo",true).error and #moves==0)
apps[1].running=false
assert(run("demo").error and #moves==0)
assert(run("demo",true).backup and #moves==2)
fail=2
assert(run("demo",true).error and #moves==3 and moves[3][1]==moves[1][2])
CUBIC_LINK.stop()
assert(not next(handlers))
""")
print("Direct API regression tests passed")
