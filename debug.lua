-- Prepended only to a temporary deployment copy of the foreground entry.
do
  local original = print
  local loader=loadfile("/sd/apps/cubiclink/cubiclink.lua")
  if loader then
    local link=loader()
    print=function(...)
      original(...)
      pcall(link.info,...)
    end
  end
  if ipc and ipc.listen then
    local ctx=app.current() or {}
    local id=ctx.id or (ctx.entry or ""):match("/apps/([^/]+)")
    ipc.listen("cubiclink-debug",function(topic,n)
        if topic=="stop" and n==id then
          local ok,err=app.exit()
          if not ok then print("exit failed",err) end
          return
        end
        if not ram then return end
        if topic~="capture" or #n~=16 or not n:match("^%x+$") then return end
        local shot
        local ok,err=pcall(function()
          shot=assert(lv_snapshot_take(lv_scr_act()))
          assert(lv_snapshot_save_to_png(shot,"/sd/apps/cubiclink/frame.png"))
        end)
        if shot then pcall(lv_snapshot_free,shot) end
        ram.set("cubiclink.result",n..(ok and "ok" or tostring(err)))
    end)
  end
end
