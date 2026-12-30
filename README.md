# CUBIC Link

CUBIC Link 0.3.0 为 ClocTeck HoloCubic 提供局域网文件管理、应用安装、运行调试和日志查看功能。设备端运行 Lua 服务，自带 Web 界面，也可通过 HTTP API 操作。

> **仅在可信局域网使用。** 设备接口没有身份验证，可读写文件和管理应用。请勿将设备端口映射到公网。

## 安装与更新

设备固件需要支持系统文件 API、Lua 后台服务和 WebUI。

1. 下载并解压仓库，打开 [device/package](device/package)。
2. 将该目录内的全部文件复制到设备的 `/sd/apps/cubiclink/`，确保 `app.info` 直接位于该目录。更新时先停止服务并将原目录备份到应用目录外，再完整替换。
3. 在设备上重新扫描应用，启动 CUBIC Link，从系统服务页打开 Web 界面。
4. 在文件管理页查看 SD 卡，在应用管理页安装应用，或在开发调试页查看日志。

如需回退，停止服务，恢复备份目录，重新扫描并启动服务。

## 开发资料

- [HTTP 直连指南](device/package/api.md) 和 [OpenAPI 描述](device/package/openapi.json)
- [设备端 Lua 服务](device/package/main.lua) 和 [Web 界面](device/package/index.html)
- [首次接入指南](device/package/cubic_self_config.md) 和 [开发资料包](device/package/cubic-app.zip)

## 许可证

本项目原创代码采用 [0BSD](LICENSE)，允许商用、修改和再分发，无需署名或公开修改后的源码。第三方材料保留其原有权利和许可。
