---
title: Windows 机场与代理客户端使用指南（2026）：x64/ARM64 与 TUN 模式｜机场跨 JichangK
shortTitle: Windows 指南
description: Windows 10/11 网络代理与机场客户端完整指南：区分系统架构、Clash Verge Rev 与 v2rayN 对比、系统代理与 TUN 模式差异及安装前安全校验。
schemaType: TechArticle
sectionTag: 跨端指南 · Windows
dataStatusLabel: 资料整理 · 2026-12-10
datePublished: '2026-12-10'
dateModified: '2026-12-10'
faqs:
  - q: Windows 下为什么有时候开了系统代理，终端命令行或部分软件还是无法联网？
    a: 因为 Windows 系统代理（WinINET/WinHTTP）仅对读取系统设置的浏览器和部分桌面应用生效，命令行（如 Git、npm、pip、curl）以及 Docker、WSL2、游戏客户端默认直连，需要配合终端环境变量或按需启用客户端的 TUN 虚拟网卡模式。
  - q: 旧版 Clash for Windows 还能继续使用吗？
    a: 强烈不建议继续使用。原项目早已归档停止维护，旧内核缺少对 VLESS、XTLS-Reality、Hysteria 2 等现代传输协议的支持，且存在已知安全补丁滞后风险。建议优先切换至仍在活跃维护的 Clash Verge Rev、FlClash、Clash Party 或 v2rayN 官方版本。
  - q: 我用的是搭载高通骁龙 X 芯片的 Windows ARM 笔记本，可以下载 x64 安装包吗？
    a: 虽然后台转译有时能让普通界面启动，但代理软件涉及底层 WinTUN 虚拟网卡驱动与加解密核心进程，下载 x64 包极易引发驱动加载失败或性能大幅下降，必须到官方 GitHub Releases 选择专门标注 arm64 的 Windows 发行版。
  - q: 为什么首次安装或打开 Clash Verge Rev / v2rayN 时，Windows Defender 或杀毒软件会弹窗拦截？
    a: 开源客户端内嵌的 mihomo、xray 或 sing-box 核心文件通常未购买高昂的企业代码签名证书，容易触发启发式误报。切勿直接关闭整机杀毒防护，正确做法是先用 PowerShell 核对官方 SHA-256 哈希值确认文件未被篡改，再仅对官方安装目录添加排查白名单。
  - q: Windows 客户端突然异常闪退或强行关机后，为什么浏览器全部打不开网页了？
    a: 这是因为客户端非正常退出时，没来得及把 Windows 注册表中的「系统代理开关」复位关闭，导致浏览器继续向已经停止监听的本地端口（如 127.0.0.1:7890）发送请求。只需打开 Windows「设置 -> 网络和 Internet -> 代理」，手动关闭「使用代理服务器」即可秒速恢复直连。
  - q: 开启 TUN 模式会不会和公司的企业 SSL VPN 或校园网认证客户端冲突？
    a: 极有可能产生路由冲突。公司 VPN、校园网客户端与游戏加速器通常也会注入虚拟网卡和路由表，与代理客户端的 WinTUN 驱动同时运行容易造成数据包死循环或内网失联。建议办公或连校园网时先退出 TUN 模式，改用普通系统代理搭配直连分流规则。
  - q: 7890 或 10808 端口被占用导致客户端启动失败怎么办？
    a: 这说明电脑后台已经有另一个代理软件、旧版本核心残留进程或第三方加速工具占用了相同本地端口。可在命令行运行 netstat -ano | findstr 7890 找出占用进程的 PID 并在任务管理器结束对应残留进程，或者在客户端设置中修改混合监听端口。
  - q: v2rayN 和 Clash Verge Rev 在 Windows 上应该选哪一个？
    a: 如果机场明确提供标准 Clash YAML 订阅且你习惯策略组、可视化规则与一键 TUN 服务切换，优先选 Clash Verge Rev；如果你常使用单节点 URI（vless:// 等）、需要同时在 Xray 与 sing-box 两个核心之间切换对比，或者偏爱轻量节点列表管理，v2rayN 更趁手。
  - q: 买了飞猫云、隐形人或快狸常规月付，能直接在 Windows 上导入 Clash Verge Rev 吗？
    a: 不能直接保证或明确受限。依据资料库与 K-Bridge 记录，快狸常规月付/周期套餐明确要求使用自研客户端，Clash 第三方订阅仅限一次性套餐；隐形人、灵猫网络、闪跃、全球云、SOGO云明确使用专属客户端且不提供订阅链接；飞猫云主打专属端且不默认兼容 Clash。购买前务必先查兼容性矩阵。
---

# Windows 网络代理与机场客户端使用指南

Windows 是代理客户端与网络调试生态最完善、选择余地最大的桌面操作系统。几乎所有机场品牌提供的自研专属端，以及开源社区主流的第三方工具（Clash Verge Rev、v2rayN、FlClash、Hiddify、Karing 等），都会第一时间发布 Windows 安装包。然而在实际使用中，<strong>错误识别 CPU 架构（x64 与 ARM64 混用）、继续使用已归档停止维护的老旧软件、混淆「系统代理」与「TUN 虚拟网卡」的作用边界，以及未做文件校验直接安装不明来源改包</strong>，是引发 Windows 端无法启动、端口冲突、命令行断网乃至账号安全风险的四大主要根源。

## 一、Answer-First：Windows 端选型与部署核心结论

1. <strong>选型优先级</strong>：若你的机场套餐明确支持 Clash YAML 第三方订阅（如 [光速云](/brands/guangsuyun/)、[小明 Cloud](/brands/xiaoming-cloud/)），首选仍在活跃维护的 <strong>[Clash Verge Rev](/clients/clash-verge-rev/)</strong>（Mihomo 内核）或跨端界面一致的 <strong>FlClash</strong>；若需要兼顾 Base64 单节点链接与多内核（Xray + sing-box）切换，首选 <strong>[v2rayN](/clients/v2rayn/)</strong>；若希望极简导入多协议节点，可考虑 <strong>Hiddify</strong> 或 <strong>Karing</strong>。<strong>坚决淘汰已归档停更的旧版 Clash for Windows</strong>。
2. <strong>工作模式取舍</strong>：日常浏览网页、使用微信/浏览器/普通桌面办公软件，<strong>仅开启「系统代理」即可</strong>，无需管理员权限，退出即复原；只有在使用 Git、npm、pip、curl、Docker、WSL2 或需要全流量接管的程序时，才按需安装服务组件开启 <strong>「TUN 模式」</strong>。
3. <strong>安全与兼容底线</strong>：所有开源客户端只从对应 GitHub 官方仓库 Releases 下载，核对 `x64` 或 `arm64` 后缀，并用 `Get-FileHash` 验证哈希值；购买机场前先在 [K-Bridge 兼容性中心](/compatibility/) 确认该品牌是否向 Windows 开放第三方订阅。

