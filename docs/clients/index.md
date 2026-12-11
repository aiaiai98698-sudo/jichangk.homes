---
title: 机场代理客户端大全（28 份全平台软件档案）：下载渠道、内核与兼容性｜机场跨 JichangK
shortTitle: 客户端中心
description: 完整收录 28 份跨平台机场代理客户端档案，涵盖 Windows、macOS、Android、iOS、Linux 与 OpenWrt，区分官方项目入口、内核生态、收费授权与归档状态，提供 GitHub 与 App Store 渠道核验 SOP。
schemaType: CollectionPage
sectionTag: 客户端中心 · 28 份档案
dataStatusLabel: 资料已查阅 · 2026-12-09
sourceNote: 通用机场代理客户端大全与 SEO/GEO/AEO 知识库 V2.0
datePublished: '2026-12-10'
dateModified: '2026-12-10'
faqs:
  - q: 为什么不能随意从百度搜索结果第一页下载 Clash 或 Shadowrocket？
    a: 搜索引擎广告位和第三方搬运站点常混杂捆绑木马、篡改订阅令牌或植入后门的假冒安装包。机场跨仅收录原始开源 GitHub 仓库或官方 App Store 产品页入口，安装前仍须逐项核对发布者身份、产品 ID 与安装包哈希校验值。
  - q: 客户端显示已停止维护或项目归档还能继续用吗？
    a: 已归档项目（如早期的 Clash for Windows 分支以及于 2026-11-21 归档的 NekoBox for Android）不再接收安全漏洞补丁或现代协议更新（如 Hysteria 2 与 AnyTLS），且部分归档项目的同名商店版本曾出现被第三方控制的风险警告，建议有序迁移至 Clash Verge Rev、v2rayN、FlClash 或 sing-box 生态。
  - q: 免费开源客户端与 App Store 付费客户端在安全性或节点速度上有差距吗？
    a: 两者在代理传输速度上没有本质高下之分，连接速度主要取决于机场线路质量、本地宽带与底层协议实现。付费区别来源于平台生态与开发投入：Windows、Android 与 Linux 拥有大量活跃的开源免费软件，而 iOS / iPadOS 受限于封闭分发机制，Shadowrocket、Stash、Quantumult X 与 Surge 5 等工具采取商店独立收费模式。
  - q: 购买了支持第三方订阅的机场套餐，是不是所有 28 款客户端都能通用？
    a: 不是。是否可用取决于三层条件同时满足：第一，机场套餐明确开放第三方订阅且未限死自研客户端（例如快狸常规月付仅限自研）；第二，机场下发的配置格式（Clash YAML、sing-box JSON 或节点 URI）能被该客户端解析；第三，客户端底层内核版本支持节点使用的传输协议（如 VLESS、Hysteria 2、AnyTLS）。
  - q: 开源项目发生仓库迁移或改名后，如何判断新地址是否可信？
    a: 应观察原官方仓库是否带有 GitHub 原生跳转记录或归档置顶说明，例如 FlClash 由原仓库 chen08209/FlClash 跳转至 concord-net/FlClash，Mihomo Party 已更名为 Clash Party（mihomo-party-org/clash-party）。切勿轻信任何私人网盘转存或未在原项目公告中提及的同名新仓库。
  - q: 自研专属客户端和第三方开源客户端应该怎么选？
    a: 若只追求单台电脑或手机开箱即用、不愿手动处理 YAML 与订阅链接，可选择提供完善自研端且口碑透明的服务；但若需要在 OpenWrt 路由器、Linux 终端、多台终端间统一分流，或注重软件代码可审计性与长期可控性，应优先选择支持第三方订阅（如光速云、小明 Cloud）并搭配 Clash Verge Rev、Shadowrocket 等标准客户端的方案。
  - q: 为什么同名为 sing-box 的客户端在不同系统上有 SFI、SFM、SFA、SFW 等不同缩写？
    a: 这是 sing-box 官方团队按操作系统划分的图形端命名规范：SFA 对应 Android，SFI 对应 iOS，SFM 对应 macOS，SFT 对应 tvOS，而桌面端 SFW / SFL（sing-box for Desktop）分别面向 Windows 与 Linux。图形壳层与命令行 sing-box 核心属于不同交付形态，安装命令与操作界面不可混用。
  - q: 购买付费客户端（如 Shadowrocket 或 Surge Mac）后，还需要单独花钱买机场吗？
    a: 需要。任何正规的开源或商业代理客户端都只是本地网络调度工具，绝对不附带任何海外服务器节点或流量额度；反之，绝大多数机场套餐价格也绝不包含苹果应用商店付费软件的购买费用。
  - q: 在 OpenWrt 路由器上安装代理插件前最容易踩什么坑？
    a: 最常见失误是未核对路由器 CPU 架构（x86_64、aarch64、mipsel）、剩余 Flash 存储空间以及防火墙类型（fw3 iptables 与 fw4 nftables）。例如 Nikki 当前资料要求 OpenWrt 不低于 24.10、Linux 内核不低于 5.13 及 firewall4，HomeProxy 则主要面向 ImmortalWrt 的 ARM64 与 AMD64 环境，跨固件混装极易导致无法启动甚至路由器断网。
---

# 28 份全平台机场代理客户端知识库：软件档案、内核生态与官方核验指南

在跨设备访问境外网络服务时，新手最常混淆的两个概念就是「<strong>机场服务订阅</strong>」与「<strong>本地代理客户端软件</strong>」。选择代理工具时，必须始终坚持「<strong>软件本身与机场订阅彻底分离</strong>」的底层安全原则：无论是 GitHub 上的开源免费客户端，还是苹果官方商店的买断制付费工具，其本质都只是运行在你自己设备上的<strong>本地网络流量调度器与配置解析器</strong>，软件自身不附带任何节点服务器或流量套餐。同理，任何来历不明的搜索引擎竞价广告页、网盘高速下载器或机场面板以外的「破解版」「去广告魔改版」，都极易内置窃取订阅 Token 或劫持流量的恶意代码。

本知识库基于 V2.0 全平台客户端档案库构建，完整收录 <strong>28 款跨平台代理客户端软件</strong>，横跨 <strong>Windows、macOS、Android、iOS / iPadOS、Linux 与 OpenWrt</strong> 六大操作系统环境，覆盖 <strong>Mihomo（原 Clash.Meta）、Xray-core、sing-box</strong> 三大底层开源核心以及 Apple 独立商业软件生态。页面顶部提供 28 份静态档案的即时交互检索工具，下方则从<strong>平台分类体系、四层技术架构、授权模式差异、维护与归档状态辨析、官方渠道核验 SOP</strong>，以及<strong>自研专属端与第三方客户端取舍矩阵</strong>六个维度展开深度解析，帮助你在安装任意软件或购买机场套餐之前，建立清晰、可审计、可回滚的选型判断框架。

## 一、全部 28 份客户端档案检索（交互筛选与完整收录）

你可以在下方检索框直接输入客户端名称（如 <code>Clash Verge Rev</code>、<code>Shadowrocket</code>、<code>sing-box</code>、<code>OpenClash</code>）、核心名称或关键词，也可以通过平台下拉菜单快速筛选六大操作系统对应的全部收录软件档案；点击卡片底部的「官方项目 / 产品入口」可直达经过核对的源头项目页，部分重点软件还提供深入操作手册。

