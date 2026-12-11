---
title: macOS 机场与代理客户端使用指南：Apple Silicon、Gatekeeper 与客户端对比｜机场跨 JichangK
shortTitle: macOS 指南
description: macOS (M系列与Intel) 网络使用指南：对比 Clash Verge Rev、Surge Mac、Stash、sing-box 与 FlClash，解析芯片架构选择、系统代理与安全校验。
schemaType: TechArticle
sectionTag: 跨端指南 · macOS
dataStatusLabel: 资料整理 · 2026-12-10
datePublished: '2026-12-10'
dateModified: '2026-12-10'
faqs:
  - q: Apple Silicon (M1/M2/M3/M4) Mac 应该下载哪一个版本的客户端？
    a: 请优先选择明确标注 arm64、aarch64 或 Apple Silicon（以及 Universal 通用二进制）的 dmg 安装包；若误装 x86_64 版本虽然可能依靠 Rosetta 2 启动界面，但核心加解密效率、内存占用以及增强模式驱动兼容性往往不如原生 arm64 版本。
  - q: 为什么 macOS 首次打开第三方开源客户端会提示「无法验证开发者」或「已损坏，无法打开」？
    a: 这是 macOS Gatekeeper 对未缴纳苹果开发者年费进行公证（Notarization）的开源软件触发的默认安全拦截。切勿使用来源不明的第三方网盘修改包，正确做法是先核实软件确实下载自官方 GitHub Releases 并完成哈希校验，再按苹果官方「隐私与安全性」规范流程放行。
  - q: Surge Mac 可以在 Mac App Store 里直接搜索购买吗？买过 iOS 版 Surge 5 能否免费共用？
    a: 不能。根据 Surge 官方购买说明，Surge Mac 并非通过 Mac App Store 分发，必须前往开发者官网获取独立安装包；同时 iOS 端 Surge 5 与 macOS 端 Surge Mac 属于不同平台与授权体系，不能默认互相免费解锁，具体授权范围应以官方授权说明为准。
  - q: 在 macOS 上开启了系统代理，为什么终端里的 curl、git、brew 或 AI CLI 依然直连报错？
    a: 因为 macOS 图形界面的「系统代理」（由 networksetup 控制）主要供 Safari、Chrome 等遵守系统网络配置的图形应用读取，macOS 终端（zsh/bash）默认不会自动继承 HTTP/SOCKS 代理环境变量。需要在终端按需设置临时代理环境变量，或者启用客户端的增强模式（TUN）。
  - q: 开启客户端增强模式（TUN）后，为什么局域网 AirDrop 隔空投送、NAS 或公司内网打印机失联了？
    a: 因为全局虚拟网卡接管了底层网络路由或将所有域名交给 Fake-IP 引擎解析，如果配置文件没有把私有局域网 IP 段（192.168.0.0/16、10.0.0.0/8、172.16.0.0/12）及 .local 广播域名列入跳过代理名单，就会阻断本地 mDNS 发现与内网通信。
  - q: 退出 macOS 客户端或直接关机后，Safari 和 Chrome 完全打不开任何网页怎么办？
    a: 通常是客户端异常退出时未能自动清除「系统设置 -> 网络 -> 代理」里的本地监听指针。可以进入系统设置对应 Wi-Fi/有线网卡详情的「代理」分页手动关闭网页代理与 SOCKS 代理，或在终端执行 networksetup 命令一键恢复直连。
  - q: macOS 系统自带的「iCloud 专用代理（Private Relay）」能和本地代理客户端同时开启吗？
    a: 不建议同时开启。iCloud 专用代理会接管 Safari 的部分 DNS 与出口转发路径，与 Clash Verge Rev、Surge Mac 等本地客户端的分流规则及 Fake-IP 机制产生叠加冲突，容易导致网页加载缓慢或机场规则分流失效。
  - q: Clash Verge Rev、FlClash 和 sing-box for macOS (SFM) 之间有什么本质差异？
    a: Clash Verge Rev 与 FlClash 基于 Mihomo 内核，面向 Clash YAML 订阅，具备可视化策略组与节点测速；而 sing-box for macOS（SFM）是 sing-box 官方原生客户端，主要面向结构化 sing-box JSON 配置与 Apple 生态原生网络扩展体验。
  - q: 买了飞猫云、隐形人或快狸常规月付，能在 Mac 上用 Clash Verge Rev 吗？
    a: 需要注意套餐与客户端限制。依据资料库与 K-Bridge 记录，快狸常规月付需用自研端，Clash 第三方订阅仅限一次性套餐；隐形人、灵猫网络、闪跃、全球云、SOGO云明确使用专属客户端且不提供订阅；飞猫云不默认兼容 Clash。购买前务必先查兼容性矩阵，并核对商家自研 Mac 端是否原生支持 Apple Silicon。
---

# macOS 机场与代理客户端使用指南

在 macOS 平台上挑选和部署网络代理客户端，既能享受到 Unix 底座与 Apple 网络扩展（Network Extension）带来的稳定性，也必须跨过三大苹果生态特有的门槛：<strong>Apple Silicon 与 Intel 芯片架构分辨、macOS Gatekeeper 未公证开源软件安全校验，以及「系统代理（networksetup） vs 增强模式（TUN / Helper） vs 终端环境变量」之间的路由协同</strong>。

与 Windows 几乎全员开源免费的局面不同，macOS 上同时活跃着两大阵营：一是以 [Clash Verge Rev](/clients/clash-verge-rev/)、FlClash、v2rayN、Hiddify、Karing 和 sing-box for macOS (SFM) 为代表的<strong>开源免费阵营</strong>；二是以 Surge Mac 为代表的<strong>商业原生网络调试阵营</strong>。只有理清各自的分发渠道、提权模型与机场订阅兼容性，才能在 MacBook 或 Mac mini 上搭建出既省电又可随时无痕恢复的工作环境。

## 一、Answer-First：macOS 端选型与安全部署核心结论