## 二、安装前必查：Windows 版本、CPU 架构与运行库核验

在点击下载按钮前，花 1 分钟确认电脑的硬件架构与系统依赖库，可以避免 80% 的「下载后双击打不开」「核心启动失败」或「TUN 驱动加载报错」。

### 1. 识别 CPU 指令集架构：x86_64 (amd64 / x64) vs ARM64

目前市面上的 Windows 10 / 11 电脑分为两大硬件平台，对应完全不同的二进制发行包：
- <strong>x86_64（文件名常标注 `x64`、`amd64`、`win64`）</strong>：覆盖绝大多数搭载 Intel 酷睿/至强或 AMD 锐龙处理器的台式机、笔记本与迷你主机。
- <strong>ARM64（文件名常标注 `arm64`）</strong>：专门针对搭载高通骁龙（如 Snapdragon X Elite / X Plus / 8cx）等 ARM 处理器的 Windows 笔记本（如部分 Surface Pro / Copilot+ PC）。切勿图省事下载 `x64` 版本，因为即便桌面外壳能靠 Prism 转译启动，底层的虚拟网卡驱动（WinTUN）与高速加密内核仍可能报错或导致高发热、续航骤降。

<strong>快速核验命令：</strong>在 Windows 开始菜单右键打开「终端（Terminal）」或「命令提示符（CMD）」，输入以下命令查看处理器架构：

```powershell
echo %PROCESSOR_ARCHITECTURE%
```

如果输出 `AMD64`，请下载标注 `x64` / `amd64` 的安装包；如果输出 `ARM64`，则必须下载标注 `arm64` 的发行版；极少数仍在运行的 32 位老旧 Windows 10（输出 `x86`）已经不再被大多数现代核心直接支持，需查阅具体项目发布说明。

### 2. 必备运行库依赖清单

不同开发框架编写的客户端依赖不同的 Windows 运行时环境。若双机后界面空白或直接闪退，通常不是电脑中毒，而是缺少以下某一组件：

| 客户端技术栈 | 代表客户端 | 所需系统运行库 | 获取与核查方法 |
|---|---|---|---|
| <strong>Tauri / WebView2 前端</strong> | Clash Verge Rev、Clash Nyanpasu | Microsoft Edge WebView2 Runtime | Windows 11 默认内置；老旧或精简版 Windows 10 需从微软官网补装常青独立版（Evergreen Standalone Installer） |
| <strong>.NET 桌面运行时</strong> | v2rayN | .NET Desktop Runtime（一般为 .NET 8/9，依发布页注明） | 官方 Releases 通常提供「含运行时（Self-contained）」与「不含运行时」两种压缩包，新手建议认准官方说明或直接下载完整包 |
| <strong>Electron / Flutter 原生</strong> | FlClash、Clash Party、Hiddify、Karing | Visual C++ Redistributable（VC++ 运行库） | 若提示缺少 `VCRUNTIME140.dll` 或 `MSVCP140.dll`，需从微软官方下载最新 VC++ 2015-2022 可再发行组件包 |

### 3. 安装路径与杀毒软件隔离处理

Windows 上最隐蔽的故障是：<strong>界面能打开，但节点测速全超时、内核状态显示未运行</strong>。这极高概率是因为 Windows Defender、火绒、360 或电脑管家将客户端压缩包里的 `mihomo.exe`、`xray.exe` 或 `sing-box.exe` 误判为可疑程序并静默移入了隔离区。