<ClientDirectory />

## 二、六大操作系统与 28 款客户端全景分类体系

不同操作系统的权限模型、芯片指令集与软件分发渠道差异极大，决定了代理客户端的形态与维护模式截然不同。按照 `data/clients.json` 与 `data/platforms.json` 的交叉映射关系，28 款软件在六大平台上的分布与核心定位如下表所示。需要特别注意，部分跨平台工具（如 `FlClash`、`Hiddify`、`Karing`、`Clash Mi`、`Clash Verge Rev`、`v2rayN`、`v2rayA`）同时出现在多个操作系统中，但在不同系统上的安装包形态与系统级权限机制并不完全相同。

<table>
  <thead>
    <tr>
      <th>操作系统平台</th>
      <th>收录软件清单（共 28 份档案交叉映射）</th>
      <th>常见芯片架构与交付形态</th>
      <th>核心系统接管机制</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Windows 10 / 11</strong></td>
      <td>Clash Verge Rev、v2rayN、FlClash、Clash Nyanpasu、Clash Party（原 Mihomo Party）、Hiddify、Karing、Clash Mi、v2rayA、sing-box for Desktop (SFW)</td>
      <td>x86_64 (amd64)、ARM64；独立安装版（.exe / .msi）或便携压缩包</td>
      <td>系统代理（WinINET）与 TUN 虚拟网卡（需配合服务模式与管理员/服务权限）</td>
    </tr>
    <tr>
      <td><strong>macOS</strong></td>
      <td>Clash Verge Rev、Surge Mac、FlClash、Clash Nyanpasu、Clash Party、Hiddify、Karing、Clash Mi、v2rayN、v2rayA、SFM (sing-box for macOS)</td>
      <td>arm64 (Apple Silicon M 系列)、x86_64 (Intel)；独立 .dmg 安装包（Surge Mac 官网独立分发，非 Mac App Store）</td>
      <td>系统代理与增强模式 / TUN 虚拟网卡（首次运行需按 Gatekeeper 规范核验来源）</td>
    </tr>
    <tr>
      <td><strong>Android</strong></td>
      <td>v2rayNG、Clash Meta for Android (CMFA)、FlClash、Hiddify、Karing、Clash Mi、SFA (sing-box for Android)、NekoBox for Android（已归档）</td>
      <td>arm64-v8a、armeabi-v7a；GitHub Releases APK 或 F-Droid 官方包</td>
      <td>系统层 VpnService 接口（同一时间仅允许一个应用激活 VPN，且受后台省电策略影响）</td>
    </tr>
    <tr>
      <td><strong>iOS / iPadOS</strong></td>
      <td>Shadowrocket（小火箭）、Stash、Quantumult X（圈 X）、Surge 5、SFI (sing-box for iOS)、Streisand、Potatso、OneClick、Hiddify、Karing、Clash Mi</td>
      <td>arm64；仅限对应地区官方 App Store 正规获取（严禁使用陌生共享 iCloud 账号）</td>
      <td>Network Extension (NEPacketTunnelProvider) 沙盒隧道机制，无法像桌面端自由切换任意二进制核心</td>
    </tr>
    <tr>
      <td><strong>Linux</strong></td>
      <td>Clash Verge Rev、v2rayA、sing-box for Desktop (SFL)、FlClash、Clash Nyanpasu、Clash Party、v2rayN、Hiddify、Karing、Clash Mi</td>
      <td>amd64、arm64；AppImage、.deb、.rpm、tar 包或本地 Web 守护进程</td>
      <td>环境变量代理（Wayland/X11 表现各异）与 TUN 虚拟网卡（需内核 tun 模块及 CAP_NET_ADMIN 权限）</td>
    </tr>
    <tr>
      <td><strong>OpenWrt 路由器</strong></td>
      <td>OpenClash、PassWall2 (luci-app-passwall2)、Nikki (luci-app-nikki)、HomeProxy</td>
      <td>x86_64、aarch64、mipsel；LuCI 界面 + .ipk 插件包 + 独立内核二进制</td>
      <td>透明代理（TPROXY / REDIRECT / TUN）与 fw3 (iptables) / fw4 (nftables) 防火墙深度绑定</td>
    </tr>
  </tbody>
</table>

从上表的跨平台矩阵可以提炼出三条实用选型规律：第一，<strong>桌面端（Windows / macOS / Linux）生态最自由且竞争最充分</strong>，仅基于 Mihomo 内核的活跃图形端就有 `Clash Verge Rev`、`FlClash`、`Clash Nyanpasu`、`Clash Party` 与 `Clash Mi` 五款以上，配合支持多核心的 `v2rayN`、`Hiddify`、`Karing` 和官方 `sing-box for Desktop`，几乎可以无成本覆盖所有主流机场协议；第二，<strong>移动端与路由器端受限于平台机制而分化明显</strong>，iOS 高度集中在 App Store 独立付费应用与少量开源商店工具，而 OpenWrt 则强绑定固件版本与路由器硬件 Flash 空间；第三，<strong>同一品牌在不同平台的客户端往往并非同一套代码</strong>，例如 `v2rayN`（桌面）与 `v2rayNG`（Android）、`Surge 5`（iOS）与 `Surge Mac`（macOS），不仅包名与配置文件格式不完全互通，连软件授权本身也相互独立。

## 三、客户端分层原理：图形壳层、底层内核、协议与配置格式

很多用户在导入机场订阅失败时，往往会笼统地认为「某个软件不好用」或「机场节点全挂了」，但绝大多数兼容性问题其实发生在<strong>图形壳层、底层代理内核、配置格式与传输协议</strong>这四个技术层级的错位上。理解这四层解耦关系，是读懂所有 28 份软件档案的基础。

### 1. 四层技术栈的职责边界

1. <strong>第一层：操作系统网络接口层</strong>。决定流量以何种方式进入代理软件——桌面端的系统 HTTP/SOCKS5 代理设置、虚拟网卡（TUN）、Android 的 `VpnService`、iOS 的 `NEPacketTunnelProvider` 以及 OpenWrt 的 `nftables` / `iptables` 规则链。这一层不负责加密协议握手，只负责「把哪些流量拦截进来」。
2. <strong>第二层：图形客户端壳层（GUI Shell）</strong>。即我们日常打开交互的软件界面，例如 `Clash Verge Rev`、`v2rayN`、`FlClash`、`OpenClash` 或 `v2rayA`。图形壳层负责下载并解析机场订阅链接、管理节点测速与策略组切换、提供系统托盘或 Web 控制台，并将转换后的配置参数喂给底层内核进程。
3. <strong>第三层：底层代理内核（Core）</strong>。真正执行加密握手、多路复用、路由分流与本地 DNS 解析的核心引擎。当前开源社区最主流的三大内核分别是 `Mihomo（原 Clash.Meta）`、`Xray-core` 与 `sing-box`。值得注意的是，iOS 平台上的闭源商业软件（如 `Shadowrocket`、`Stash`、`Quantumult X`、`Surge 5`）由于苹果沙盒规则与商业授权架构，通常采用开发者自研闭源核心或深度定制内嵌引擎，因此档案库中它们的 `cores` 字段留空，需以对应 App Store 版本的实际更新说明为准。
4. <strong>第四层：传输协议与配置格式层</strong>。配置格式是「如何组织节点、规则与 DNS 的文件语法」，而传输协议是「客户端与境外服务器之间通信的加密语言」。两者绝对不能画等号。