1. <strong>客户端选型主线</strong>：如果机场明确开放 Clash YAML 第三方订阅（如 [光速云](/brands/guangsuyun/)、[小明 Cloud](/brands/xiaoming-cloud/)），macOS 首选开源免费的 <strong>[Clash Verge Rev](/clients/clash-verge-rev/)</strong> 或跨端统一的 <strong>FlClash</strong>；如果偏好单节点 URI 与多核心切换，可选 <strong>[v2rayN](/clients/v2rayn/)</strong> 的 macOS 发行版；如果偏好结构化配置且习惯苹果多端同步，可关注官方的 <strong>sing-box for macOS (SFM)</strong> 或 <strong>Karing</strong>；重度网络调试与开发者抓包用户，可在开发者官网了解独立授权的 <strong>Surge Mac</strong>。
2. <strong>芯片与架构铁律</strong>：M1 / M2 / M3 / M4 等 Apple Silicon Mac 务必下载 `arm64`（或 `Universal`）原生包；Intel Mac 务必下载 `x86_64` 包。切勿混装导致后台核心转译耗电甚至驱动报错。
3. <strong>安全与模式底线</strong>：绝对不从网盘或陌生分享站下载所谓“已签名破解版 dmg”；日常办公优先用无需后台常驻守护进程的<strong>「系统代理」</strong>，终端开发用临时环境变量，只有真正需要全局接管或 UDP 流量时再按需开启「增强模式 / TUN」。

## 二、硬件架构与系统权限前置检查：Apple Silicon vs Intel

### 1. 两步确认你的 Mac 芯片架构

macOS 目前存在两代完全不同的处理器指令集，对应 GitHub Releases 页面截然不同的安装文件后缀：
- <strong>Apple Silicon（M1 / M2 / M3 / M4 系列）</strong>：文件后缀通常标注 `aarch64`、`arm64`、`apple-silicon` 或 `universal`（通用双架构包）。
- <strong>Intel 处理器（2020 年及以前多数旧款 Mac）</strong>：文件后缀通常标注 `x86_64`、`x64` 或 `intel`。

<strong>快速核验方法</strong>：点击屏幕左上角苹果图标「关于本机」，查看「芯片」或「处理器」一栏；也可以打开 macOS 自带的「终端（Terminal）」，执行以下命令获得准确系统架构字符串：

```bash
uname -m
```

若终端输出 `arm64`，说明是 Apple Silicon 机型，应坚决优先选择 `arm64` 原生包（原生运行在内存占用、加密吞吐与续航表现上均优于通过 Rosetta 2 转译运行 `x86_64` 安装包）；若输出 `x86_64`，则只能选择 `x86_64` 或 `Universal` 通用安装包。

### 2. macOS 的三层网络接管权限模型

理解 macOS 上代理客户端申请的权限弹窗，有助于你判断软件行为是否合理、日后如何彻底卸载清理：

| 权限层级 | macOS 底层机制 | 代表实现方式 | 权限要求与系统影响 |
|---|---|---|---|
| <strong>第一层：图形系统代理</strong> | `SystemConfiguration` / `networksetup` | 修改 Wi-Fi/以太网配置中的 HTTP/HTTPS/SOCKS 代理地址 | 无需安装内核扩展，极少弹窗要管理员密码；退出软件即刻还原直连 |
| <strong>第二层：特权辅助工具（Helper）</strong> | `SMJobBless` / LaunchDaemons + `utun` | Clash Verge Rev、Clash Party 等在开启 TUN 模式时安装系统服务 | 首次启用需输入开机管理员密码；会在 `/Library/PrivilegedHelperTools` 写入后台守护组件，卸载前需在软件内先卸载服务 |
| <strong>第三层：Apple 网络扩展</strong> | `NetworkExtension`（NEPacketTunnelProvider） | Surge Mac、sing-box for macOS (SFM)、Karing 等 | 走苹果原生安全沙盒机制，会在「系统设置 -> 网络 -> 滤镜与代理 / VPN」注册配置，系统集成度最高、休眠唤醒恢复更稳 |

## 三、macOS 主流客户端选型矩阵与分发渠道对比

依据 `data/clients.json` 与 `data/platforms.json` 的核对档案，macOS 平台主流客户端核心对比如下：

