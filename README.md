# CUBIC Link

**在浏览器里管理 ClocTeck HoloCubic 的 SD 卡、安装应用、查看运行日志。**

CUBIC Link 是运行在设备上的 Lua 后台服务。电脑或手机连入同一局域网后，用浏览器打开设备页面就能操作，无需在电脑上安装客户端。开发者还可以用 HTTP API 查询设备状态、部署应用，或让能访问局域网的 AI 开发工具读取设备提供的开发资料。

[下载源码 ZIP](https://github.com/lanyuace/CUBIC-Link/archive/refs/heads/main.zip) · [首次安装](#首次安装) · [使用指南](#使用指南) · [开发调试](#开发调试) · [HTTP API](#http-api) · [常见问题](#常见问题)

> [!WARNING]
> **仅在可信局域网使用。** 设备的 HTTP 接口没有身份验证，能访问设备的人可能读写 SD 卡、安装或启动应用。不要将端口转发到公网，也不要在日志中输出密码、密钥或个人数据。

## 项目概览

| 你想做什么 | 从哪里开始 |
| --- | --- |
| 上传图片、整理目录、修改 Lua 或配置文件 | **文件管理**，可直接预览媒体和编辑文本 |
| 安装 ZIP、从 GitHub 获取应用、启动或卸载应用 | **应用管理**，可搜索已安装的应用并查看运行状态 |
| 排查应用报错、导出日志、让 AI 了解设备环境 | **开发调试**，可按应用和日志级别筛选 |
| 用脚本批量查询状态、部署或截图 | **HTTP API**，设备提供接口说明和 OpenAPI 描述 |

本文对应 **0.3.0**。基础功能需要设备固件支持 SD 卡应用、Lua 后台服务、WebUI 和系统文件接口。日志依赖 IPC，前台截图还需要固件支持 RAM 消息、LVGL 快照和 PNG 导出。建议使用新版浏览器。

## 首次安装

### 1. 准备设备和文件

先确认设备已联网，在设备网络设置或路由器的已连接设备列表中找到它的局域网 IP。准备一张可写的 SD 卡，或使用已有的设备文件管理工具。

下载并解压 [仓库 ZIP](https://github.com/lanyuace/CUBIC-Link/archive/refs/heads/main.zip)，打开 [device/package](device/package)。**CUBIC Link 是后台服务，不能用网页里的「文件安装」来安装自身。** 仓库 ZIP 也不是前台应用安装包。

### 2. 复制到固定目录

在 SD 卡根目录下创建 `apps/cubiclink/`，把 `device/package/` **里面的全部文件**复制进去。通过设备文件工具操作时，对应路径为 `/sd/apps/cubiclink/`。使用读卡器时，先关闭设备再取卡，复制完安全弹出并装回。

复制后检查目录层级。以下仅列出部分文件，其他文件也要保留。

```text
SD 卡根目录/
└── apps/
    └── cubiclink/
        ├── app.info
        ├── main.lua
        ├── index.html
        ├── device.js
        ├── ui.js
        ├── ui.css
        └── cubic-app.zip
```

- 正确路径为 `/sd/apps/cubiclink/app.info`。如果中间多了一层 `package/`，请把里面的文件移上一层。
- 目录名固定为小写 `cubiclink`。服务会从这个路径读取网页、文档和调试脚本。
- `cubic-app.zip` 是随服务提供的开发资料包，放在设备上时保持压缩状态。

### 3. 启动并验证

1. 在设备上重新扫描应用，在系统服务管理页找到 **CUBIC Link**。如果尚未运行，启动它。
2. 从服务页打开 Web 界面，或在浏览器地址栏输入 `http://设备IP/apps/cubiclink/index.html`。将 `设备IP` 换成实际地址，例如 `http://192.0.2.10/apps/cubiclink/index.html` 中的 IP 仅作示例。
3. 进入 **应用管理**，确认能加载应用列表。再打开 **开发调试**，看到日志区显示「已连接」即表示日志通道正常。没有应用输出时，日志可以为空。

仓库中的 [app.info](device/package/app.info) 默认设置为 `autostart_service = true`。需要手动启动时，可在安装前改为 `false`。如果只改了网页文件，刷新浏览器即可。修改服务入口后需要重启服务，重新扫描只会更新应用列表。

## 使用指南

### 管理文件和编辑代码

在 **文件管理** 中打开目标目录。单击选中文件，双击打开，或使用条目菜单。桌面浏览器也可以右键打开操作菜单。

- **整理文件**：用「新建」创建文件或文件夹，用「上传文件」把本地文件发送到当前目录。条目菜单支持重命名、移动、下载单个文件和删除。
- **预览资源**：双击图片、音频或视频即可预览。能否播放取决于浏览器支持的编码格式。
- **编辑文本**：打开不超过 512 KiB 的受支持文本文件，例如 `.lua`、`.json`、`.md`。可同时打开多个文件，用 `Ctrl+S` 保存当前文件，`Ctrl+Shift+S` 全部保存，`Ctrl+F` 查找，`Ctrl+H` 替换，`Ctrl+G` 跳转行。

例如，修改应用界面文字时，先下载原文件备份，再打开 `/sd/apps/应用ID/main.lua`（入口以该应用的 `app.info` 为准）。保存后退出并重新启动目标应用，检查设备画面和日志。保存会直接写入 SD 卡。

### 从本地 ZIP 安装前台应用

1. 进入 **应用管理 → 文件安装**，选择可信的 ZIP。包内应只有一个 `app.info`，其所在目录应包含清单指定的入口文件，默认是 `main.lua`。
2. 填写应用 ID，例如 `demo_clock`。它决定安装目录 `/sd/apps/demo_clock/`。建议用英文字母、数字和下划线。已有同名目录时安装会停止。
3. 普通使用保持「调试部署」未勾选。点击「安装」，等待完成，期间保持页面打开。
4. 在应用列表中搜索新应用并点击「启动」。列表没有更新时，点击「重新扫描」。

支持普通单卷 ZIP，压缩方式为存储或 Deflate。压缩包和解压后的文件总量各不得超过 64 MiB，最多 2,000 个文件。不支持加密包、符号链接、分卷包或 ZIP64。

### 从 GitHub 安装前台应用

进入 **应用管理 → GitHub 安装**，输入命令并点击「执行安装」。例如安装 ID 为 `ebook` 的应用：

```text
install ebook
```

此入口从 [clocteck/holocubic-apps](https://github.com/clocteck/holocubic-apps) 获取前台应用。请按仓库中的实际目录名填写 ID，注意大小写。浏览器需要能访问 GitHub 和设备。与本地 ZIP 安装一样，此操作不会覆盖已有应用。

### 启动、停止和卸载

- 在应用卡片上查看状态，按可用按钮启动、重启或停止。运行中的服务如果提供可访问的页面，可点击「打开」。
- 普通前台应用无法远程停止时，在设备上按 **HOME** 退出。固件自启服务由固件管理，受保护的应用不会提供常规操作按钮。
- 卸载仅适用于已停止且未受保护的前台应用。卸载会把应用和数据移动到 `/sd/link-backup-应用ID-时间戳`，**仍占用 SD 卡空间**。记录提示中的备份位置，确认不再需要数据后再清理。

## 开发调试

### 在网页查看 Lua 日志

打开 **开发调试 → 日志**，按应用或 `INFO`、`WARN`、`ERROR` 级别筛选。页面可见且未暂停时，每 2 秒刷新一次。服务在内存中保留最近 48 条日志，重启后清空。排查问题时可以暂停刷新，再复制当前内容或导出 `cubic.log`。

普通应用和后台服务都可以加载 [公共日志模块](device/package/cubiclink.lua)。例如，在应用初始化时加入以下代码，启动应用后检查网页是否收到消息。

```lua
local loader = loadfile("/sd/apps/cubiclink/cubiclink.lua")
local link = loader and loader()
if link then
  local ok, err = link.info("应用已启动", "page", 1)
  if not ok then print("日志发送失败", err) end
end
```

还可调用 `link.warn(...)`、`link.error(...)`。单条消息编码后不能超过 1,024 字节。避免在每帧渲染时写日志。

### 调试前台应用

在「文件安装」中勾选 **调试部署**，安装器会把 [调试脚本](device/package/debug.lua) 加到设备端入口副本的开头，原 ZIP 保持不变。启动这个副本后，`print` 输出会转发到日志页，还可通过 HTTP 接口请求截图或远程退出。

建议给调试副本使用单独的应用 ID，例如 `demo_clock_debug`。发布时使用未注入调试脚本的原始包。截图的请求顺序、超时和取图方法见 [HTTP 直连指南](device/package/api.md#截图)。

### 让 AI 开发工具接入设备

1. 在 **开发调试 → AI 首次对接提示词** 点击复制按钮，检查提示词中的地址是否指向自己的设备。
2. 将提示词交给可信、能访问该局域网并能读取本地文件的开发工具。仅运行在云端的工具通常无法直接访问局域网地址。
3. 按 [首次接入指南](device/package/cubic_self_config.md) 获取 [开发资料包](device/package/cubic-app.zip)，核对设备版本、应用数量和日志通道状态。

首次接入只读取设备信息并在电脑上保存资料。需要部署或调试时，再明确指定目标应用和操作范围。

## HTTP API

如果只使用网页，可以跳过本节。接口基址为 `http://设备IP/cubic-link/v1`。以下是常用的只读请求。

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET | `/cubic-link/v1/docs` | 获取当前设备的直连指南 |
| GET | `/cubic-link/v1/openapi.json` | 获取接口定义 |
| GET | `/cubic-link/v1/skill` | 获取开发资料索引 |
| POST | `/cubic-link/v1` | 正文 `{"op":"apps"}` 查询应用，`{"op":"logs"}` 查询日志状态和内容 |

**PowerShell 示例**：将第一行换成设备的实际地址。以下命令只显示应用状态、服务版本、日志通道状态和运行时间，不打印日志正文。

```powershell
$base = 'http://192.0.2.10'
$apps = Invoke-RestMethod -Uri "$base/cubic-link/v1" -Method Post -ContentType 'application/octet-stream' -Body '{"op":"apps"}'
$apps.items | Select-Object id, name, kind, running

$logs = Invoke-RestMethod -Uri "$base/cubic-link/v1" -Method Post -ContentType 'application/octet-stream' -Body '{"op":"logs"}'
$logs | Select-Object version, listening, uptime
```

在应用列表中查找 `cubiclink`，确认 `running` 为 `True`。`listening` 表示日志通道是否已连接。编写自动化脚本时，除了检查 HTTP 状态，还要检查响应里的 `error` 和 `ok` 字段。请求正文使用 UTF-8 JSON，主操作接口的正文上限为 2,048 字节。

更多操作见 [HTTP 直连指南](device/package/api.md) 和 [OpenAPI 文件](device/package/openapi.json)。

## 更新与回退

1. 先导出需要保留的日志，记录 `app.info` 中的自启设置。停止 CUBIC Link。如果固件会自动重启服务，关机后用读卡器操作。
2. 将整个 `apps/cubiclink/` 备份到电脑或应用扫描目录之外。确认备份完整后，用新版 `device/package/` 中的全部文件替换原目录内容，避免新旧文件混用。
3. 恢复需要的自启设置，重新扫描并启动服务。强制刷新浏览器，按首次安装的步骤验证应用列表和日志连接。
4. 如果新版无法正常运行，停止服务并恢复完整备份，再重新扫描、启动和验证。

## 常见问题

| 现象 | 排查方法 |
| --- | --- |
| 重新扫描后找不到 CUBIC Link | 检查 `/sd/apps/cubiclink/app.info` 和 `main.lua` 是否存在，确认没有多一层 `package/`，且固件支持后台服务。 |
| 网页打不开 | 确认设备 IP 没有变化，浏览器与设备之间没有访客网络隔离。优先从系统服务页重新打开，使用 HTTP。 |
| 网页能打开，但应用列表加载失败 | 直接访问 `http://设备IP/cubic-link/v1/docs`。若无法读取，检查服务是否运行。若能读取，强制刷新网页并确认网页和服务来自同一版本。 |
| 安装提示「目标已存在」 | 检查同名目录，包括大小写不同的目录。测试时换一个 ID。升级已有应用前先备份其数据。 |
| GitHub 安装失败 | 检查应用 ID、网络连接和 GitHub 返回的错误。也可准备只含一个应用的 ZIP，改用「文件安装」。 |
| 日志为空或截图超时 | 先检查日志区连接状态和筛选条件。普通应用需要主动调用日志模块。截图还要求前台运行调试副本，并且固件支持快照。 |
| 更新后仍看到旧页面 | 强制刷新或清除该站点缓存。若更新了 Lua 服务代码，确认已经重启服务。 |

## 许可证

本项目原创代码采用 [0BSD](LICENSE)，允许使用、修改、商用和再分发，无需署名或公开修改后的源码。第三方材料遵循其各自的许可。