### 2. 三大主流底层内核与三大配置格式对照表

依据 `data/cores.json`、`data/formats.json` 与 `data/protocols.json` 的标准化梳理，三大开源内核与三大配置格式的覆盖边界如下：

<table>
  <thead>
    <tr>
      <th>核心 / 格式名称</th>
      <th>主导生态与代表客户端</th>
      <th>原生读取配置格式</th>
      <th>支持协议范围（以现行文档核对为准）</th>
      <th>核心技术特点与选型提醒</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Mihomo (原 Clash.Meta)</strong></td>
      <td>Clash Verge Rev、FlClash、Clash Party、Clash Mi、CMFA、Potatso（商店新版兼容）、OpenClash、Nikki</td>
      <td>Clash YAML (<code>.yaml</code> / <code>.yml</code>)</td>
      <td>Shadowsocks、VMess、Trojan、VLESS、Hysteria 2</td>
      <td>目前 Clash 系第三方的绝对主流开源内核；完整延续 <code>proxies</code>、<code>proxy-groups</code>、<code>rules</code> 声明式策略组生态，补齐了对 VLESS 与 Hysteria 2 的支持。</td>
    </tr>
    <tr>
      <td><strong>Xray-core</strong></td>
      <td>v2rayN、v2rayNG、v2rayA、Hiddify、PassWall2、sing-box for Desktop（部分多核心端可选）</td>
      <td>节点分享链接 (URI)、Xray JSON</td>
      <td>VLESS、VMess、Trojan、Shadowsocks</td>
      <td>V2Ray 衍生核心，主打 VLESS、XTLS-Reality 等轻量化传输特性；偏重单节点参数控制与精准传输调优，不原生读取 Clash 策略组规则文件。</td>
    </tr>
    <tr>
      <td><strong>sing-box</strong></td>
      <td>SFA、SFI、SFM、sing-box for Desktop、Hiddify、Karing、v2rayN、PassWall2、HomeProxy</td>
      <td>sing-box JSON (<code>.json</code>)、节点 URI（部分图形端转译）</td>
      <td>VLESS、VMess、Trojan、Shadowsocks、Hysteria 2、AnyTLS</td>
      <td>新一代统一通用代理平台内核，采用区分 <code>inbounds</code>、<code>outbounds</code>、<code>route</code> 与 <code>dns</code> 的结构化 JSON；部分图形壳层（如 Karing、HomeProxy）内置了对 Clash YAML 的转换解析。</td>
    </tr>
  </tbody>
</table>

在 `data/protocols.json` 收录的六类核心传输协议中，有三个关键兼容性边界极易被初学者忽略：第一，<strong>VMess 强依赖设备系统时间同步</strong>，本地时间与标准时间误差通常必须控制在 90 秒以内，否则无论软件多新都会全部节点超时；第二，<strong>Hysteria 2 基于 QUIC / UDP 协议栈</strong>，不仅要求内核版本达标，还对本地运营商网络的 UDP 限速或阻断策略较为敏感，且不可与初代 Hysteria 参数混用；第三，<strong>AnyTLS 属于较新的传输协议类型</strong>（曾在 2026-08-19 部分光速云实测截图中出现），不能因为某客户端支持 VLESS 或 Trojan 就默认它能识别 AnyTLS，必须逐项核对内核发行说明。更深入的语法与协议分层解析可前往 [K-Format 订阅格式中心](/formats/) 与 [代理协议图鉴](/protocols/) 查阅。

## 四、软件授权模式差异：开源免费 vs 应用商店买断 vs 独立官网授权

在 28 份客户端档案中，软件授权与收费方式呈现出鲜明的平台分化，共分为三大类商业模式。分清这些模式，能帮你避开「花冤枉钱买免费开源软件」和「贪便宜买来历不明共享号」的双重陷阱。

### 1. 开源免费模式（23 款收录项目）

在 28 款客户端中，共有 <strong>23 款在资料库中标示为「开源 / 免费（以官方仓库许可为准）」</strong>。它们覆盖了全部 Windows、Android、Linux、OpenWrt 客户端，以及一部分坚持开源免费路线的 Apple 端应用（包括 `SFI`、`SFM`、`Streisand`、`OneClick`、`Hiddify`、`Karing`、`Clash Mi`、`Potatso` 档案条目）。需要特别留心两项事实核对细节：第一，<strong>开源免费软件在第三方搬运站或某些淘宝/闲鱼店铺常被打包成「付费安装教程」甚至贴牌收费出售</strong>，但软件本身的全部官方二进制安装包均可在对应 GitHub Releases 或官方下载页免费获取；第二，部分在商店上架的早期免费项目后来调整了商业化策略——例如 `Potatso` 在最新 App Store 资料中已显示兼容 Mihomo 并列出月订阅、年订阅或一次性购买的内购选项，因此下载任何商店应用前，务必以当前区 App Store 页面的价格与内购说明为准。

### 2. App Store 独立付费买断与内购模式（4 款核心 Apple 应用）

iOS / iPadOS 生态中最具知名度的四款商业客户端——`Shadowrocket（小火箭）`、`Stash`、`Quantumult X（圈 X）` 与 `Surge 5`——均采用官方 App Store 付费授权模式。其中 `Shadowrocket` 与 `Quantumult X`、`Stash` 主打一次性买断（`Stash` 商店标价通常高于小火箭），购买后绑定在你的个人 Apple ID 下；而 `Surge 5` 则在商店中涉及应用内购买授权，其高级诊断与多设备特性需按地区商店实时规则解锁。对于 Apple 移动端用户而言，<strong>一次性买断仅代表你获得了软件本身的长期使用与版本更新权，与机场流量服务毫无绑定关系</strong>。

### 3. 官方网站独立授权分发模式（Surge Mac 特例）

虽然 `Surge Mac` 与 `Surge 5` 均归属于同一个开发者生态，但 `Surge` 官方购买 FAQ 明确指出：<strong>Surge Mac 并非通过 Mac App Store 分发</strong>，而是必须在开发者官网（`nssurge.com`）单独下载独立安装程序并核对桌面端许可授权。同时，购买了 iOS 端 `Surge 5` 并不代表自动获赠 `Surge Mac` 的桌面授权，两者在产品形态、安装路径与授权类型上必须分别核对。

## 五、项目维护状态辨析：活跃维护、仓库迁移、更名与历史归档

开源代理客户端的迭代速度极快，项目维护者更换、GitHub 组织迁移、项目更名乃至突然停止维护归档是常态。如果盲目照搬两三年前的旧博客教程或旧网盘链接，不仅会遇到配置语法报错，还可能踩中已经被恶意接管的同名山寨软件。以下是 28 份档案中经过核对的四类高危状态变动记录：

### 1. 官方仓库迁移（旧链接可能被抢注或失效）

典型案例是跨平台 Mihomo 客户端 <strong>FlClash</strong>。其早期大量教程指向的仓库地址是 `chen08209/FlClash`，在 2026-12-09 的资料核查中，访问原地址已跳转至 `concord-net/FlClash`。需要警惕的是，GitHub 的仓库跳转并不意味着互联网上所有残留的第三方镜像或网盘备份都同步更新了校验签名；下载时必须确认浏览器最终停留在迁移后的新官方仓库 Releases 页面，切勿下载来路不明的旧名称克隆包。

