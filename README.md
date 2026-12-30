# CUBIC Link

CUBIC Link 0.3.0 为 ClocTeck HoloCubic 提供局域网文件管理、应用安装、运行调试和日志查看功能。设备端运行 Lua 服务，自带 Web 界面，也可通过 HTTP API 或 Python 客户端操作。

> **仅在可信局域网使用。** 设备接口没有身份验证，可读写文件和管理应用。请勿将设备端口映射到公网。

## 首次安装

设备固件需要支持系统文件 API、Lua 后台服务和 WebUI。电脑端安装 Python 3.10 或更高版本，客户端仅依赖标准库。

1. 下载并解压本仓库，进入包含 `link.py` 的目录。
2. 将下方的 `DEVICE_IP` 替换为设备的局域网 IP，执行安装命令。

   ```shell
   python link.py DEVICE_IP setup
   ```

3. 在设备上重新扫描应用，启动 CUBIC Link，从系统服务页打开 Web 界面。
4. 运行 `python link.py DEVICE_IP apps` 查看应用列表，或用 `python link.py DEVICE_IP logs` 查看日志。

也可以把 [device/package](device/package) 内的全部文件直接放到设备的 `/sd/apps/cubiclink/`。如果目录已存在，请先停止服务并备份原目录，再将原目录移出应用目录后安装。需要回退时，停止服务并恢复备份，重新扫描并启动服务。

## 开发与测试

- [HTTP 直连指南](device/package/api.md) 和 [OpenAPI 描述](device/package/openapi.json)
- [设备端 Lua 服务](device/package/main.lua) 和 [Web 界面](device/package/index.html)
- [Python 客户端](link.py) 和 [MCP 桥接](bridge.py)

离线测试需要安装 Microsoft Edge 和以下 Python 依赖。

```shell
python -m pip install lupa playwright
python test_direct.py
python apps_check.py
```

## 许可证

本项目原创代码采用 [0BSD](LICENSE)，允许商用、修改和再分发，无需署名或公开修改后的源码。第三方材料保留其原有权利和许可。