| 客户端名称 | 授权与分发渠道 | 底层核心 | 芯片架构适配 | 支持配置格式 | 定位特点与注意事项 |
|---|---|---|---|---|---|
| <strong>[Clash Verge Rev](/clients/clash-verge-rev/)</strong> | 开源免费（[GitHub 官方仓库](https://github.com/clash-verge-rev/clash-verge-rev)） | Mihomo | arm64 / x86_64 | Clash YAML | 界面现代，支持系统代理与服务提权 TUN 模式；安装后需通过 Gatekeeper 来源校验 |
| <strong>Surge Mac</strong> | 商业付费授权（[官网发布说明](https://nssurge.com/support/mac/release-notes/)） | 自研引擎 | 原生支持 | Surge 配置 / 兼容规则导入 | 苹果生态资深网络调试工具，内置增强模式与 HTTP 抓包；<strong>非 Mac App Store 分发</strong>，授权与 iOS Surge 5 独立 |
| <strong>sing-box for macOS (SFM)</strong> | 官方发布（[Apple 官方客户端文档](https://sing-box.sagernet.org/clients/apple/)） | sing-box | 按官方资产核对 | sing-box JSON、Clash YAML | 官方原生图形端，支持苹果多端配置体系；分发名称与商店入口偶有调整，应从官网文档核对 |
| <strong>FlClash</strong> | 开源免费（[GitHub 官方仓库](https://github.com/concord-net/FlClash)） | Mihomo (ClashMeta) | arm64 / x86_64 | Clash YAML | Flutter 跨平台方案，在 Mac、Windows、Android 间规则视图完全一致 |
| <strong>[v2rayN](/clients/v2rayn/)</strong> | 开源免费（[GitHub 官方仓库](https://github.com/2dust/v2rayN)） | Xray / sing-box | 按发行资产核对 | 节点 URI、Clash YAML、sing-box JSON | 近年来已正式扩展支持 macOS，适合习惯管理多节点列表与双核心切换的用户 |
| <strong>Hiddify</strong> | 开源免费（[GitHub 官方仓库](https://github.com/hiddify/hiddify-app)） | sing-box / Xray | Universal / 分架构 | sing-box JSON、节点 URI | 极简跨端设计，自动优选节点，适合不想研究复杂分流配置的新手 |
| <strong>Karing</strong> | 开源免费（[GitHub 官方仓库](https://github.com/KaringX/karing)） | sing-box | 按官方资产核对 | Clash YAML、sing-box JSON | 原生支持 Clash 与 sing-box 路由规则，适合多订阅整合 |
| <strong>Clash Party</strong> | 开源免费（[GitHub 官方仓库](https://github.com/mihomo-party-org/clash-party)） | Mihomo | 按发行资产核对 | Clash YAML | 原名 Mihomo Party，主打配置覆写与易用桌面界面 |
| <strong>Clash Nyanpasu</strong> | 开源免费（[GitHub 官方仓库](https://github.com/LibNyanpasu/clash-nyanpasu)） | 多内核 | 按发行资产核对 | Clash YAML | 侧重配置迁移与多内核切换增强 |
| <strong>Clash Mi</strong> | 开源免费（[GitHub 官方仓库](https://github.com/KaringX/clashmi)） | Mihomo | 按官方资产核对 | Clash YAML、sing-box JSON | 跨五大系统的轻量 Mihomo 客户端 |

<strong>选型特别提醒：</strong>很多新手听说过 iOS 上著名的 Stash 或 Quantumult X，误以为它们有 Mac App Store 版本可以直接买一份双端通用。根据 `data/clients.json` 核对事实，虽然部分 App Store 应用在 Apple Silicon Mac 上可能标记“为 iPhone/iPad 设计”，但桌面级系统代理、Helper 提权和终端配合体验远不如原生 macOS 客户端；同时，购买 <strong>Surge Mac</strong> 前务必先去 `nssurge.com` 核对授权设备数量与 macOS 大版本升级政策，不要混淆 iOS Surge 5 与 Mac 版安装包。

## 四、Gatekeeper 安全拦截机制与开源软件合规校验指南

几乎每一位第一次在 Mac 上安装 GitHub 开源代理客户端的用户，把 `.app` 拖进「应用程序（Applications）」文件夹并双击时，都会遇到 macOS 弹窗提示：<strong>「无法打开“Clash Verge”，因为 Apple 无法检查其是否包含恶意软件」</strong>，或者在较新 macOS Sequoia / Sonoma 上直接提示<strong>「已损坏，无法打开。你应该将它移到废纸篓」</strong>。

### 1. 为什么会出现这个提示？

这并不代表开源项目一定是病毒，而是 macOS 的 <strong>Gatekeeper（门禁）</strong>机制在起作用。苹果要求在 macOS 上不受阻拦直接运行的软件，必须使用每年缴费的 Apple Developer ID 证书签名并提交苹果公证（Notarization），且从浏览器下载的 dmg 压缩包会被系统打上 `com.apple.quarantine`（隔离属性）标记。许多纯免费开源作者没有申请商业企业签名，就会触发拦截。

### 2. 唯一正确的安全验证与放行流程

<strong>安全底线：切勿在百度、小红书或 Telegram 群里搜索“Mac 破解版”“免验证已签名版”，更不要听信网上教程在恢复模式下关闭系统完整性保护（SIP）！</strong>规范的做法分为两步：

<strong>第一步：验证官方渠道与 SHA-256 完整性</strong>
确保 dmg 安装包百分百下载自该客户端的官方 GitHub Releases（例如 `github.com/clash-verge-rev/clash-verge-rev/releases`）。下载后打开终端，计算本地安装包哈希值并与发布页比对：

```bash
shasum -a 256 ~/Downloads/Clash.Verge_*.dmg
```

<strong>第二步：通过系统设置「隐私与安全性」规范放行</strong>
1. 正常打开经过校验的 `.dmg` 镜像，将软件图标拖入「Applications（应用程序）」文件夹。
2. 首次在启动台或应用程序里双击打开，当系统弹出拦截警告时，点击「好 / 完成」（不要点移到废纸篓）。
3. 打开 Mac 左上角 <strong>「系统设置」 -> 「隐私与安全性」</strong>，向下滚动到「安全性」区域，你会看到一条提示：「已阻止使用“Clash Verge”，因为无法验证其开发者」，点击旁边的 <strong>「仍要打开」</strong>，输入一次开机密码或 Touch ID 即可永久放行该正版应用。
4. 若是 macOS 较新版本提示「已损坏」，先二次确认文件哈希与 GitHub 官方发布完全吻合后，可查阅项目官方 GitHub README/FAQ 对 Apple 公证状态与合规处理方法的说明（例如先核实下载完整未断流，并优先选用已完成签名的正式 Release 版本）。

## 五、系统代理、增强模式（TUN）与 macOS 终端开发链路配置

macOS 是程序员、设计师与科研人员的主力系统，很多人遇到最困惑的问题就是：<strong>“为什么 Safari 和 Chrome 已经能顺畅打开海外网页了，但我在 Terminal 里跑 `brew update`、`git clone`、`pip install` 或者启动 Claude Code / Gemini CLI 时依然卡死或超时？”</strong>

### 1. 理解图形系统代理 vs 增强模式（TUN）

当你在 Clash Verge Rev 中仅开启「系统代理」时，客户端调用底层命令把代理地址写入 macOS 当前网络服务的 HTTP/HTTPS/SOCKS 配置中（你可以在「系统设置 -> 网络 -> 当前 Wi-Fi 详情 -> 代理」里亲眼看到 `127.0.0.1:7897` 被自动打开）。
- <strong>谁会走这个代理？</strong>Safari、Chrome、Edge、App Store、Mail 等遵循苹果 `CFNetwork` 系统配置的应用。
- <strong>谁默认无视这个代理？</strong>macOS 自带的 `zsh` / `bash` 终端里的绝大多数命令行程序（`curl`、`git`、`ssh`、`brew`、`npm`、`pip`、`go`、`cargo`、`docker` 等），以及部分未集成系统代理读取逻辑的跨平台桌面端。

### 2. 零侵入终端开发方案：按需开关 Shell 代理变量（推荐）

如果你只是偶尔在终端拉取代码或使用 AI CLI，<strong>完全没必要为了终端长期开启需要安装特权守护进程的增强模式（TUN）</strong>。打开 macOS 用户主目录下的 `~/.zshrc` 配置文件，加入一组可随时开启、随时撤销的轻量函数（以本地混合端口 `7897` 为例，实际请填写你客户端显示的端口）：

```zsh
proxy_on() {
  export http_proxy="http://127.0.0.1:7897"
  export https_proxy="http://127.0.0.1:7897"
  export all_proxy="socks5://127.0.0.1:7897"
  echo "终端代理已开启 (127.0.0.1:7897)"
}

proxy_off() {
  unset http_proxy https_proxy all_proxy HTTP_PROXY HTTPS_PROXY ALL_PROXY
  echo "终端代理已关闭，恢复直连"
}
```

保存后执行 `source ~/.zshrc`。平时正常使用终端，一旦遇到需要加速的命令，先敲一下 `proxy_on`，跑完再敲一下 `proxy_off` 或直接关闭当前标签页即可。这种做法<strong>零权限修改、零系统驱动侵入、永远不会弄坏内网连接</strong>。

### 3. 何时才需要开启「增强模式 / TUN 模式」？

当你遇到以下三类情况时，单靠终端环境变量不够用，可以按需在 Clash Verge Rev 中安装 Service Mode 并开启「TUN 模式」，或在 Surge Mac / SFM 中启用「增强模式」：
1. 你使用的第三方桌面应用、游戏启动器、IDE 插件（如部分 JetBrains / Xcode Swift Package Manager 拉取或特定模拟器）既不读取系统代理，也没有地方手动填写 HTTP 代理端口。
2. 某些协议或程序需要走底层 UDP 流量，而普通 HTTP 代理无法覆盖。
3. 你希望整台 Mac 的所有网络请求统一按照配置文件的 `rules` 分流规则与 DNS 引擎处理。

<strong>开启增强模式时的必须检查项</strong>：确保你的配置文件的绕过列表（`skip-proxy` 或路由直连规则）中已经包含 `127.0.0.1`、`localhost`、`10.0.0.0/8`、`172.16.0.0/12`、`192.168.0.0/16` 以及 `*.local`，否则会严重影响公司内网、NAS 访问、Sidecar 随航和 AirDrop 隔空投送。

## 六、macOS 从零部署 Clash Verge Rev / SFM 与无痕还原 SOP

### 1. Clash Verge Rev 标准部署五步法

1. <strong>核对系统环境并安装</strong>：确认 `arm64` 或 `x86_64`，从官方 GitHub Releases 下载对应 `.dmg` 并校验 SHA-256，拖入「应用程序」，在「隐私与安全性」放行首次启动。
2. <strong>导入机场订阅</strong>：从支持 Clash 第三方订阅的机场面板（如 [光速云](/brands/guangsuyun/)）复制完整的订阅链接，粘贴到 Clash Verge Rev 的「订阅」页面下载配置。如遇超时，先确认右上角「系统代理」和「TUN 模式」处于关闭状态后再点刷新。
3. <strong>检查规则与延迟</strong>：切换模式为<strong>「规则（Rule）」</strong>，展开地区分组测速验证香港、台湾、日本、新加坡或美国节点延迟是否正常返回。
4. <strong>按需启动网络开关</strong>：日常办公只打开「系统代理」即可；需要测试终端工具且不想设环境变量时，再点击「服务模式」旁边的盾牌图标授权密码安装系统服务，然后打开「TUN 模式」。
5. <strong>完整卸载与无痕还原（可逆操作）</strong>：未来如果决定更换软件或卸载 Clash Verge Rev，千万不要直接把图标拖进废纸篓了事！<strong>正确顺序是：</strong>先关闭「TUN 模式」开关 -> 再关闭「系统代理」开关 -> 进入「服务模式」弹窗点击「卸载（Uninstall Service）」输入密码清理后台守护进程 -> 彻底退出 Clash Verge Rev -> 最后再把 `.app` 移入废纸篓。这样可以 100% 避免残余服务或死掉的代理端口导致 Mac 断网。

### 2. sing-box for macOS (SFM) 的 Apple 原生使用要点

对于已经习惯 sing-box JSON 格式或者希望一套配置同步到 iPhone (SFI) 的用户，SFM 提供了高度一致的 Apple 原生体验。部署前需前往 `sing-box.sagernet.org/clients/apple/` 确认最新的安装方式（包括独立 dmg 分发或对应地区 App Store 入口变化）。由于 SFM 依赖苹果 `NetworkExtension` 接口，首次连接时系统会提示「“sing-box”想添加代理/VPN 配置」，点击允许并验证指纹即可在「系统设置 -> 网络」中统一管理连接开关，无须像第三方开源内核那样额外编写系统级启动守护脚本。

## 七、macOS 常见网络异常与断网故障排查树

对照 `data/diagnostics.json` 与桌面运维高频问题，遇到 Mac 异常时按以下顺序排查：

### 故障 1：退出客户端或重启 Mac 后，Safari / Chrome 彻底打不开网页（微信可能还正常）

<strong>根因</strong>：客户端非正常退出前，系统设置里的网页/SOCKS 代理指针没被自动关掉。
<strong>一键排查与修复命令</strong>：打开「终端」，查看当前 Wi-Fi（若插网线把 `"Wi-Fi"` 换成对应网络名称如 `"Ethernet"`）的代理开关状态，并一键关闭：

```bash
networksetup -setwebproxystate "Wi-Fi" off
networksetup -setsecurewebproxystate "Wi-Fi" off
networksetup -setsocksfirewallproxystate "Wi-Fi" off
```

执行完上述三条命令，或者直接进入「系统设置 -> 网络 -> Wi-Fi -> 详细信息 -> 代理」把几个开关手动点灭并点「好」，浏览器立刻恢复正常。

### 故障 2：启用增强模式（TUN）后，Mac 无法 AirDrop、连不上公司内网或 NAS

<strong>根因</strong>：Fake-IP 虚拟网段与局域网广播（mDNS / Bonjour）或内网私有域名解析冲突。
<strong>排查步骤</strong>：
1. 检查配置文件的 DNS 与 `tun` 设置，确保内网域名后缀（如公司内部 `.corp`、`.lan` 以及苹果 `.local`）在 `fake-ip-filter` 跳过列表中。
2. 确认分流规则第一优先级包含 `GEOIP,LAN,DIRECT` 或 `IP-CIDR,192.168.0.0/16,DIRECT` 等局域网直连规则。
3. 临时检验办法：关闭 TUN 模式切回普通系统代理，如果 AirDrop 与 NAS 瞬间恢复，即可 100% 确认为 TUN 路由或 Fake-IP 过滤项缺失。

### 故障 3：能连上节点但打不开特定网站，怀疑系统 DNS 缓存污染

macOS 内置了 `mDNSResponder` 缓存机制，切换网络环境或开启/关闭代理后如果仍残留旧的被污染 IP，可在终端执行一次标准的 DNS 缓存刷新（无任何破坏性，仅清理临时解析缓存）：

```bash
sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder
```

同时检查 Chrome / Firefox / Edge 设置中是否开启了「使用安全 DNS（DoH）」，如果浏览器自己走了外部 DoH，容易与客户端本地分流 DNS 冲突，建议在排查时先暂关浏览器内的自定义 DoH 开关。

### 故障 4：MacBook 合盖休眠再唤醒后，代理图标显示已连接但所有网页转圈超时

<strong>根因</strong>：合盖休眠期间物理网卡断网重连、IP 发生变化，部分旧内核维持的旧连接池或 TUN 路由表处于半挂起状态。
<strong>排查步骤</strong>：先点击客户端的「重启核心」或切换关闭再重新打开一次「系统代理 / TUN」开关；如仍超时，检查右上角菜单栏时间是否与网络同步，并交叉切换 2 个不同地区节点核实是否是机场单节点临时维护。

### 故障 5：iCloud 专用代理（Private Relay）与本地客户端冲突提示

如果你订阅了 iCloud+ 并在「系统设置 -> Apple ID -> iCloud -> 专用代理」开启了该功能，它会在 Safari 访问网页时自动接管流量，导致本地代理软件的分流策略失效甚至彼此卡顿。建议在使用本地代理客户端时，进入系统设置暂时关闭「iCloud 专用代理」，并将本地客户端职责与系统设置分离清楚。

## 八、macOS 多端协同与机场订阅兼容性核查（34 品牌视角）

许多 macOS 用户同时也持有 iPhone 或 iPad，因此选择机场时往往需要一条订阅同时喂给 Mac 端的 Clash Verge Rev / SFM 与 iOS 端的 Shadowrocket / Stash。结合 `data/brands.json` 与 [K-Bridge 兼容性矩阵](/compatibility/)，以下是选购前必须厘清的四类品牌特征：

1. <strong>明确兼容 macOS Clash 第三方订阅的品牌</strong>：[光速云](/brands/guangsuyun/)（#1 第一主推，资料明确列明 Clash 与 Shadowrocket 第三方订阅，VLESS 等协议与七档套餐全覆盖，适合 Mac 上用 Clash Verge Rev + iPhone 上用 Shadowrocket/Stash 的经典组合）与 [小明 Cloud](/brands/xiaoming-cloud/)（#16，同样明确列明 Clash 与 Shadowrocket 第三方订阅）。
2. <strong>明确区分套餐类型的品牌</strong>：[快狸](/brands/kuaili/)（#13 重点商业推荐）在原始资料中标明：常规月付及周期套餐须使用快狸自研客户端，Clash 与 Shadowrocket 仅限一次性套餐。如果你的主要设备是 Mac + iPhone 并坚持用第三方软件，切勿错买其常规月付档。
3. <strong>明确注明专属客户端、无订阅链接的品牌</strong>：[隐形人](/brands/invisible/)、[灵猫网络](/brands/civetnet/)、[闪跃](/brands/flashleap/)、[全球云](/brands/globalcloud/) 与 [SOGO云](/brands/sogoyun/) 正文均明确标注采用专属客户端登录且不提供订阅链接（SOGO云 资料列出支持四大系统自研端，但无通用订阅）；[Firefly](/brands/firefly/) 与 [无忧链接](/brands/worryfree/) 存在正文专属端与旧汇总第三方表述冲突。使用这类品牌的专属 Mac 客户端时，<strong>务必向商家核实其 Mac 端是否原生支持 Apple Silicon (`arm64`) 且具备完整的 Gatekeeper 合法签名</strong>。
4. <strong>同时标注自研端与第三方订阅但具体软件名单待核对的品牌</strong>：如 [暮光加速](/brands/twilight/)（列全平台与多设备在线，具体第三方订阅未确认）、[飞猫云](/brands/flycat/)（主打专属客户端，不默认兼容 Clash）、[微风网络](/brands/breezenet/)、[大佬云](/brands/dalaoyun/)、[星岛梦](/brands/xingdaomeng/)、[极连云](/brands/jilianyun/)、[速界](/brands/speedworld/)、[U1S1](/brands/u1s1/)、[唯兔云](/brands/weitu/)、[光年梯](/brands/guangnianti/)、[二猫云](/brands/ermaoyun/)、[Roxi](/brands/roxi/)、[一翻云](/brands/yifanyun/)、[可信云](/brands/kexinyun/)、[闪电鼠](/brands/shandianshu/)、[云界线](/brands/yunjiexian/)、[榴莲云](/brands/liulianyun/)、[神行加速](/brands/shenxing/)、[环球梯](/brands/huanqiuti/) 与 [梯子云](/brands/tiziyun/)。建议在购买多年套餐前，先前往 [K-Bridge 兼容性中心](/compatibility/) 查询最新记录，并用月付入门套餐完成 Mac 本机测试。

| macOS 交付形态 | 代表品牌清单 | Mac 客户端推荐路径 | 购买前核验要点 |
|---|---|---|---|
| <strong>明确开放 Clash 第三方订阅</strong> | [光速云](/brands/guangsuyun/)、[小明 Cloud](/brands/xiaoming-cloud/) | 首选 Clash Verge Rev、FlClash 或 Clash Party | 结合 iPhone 端（Shadowrocket/Stash）可实现同一套订阅跨苹果双端复用 |
| <strong>按套餐限制第三方订阅</strong> | [快狸](/brands/kuaili/) | 常规月付须用快狸自研 Mac 端；一次性套餐可用第三方 Clash 客户端 | 下单前确认所选套餐是否允许导出第三方配置，避免误买常规月付 |
| <strong>明确仅限专属客户端、无订阅</strong> | [隐形人](/brands/invisible/)、[灵猫网络](/brands/civetnet/)、[闪跃](/brands/flashleap/)、[全球云](/brands/globalcloud/)、[SOGO云](/brands/sogoyun/) | 须从商家后台获取 Mac 专属安装包 | 务必核实自研 Mac 端是否提供 Apple Silicon (`arm64`) 原生包及稳定更新 |
| <strong>正文档案与汇总口径存在冲突</strong> | [Firefly](/brands/firefly/)、[无忧链接](/brands/worryfree/) | 先向商家客服确认是否开放通用订阅与 Mac 端形式 | 若无 Clash/sing-box 订阅出口，则无法接入第三方客户端 |
| <strong>历史归档记录（非现行推荐）</strong> | [宇宙云](/brands/yuzoucloud/)、[灵动云](/brands/lingdongcloud/)、[浪网](/brands/wavenet/)、[边缘节点](/brands/edgenova/) | 当前客户端兼容性与架构支持未知 | 缺乏当前在售与客户端维护证据 |

## 九、macOS 多网络环境协同与开发者工具链完整代理指南

Mac 用户往往同时身处居家 Wi-Fi、公司有线办公网（伴随企业 VPN 或内网网关）、咖啡厅公共热点以及高校校园网等复杂场景。在不破坏系统底层稳定性的前提下，掌握以下开发工具链与网络切换技巧，可以显著降低日常折腾成本。

### 1. 企业内网、高校校园网与公司 VPN 的共存策略

很多 Mac 办公用户遇到最头疼的状况是：一旦打开客户端的系统代理或增强模式，公司的内部 OA、GitLab 私服、Jira、Confluence 或者高校图书馆文献库就再也打不开了。
- <strong>策略一：利用系统代理「绕过列表（Bypass）」+ 分流前置规则</strong>。在 Clash Verge Rev 的「设置 -> 系统代理设置 -> 代理绕过域名/IP」中，保留默认的内网网段（`127.0.0.1`、`localhost`、`192.168.*`、`10.*`、`172.16.*-172.31.*`、`*.local`），同时将公司内网根域名（例如 `*.corp.example.com`）追加进去。这样即使开启了全局或者规则模式，浏览器访问公司内部系统时也不会经过本地代理端口。
- <strong>策略二：macOS 多「网络位置（Locations）」隔离</strong>。在 macOS「系统设置 -> 网络 -> 底部下拉菜单 -> 位置 -> 编辑位置」中，可以分别为「居家宽带」与「公司办公」建立两套独立网络位置。即便你在办公位置下连接了公司专用的 Cisco AnyConnect / WireGuard / SSL VPN，在切换场景时也可以互不干扰，避免某一套残留 DNS 地址污染另一套网络。
- <strong>策略三：公司 VPN 与个人代理的硬性先后原则</strong>。在需要接入公司加密内网 VPN 时，建议暂时关闭本地机场客户端的「TUN 模式 / 增强模式」，因为两套底层虚拟网卡同时篡改 `utun` 路由表极易引发 DNS 回环与断网；如果确需一边连内网一边查海外技术文档，优先仅开普通系统代理并在绕过名单里排除公司内网网段。

### 2. macOS 开发者工具链独立代理清单（免开全局 TUN）

对于程序员来说，除了前文提到的 `.zshrc` 中 `proxy_on` / `proxy_off` 环境变量外，还有几款高频开发工具在 macOS 下拥有自己独立的网络配置文件或读取机制，必须分别处理：

| 开发工具 / 运行环境 | 代理读取特性 | macOS 推荐配置与撤销方法 |
|---|---|---|
| <strong>Homebrew (`brew`)</strong> | 默认读取当前终端会话中的 `http_proxy`、`https_proxy` 与 `all_proxy` | 在终端先执行 `proxy_on` 再运行 `brew install` 或 `brew update`，完毕后执行 `proxy_off`；如仅遇到 `bottles` 下载慢，优先配合国内高校官方开源镜像更为稳妥 |
| <strong>Docker Desktop for Mac</strong> | 运行在轻量级 Linux 虚拟机中，不自动跟随终端环境变量，但会同步 macOS 图形系统代理或读取自身设置 | 打开 Docker Desktop ->右上角「Settings -> Resources -> Proxies」，手动填入或开启跟随系统代理；注意容器内部访问宿主机代理不要写 `127.0.0.1`，应使用 `http://host.docker.internal:7897`（同时需确保客户端未禁止回环或虚拟网桥接入） |
| <strong>Git（HTTPS 与 SSH 协议）</strong> | `git clone https://...` 读取 `http.proxy`；但 `git clone git@github.com:...` 走 SSH 22 端口，默认不吃 HTTP 代理 | 若经常遇到 GitHub SSH 22 端口超时，可在 `~/.ssh/config` 中针对 `Host github.com` 使用系统自带的 `nc`（Netcat）通过本地代理隧道转发，或者直接改用 HTTPS 仓库地址配合 `git config` |
| <strong>Python (`pip` / `uv` / `conda`)</strong> | `pip` 与 `uv` 在激活 `proxy_on` 环境变量后自动生效；部分旧版包管理器对 `socks5://` 协议支持需要安装 `pysocks` | 推荐环境变量统一使用 `http://127.0.0.1:7897`（绝大多数现代桌面端混合端口均同时兼容 HTTP 与 SOCKS5，且 Python 对 HTTP 代理兼容性远好于 SOCKS5） |
| <strong>Node.js (`npm` / `pnpm` / `yarn`)</strong> | 既支持读取终端 `HTTPS_PROXY` 环境变量，也支持独立写入 `~/.npmrc` | 临时使用建议直接用 `proxy_on` 环境变量，不要长期把 `proxy=...` 写死在 `~/.npmrc` 里，以免日后关闭客户端忘记修改导致安装国内镜像包报错 |
| <strong>Xcode / Swift Package Manager</strong> | Xcode 图形界面读取 macOS 系统代理，但命令行 `xcodebuild` 拉取依赖包有时不继承图形配置 | 拉取大型 GitHub Swift 依赖前，在终端先执行 `proxy_on` 再调用命令行工具，或在图形界面使用系统代理拉取 |

<strong>GitHub SSH 走本地 HTTP 代理的可逆示例（写入 `~/.ssh/config`，无需修改全机路由）：</strong>

```text
Host github.com
  Hostname ssh.github.com
  Port 443
  User git
  ProxyCommand nc -X connect -x 127.0.0.1:7897 %h %p
```

如果日后不再需要 SSH 走本地代理，只需在 `~/.ssh/config` 中删除或注释这 5 行内容即可瞬间还原。

## 十、Apple Silicon 续航内存治理、终端诊断命令与彻底清理清单

在 MacBook Air / MacBook Pro 移动办公场景下，客户端后台常驻是否省电、休眠会不会偷跑电量、以及不想用某款软件时能不能清理干净，往往是苹果用户最在意的使用体验细节。

### 1. 不同技术栈客户端在 Apple Silicon 上的资源特征

- <strong>原生 Swift / Objective-C + NetworkExtension（如 Surge Mac、sing-box for macOS (SFM)）</strong>：界面与系统内核高度贴合，Apple Silicon 原生运行内存占用通常极低，在 MacBook 合盖休眠与唤醒切换 Wi-Fi 时由苹果网络扩展框架统一托管，几乎不会出现后台无响应或风扇异常空转。
- <strong>Tauri / Rust + WebView（如 Clash Verge Rev）</strong>：界面层复用 macOS 自带的 WebKit 渲染引擎（比携带完整 Chromium 内核的 Electron 轻量得多），平时在菜单栏最小化常驻后内存占用可控；关键核心 `mihomo` 原生 `arm64` 编译，加解密吞吐几乎不占用显著 CPU 资源。
- <strong>Flutter 跨平台框架（如 FlClash）</strong>：图形绘制流畅度高、多端 UI 一致性强，但需始终确认安装的是 `arm64` 原生发行版而非依靠 Rosetta 2 转译运行的 `x86_64` 包（打开「活动监视器 -> CPU」标签，查看「种类」一栏必须显示为 <strong>「Apple」</strong> 而非「Intel」）。

### 2. 三条标准只读终端诊断命令（零系统改动）

当 Mac 上出现网页异常、代理好像没生效或者端口冲突时，打开「终端」运行以下三条纯只读检查命令，能快速定位真相：

<strong>第一步：查看当前 macOS 真实生效的系统代理状态字典</strong>

```bash
scutil --proxy
```

输出中如果看到 `HTTPEnable : 1` 且 `HTTPProxy : 127.0.0.1`、`HTTPPort : 7897`，说明图形系统代理已正确写入操作系统；如果看到 `HTTPEnable : 0` 但你以为代理开着，说明客户端开关未真正写入系统或被其他软件重置。

<strong>第二步：列出 macOS 所有网络适配器名称（用于 `networksetup` 精准排障）</strong>

```bash
networksetup -listallnetworkservices
```

部分接了雷雳扩展坞有线网卡或 iPhone USB 共享网络的 Mac，当前活动网卡名称可能是 `"USB 10/100/1000 LAN"` 或 `"Thunderbolt Ethernet"` 而不是 `"Wi-Fi"`，使用这条命令查清准确名称后再执行代理清理或检查，才不会报错 `is not a recognized network service`。

<strong>第三步：检查本地代理端口（如 `7897`、`7890`、`10808`）是否被其他程序抢占</strong>

```bash
lsof -i :7897
```

如果同时装过两个不同品牌的客户端且同时开启了开机自启，这条命令能一眼看出究竟是哪一个进程占着端口。

### 3. macOS 客户端彻底停用与无痕卸载检查清单

在 macOS 上，普通软件把 `.app` 拖进废纸篓就算卸载完毕，但<strong>安装过增强模式/特权辅助工具（Helper）或网络扩展（Network Extension）的代理软件绝不能直接删包了事</strong>。严格执行以下四步，保证系统恢复出厂级干净状态：

1. <strong>归零所有网络接管开关</strong>：在客户端主界面先手动关闭「TUN / 增强模式」，再关闭「系统代理」，确认菜单栏没有残留代理图标。
2. <strong>软件内卸载特权服务</strong>：对于 Clash Verge Rev 等带 Service Mode 的客户端，进入设置页面点击「卸载服务」并输入密码；对于使用 `NetworkExtension` 的 Surge Mac / SFM，前往「系统设置 -> 网络 -> 滤镜与代理 / VPN」确认旧的配置描述已被移除（如果仍残留，点击右侧信息按钮选择移除配置）。
3. <strong>核查残留守护进程目录</strong>：完全退出客户端后，在终端或访达（`Shift + Command + G`）检查 `/Library/PrivilegedHelperTools` 与 `/Library/LaunchDaemons` 中是否还有对应软件遗留的 Helper 文件，若有遗留且已卸载主程序，按软件官方卸载文档清理。
4. <strong>清理软件本体与本地缓存</strong>：最后再将 `/Applications/` 下的客户端移入废纸篓；如果需要连带清理配置文件（包含订阅地址缓存），在确认已完成备份的前提下再按需删除 `~/Library/Application Support/` 下的对应应用目录，防止个人订阅凭证残留在本机旧账户目录中。

## 十一、macOS 浏览器、桌面 AI 客户端与局域网生态协同

在 Mac 上搭建工作流时，很多用户会发现浏览器、本地 AI 应用以及苹果自家的局域网联动功能之间存在微妙的边界，处理好以下三项场景可以省去大量排查时间。

### 1. Safari / Chrome / Arc / Firefox 的系统代理读取差异

- <strong>Safari、Chrome 与 Arc 浏览器</strong>：原生直接读取 macOS `SystemConfiguration` 系统代理。只要在 Clash Verge Rev 或 Surge Mac 中启用系统代理，这三个浏览器几乎立刻同步生效。需要注意两点：第一，Safari 若同时开启了 iCloud+ 专用代理（Private Relay），会与本地规则分流冲突，建议关闭专用代理；第二，Chrome/Arc 用户切勿额外在浏览器里开启旧的代理切换插件（如 SwitchyOmega 自定义端口模式），否则插件会接管系统设置导致桌面客户端开关失灵。
- <strong>Firefox 火狐浏览器</strong>：在 macOS 下默认使用独立网络策略或可能自带 DoH（DNS over HTTPS）配置。打开 Firefox 设置搜索「代理」或「Network Settings」，确认已设为<strong>「使用系统代理设置」</strong>，并在测试阶段暂时排查其内置的 DNS over HTTPS 选项是否绕过了本地分流规则。

### 2. Mac 桌面端 AI 工具与局域网生态（AirPlay / Time Machine / 随航）

- <strong>ChatGPT for Mac、Claude Desktop 与 Cursor</strong>：许多苹果生态用户喜欢直接下载 ChatGPT 官方 macOS 客户端或 Claude 桌面版配合快捷键呼出。这类桌面应用若走普通的系统 HTTP 代理在特定网络下出现连接中断或登录回调失败，可以按需在确认安全的前提下临时开启客户端「增强模式（TUN）」完成登录验证与调用；同时务必注意，节点连通仅仅是前提，如果选了香港节点往往会被平台政策直接拒绝访问（具体支持地区与账户条件详见 [AI 与应用场景说明](/scenarios/)）。
- <strong>AirPlay 隔空播放、Time Machine 时间机器与 NAS 挂载</strong>：只要你把家庭 NAS 作为时间机器无线备份盘，或者经常从 Mac 向 Apple TV / 智能电视投屏，开启增强模式时必须保证配置文件里的 `skip-proxy` 或 `DIRECT` 规则优先放行了私有局域网网段（`192.168.0.0/16`、`10.0.0.0/8`、`172.16.0.0/12`）与 `.local` 域名的 mDNS 广播。否则不但隔空投送找不到设备，连每小时自动触发的 Time Machine 备份也可能莫名其妙失败甚至试图绕道代理超时。

## 十二、不同 Mac 人群典型配置蓝图与上线前核查清单

| 使用者画像 | 推荐客户端组合 | 网络模式日常策略 | 重点避坑事项 |
|---|---|---|---|
| <strong>轻度办公与学术查阅</strong>（MacBook Air + 网页/Office/文献检索） | Clash Verge Rev 或 FlClash（开源免费 `arm64` 原生版） | 仅开启<strong>「系统代理」+「规则模式」</strong>；无需安装后台服务 | 保持 Safari 关闭 iCloud 专用代理；退出软件前确认关闭代理开关 |
| <strong>全栈开发与 AI 工具重度用户</strong>（MacBook Pro + 终端 CLI / Docker / IDE） | Clash Verge Rev（日常系统代理 + `.zshrc` 临时变量），或 Surge Mac（官方独立授权） | 日常使用 `proxy_on`/`proxy_off` 环境变量；仅多 IDE 或原生应用无法读取代理时开 TUN | 记得在 Docker Desktop 独立配置代理，并在 `~/.ssh/config` 按需配置 GitHub 隧道 |
| <strong>Mac mini 家庭常驻桌面主机</strong>（有线千兆网 + 兼做局域网设备代理节点） | Surge Mac、Clash Verge Rev 或 SFM（配置随系统启动） | 若确需让客厅电视或测试机借道 Mac mini，可在家内网开启 Allow LAN 并配合路由器固定局域网 IP | 确保 Mac mini 关闭自动休眠防止断连；务必把 `192.168.0.0/16` 与时间机器 NAS 设为直连 |

### macOS 部署验收七步快查表

1. <strong>架构准确</strong>：在终端跑通 `uname -m` 与活动监视器确认软件进程为原生「Apple」（Apple Silicon 机型）或「Intel」，未误装跨架构版本。
2. <strong>来源干净</strong>：安装包只取自官方 GitHub Releases、苹果官方 App Store 或开发者官网（如 Surge Mac 的 `nssurge.com`），并经过 `shasum -a 256` 校验，严格通过系统「隐私与安全性」规范放行。
3. <strong>兼容核清</strong>：已在 [K-Bridge 兼容性中心](/compatibility/) 核实所用机场支持 macOS 自研客户端或开放对应通用订阅格式，避免像快狸常规月付那样受限而无法导入第三方端。
4. <strong>内网直连</strong>：已将 `.local` 及私有网段加入绕过名单，确保公司内网、AirDrop 隔空投送、AirPlay 与时间机器备份正常。
5. <strong>终端按需</strong>：已掌握 `proxy_on` / `proxy_off` 按需切换终端代理，不必长期挂着高权限服务进程。
6. <strong>缓存通畅</strong>：如遇域名异常或刚切完配置，知道通过 `scutil --proxy` 查看真实系统字典并用 `dscacheutil -flushcache` 安全刷新缓存。
7. <strong>可逆退路</strong>：完全掌握关闭增强模式 -> 关闭系统代理 -> 软件内卸载特权服务（Service Mode）的无痕还原步骤，保证任何情况下 Mac 都能瞬间回到原生直连状态。

## 十三、macOS 虚拟机、轻量容器与外接拓展坞热插拔网络协同

在 Apple Silicon Mac 上运行 Linux 虚拟机、轻量容器（OrbStack）或通过外接雷雳拓展坞切换有线千兆网时，代理链路的边界同样值得单独梳理，以免在演示或编译环境中突然断流。

### 1. Parallels Desktop / VMware Fusion / UTM 与 OrbStack 代理互通

- <strong>共享网络（NAT 模式）下的虚拟机访问宿主机代理</strong>：当你只在 Mac 宿主机安装了 Clash Verge Rev 或 Surge Mac，而虚拟机里的 Windows 或 Ubuntu 需要拉取外部依赖包时，通常不需要在虚拟机里重复装一套代理客户端。只要在 Mac 客户端设置中临时勾选「允许局域网连接（Allow LAN）」（记下端口号如 `7897`），再在虚拟机系统里查到默认网关 IP（即 Mac 宿主机在虚拟交换机上的地址，如 `10.211.55.2` 或 `192.168.64.1`），把虚拟机内浏览器或终端的 HTTP 代理指向该网关地址与端口即可。需要注意：如果虚拟机仅临时使用，用完后顺手关掉 Mac 端的 Allow LAN，确保咖啡厅公共 Wi-Fi 下的端口安全。
- <strong>OrbStack 轻量容器环境</strong>：相较于传统桌面虚拟机软件，许多 Mac 开发者选择 OrbStack 运行 Docker 容器与 Linux 发行版。OrbStack 会自动接管并同步宿主机 macOS 的系统代理变化，也可以直接通过内部域名 `host.internal`（或通用容器网关）穿透访问宿主机端口，省去频繁手改 IP 地址的麻烦。

### 2. 雷雳拓展坞有线网卡与多网卡优先级热插拔恢复

许多 MacBook 办公族回到工位时直接插上 Type-C / 雷雳拓展坞接通公司有线网线，拔掉拓展坞时又瞬间切回无线 Wi-Fi。在 macOS「系统设置 -> 网络」右侧的「设置服务顺序」中，系统默认会让后插入的 USB/雷雳有线网卡排在 Wi-Fi 上方。当物理接口在毫秒级发生主备切换时，正在运行增强模式（TUN）的第三方内核可能依然绑定在旧接口缓存上，或者由于 `networksetup` 只写入了 `"Wi-Fi"` 服务的系统代理而忽略了 `"USB 10/100/1000 LAN"` 服务，从而出现<strong>“拔掉网线或插上网线后突然打不开国外网页”</strong>的假死现象。遇到这种热插拔断流，只需先在客户端菜单栏关闭再重新点开一次「系统代理 / 增强模式」，让客户端重新对当前排在第一位的活动网络接口下发配置即可秒级恢复。