处理原则是<strong>精准白名单，绝不裸奔关闭整机防病毒</strong>：
1. 将绿色免安装压缩包解压到<strong>纯英文、无空格的固定目录</strong>（例如 `D:\Tools\ClashVerge\` 或 `D:\Tools\v2rayN\`），切勿直接放在系统 `Downloads` 临时文件夹或含中文/特殊符号的桌面路径下运行，更不要放在 `C:\Program Files\` 下使用免安装版（容易因无写入权限导致无法保存配置和日志）。
2. 先对下载的安装包完成 SHA-256 官方校验，确认来源清白。
3. 如果依然被拦截，进入「Windows 安全中心 -> 病毒和威胁防护 -> 保护历史记录」，查看是否隔离了核心可执行文件，按需还原并将该客户端固定安装目录添加到「排除项」中。

## 三、Windows 主流第三方客户端深度对照与官方入口

根据 `data/clients.json` 与 `data/platforms.json` 收录记录，当前 Windows 平台活跃维护的主流开源/第三方客户端完整对照如下：

| 客户端名称 | 底层核心 | 支持订阅格式 | 核心特点与适用场景 | 维护状态与官方仓库入口 |
|---|---|---|---|---|
| <strong>[Clash Verge Rev](/clients/clash-verge-rev/)</strong> | Mihomo (Clash.Meta) | Clash YAML | 界面现代、资源占用低、原生集成系统代理与一键安装服务模式（TUN），适合主流 Clash 订阅用户 | 活跃维护：[GitHub 官方仓库](https://github.com/clash-verge-rev/clash-verge-rev) |
| <strong>[v2rayN](/clients/v2rayn/)</strong> | Xray-core / sing-box | 节点 URI、Clash YAML、sing-box JSON | 老牌全能管理端，支持多核心切换、批量延迟测试、自定义路由与单节点导入 | 活跃维护：[GitHub 官方仓库](https://github.com/2dust/v2rayN) |
| <strong>FlClash</strong> | Mihomo (ClashMeta) | Clash YAML | Flutter 构建，界面在 Windows 与 Android/macOS 间高度一致，规则管理直观 | 活跃维护：[GitHub 官方仓库](https://github.com/concord-net/FlClash)（原 chen08209 仓库已跳转至此） |
| <strong>Clash Party</strong> | Mihomo | Clash YAML | 原名 Mihomo Party，主打可视化规则覆写（Override）、内核管理与新手向易用界面 | 活跃维护：[GitHub 官方仓库](https://github.com/mihomo-party-org/clash-party) |
| <strong>Clash Nyanpasu</strong> | 多内核（支持 Clash 系） | Clash YAML | 注重桌面配置增强、多内核切换与历史配置迁移 | 活跃维护：[GitHub 官方仓库](https://github.com/LibNyanpasu/clash-nyanpasu) |
| <strong>Hiddify</strong> | sing-box / Xray | sing-box JSON、节点 URI | 极简上手体验，跨五大平台界面统一，自动节点优选 | 活跃维护：[GitHub 官方仓库](https://github.com/hiddify/hiddify-app) |
| <strong>Karing</strong> | sing-box | Clash YAML、sing-box JSON | 兼顾 Clash 规则语法与 sing-box 路由生态，多订阅整合能力强 | 活跃维护：[GitHub 官方仓库](https://github.com/KaringX/karing) |
| <strong>Clash Mi</strong> | Mihomo | Clash YAML、sing-box JSON | KaringX 团队出品的跨平台 Mihomo 图形端 | 活跃维护：[GitHub 官方仓库](https://github.com/KaringX/clashmi) |
| <strong>[sing-box for Desktop](/clients/sing-box/)</strong> | sing-box | sing-box JSON、节点 URI | 官方原生图形客户端（SFW），忠实还原 sing-box 官方 JSON 配置规范 | 活跃维护：[官方客户端目录](https://sing-box.sagernet.org/clients/) |
| <strong>v2rayA</strong> | Xray | Clash YAML、节点 URI | 通过浏览器 Web UI 管理，更偏重 Linux 主机但亦提供 Windows 版本 | 活跃维护：[GitHub 官方仓库](https://github.com/v2rayA/v2rayA) |

<strong>必须避开的历史软件与更名陷阱：</strong>
- <strong>旧版 Clash for Windows</strong>：原项目已永久归档删库，网上任何打着“Clash for Windows 2026 最新汉化破解版”旗号的下载站均属于第三方重新打包甚至可能夹带木马的危险产物，请立即卸载并迁移至 Clash Verge Rev 或 Clash Party。
- <strong>Mihomo Party 更名提示</strong>：该项目现已正式更名为 <strong>Clash Party</strong>，仓库归属于 `mihomo-party-org/clash-party`。旧教程中提到的 Mihomo Party 并非停更，只是更名迁移，升级前请备份好本地 Profiles 目录。
- <strong>FlClash 仓库跳转核对</strong>：原仓库 `chen08209/FlClash` 访问会跳转至 `concord-net/FlClash`，下载前务必核实发布页身份，不要轻信任何非官方镜像站。

## 四、系统代理 vs TUN 虚拟网卡模式原理与场景抉择

在 Windows 上，“明明已经连上节点、延迟也是绿色的，为什么终端里的 `git clone` 还是超时？”或者“为什么一打开某个开关，公司内网和局域网打印机就失灵了？”——这些疑问全部围绕 Windows 下两种截然不同的流量接管方式展开。

<img src="/diagrams/proxy-vs-tun.svg" alt="Windows 系统代理与 TUN 虚拟网卡模式概念对比示意图" width="960" height="360" loading="lazy" />

### 1. 系统代理（System Proxy）：应用层「自愿遵循」的温和通道

当你在客户端打开「系统代理」开关时，客户端会在本地开启一个 HTTP/SOCKS5 监听端口（如 `127.0.0.1:7890` 或 `127.0.0.1:10808`），并调用 Windows API 修改当前用户的注册表项（`HKCU\Software\Microsoft\Windows\CurrentVersion\Internet Settings` 中的 `ProxyEnable=1` 和 `ProxyServer`）。
- <strong>生效机制</strong>：基于 Windows 的 <strong>WinINET</strong> 接口。Chrome、Microsoft Edge、Firefox（默认使用系统代理时）、微信桌面端、Telegram 等应用在发出 HTTPS 请求前，会主动向操作系统查询这个注册表值，然后将流量交到本地代理端口。
- <strong>局限性</strong>：它本质上只是一个「推荐公告牌」，并不具备强制拦截能力。Windows 命令行工具（CMD / PowerShell）、Git、Python pip、Node.js npm/pnpm、Java/Go 编译器、Docker Desktop、WSL2 子系统，以及绝大多数 PC 游戏和 UWP 应用（部分系统服务使用 WinHTTP 而非 WinINET），默认都会直接无视系统代理，径直通过物理网卡直连出去。
- <strong>核心优点</strong>：<strong>零管理员权限要求、不改动系统路由表和虚拟网卡驱动、软件退出瞬间即可恢复网络</strong>，且与企业 VPN、校园网拨号软件和平共处概率最高。

### 2. TUN 虚拟网卡模式：网络层「强制接管」的全局隧道

当你在 Clash Verge Rev 中安装系统服务（Service Mode）并开启「TUN 模式」，或在 v2rayN 中开启「启用 Tun」时，客户端会借助开源的 `WinTUN` 驱动在 Windows 网络适配器里虚拟出一张网卡，并将系统默认路由表（`0.0.0.0/0` 或特定网段）以更高的跃点数（Metric）指向这张虚拟网卡，同时配合内置的 Fake-IP 或 Redir-Host DNS 引擎。
- <strong>生效机制</strong>：工作在操作系统更底层的网络层（L3 IP 数据包层面）。无论某个程序是否读取 WinINET 设置，只要它向操作系统内核发起 TCP 或 UDP 网络数据包，都会被优先路由进这张 WinTUN 虚拟网卡，交由 mihomo/xray/sing-box 核心根据分流规则判断是「直连」还是「加密转发给机场节点」。
- <strong>核心优点</strong>：真正实现全机器、全协议接管，彻底解决终端命令行、`curl`、Python 脚本、Electron 独立应用以及游戏更新器不走代理的问题。
- <strong>代价与约束</strong>：<strong>必须获取管理员权限（UAC 提权）或安装后台常驻 Windows 服务</strong>；接管了系统 DNS 解析路径，容易与浏览器单独开启的安全 DNS（DoH）或公司内网域名解析产生冲突；如果机器上同时存在公司 VPN、校园网锐捷/深澜客户端或第三方杀毒软件网络防火墙，极易出现双网卡路由打架导致彻底断网。

### 3. Windows 场景选择决策表

| 实际使用场景 | 推荐网络模式 | 补充配置建议 |
|---|---|---|
| 日常网页浏览、YouTube/Netflix、海外网页版 AI | <strong>系统代理</strong> | 保持「规则模式（Rule）」，国内网站直连不消耗套餐流量 |
| 偶尔使用 Git / npm / pip / Claude Code / AI CLI | <strong>系统代理 + 终端临时环境变量</strong> | 无需为此常驻 TUN，在当前终端运行一行代理变量即可，用完即消 |
| 重度开发（多 IDE、Docker、无代理配置入口的本地程序） | <strong>按需开启 TUN 模式</strong> | 开启前确认浏览器已关闭独立 DoH，且企业 VPN 处于退出状态 |
| 游戏平台下载/联机加速（UDP 需求高） | <strong>视场景选择 TUN 或专业游戏加速器</strong> | 注意部分机场节点不支持 UDP Full-Cone NAT，且不要与加速器同时开 |
| 需要连接公司内网 OA / 高校内网文献库 | <strong>关闭 TUN，仅用系统代理 + 绕过列表</strong> | 确保内网域名与私有 IP 段（`10.0.0.0/8`、`172.16.0.0/12`、`192.168.0.0/16`）在系统代理绕过列表中 |

## 五、Windows 客户端从零部署标准作业流程（SOP）

### SOP 1：Clash Verge Rev 标准配置与可逆服务管理

1. <strong>下载与验真</strong>：访问官方项目仓库，确认电脑为 `x64` 还是 `arm64`，下载对应的 `.exe` 安装包或便携压缩包。通过终端校验 SHA-256 后安装到纯英文路径。
2. <strong>导入机场订阅</strong>：登录开放第三方订阅的机场官网面板（例如 [光速云](/brands/guangsuyun/) 等），复制「Clash 订阅链接」（切勿包含首尾空格或多余换行）。打开 Clash Verge Rev 左侧「订阅（Profiles）」，粘贴链接点击「导入」。若报错，请先核对当前电脑系统时间是否准确，且不要在代理已经失效开启的状态下更新订阅。
3. <strong>选定规则模式与测试节点</strong>：在「代理（Proxies）」界面确认右上角处于<strong>「规则（Rule）」</strong>而非「全局（Global）」，避免国内流量也走机场扣费。展开节点组，点击测速按钮验证香港、台湾、日本、新加坡或美国节点是否能正常返回毫秒级延迟。
4. <strong>按需开启系统代理或 TUN 服务</strong>：
   - 普通用户进入「设置（Settings）」，直接打开<strong>「系统代理」</strong>开关即可上网。
   - 确需 TUN 模式的开发者，点击「服务模式（Service Mode）」右侧盾牌图标，在弹出的 Windows UAC 窗口点击「是」完成系统服务安装，随后再打开<strong>「TUN 模式」</strong>开关。
   - <strong>可逆回滚保障</strong>：若日后不再需要 TUN 或想卸载软件，务必先关闭「TUN 模式」与「系统代理」两个开关，再进入「服务模式」管理面板点击「卸载服务」，确保系统路由与服务列表恢复原样。

### SOP 2：v2rayN 多核心（Xray / sing-box）配置流程

1. <strong>区分压缩包形态</strong>：在 `2dust/v2rayN` Releases 页面，带 `SelfContained` 字样已包含 .NET 运行时与常用核心，适合零基础开箱即用；不带核心的轻量包需自行确认系统已装对应版本的 .NET Desktop Runtime。
2. <strong>导入订阅与本地更新</strong>：点击顶部「订阅分组 -> 订阅分组设置 -> 添加」，填入机场提供的通用/V2Ray 订阅或 Clash 订阅地址并备注名称，随后在主界面点击「订阅分组 -> 更新全部订阅（不通过代理）」。
3. <strong>合理切换核心引擎</strong>：v2rayN 的强项在于多核心调度。在「设置 -> Core 类型设置」中，常规 VLESS / VMess / Trojan 节点可默认由 `Xray` 驱动；若订阅中包含 Hysteria 2 或 AnyTLS 等现代协议且当前版本 Xray 不支持解析时，可按官方版本说明将对应协议核心切换为 `sing-box`。
4. <strong>底部状态栏开关控制</strong>：软件底部提供直观的「系统代理（清除/自动配置）」和「启用 Tun」开关。注意不要同时在电脑上运行另一个抢占 `10808` 端口的程序。

### SOP 3：不开启 TUN 的轻量终端（PowerShell / CMD / Git）代理配置

很多开发者只是想在命令行里跑通 `git push`、`pip install` 或接入海外 API，其实完全没必要安装系统服务和 TUN 驱动。只要客户端已经启动并监听本地混合端口（假设 Clash Verge Rev 为 `7897` 或 `7890`，v2rayN 为 `10808`/`10809`，以自己客户端实际显示端口为准），在需要代理的终端窗口执行临时变量即可，<strong>关闭窗口自动失效，零系统残留</strong>：

<strong>PowerShell 临时开启与撤销（仅对当前 PowerShell 会话生效，端口请按客户端实际设置修改）：</strong>

```powershell
$env:HTTP_PROXY="http://127.0.0.1:7897"
$env:HTTPS_PROXY="http://127.0.0.1:7897"
```

使用完毕后，在同窗口运行以下两条命令即可撤销环境变量并恢复直连：

```powershell
Remove-Item Env:HTTP_PROXY -ErrorAction SilentlyContinue
Remove-Item Env:HTTPS_PROXY -ErrorAction SilentlyContinue
```

<strong>CMD 命令提示符临时开启：</strong>

```cmd
set http_proxy=http://127.0.0.1:7897
set https_proxy=http://127.0.0.1:7897
```

<strong>Git 专用独立代理（不影响其他软件，不再使用时执行 unset 即可还原）：</strong>

```bash
git config --global http.proxy http://127.0.0.1:7897
git config --global https.proxy http://127.0.0.1:7897
git config --global --unset http.proxy
git config --global --unset https.proxy
```

## 六、Windows 端常见网络冲突与系统级异常排查树

结合 `data/diagnostics.json` 整理的高频工单，按以下由浅入深的顺序逐一排查，95% 以上的 Windows 故障可在 5 分钟内定位：

### 故障 1：客户端点击没反应、白屏闪退或内核无法启动

1. <strong>排查运行库</strong>：确认已安装 Edge WebView2 Runtime（针对 Clash Verge Rev）或匹配的 .NET Desktop Runtime（针对 v2rayN），且安装包架构（`x64` vs `arm64`）与电脑完全对应。
2. <strong>排查路径与杀软隔离</strong>：检查目录是否含有中文或特殊空格；打开安全软件隔离区记录查看核心 `.exe` 是否被误杀。
3. <strong>排查端口占用（7890 / 7897 / 10808）</strong>：按 `Win + R` 输入 `cmd` 回车，执行端口占用检测命令：

```cmd
netstat -ano | findstr 7890
```

若返回一行末尾带有 `LISTENING` 与数字（即进程 PID），说明有旧进程或冲突软件占用了该端口。可执行 `tasklist | findstr <PID>` 查明元凶并关闭冲突软件，或直接在客户端设置中更换另一个空闲端口号（如 `17890`）。

### 故障 2：关闭客户端或电脑重启后，浏览器提示「代理服务器出现问题」完全断网

<strong>根因</strong>：客户端崩溃或强制关机时，未能在退出钩子中关闭 Windows 注册表系统代理。
<strong>可逆修复步骤</strong>：
1. 按 `Win + I` 打开 Windows「设置」 -> 「网络和 Internet」 -> 「代理」。
2. 在「手动设置代理」一栏中，如果看到「使用代理服务器」处于「开」状态且地址指向 `127.0.0.1`，直接将其点击切换为<strong>「关」</strong>并点击保存（如有保存按钮）。
3. 随后重新打开一次浏览器即可秒速恢复正常国内直连。

### 故障 3：打开 TUN 模式后，微信和网页都打不开，或公司内网/WSL2 异常

1. <strong>排查 DNS 冲突</strong>：部分客户端 TUN 模式使用 `Fake-IP` 接管 DNS 解析，如果你同时在 Chrome/Edge 浏览器设置里开启了「使用安全 DNS（DoH）」，浏览器会绕过客户端直接向外部 DoH 服务器发起解析或导致循环阻塞。尝试暂时关闭浏览器内自定义 DoH 测试。
2. <strong>排查 WSL2 / Docker Desktop 互通</strong>：默认 NAT 模式下，WSL2 内部访问 `127.0.0.1` 指的是 Linux 子系统自身而非 Windows 宿主机。在 Windows 11 较新版本中，可在用户目录 `.wslconfig` 中配置镜像网络模式（`networkingMode=mirrored`），或者在 Windows 客户端中开启「允许局域网连接（Allow LAN）」，并让 WSL2 通过宿主机虚拟网关 IP 连接 Windows 代理端口（同时注意 Windows 防火墙需放行该端口的 WSL 虚拟网卡入站连接）。
3. <strong>排查第三方 VPN 抢占</strong>：打开「控制面板 -> 网络和 Internet -> 网络连接」，检查是否同时启用了企业 SSL VPN、EasyConnect、WireGuard 或游戏加速器的虚拟网卡。使用代理时务必彻底退出其他 VPN 客户端进程（仅断开连接有时驱动仍常驻）。

### 故障 4：全部节点延迟超时，或本地时间误差导致握手失败

1. <strong>强制校对系统时间</strong>：VMess 协议与现代 TLS 1.3 握手对客户端与服务器之间的时间戳误差极为敏感（VMess 经典要求通常在 90 秒以内）。右键点击桌面右下角任务栏时间 -> 「调整日期和时间」 -> 开启「自动设置时间」并点击「立即同步」。
2. <strong>交叉排查单节点与订阅状态</strong>：在客户端内切换香港、日本、新加坡等 2–3 个不同地区节点测试，如果仅个别地区不可用属于机场单节点维护；如果全线红叉且订阅也无法更新，请关闭代理直连测试能否登录机场官网核对套餐到期时间与剩余流量。

## 七、Windows 安装包安全校验与权限治理清单

在 Windows 上运行代理软件，相当于赋予了它接管整机网页请求甚至内核路由的能力。请把下面三步变成每次下载和更新软件的条件反射：

1. <strong>PowerShell 一键核对 SHA-256 哈希</strong>：开源项目通常会在 GitHub Release 页面附带 `sha256sums.txt` 或直接列出安装包哈希值。下载完成后在文件所在目录打开终端执行：

```powershell
Get-FileHash .\Clash.Verge_x64-setup.exe -Algorithm SHA256
```

将屏幕输出的一长串十六进制字符与官方 GitHub 页面公布的字符串逐字比对，完全一致再双击运行。
2. <strong>警惕国内搜索引擎广告与「绿色汉化站」</strong>：某度、某狗等搜索引擎搜索「Clash 下载」「v2rayN 官网」时，排在前列的所谓“中文官网”“高速下载站”极高概率是捆绑流氓软件甚至植入远控木马、窃取钱包助记词与订阅链接的李鬼网站。一切开源客户端只认准 `github.com` 原始作者仓库。
3. <strong>最小权限运行习惯</strong>：不要养成“右键客户端图标 -> 属性 -> 始终以管理员身份运行”的习惯。只有在明确需要使用 TUN 模式时再通过官方推荐的 Service Mode 受控提权；平时用普通用户权限跑系统代理，能最大限度隔离潜在漏洞风险。

## 八、适配 Windows 的机场品牌订阅与兼容核查

结合机场跨收录的 34 个品牌档案与 [K-Bridge 兼容性矩阵](/compatibility/)，Windows 用户在购买机场前必须看清「是否开放第三方订阅」与「是否区分套餐」：

- <strong>明确列出 Windows 第三方 Clash 订阅兼容的品牌</strong>：[光速云](/brands/guangsuyun/)（#1 第一主推，除自研客户端外明确列明支持 Clash 第三方订阅，涵盖 VLESS 等协议与 7 档月付/年付/一次性套餐）与 [小明 Cloud](/brands/xiaoming-cloud/)（#16，资料列明 Clash 第三方订阅），这两家可直接配合 Clash Verge Rev 或 FlClash 使用。
- <strong>分套餐限制第三方订阅的品牌</strong>：[快狸](/brands/kuaili/)（#13 重点商业推荐）在原始资料中特别规定，常规月付及周期套餐须使用快狸自研 Windows 客户端，Clash 第三方订阅仅限一次性套餐（当前资料暂缺对应一次性价格表）。
- <strong>明确仅限专属客户端、无订阅链接的品牌</strong>：[隐形人](/brands/invisible/)、[灵猫网络](/brands/civetnet/)、[闪跃](/brands/flashleap/)、[全球云](/brands/globalcloud/) 与 [SOGO云](/brands/sogoyun/) 均在正文标注采用专属客户端登录且不提供通用订阅链接（SOGO云 资料列出支持 Windows 等四大系统自研端）。[Firefly](/brands/firefly/) 与 [无忧链接](/brands/worryfree/) 存在正文专属端与旧汇总第三方表述冲突，选购前需向客服核对。
- <strong>同时标注自研端与第三方订阅但具体软件名单待核对的品牌</strong>：如 [暮光加速](/brands/twilight/)（列明支持 Windows 等五大平台及多设备在线，但具体第三方订阅软件未确认）、[飞猫云](/brands/flycat/)（主打专属客户端，第三方兼容字段缺失且不默认兼容 Clash）、[微风网络](/brands/breezenet/)、[大佬云](/brands/dalaoyun/)、[星岛梦](/brands/xingdaomeng/)、[极连云](/brands/jilianyun/)、[速界](/brands/speedworld/)、[U1S1](/brands/u1s1/)、[唯兔云](/brands/weitu/)、[光年梯](/brands/guangnianti/)、[二猫云](/brands/ermaoyun/)、[Roxi](/brands/roxi/)、[一翻云](/brands/yifanyun/)、[可信云](/brands/kexinyun/)、[闪电鼠](/brands/shandianshu/)、[云界线](/brands/yunjiexian/)、[榴莲云](/brands/liulianyun/)、[神行加速](/brands/shenxing/)、[环球梯](/brands/huanqiuti/) 与 [梯子云](/brands/tiziyun/)。建议选定具体套餐前，先前往 [K-Bridge 兼容性中心](/compatibility/) 核查最新状态，并优先用月付入门档完成本地 Windows 环境验证。

| Windows 交付类型 | 代表品牌清单 | Windows 客户端选择建议 | 购买前核验重点 |
|---|---|---|---|
| <strong>明确开放 Clash 第三方订阅</strong> | [光速云](/brands/guangsuyun/)、[小明 Cloud](/brands/xiaoming-cloud/) | 首选 Clash Verge Rev、FlClash 或 Clash Party | 核对面板是否同时提供 VLESS 等现代协议格式；光速云亦提供自研端备用 |
| <strong>按套餐限制第三方订阅</strong> | [快狸](/brands/kuaili/) | 常规月付须用快狸自研 Windows 端；一次性套餐可导入 Clash Verge Rev | 购买前务必区分月付周期与一次性套餐，避免常规月付购买后无法导出 YAML |
| <strong>明确仅限专属客户端、无订阅</strong> | [隐形人](/brands/invisible/)、[灵猫网络](/brands/civetnet/)、[闪跃](/brands/flashleap/)、[全球云](/brands/globalcloud/)、[SOGO云](/brands/sogoyun/) | 只能从商家官网下载对应 Windows 专属安装程序 | 检查商家包对 Windows 10/11 杀软兼容与卸载还原能力；不支持多机场聚合 |
| <strong>正文档案与汇总口径有冲突</strong> | [Firefly](/brands/firefly/)、[无忧链接](/brands/worryfree/) | 先向客服确认现行面板是否开放订阅链接 | 若无第三方订阅入口，则无法导入 v2rayN 或 Clash Verge Rev |
| <strong>历史归档记录（非现行推荐）</strong> | [宇宙云](/brands/yuzoucloud/)、[灵动云](/brands/lingdongcloud/)、[浪网](/brands/wavenet/)、[边缘节点](/brands/edgenova/) | 当前客户端支持情况均未知，不作为现行选型依据 | 缺乏当前在售与测试证据 |

## 九、Windows 高级网络治理：IPv6 双栈、覆写规则与局域网防火墙安全

当你已经顺利跑通基础连接后，Windows 复杂办公与家庭网络环境中还有三项进阶工程细节，往往决定「长期用着顺不顺心」以及「在公共 Wi-Fi 下安不安全」。

### 1. Windows IPv6 双栈环境导致的「加载转圈 10 秒才打开」问题

目前国内三大运营商宽带和高校校园网普遍已经下发了原生 IPv6 地址。然而，很多机场的中转节点或落地机仅支持 IPv4 出口，或者订阅配置里未开启内核 `ipv6: true` / 正确屏蔽 AAAA 记录解析。这在 Windows 10/11 上会出现典型症状：浏览器采用 Happy Eyeballs 机制优先尝试连接 IPv6 目标，等到 IPv6 握手超时几秒钟后才回退走 IPv4，表现为<strong>“国内和国外网页都能打开，但每次点新网站总要卡顿几秒才突然刷出来”</strong>。

<strong>排查与合规调优顺序（可随时恢复）：</strong>
1. 首先检查你使用的客户端内核设置（例如 Clash Verge Rev「设置 -> Clash 设置 -> IPv6」开关），确认本地内核与当前机场节点对 IPv6 的真实支持状态。如果机场节点本身不支持 IPv6 出口，在客户端配置中关闭内核 IPv6 开关，往往能立刻消除本地等待回退的卡顿，且不影响电脑直连国内高校或运营商 IPv6 资源。
2. 如果怀疑浏览器或系统同时存在 IPv6 DNS 泄露（即网页走代理出去了，但 IPv6 的 DNS 解析请求直接发给了运营商），可在 Windows 命令行用非破坏性命令查看当前网卡接口的 IPv6 分配与 DNS 地址状态：

```powershell
netsh interface ipv6 show dnsservers
```

切勿听信极端教程去直接禁用网卡注册表里的所有 IPv6 组件（这可能导致部分现代 Windows 应用商店与内网通信异常），优先在客户端 TUN 与规则配置层面做好分流更为安全。

### 2. 在 Clash Verge Rev 中使用扩展覆写（Merge / Script）保护自定义规则

很多 Windows 办公族需要把公司内网域名（例如 `*.internal.company.com`）、高校文献镜像站或特定下载工具进程（如迅雷、百度网盘、Steam 下载进程）强制设为 `DIRECT` 直连，防止不小心把几十 GB 的游戏更新包或公司内网数据塞进机场扣光流量。
千万不要直接修改下载下来的订阅配置文件，因为下次更新订阅就会被覆盖。正确的做法是利用 Clash Verge Rev 的<strong>「全局扩展配置（Global Merge）」或针对单一订阅的「右键 -> 编辑扩展规则（Override）」</strong>：
1. 在桌面端把需要直连的内网网段与进程名规则写进扩展配置文件的 `prepend-rules`（前置规则，优先级高于机场下发的所有规则）。
2. 示例逻辑包括：将企业内网后缀写入 `DOMAIN-SUFFIX` 指向 `DIRECT`，或将特定大型下载软件可执行文件名（如 `PROCESS-NAME,steamcmd.exe,DIRECT`）设为直连。
3. 通过这种「订阅与覆写分离」的结构，既能享受机场自动更新最新节点与官方规则集，又永久保留了自己的个性化安全防线。

### 3. 开启「允许局域网连接（Allow LAN）」时的 Windows 防火墙隔离

很多玩家喜欢在 Windows 台式机上开启客户端的「允许局域网连接」，用来给同一房间里的 Nintendo Switch、PlayStation、Steam Deck 或者手机共享加速网络。但很多人忽略了一个重大隐患：<strong>一旦打开 Allow LAN，只要你的电脑连上咖啡厅、酒店或机场的公共 Wi-Fi，同网段里的任何陌生人只要扫描到你的内网 IP 和 `7890`/`7897` 端口，就能直接把你的电脑当成免费跳板消耗你的机场流量，甚至借道探测你的局域网！</strong>

<strong>安全防御动作（Windows 防火墙精细控制）：</strong>
1. 在 Windows 10/11 每次连接陌生公共 Wi-Fi 时，系统会询问「是否允许此网络上的其他电脑和设备发现你的电脑」，此时<strong>必须选择「否（公共网络配置）」</strong>；只有在家中路由器或信任的办公室网络才设为「专用网络（Private）」。
2. 打开「Windows Defender 防火墙 -> 高级设置 -> 入站规则」，找到对应客户端（如 `clash-verge.exe` 或 `mihomo.exe`、`v2rayN.exe`）自动生成的允许入站规则，双击打开「高级」选项卡，<strong>取消勾选「公用（Public）」</strong>，只保留「专用（Private）」勾选并确定。
3. 更彻底的习惯是：只在家里确需给主机游戏机共享代理时才临时打开 Allow LAN，平时出门携带笔记本一律关闭 Allow LAN，让客户端只监听 `127.0.0.1` 回环地址。

## 十、从已归档 Clash for Windows 迁移至 Clash Verge Rev / Clash Party 全流程指南

由于原版 Clash for Windows 早已归档停更，大量老用户的电脑里依然残留着数年前的老旧配置、不支持 VLESS / Hysteria 2 的旧版内核，甚至旧版残余的服务进程。为了彻底消除安全隐患并解锁现代高速协议，请严格按以下五步完成安全迁移：

1. <strong>第一步：备份原有订阅 URL 与自写分流规则</strong>。在卸载旧版之前，打开旧版 Clash for Windows 的 `Profiles` 页面，把每条机场订阅的原始 HTTPS 链接完整复制保存到一个纯文本记事本中；如果你自己编写过 `Parsers` 预处理规则，也一并导出备份（注意 Clash Party 与 Clash Verge Rev 使用更现代的 JavaScript / YAML 覆写语法，不能直接盲目套用老旧 Parsers 脚本，需按新文档微调）。
2. <strong>第二步：彻底停止并卸载旧版系统服务与虚拟网卡</strong>。在旧版软件主界面先关闭 `System Proxy` 和 `TUN Mode`，如果曾安装过 `Service Mode`，点击 `Manage -> Uninstall` 卸载旧版服务，再完全退出旧软件并执行卸载。完成后重启一次电脑，确认任务管理器里不再有任何遗留的 `clash-win64.exe` 进程。
3. <strong>第三步：从官方仓库安装现代客户端</strong>。在 GitHub 官方仓库核对并下载最新的 [Clash Verge Rev](/clients/clash-verge-rev/)（`clash-verge-rev/clash-verge-rev`）或 Clash Party（`mihomo-party-org/clash-party`），使用 PowerShell `Get-FileHash` 完成完整性校验后安装。
4. <strong>第四步：重新从机场面板拉取最新订阅</strong>。许多机场（例如支持 VLESS 与现代传输参数的品牌）会针对新版 Mihomo 内核输出更完整的节点与规则，建议登录机场官网重新复制最新的订阅地址导入新客户端，而不要直接把几年前的本地旧 YAML 文件硬塞进去。
5. <strong>第五步：验证新协议节点与回滚保障</strong>。导入新订阅后，检查此前在旧软件里报错或看不见的 VLESS、Hysteria 2 等节点是否已经正常显示并能测出绿色延迟；确认系统代理与（按需开启的）服务模式 TUN 工作稳定后，再安全删除桌面上临时备份的订阅地址文本文档，避免明文订阅令牌长期暴露在桌面。

## 十一、Windows 高频软件与工具链专项代理配置指南

在 Windows 桌面日常使用中，不同软件对操作系统代理设置的“服从程度”千差万别。即便不开启全局 TUN 模式，只要了解主流软件的代理接口位置，就能实现精准分流与零干扰。

### 1. 主流浏览器（Chrome / Edge / Firefox）与代理扩展冲突防范

- <strong>Chrome 与 Microsoft Edge</strong>：原生严格读取 Windows 系统代理（WinINET）。只要 Clash Verge Rev 或 v2rayN 打开了「系统代理」，这两个浏览器就会自动生效。<strong>关键避坑点</strong>：如果你以前在 Chrome 里装过 SwitchyOmega 或 ZeroOmega 等代理管理插件，且插件处于「系统代理」以外的自定义情景模式（例如写死了某个旧端口 `127.0.0.1:1080`），插件会直接抢走浏览器的流量控制权，导致无论客户端怎么切换系统代理都显示 `ERR_PROXY_CONNECTION_FAILED`。使用现代客户端进行规则分流时，建议直接停用或卸载浏览器端代理扩展，把分流全部交给桌面客户端处理。
- <strong>Firefox 火狐浏览器</strong>：默认自带独立的连接配置。如果开启桌面系统代理后 Chrome 正常而 Firefox 不通，请点击 Firefox 右上角菜单 ->「设置 -> 常规 -> 网络设置 -> 设置」，确认勾选了<strong>「使用系统代理设置」</strong>，同时检查是否需要取消勾选「基于 HTTPS 的 DNS」以防与客户端内置 DNS 冲突。

### 2. 编程 IDE 与桌面 AI 工具（VS Code / Cursor / JetBrains / ChatGPT 桌面端）

- <strong>VS Code 与 Cursor</strong>：这两个基于 Electron 的编辑器默认尝试读取系统代理，但在扩展市场下载插件或调用远程 AI 模型接口遇到超时时，可以打开软件设置（`Ctrl + ,`），搜索 `http.proxy`，手动填入本地混合端口 `http://127.0.0.1:7897`（注意同步核对 `http.proxySupport` 设为 `on` 或 `override`）。如果不再使用代理，清空该输入框即可恢复。
- <strong>JetBrains 全家桶（IDEA / PyCharm / GoLand）</strong>：内置独立网络栈。进入 `Settings -> Appearance & Behavior -> System Settings -> HTTP Proxy`，可以按需选择「Auto-detect proxy settings（自动检测系统代理）」或手动填写 HTTP 端口 `127.0.0.1` 与 `7897`，并利用下方的 `Test Connection` 按钮一键验证连通性。
- <strong>Windows 桌面 AI 应用（如 ChatGPT / Claude 桌面版）</strong>：部分新近推出的原生或打包桌面端不一定完整遵循系统 HTTP 代理变量，如果出现网页版能正常对话但桌面客户端一直转圈报错，首先确认是否按需开启了客户端的「TUN 模式」，其次务必确认当前选中节点的出口地区在对应 AI 平台官方支持列表中（例如香港节点通常不可直接使用网页及桌面版 AI 服务），避免把地区风控误判为软件网络故障（详见 [AI 与应用场景说明](/scenarios/)）。