### 2. 项目正式更名（不代表停止维护）

典型案例是桌面端热门客户端 <strong>Clash Party（原 Mihomo Party）</strong>。很多用户在网上看到旧教程推荐「Mihomo Party」，去搜却发现项目名变成了 `Clash Party`（官方仓库 `mihomo-party-org/clash-party`），误以为原项目已经跑路停更。实际上，官方发布页仍完整保留历史发布记录，仅是将项目名称统一规范为 Clash Party。不过，跨大版本更名迁移前仍应先行备份本地订阅链接、覆写脚本与个人偏好设置，不能假定所有旧版覆写规则能 100% 无缝复用到新版壳层。

### 3. 历史归档与高风险同名商店警告

在 28 份档案中，<strong>NekoBox for Android（原仓库 `MatsuriDayo/NekoBoxForAndroid`）</strong>被明确标记为「<strong>历史 / 归档项目</strong>」。资料核对记录显示，该项目原仓库已于 <strong>2026-11-21</strong> 正式归档停止维护，且原资料同时明确记录了一项严重安全警报：<strong>其同名 Google Play 商店版本存在被第三方控制的风险警告</strong>。因此，当前绝不宜将 NekoBox 列为新用户的首选推荐，更不能从 Google Play 随意搜索「NekoBox」安装；老用户建议有序迁移至活跃维护的 `v2rayNG`、`Clash Meta for Android (CMFA)`、`FlClash`、`Hiddify` 或 `Karing`。同样道理，早期已经归档停止维护的桌面旧端（如传统 `Clash for Windows`）也不再获得安全漏洞修复与现代协议适配，应尽早切换至 `Clash Verge Rev` 等活跃项目。

### 4. 高频名称混淆清单（切勿张冠李戴）

<table>
  <thead>
    <tr>
      <th>容易混同的软件对</th>
      <th>核心区别与防混同核验点</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>v2rayN</strong> vs <strong>v2rayNG</strong></td>
      <td>两者虽同属 `2dust` 作者生态，但 `v2rayN` 是面向 Windows / macOS / Linux 的桌面端，而 `v2rayNG` 专用于 Android，两者的安装包格式、核心调用与界面配置逻辑均不同。</td>
    </tr>
    <tr>
      <td><strong>Clash Meta for Android (CMFA)</strong> vs 旧 <strong>Clash for Android</strong></td>
      <td>两者绝不能仅凭名称相近视作同一发行包。CMFA 官方仓库为 `MetaCubeX/ClashMetaForAndroid`，Android 应用包名为 `com.github.metacubex.clash.meta`，支持 Mihomo 现代协议；旧 Clash for Android 已停止维护且无法识别新协议字段。</td>
    </tr>
    <tr>
      <td><strong>PassWall2</strong> vs 初代 <strong>PassWall</strong></td>
      <td>在 OpenWrt 插件生态中，两者属于不同的插件包体系（`luci-app-passwall2` 官方仓库为 `Openwrt-Passwall/openwrt-passwall2`），依赖包、LuCI 菜单结构与分流逻辑并不完全兼容，安装或升级前需保留路由器配置备份。</td>
    </tr>
    <tr>
      <td><strong>sing-box 图形客户端 (SFA/SFI/SFM/SFW/SFL)</strong> vs 命令行核心</td>
      <td>官方明确区分图形界面交付端（如 Apple 生态的 SFI / SFM / SFT 与桌面端 SFW / SFL）和纯命令行核心程序，两者的安装命令与配置文件加载方式不可混用；且 App Store 分发状态可能随审核变动，需以 `sing-box.sagernet.org/clients/` 文档为准。</td>
    </tr>
    <tr>
      <td><strong>OneClick</strong> vs 同名山寨应用</td>
      <td>App Store 上存在多个名称包含 OneClick 的网络工具，必须严格核对官方产品数字 ID `id1545555197`（`oneclick-safe-easy-fast`）及开发者身份，严禁仅凭关键词搜索结果第一位直接点击下载。</td>
    </tr>
  </tbody>
</table>

## 六、官方 GitHub 与 App Store 渠道核验标准作业程序（SOP）

即便知道了软件名称，国内用户在实际下载安装时依然面临两大高频安全威胁：一是搜索引擎竞价广告伪造的「中文官网」（例如高仿的 Clash 中文网、v2rayN 官网高速下载器），二是 Telegram 群组或网盘里被人二次打包植入木马的压缩包。为了确保每一款软件都来自可信源头，请严格执行以下五步渠道核验 SOP：

### 第一步：锁定唯一源头域，拒绝对标仿冒中文站