### 3. 游戏平台下载（Steam / Epic / Xbox）与流量保护原则

很多玩家把全部游戏平台和电脑流量塞进机场节点，往往导致两个问题：一是买个 150GB 的 3A 大作下载一次直接耗尽整月套餐；二是 Steam 商店页需要代理加载，但实际游戏联机和下载服务器本身国内 CDN 速度极快。
- <strong>正确的策略是「分流而非全局」</strong>：保持客户端在「规则（Rule）」模式下运行。大部分成熟的 Clash 规则集（如搭配 Mihomo 覆写规则）会把 Steam 社区商店域名走代理，而把 `steamcontent.com`、`dl.steam.clngaa.com` 等游戏安装包 CDN 分发域名以及国内直连 CDN 自动指向 `DIRECT`，既能流畅浏览社区创意工坊，又不白白浪费机场高速专线流量。
- <strong>联机游戏提示 NAT 严格或掉线</strong>：如果玩对延迟抖动和 UDP NAT 类型极其敏感的竞技联机游戏（如 FPS、格斗游戏），建议关闭代理客户端的 TUN 模式，改为在游戏时使用专用合规游戏加速器，避免两者虚拟网卡冲突。

## 十二、Windows 部署与上线前十步核对总表

| 检查序号 | 检查阶段 | 具体核对动作 | 预期达标状态 |
|---|---|---|---|
| 1 | 硬件核验 | 终端运行 `echo %PROCESSOR_ARCHITECTURE%` 确认 CPU 架构 | 准确区分 `AMD64` (`x64`) 与 `ARM64` |
| 2 | 渠道安全 | 仅访问官方 GitHub Releases 并运行 `Get-FileHash` | SHA-256 与官方发布页字符串完全一致 |
| 3 | 目录环境 | 解压或安装至纯英文无空格固定路径（避开桌面/下载文件夹） | 路径不包含中文字符，杀毒软件未隔离核心 `.exe` |
| 4 | 运行库 | 检查 WebView2（Clash Verge Rev）或 .NET 运行时（v2rayN） | 客户端正常打开且无空白页、无 DLL 缺失报错 |
| 5 | 兼容核对 | 在 [K-Bridge](/compatibility/) 确认目标机场开放 Windows 第三方订阅 | 确认支持格式（Clash YAML / sing-box JSON / URI）且套餐无限制 |
| 6 | 时钟校验 | 打开 Windows「自动设置时间」并点击「立即同步」 | 本地时间误差小于 30 秒，确保 TLS/VMess 正常握手 |
| 7 | 规则模式 | 导入订阅后检查运行模式处于「规则（Rule）」而非「全局」 | 国内网站直连，避免无关大流量下载消耗套餐额度 |
| 8 | 端口与隐私 | 非家里给主机共享场景时关闭「Allow LAN」，防火墙禁用公用入站 | 仅监听 `127.0.0.1`，防止公共 Wi-Fi 被陌生人蹭网 |
| 9 | 冲突排查 | 确认未同时开启企业 VPN、旧版 Clash for Windows 或浏览器代理插件 | 端口 `7890`/`7897`/`10808` 无冲突，无双虚拟网卡打架 |
| 10 | 回滚保障 | 记牢关闭 TUN -> 关闭系统代理 -> 卸载 Service Mode 的退出顺序 | 随时可 10 秒内恢复 Windows 原生直连状态 |