开源客户端（如 `Clash Verge Rev`、`v2rayN`、`FlClash`、`Clash Party`、`OpenClash`）几乎全部托管在 `github.com`，且作者通常不会单独注册诸如 `clashverge-cn.com` 之类的商业推广域名进行中文广告投放。下载前务必在本站 [客户端检索目录](#一、全部-28-份客户端档案检索-交互筛选与完整收录) 核对完整的 `GitHub Owner / Repo` 拼写（例如 `clash-verge-rev/clash-verge-rev` 与 `2dust/v2rayN`）。对于 `sing-box` 全家桶，应从官方唯一文档域名 `sing-box.sagernet.org/clients/` 跳转；对于 `Surge Mac`，则认准官方站点 `nssurge.com`。

### 第二步：核对 GitHub Release 资产名与 CPU 指令集架构

进入 GitHub 仓库的 `Releases` 页面后，面对十几个后缀各异的文件，很多新手会下意识点击第一个下载，结果出现闪退或无法打开（对应 `diag-win-start` 与 `diag-mac-gatekeeper`）。下表列出各平台必查的架构后缀对照规范：

<table>
  <thead>
    <tr>
      <th>目标设备与系统</th>
      <th>如何确认本机架构</th>
      <th>正确安装包文件名关键词</th>
      <th>常见错误与依赖检查</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Windows 常规台式机/笔记本</strong></td>
      <td>系统设置 → 系统 → 系统信息（x64 处理器）</td>
      <td><code>x64</code> / <code>amd64</code> / <code>win64</code>（常见 <code>.exe</code> 或 <code>.zip</code>）</td>
      <td>误下 <code>arm64</code> 将无法运行；部分界面依赖 WebView2 与 VC++ 运行库，安装目录避免使用中文字符。</td>
    </tr>
    <tr>
      <td><strong>Windows ARM 设备（如 Surface Pro X）</strong></td>
      <td>系统信息显示基于 ARM 的处理器</td>
      <td><code>arm64</code></td>
      <td>部分冷门客户端不提供原生 ARM64 构建，需确认官方 Release 列表是否包含对应资产。</td>
    </tr>
    <tr>
      <td><strong>macOS Apple Silicon (M1–M4)</strong></td>
      <td>左上角苹果图标 → 关于本机（芯片显示 Apple M*）</td>
      <td><code>aarch64</code> 或 <code>arm64</code>（<code>.dmg</code>）</td>
      <td>误下 Intel x64 包虽可能通过 Rosetta 转译运行，但性能与 TUN 服务权限易异常；首次开启按系统「隐私与安全性」核验提示放行。</td>
    </tr>
    <tr>
      <td><strong>macOS Intel 芯片老款 Mac</strong></td>
      <td>关于本机显示处理器为 Intel Core</td>
      <td><code>x64</code> 或 <code>x86_64</code>（<code>.dmg</code>）</td>
      <td>切勿强行下载 <code>arm64</code> 包，系统会直接提示无法在此 Mac 上打开。</td>
    </tr>
    <tr>
      <td><strong>Android 主流手机/平板</strong></td>
      <td>近五年主流机型几乎全为 64 位 ARM</td>
      <td><code>arm64-v8a</code>（<code>.apk</code>）</td>
      <td>部分安装包提供 <code>universal</code> 全架构包（体积较大）；老旧 32 位设备需核对 <code>armeabi-v7a</code>。</td>
    </tr>
    <tr>
      <td><strong>OpenWrt 软路由 / 硬路由</strong></td>
      <td>管理后台系统状态 → 架构，及已安装的防火墙类型</td>
      <td>核对 <code>x86_64</code> / <code>aarch64</code> / <code>mipsel</code> 与 <code>fw3</code>/<code>fw4</code></td>
      <td><strong>Nikki</strong> 要求 OpenWrt ≥ 24.10、内核 ≥ 5.13 及 firewall4；<strong>HomeProxy</strong> 主要面向 ImmortalWrt 的 ARM64/AMD64，剩余 Flash 空间不足会导致内核写入失败。</td>
    </tr>
  </tbody>
</table>

### 第三步：验证 SHA-256 哈希指纹与数字签名

对于 Windows 与 macOS、Linux 桌面端的开源软件，许多高活跃仓库会在 Release 说明区附上 `.sha256` 校验文件。在 Windows PowerShell 中执行 <code>Get-FileHash 安装包路径 -Algorithm SHA256</code>，或在 macOS / Linux 终端中执行 <code>shasum -a 256 安装包路径</code>，将输出结果与 GitHub Release 页面公布的哈希值逐字符比对。只要有一位不符，说明下载过程中文件已损坏或被中间链路篡改，必须立即删除重下。

### 第四步：App Store 应用核对产品数字 ID 与账号安全边界

在 iPhone、iPad 或 Apple TV 上获取客户端时，仅应通过苹果官方 App Store 检索，且必须在应用详情页的分享链接中核对唯一数字 ID（例如 Shadowrocket 为 `id932747118`、Stash 为 `id1596063349`、Quantumult X 为 `id1443988620`、Surge 5 为 `id1442620678`、Streisand 为 `id6450534064`、Potatso 为 `id1239860606`、OneClick 为 `id1545555197`）。需要特别重申的是：<strong>严禁在设备系统「设置 → iCloud」中登录任何陌生人或公开网站提供的共享 Apple ID</strong>，以免设备触发远程查找锁机（激活锁）勒索风险；正确做法是注册并维护属于自己的外区个人 Apple ID。

### 第五步：安装后初始隔离与防杀毒软件误杀检查

Windows 平台首次运行 `Clash Verge Rev` 或 `v2rayN` 时，由于底层 `mihomo.exe`、`xray.exe` 或 `sing-box.exe` 具备本地代理监听与虚拟网卡驱动安装行为，部分安全软件可能将内核可执行文件直接隔离，表现为「界面能打开，但节点全部无延迟、内核启动失败」（对应 `diag-win-start`）。在确认安装包已通过 GitHub 官方源与哈希校验的前提下，如遇内核被隔离，可核对安装目录并按官方指引将对应内核进程加入白名单，避免把官方正版内核误删后又去下载来历不明的替换包。

## 七、自研专属客户端 vs 开源第三方客户端取舍矩阵

当你在挑选机场服务商时，会发现各品牌对客户端的策略分化极大。根据 `data/brands.json` 与 `data/compatibility.json` 的交叉档案记录，市场上的服务商可以清晰地划分为三大阵营：

1. <strong>全开放或明确支持第三方主流订阅阵营</strong>：代表品牌包括<strong>光速云</strong>（同时提供自研客户端与明确的 Clash、Shadowrocket 第三方订阅支持，覆盖 7 档套餐，含极速版 25 元/月 168GB、轻量版 99 元/年 69GB/月及 147 元一次性 247GB 等）以及<strong>小明 Cloud</strong>（明确支持 Clash、Shadowrocket 第三方订阅）。这类机场能够无缝接入 `Clash Verge Rev`、`Shadowrocket`、`OpenClash` 等标准生态，可玩性与跨设备掌控力最强。
2. <strong>完全封闭自研客户端、不提供订阅链接阵营</strong>：根据原始资料明确记载，<strong>灵猫网络</strong>、<strong>SOGO云</strong>、<strong>闪跃</strong>、<strong>全球云</strong>、<strong>隐形人</strong>等品牌主打「下载自研/专属客户端直接登录使用」，正文明确不提供通用订阅链接。这类方案对不懂什么是 YAML、不想买外区付费软件的纯新手最省心，但缺点也十分明显：无法在第三方开源软件中使用，也无法配置到 OpenWrt 路由器上。
3. <strong>按套餐分档限制或资料待核实阵营</strong>：典型如<strong>快狸</strong>，其原始资料明确限定常规月付/周期套餐（15 元 50GB、22 元 100GB、35 元 250GB 等）仅限使用自研客户端，<strong>不支持 Clash Verge Rev 与 Shadowrocket</strong>，仅一次性套餐有条件开放第三方订阅；此外，诸如<strong>飞猫云</strong>、<strong>暮光加速</strong>、<strong>微风网络</strong>、<strong>速界</strong>、<strong>一翻云</strong>等品牌在原始清单中或未统一列明第三方软件清单、或存在专属端与第三方订阅口径差异，本站遵循保守核验原则，将其保留为待核实状态，建议购买前先在 [K-Bridge 兼容性查询中心](/compatibility/) 检索具体套餐条款。

针对不同使用需求的用户群体，可参考下方的决策矩阵完成精准匹配：

<table>
  <thead>
    <tr>
      <th>用户画像与核心需求</th>
      <th>首选客户端路线</th>
      <th>机场配合关键检查项</th>
      <th>潜在取舍与风险提示</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>极简入门新手（仅看网页/手机日常使用，零技术基础）</strong></td>
      <td>优先评估带完善自研端服务，或桌面 <code>FlClash</code> / <code>Clash Verge Rev</code> + iOS <code>Shadowrocket</code></td>
      <td>若选第三方端，必查套餐是否下发 Clash / 小火箭订阅（避免误购仅限自研的常规套餐）</td>
      <td>自研端虽省事，但受限于厂商维护周期且无法审计底层代码；切勿购买闲鱼高价代装服务。</td>
    </tr>
    <tr>
      <td><strong>开发者 / 终端 CLI / AI 工具重度用户（Windows / macOS / Linux）</strong></td>
      <td><code>Clash Verge Rev</code>（开启服务模式与 TUN）或 <code>v2rayN</code> / <code>sing-box for Desktop</code></td>
      <td>确认机场协议支持 VLESS Reality 或 Hysteria 2，并核对节点地区（如支持 ChatGPT/Claude 的非香港节点）</td>
      <td>终端工具默认不走系统代理，需熟练使用环境变量或 TUN 虚拟网卡，并注意浏览器 DoH 冲突。</td>
    </tr>
    <tr>
      <td><strong>iPhone / iPad 主力移动办公与流媒体用户</strong></td>
      <td><code>Shadowrocket</code>（通用首选）或 <code>Stash</code>（偏好桌面 Clash 规则同步）</td>
      <td>确保自备合规外区个人 Apple ID 买断软件；优先直接从机场面板一键导入，不用第三方转换站</td>
      <td>绝对不可为省几美元而登录公开共享 iCloud 账号；注意核对同时在线设备数与并发 IP 限制。</td>
    </tr>
    <tr>
      <td><strong>智能家居 / 游戏主机 / 全屋多设备透明代理用户</strong></td>
      <td>OpenWrt 路由器端 <code>OpenClash</code>、<code>Nikki</code>、<code>PassWall2</code> 或 <code>HomeProxy</code></td>
      <td>100% 必须选择开放第三方 Clash YAML 或节点订阅的机场；核实路由器的 CPU 算力与 Flash 空间</td>
      <td>路由器配置不当易造成全家断网，操作前必须导出原始配置备份并区分 fw3/fw4 防火墙。</td>
    </tr>
    <tr>
      <td><strong>极客 / 多节点精调 / 安全与协议研究用户</strong></td>
      <td><code>v2rayN</code>（桌面）、<code>v2rayNG</code>（Android）、<code>SFI/SFM</code>（sing-box 原生生态）或 <code>Quantumult X</code> / <code>Surge 5</code></td>
      <td>核实机场面板是否同时提供通用节点 URI 与 Clash 订阅，核对是否含 AnyTLS 等新近协议</td>
      <td>使用 Quantumult X 等工具的 HTTP 重写与 MitM 脚本时，务必逐行审查脚本安全性与根证书范围。</td>
    </tr>
  </tbody>
</table>

### 自研专属客户端 vs 第三方客户端真实持有成本精算

很多新手误以为「选提供自研专属客户端的机场就一定比自己买第三方客户端省钱」，其实如果把年度套餐成本、一次性备用包和跨设备复用能力放在同一口径下核算，结果往往并非如此。依据 `data/plans.json` 与 `data/brands.json` 的真实价格记录，我们可以将三类典型组合的真实支出拆解如下：

1. <strong>组合一：开放第三方订阅的综合年付 + 主流通用客户端</strong>。以<strong>光速云</strong>资料记载为例，轻量版年付为 99 元/年（每月 69GB 流量，折合 8.25 元/月），极速版月付为 25 元/月（每月 168GB）。在 Windows、macOS、Android 与 Linux 上配合 <code>Clash Verge Rev</code>、<code>FlClash</code> 或 <code>v2rayN</code> 等开源客户端时，<strong>软件授权成本为零元</strong>；仅在 iOS / iPadOS 上需要考虑是否一次性买断约 2.99 美元档位的 <code>Shadowrocket</code>（如果不愿在商店消费，也可评估开源免费的 <code>Streisand</code> 或官方 <code>SFI</code>）。买断后的小火箭可以跟随个人外区 Apple ID 长期复用，更换任何支持第三方订阅的机场都无需重复购置软件。
2. <strong>组合二：开放第三方订阅的超高性价比实验/备用方案</strong>。以<strong>小明 Cloud</strong> 资料记载为例，其月付 5 元即可获得 600GB 流量，365 天 20 元全年总量 600GB 或 40 元全年总量 2000GB，并且资料明确列出支持 Clash 与 Shadowrocket 第三方订阅。配合开源免费的桌面/安卓/iOS 客户端，几乎可以把工具软件边际成本压低至零；但下单前仍需按本站风险治理原则核实实际在线可用性与并发策略。
3. <strong>组合三：绑定自研专属客户端的服务商套餐</strong>。以<strong>灵猫网络</strong>（Small 月付 25 元/150GB、年付 85 元/45GB/月）、<strong>SOGO云</strong>（基础月付 25 元/150GB、年付 98 元/60GB/月）、<strong>闪跃</strong>（闪动月付 24 元/150GB、年付 96 元/60GB/月）与<strong>快狸</strong>常规月付（15 元/50GB、22 元/100GB 起）为例，这些方案确实省去了学习外区 Apple ID 买软件和导入 YAML 的门槛，表面上软件花费为 0 元；但代价在于<strong>设备生态被锁定</strong>——一旦未来你需要把代理部署到 OpenWrt 路由器、无桌面 Linux 开发机，或者同时整合两家不同机场的节点作为主备切换时，纯自研端就会完全受限，必须重新购买支持第三方订阅的套餐。

## 八、28 份客户端全量静态索引表与三套黄金跨平台搭配方案

为了确保搜索引擎爬虫与屏幕阅读器也能在不依赖前端脚本渲染的情况下完整检索全部 28 份软件档案，下表按内核与生态阵营整理了完整静态速查索引，涵盖全部 28 款客户端的适用系统、内核归属、配置格式、授权方式与官方唯一源头定位：

<table>
  <thead>
    <tr>
      <th>序号与客户端名称</th>
      <th>适用操作系统（资料记录）</th>
      <th>内核与格式归属</th>
      <th>授权与维护状态</th>
      <th>官方定位与关键提醒</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>01. <strong>Clash Verge Rev</strong></td>
      <td>Windows、macOS、Linux</td>
      <td>Mihomo · Clash YAML</td>
      <td>开源免费 · 活跃维护</td>
      <td><code>clash-verge-rev/clash-verge-rev</code>（桌面 Mihomo 图形端主力）</td>
    </tr>
    <tr>
      <td>02. <strong>v2rayN</strong></td>
      <td>Windows、macOS、Linux</td>
      <td>Xray + sing-box · URI/JSON/YAML</td>
      <td>开源免费 · 活跃维护</td>
      <td><code>2dust/v2rayN</code>（多核心切换与单节点精细控制）</td>
    </tr>
    <tr>
      <td>03. <strong>FlClash</strong></td>
      <td>Windows、Android、macOS、Linux</td>
      <td>Mihomo · Clash YAML</td>
      <td>开源免费 · 活跃维护</td>
      <td><code>concord-net/FlClash</code>（原 chen08209 仓库跳转，四端统一）</td>
    </tr>
    <tr>
      <td>04. <strong>Clash Nyanpasu</strong></td>
      <td>Windows、macOS、Linux</td>
      <td>Clash YAML（多内核按版核对）</td>
      <td>开源免费 · 活跃维护</td>
      <td><code>LibNyanpasu/clash-nyanpasu</code>（桌面配置增强与迁移）</td>
    </tr>
    <tr>
      <td>05. <strong>Hiddify</strong></td>
      <td>Windows、Android、iOS、macOS、Linux</td>
      <td>Xray + sing-box · JSON/URI</td>
      <td>开源免费 · 活跃维护</td>
      <td><code>hiddify/hiddify-app</code>（五大平台跨端多协议）</td>
    </tr>
    <tr>
      <td>06. <strong>Karing</strong></td>
      <td>Windows、Android、iOS、macOS、Linux</td>
      <td>sing-box · YAML/JSON</td>
      <td>开源免费 · 活跃维护</td>
      <td><code>KaringX/karing</code>（多订阅管理与路由规则）</td>
    </tr>
    <tr>
      <td>07. <strong>Clash Mi</strong></td>
      <td>Windows、Android、iOS、macOS、Linux</td>
      <td>Mihomo · YAML/JSON</td>
      <td>开源免费 · 活跃维护</td>
      <td><code>KaringX/clashmi</code>（独立于 Karing 的五端 Mihomo 客户端）</td>
    </tr>
    <tr>
      <td>08. <strong>Clash Party</strong></td>
      <td>Windows（macOS/Linux 按发行版核对）</td>
      <td>Mihomo · Clash YAML</td>
      <td>开源免费 · 活跃维护</td>
      <td><code>mihomo-party-org/clash-party</code>（原名 Mihomo Party）</td>
    </tr>
    <tr>
      <td>09. <strong>v2rayNG</strong></td>
      <td>Android</td>
      <td>Xray · URI/JSON/YAML</td>
      <td>开源免费 · 活跃维护</td>
      <td><code>2dust/v2rayNG</code>（安卓 Xray/v2fly 客户端，勿与桌面端混同）</td>
    </tr>
    <tr>
      <td>10. <strong>Clash Meta for Android</strong></td>
      <td>Android</td>
      <td>Mihomo + Xray · YAML/URI</td>
      <td>开源免费 · 活跃维护</td>
      <td><code>MetaCubeX/ClashMetaForAndroid</code>（包名含 metacubex）</td>
    </tr>
    <tr>
      <td>11. <strong>NekoBox for Android</strong></td>
      <td>Android</td>
      <td>Xray · YAML/JSON/URI</td>
      <td>开源免费 · <strong>已归档 (2026-11-21)</strong></td>
      <td><code>MatsuriDayo/NekoBoxForAndroid</code>（Play 版曾有第三方控制警告）</td>
    </tr>
    <tr>
      <td>12. <strong>SFA (sing-box for Android)</strong></td>
      <td>Android</td>
      <td>sing-box · sing-box JSON</td>
      <td>开源免费 · 活跃维护</td>
      <td><code>sing-box.sagernet.org/clients/</code>（官方图形端）</td>
    </tr>
    <tr>
      <td>13. <strong>Shadowrocket（小火箭）</strong></td>
      <td>iOS / iPadOS（Mac/tvOS 以商店为准）</td>
      <td>自研闭源核心 · YAML/URI</td>
      <td>App Store 付费买断 · 活跃</td>
      <td>官方数字 ID <code>id932747118</code>（严禁共享 iCloud 登录）</td>
    </tr>
    <tr>
      <td>14. <strong>Stash</strong></td>
      <td>iOS / iPadOS（tvOS 以商店为准）</td>
      <td>兼容 Clash 生态 · YAML/URI</td>
      <td>App Store 付费买断 · 活跃</td>
      <td>官方数字 ID <code>id1596063349</code>（Clash 风格策略组与覆写）</td>
    </tr>
    <tr>
      <td>15. <strong>Quantumult X（圈 X）</strong></td>
      <td>iOS / iPadOS</td>
      <td>自研核心 · YAML/URI</td>
      <td>App Store 付费买断 · 活跃</td>
      <td>官方数字 ID <code>id1443988620</code>（重写、脚本与 MitM 调试）</td>
    </tr>
    <tr>
      <td>16. <strong>Surge 5</strong></td>
      <td>iOS / iPadOS</td>
      <td>自研核心 · URI/专用配置</td>
      <td>App Store 付费（含内购）· 活跃</td>
      <td>官方数字 ID <code>id1442620678</code>（与 Surge Mac 授权不自动通用）</td>
    </tr>
    <tr>
      <td>17. <strong>SFI (sing-box for iOS)</strong></td>
      <td>iOS / iPadOS</td>
      <td>sing-box · sing-box JSON</td>
      <td>开源免费 · 活跃维护</td>
      <td><code>sing-box.sagernet.org/clients/apple/</code>（核对分发名称变动）</td>
    </tr>
    <tr>
      <td>18. <strong>Streisand</strong></td>
      <td>iOS / iPadOS</td>
      <td>自研/多协议 · JSON/URI</td>
      <td>开源免费 · 活跃维护</td>
      <td>官方数字 ID <code>id6450534064</code>（核对 Hysteria 2 版本支持）</td>
    </tr>
    <tr>
      <td>19. <strong>Potatso</strong></td>
      <td>iOS / iPadOS</td>
      <td>兼容 Mihomo · YAML/URI</td>
      <td>档案列开源/商店含内购变化</td>
      <td>官方数字 ID <code>id1239860606</code>（实时收费以商店展示为准）</td>
    </tr>
    <tr>
      <td>20. <strong>OneClick</strong></td>
      <td>iOS / iPadOS</td>
      <td>轻量多协议 · node URI</td>
      <td>开源免费 · 活跃维护</td>
      <td>官方数字 ID <code>id1545555197</code>（严防同名仿冒应用）</td>
    </tr>
    <tr>
      <td>21. <strong>Surge Mac</strong></td>
      <td>macOS</td>
      <td>自研核心 · Clash YAML/专用配置</td>
      <td>官网独立付费授权 · 活跃</td>
      <td><code>nssurge.com</code> 官网独立分发，非 Mac App Store 上架</td>
    </tr>
    <tr>
      <td>22. <strong>SFM (sing-box for macOS)</strong></td>
      <td>macOS</td>
      <td>sing-box · YAML/JSON</td>
      <td>开源免费 · 活跃维护</td>
      <td><code>sing-box.sagernet.org/clients/apple/</code>（核对芯片架构）</td>
    </tr>
    <tr>
      <td>23. <strong>v2rayA</strong></td>
      <td>Linux（亦列 Windows/macOS/网关）</td>
      <td>Xray · YAML/URI</td>
      <td>开源免费 · 活跃维护</td>
      <td><code>v2rayA/v2rayA</code>（Web 管理界面，适合无桌面 Linux 主机）</td>
    </tr>
    <tr>
      <td>24. <strong>sing-box for Desktop (SFW/SFL)</strong></td>
      <td>Linux、Windows</td>
      <td>sing-box + Xray · JSON/URI</td>
      <td>开源免费 · 活跃维护</td>
      <td><code>sing-box.sagernet.org/clients/</code>（区分图形版与 CLI 核心）</td>
    </tr>
    <tr>
      <td>25. <strong>OpenClash</strong></td>
      <td>OpenWrt</td>
      <td>Mihomo · YAML/URI</td>
      <td>开源免费 · 活跃维护</td>
      <td><code>vernesong/OpenClash</code>（路由器规则代理与防火墙依赖核查）</td>
    </tr>
    <tr>
      <td>26. <strong>PassWall2</strong></td>
      <td>OpenWrt</td>
      <td>Xray + sing-box · YAML/JSON/URI</td>
      <td>开源免费 · 活跃维护</td>
      <td><code>Openwrt-Passwall/openwrt-passwall2</code>（勿与初代混装）</td>
    </tr>
    <tr>
      <td>27. <strong>Nikki</strong></td>
      <td>OpenWrt</td>
      <td>Mihomo · YAML/URI</td>
      <td>开源免费 · 活跃维护</td>
      <td><code>nikkinikki-org/OpenWrt-nikki</code>（要求 OpenWrt ≥ 24.10 及 fw4）</td>
    </tr>
    <tr>
      <td>28. <strong>HomeProxy</strong></td>
      <td>OpenWrt / ImmortalWrt</td>
      <td>sing-box · YAML/JSON/URI</td>
      <td>开源免费 · 活跃维护</td>
      <td><code>immortalwrt/homeproxy</code>（定位 ImmortalWrt 的 ARM64/AMD64）</td>
    </tr>
  </tbody>
</table>

### 三套零冲突跨设备协同黄金组合推荐

如果你手上同时有电脑、手机和路由器，切忌在同一台设备或同一个局域网里乱装多套底层代理，否则极易出现双层转发死循环或端口冲突。参考下方三套经过验证的协同方案搭配即可一次到位：

- <strong>方案一：主流稳妥均衡组合（适用 80% 多设备个人用户）</strong>。Windows / macOS 电脑安装 <code>Clash Verge Rev</code>，Android 手机安装 <code>FlClash</code> 或 <code>Clash Meta for Android</code>，iPhone / iPad 在个人外区 App Store 买断 <code>Shadowrocket</code>（或用 Clash 习惯一致的 <code>Stash</code>），搭配支持 Clash 与 Shadowrocket 双订阅的综合型机场（例如<strong>光速云</strong>或<strong>小明 Cloud</strong>）。优点是每台设备使用本平台最成熟、教程最丰富的客户端，出现异常互不干扰。
- <strong>方案二：全平台零付费开源统一组合（无外区商店付费预算首选）</strong>。桌面三端统一使用 <code>Clash Verge Rev</code> 或 <code>Karing</code> / <code>Hiddify</code>，Android 使用 <code>v2rayNG</code> 或 <code>FlClash</code>，iOS 端在官方 App Store 免费获取 <code>Streisand</code> 或官方 <code>SFI</code>。优点是全程零软件授权支出，适合预算有限的学生群体或习惯备用节点（如搭配一次性不限时流量包）的轻量用户。
- <strong>方案三：全屋透明代理 + 移动外出组合（带 OpenWrt 家庭环境）</strong>。家中主路由或旁路由刷入合规 OpenWrt / ImmortalWrt 固件后部署 <code>OpenClash</code>、<code>Nikki</code> 或 <code>HomeProxy</code>，局域网内电脑、电视盒子与游戏机无需再各自开代理软件（切记避免路由器已开透明代理时电脑又同时开启 TUN 模式造成二次代理）；手机端仅在离家切换至 5G 蜂窝网络或公共 Wi-Fi 时开启 <code>Shadowrocket</code> 或 <code>v2rayNG</code>，甚至可利用小火箭的「按需连接」规则在连接家里 Wi-Fi 时自动休眠隧道，做到真正的无缝无感切换。

### 老旧客户端安全退役与版本排查标准流程

面对互联网上大量已经过时的老旧代理客户端，很多用户常因为「习惯了旧界面」而迟迟不愿升级，结果一旦机场升级线路协议或发生系统大版本更新便束手无策。在执行客户端升级或跨软件迁移时，建议按以下四步可逆流程完成平滑过渡：

1. <strong>第一步：确认旧软件是否已进入历史归档或被劫持状态</strong>。凡是已经停止安全更新的旧客户端（例如传统 <code>Clash for Windows</code>、老旧 <code>Clash for Android</code>、以及已于 2026-11-21 正式归档且同名 Google Play 版本存在第三方控制警告的 <code>NekoBox for Android</code>），都不再具备应对新传输协议与系统安全漏洞的能力。在卸载前，务必先从原软件中复制保存正在使用的原始官方订阅 URL。
2. <strong>第二步：按「格式与协议」匹配目标活跃客户端</strong>。如果原机场下发的是标准 Clash YAML 配置，桌面端优先迁移至 <code>Clash Verge Rev</code>、<code>FlClash</code> 或更名后的 <code>Clash Party</code>，Android 端迁移至 <code>Clash Meta for Android</code> 或 <code>FlClash</code>，OpenWrt 端则按固件防火墙核对选择 <code>OpenClash</code> 或 <code>Nikki</code>；如果原机场下发的是节点 URI 或 sing-box JSON 配置，则优先接入 <code>v2rayN</code>、<code>v2rayNG</code>、<code>Hiddify</code>、<code>Karing</code> 或 <code>sing-box</code> 官方图形端（<code>SFA/SFI/SFM/SFW</code>）。
3. <strong>第三步：单变量导入测试，切忌直接覆盖老旧配置目录</strong>。安装新版客户端时必须保留干净初始状态，通过「粘贴官方订阅 URL」方式重新拉取机场配置。遇到导入报错或节点不可见时（对应 <code>diag-format-err</code> 与 <code>diag-sub-update</code>），先核查本地时间误差是否控制在 90 秒内，再核对是否混用了「Clash 订阅」与「通用节点 URI 订阅」入口，并确认当前本地网络未因开启了失效全局代理而阻断订阅域名拉取。
4. <strong>第四步：确认新端跑通后再卸载旧端并清理残余网络设置</strong>。在新客户端中分别交叉测试两到三个不同地区节点（例如香港、日本、新加坡、美国）均可正常解析网页后，先正常关闭旧版客户端（确认其已撤销系统代理与虚拟网卡路由），再执行卸载操作，从而彻底避免卸载旧端后留下失效系统代理端口导致整机断网。如遇到卸载后依然无法打开任何本地或国内网页的情况，可在 Windows 系统设置的「网络和 Internet → 代理」或 macOS 的「网络 → 详细信息 → 代理」中核实手动代理地址是否已彻底清零；若曾开启过虚拟网卡模式，重启一次系统网络适配器即可使路由表恢复初始健康状态。

## 九、深度专题与诊断工具导航

完成客户端的基础选型与渠道核验后，建议根据你当前使用的设备平台与配置文件形态，继续前往以下专属指南与交互工具完成部署和排错：

- <strong>桌面端主力深评</strong>：[Clash Verge Rev 详解：Mihomo 内核、Clash YAML、系统代理与 TUN 实战手册](/clients/clash-verge-rev/) — 深入解析服务模式提权、三大桌面系统架构陷阱及光速云 vs 快狸兼容实测边界。
- <strong>iOS 端主力深评</strong>：[Shadowrocket（小火箭）详解：App Store 授权、竞品横评与订阅导入安全指南](/clients/shadowrocket/) — 覆盖 Stash / Quantumult X / Surge 5 / Streisand 五强对比、防锁机安全红线与订阅转换风险。
- <strong>多核心节点管理器</strong>：[v2rayN 详解：Xray 与 sing-box 多核心切换及节点明细控制](/clients/v2rayn/) — 适合习惯单节点延迟测试与核心按协议指派的桌面用户。
- <strong>新一代通用内核</strong>：[sing-box 生态详解：JSON 模块化架构与全平台 SFI/SFM/SFA/SFW 体系](/clients/sing-box/) — 区分官方图形客户端与命令行内核的完整指南。
- <strong>软路由透明代理</strong>：[OpenClash 详解：OpenWrt 固件内核、fw3/fw4 防火墙与依赖前置核对](/clients/openclash/) — 覆盖路由器硬件规格评估与断网回滚要点。
- <strong>交互排错与兼容核查</strong>：[K-Bridge 34 家机场客户端兼容性查询](/compatibility/) ｜ [K-Format 订阅格式与协议分层中心](/formats/) ｜ [K-Diagnostics 故障诊断工具箱](/diagnostics/)
