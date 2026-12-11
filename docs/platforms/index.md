---
title: 跨平台网络使用指南：六大系统、多设备共用与客户端选择｜机场跨 JichangK
shortTitle: 跨端指南总览
description: 面向 Windows、macOS、Android、iPhone/iPad、Linux 与 OpenWrt 的跨平台网络使用总指南，对比专属客户端与第三方客户端，厘清多设备共用条件。
schemaType: CollectionPage
sectionTag: 跨端指南 · 特色栏目
dataStatusLabel: 覆盖 6 大操作系统
datePublished: '2026-12-10'
dateModified: '2026-12-10'
faqs:
  - q: 自研专属客户端和 Clash / Shadowrocket 等第三方客户端有什么区别？
    a: 专属客户端由机场提供，通常登录即可用、无需理解配置文件，适合零基础新手；第三方客户端独立于机场之外，支持同时管理多家备用机场、自定义分流规则与跨平台统一体验，但前提是机场明确向对应套餐开放了通用订阅链接。
  - q: 购买机场订阅时是否需要另外购买客户端软件？
    a: Windows、macOS、Android、Linux 与 OpenWrt 上的主流客户端（如 Clash Verge Rev、v2rayN、v2rayNG、FlClash、Hiddify、OpenClash）多为免费开源；但 iOS / iPadOS 平台上的 Shadowrocket、Stash、Quantumult X、Surge 5 属于 App Store 付费软件，需另行付费购买，且 macOS 上的 Surge Mac 也采用独立商业授权。
  - q: 机场宣传「不限设备」是不是意味着全家人或几十台终端可以无限并发？
    a: 不是。不限安装设备数通常指账号不绑定硬件 MAC 地址或设备指纹，但服务商仍可能通过同时在线 IP 数、并发连接数或合理使用条款进行风控限制；部分品牌则直接写明同时在线上限（例如 Roxi 标注 VIP 3 台、SVIP 5 台、免费 1 台同时在线）。
  - q: 为什么同一条机场订阅，在 Clash Verge Rev 能用，导入 v2rayNG 或 sing-box 却提示格式错误？
    a: 因为不同客户端与内核期待的配置文件结构不同。Clash Verge Rev 与 OpenClash 读取 Clash YAML（.yaml），sing-box 官方客户端读取 sing-box JSON（.json），而部分轻量工具默认读取 Base64 节点 URI（如 vless://）。导入前应核对机场面板是否区分不同格式订阅入口。
  - q: 能不能把私有订阅链接粘贴到网上的在线订阅转换网站里转换成其他格式？
    a: 极不建议这样做。订阅 URL 往往自带个人鉴权令牌（Token），一旦提交给来源不明的在线转换后端，对方即可直接获取你的全部节点凭证与剩余流量额度，存在隐私泄露与账号盗刷风险。
  - q: 如果家里有 Windows 电脑、MacBook、安卓手机和 iPhone，选哪类客户端生态最省心？
    a: 如果机场支持 Clash YAML 第三方订阅，桌面端可用 Clash Verge Rev 或 FlClash，Android 可用 Clash Meta for Android 或 FlClash，iOS 端可用 Stash 或 Shadowrocket；如果希望五端界面完全统一，也可关注基于 sing-box 生态的 Hiddify 或 Karing。
  - q: 把订阅放进 OpenWrt 路由器里，还会占用套餐的设备在线名额吗？
    a: 从机场服务端视角看，路由器通常只表现为 1 个出口连接客户端；但若全家几十台设备同时产生高并发下载或跨区流量，部分服务商的风控系统仍可能触发并发阈值或商用转发限制，部署前应核实套餐条款并优先排查路由器性能。
  - q: 为什么手机开启代理后，电脑连手机热点却依然不能同步加速？
    a: 在未 Root 的 Android 与 iOS 系统中，热点的网络转发链路默认绕过客户端建立的 VpnService 或 NetworkExtension 隧道。如需共享，需要客户端支持局域网代理端口且手动在电脑端设置代理地址，更稳妥的做法是在电脑端直接运行独立的桌面客户端。
  - q: 购买支持多平台的机场前，最容易踩的兼容性盲区是什么？
    a: 最容易踩的坑是「只看品牌宣传而不看具体套餐限制」。例如快狸常规月付/周期套餐明确要求使用自研客户端，Clash 与 Shadowrocket 仅限一次性订阅；隐形人、灵猫网络、闪跃、全球云、SOGO云则明确记录仅专属客户端且不提供订阅链接。
---

# 跨平台网络使用指南：从单一设备到多端协同

现代用户的日常上网场景极少局限于单台设备，更常见的组合是「Windows 办公电脑 + Android 手机」、「macOS 笔记本 + iPhone/iPad」，或是「家庭 OpenWrt 路由器 + 多终端协同」。在真正下单购买机场套餐或安装客户端之前，必须把<strong>操作系统接入机制、客户端软件授权模式、订阅格式协议栈，以及机场套餐的并发与第三方订阅政策</strong>放在同一框架下核对，否则很容易出现“买了套餐却找不到对应客户端”、“换了设备格式不兼容”或“多端同时在线被风控踢下线”的问题。

## 一、六大操作系统平台专题入口

点击下方对应操作系统入口，可查看从 CPU 架构辨别、官方正版渠道核验、系统代理与虚拟网卡机制，到具体客户端分步配置的完整实操手册：

<div class="jk-grid jk-grid-3" style="margin: 18px 0;">
  <div class="jk-card">
    <h3><a href="/platforms/windows/">Windows 使用指南</a></h3>
    <p>覆盖 Windows 10/11 (x64 & ARM64)，解析 Clash Verge Rev、v2rayN 与系统代理 vs TUN 模式。</p>
  </div>
  <div class="jk-card">
    <h3><a href="/platforms/macos/">macOS 使用指南</a></h3>
    <p>区分 Apple Silicon (M 系列) 与 Intel 安装包，说明增强模式权限与软件校验原则。</p>
  </div>
  <div class="jk-card">
    <h3><a href="/platforms/android/">Android 使用指南</a></h3>
    <p>解析 v2rayNG、FlClash、Clash Meta 架构选择，以及 VpnService 互斥与后台保活。</p>
  </div>
  <div class="jk-card">
    <h3><a href="/platforms/ios/">iOS / iPadOS 使用指南</a></h3>
    <p>对比 Shadowrocket、Stash、Quantumult X 与 Surge 5 的商店付费条件及导入注意。</p>
  </div>
  <div class="jk-card">
    <h3><a href="/platforms/linux/">Linux 使用指南</a></h3>
    <p>桌面 AppImage/deb 与 Web UI (v2rayA) 接入，说明终端 CLI 环境变量与 TUN 提权。</p>
  </div>
  <div class="jk-card">
    <h3><a href="/platforms/openwrt/">OpenWrt 路由器指南</a></h3>
    <p>对照 OpenClash、PassWall2、Nikki、HomeProxy 对 fw3/fw4 防火墙及存储空间的要求。</p>
  </div>
</div>

## 二、六大操作系统接入机制与授权全景对照

<img src="/diagrams/platforms-permissions-map.svg" alt="六大操作系统网络权限、主流客户端与分发授权对照示意图" width="960" height="400" loading="lazy" />

不同操作系统的底层网络栈设计与应用沙盒权限截然不同，这直接决定了客户端以何种方式接管流量、用户是否需要额外购买软件授权，以及配置迁移时的复杂度。下表依据平台档案与客户端记录，整理六大系统的核心差异：

| 操作系统 | 主流 CPU 架构 | 底层网络接入机制 | 主流开源/商店客户端 | 核心配置格式 | 软件获取与授权特征 |
|---|---|---|---|---|---|
| <strong>Windows</strong> | x86_64 (amd64)、ARM64 | 系统代理（WinINET/WinHTTP）+ WinTUN 服务提权 | Clash Verge Rev、v2rayN、FlClash、Hiddify、Karing、Clash Party | Clash YAML、sing-box JSON、节点 URI | 主流第三方客户端均开源免费；需核对 WebView2 与 .NET 运行时 |
| <strong>macOS</strong> | arm64 (Apple M 系列)、x86_64 (Intel) | 系统网络设置代理 + Privileged Helper / Network Extension | Clash Verge Rev、Surge Mac、FlClash、Hiddify、Karing、sing-box for macOS | Clash YAML、sing-box JSON | 开源工具需通过 Gatekeeper 来源校验；Surge Mac 为官网独立付费授权 |
| <strong>Android</strong> | arm64-v8a、armeabi-v7a | 系统单实例 VpnService 虚拟隧道（无需 Root） | v2rayNG、Clash Meta for Android、FlClash、Hiddify、Karing、sing-box for Android | 节点 URI、Clash YAML、sing-box JSON | 官方 GitHub Releases / F-Droid / Google Play 免费；警惕归档及李鬼包 |
| <strong>iOS / iPadOS</strong> | arm64 | App Store 沙盒 + NEPacketTunnelProvider 网络扩展 | Shadowrocket、Stash、Quantumult X、Surge 5、sing-box for iOS、Streisand | 节点 URI、Clash YAML、sing-box JSON | 高度依赖外区 App Store；主流规则端为付费买断或订阅制 |
| <strong>Linux</strong> | amd64、arm64 | 桌面环境变量 / Web UI + `/dev/net/tun` (`CAP_NET_ADMIN`) | Clash Verge Rev、v2rayA、sing-box for Desktop、Hiddify、FlClash | Clash YAML、sing-box JSON、节点 URI | 全开源免费；无桌面环境优先使用 v2rayA 或服务模式核心 |
| <strong>OpenWrt</strong> | x86_64、aarch64、mipsel | 防火墙 fw3 (iptables) / fw4 (nftables) 透明转发 | OpenClash、PassWall2、Nikki、HomeProxy | Clash YAML、sing-box JSON、节点 URI | 免费开源插件；高度依赖固件分支、内核版本与 Flash 剩余空间 |

从日常体验稳定性来看，<strong>桌面端（Windows / macOS / Linux）拥有最灵活的双模式切换能力</strong>：轻度浏览网页时仅开系统代理，退出即可秒级恢复原生直连；遇到终端命令行（Git、npm、Docker）或无视系统代理的软件时，再按需启用 TUN 虚拟网卡。<strong>移动端（Android / iOS）则受限于系统沙盒与单一 VPN 接口</strong>，任何代理软件一旦开启都会占据系统 VPN 通道，因此更需要合理设置「分应用代理」或「域名分流规则」，避免国内高频软件也被迫绕行境外节点。<strong>路由器端（OpenWrt）负责网关级透明代理</strong>，适合多终端家庭共用，但对固件兼容性与路由器 CPU/内存性能要求最高，一旦配置错误可能导致全屋断网，操作前必须保留完整备份。

## 三、专属客户端 vs 第三方订阅客户端：深度选型与 34 品牌图谱

在机场行业里，软件交付分为两条截然不同的路线：一条是机场服务商自己开发或贴牌打包的<strong>专属客户端</strong>（通常登录账号密码即可获取节点列表），另一条是独立于机场之外的<strong>通用第三方客户端</strong>（通过导入订阅链接或节点 URI 工作）。两者的定位与边界如下：

| 对比维度 | 机场自研 / 专属客户端 | 第三方开源 / 商店客户端 |
|---|---|---|
| <strong>上手门槛</strong> | 较低：通常注册后下载安装包，账号密码登录即用，无需理解 YAML 或 JSON | 中等：需要理解订阅链接导入、内核匹配以及系统代理/TUN 模式切换 |
| <strong>多机场容灾与切换</strong> | 不支持：绝大多数专属客户端绑定单一品牌账号体系，无法同时接入备用机场 | 极强：可在同一界面保存主用机场 + 备用机场订阅，遇单家维护一键切线 |
| <strong>分流规则与 DNS 掌控</strong> | 受限于商家内置预设，普通用户通常只能切换全局/规则与节点地区 | 可高度自定义分流规则集、Fake-IP/Redir-Host DNS 策略与本地端口 |
| <strong>系统平台覆盖完整度</strong> | 高度依赖商家研发投入（常见有 Windows/macOS/Android，但缺少 Linux 或 OpenWrt 固件插件） | 全生态覆盖六大系统，甚至可通过相同配置文件家族实现多端统一行为 |
| <strong>软件安全与审计透明度</strong> | 闭源打包为主，更新节奏和代码安全性取决于服务商自身信誉 | 开源项目代码公开可审计（GitHub Releases），App Store 商店端受苹果审核约束 |

结合机场跨收录的 34 个品牌档案与 [K-Bridge 兼容性矩阵](/compatibility/)，服务商对客户端与第三方订阅的开放策略可以清晰划分为以下四类，选购前必须对号入座：

1. <strong>明确记录支持第三方 Clash / Shadowrocket 订阅的品牌</strong>：以第一主推 [光速云](/brands/guangsuyun/) 与 [小明 Cloud](/brands/xiaoming-cloud/) 为代表。光速云资料明确列明自研客户端外支持 Clash 与 Shadowrocket 第三方订阅，覆盖 VLESS 等协议，并配备 IEPL/IPLC 专线资料；小明 Cloud 也列明了 Clash 与 Shadowrocket 第三方订阅，适合已经习惯 Clash Verge Rev、Stash 或小火箭的用户。
2. <strong>按套餐类型严格区分第三方订阅权限的品牌</strong>：典型案例为 [快狸](/brands/kuaili/)。其原始资料明确规定：常规月付/周期套餐需使用快狸自研客户端，而 Clash 与 Shadowrocket 第三方订阅仅限一次性流量订阅（且当前清单暂缺对应一次性价格表）。如果用户只看品牌宣传而买了常规月付，在 iOS 上想用自己已购买的 Shadowrocket 就会遇到无法导入的尴尬。
3. <strong>正文明确使用专属客户端、不提供订阅链接的品牌</strong>：包括 [隐形人](/brands/invisible/)、[灵猫网络](/brands/civetnet/)、[闪跃](/brands/flashleap/)、[全球云](/brands/globalcloud/) 与 [SOGO云](/brands/sogoyun/)。其中 SOGO云 资料列出支持四大系统及主流软路由的自研端，但正文明确注明不提供订阅；此外 [Firefly](/brands/firefly/) 与 [无忧链接](/brands/worryfree/) 存在资料冲突（详细正文注明专属客户端且无订阅，但旧汇总或宣传出现第三方订阅或“不限客户端”表述），此类品牌下单前务必向客服核对最新面板截图。
4. <strong>同时标注自研与第三方支持但软件名单待核对的品牌</strong>：例如 [暮光加速](/brands/twilight/)（列全平台及多设备在线）、[飞猫云](/brands/flycat/)（主打专属客户端登录，第三方兼容字段缺失、不默认兼容 Clash）、[微风网络](/brands/breezenet/)、[大佬云](/brands/dalaoyun/)、[星岛梦](/brands/xingdaomeng/)、[极连云](/brands/jilianyun/)、[速界](/brands/speedworld/)、[U1S1](/brands/u1s1/)、[唯兔云](/brands/weitu/)、[光年梯](/brands/guangnianti/)、[二猫云](/brands/ermaoyun/)、[Roxi](/brands/roxi/)、[一翻云](/brands/yifanyun/)、[可信云](/brands/kexinyun/)、[闪电鼠](/brands/shandianshu/)、[云界线](/brands/yunjiexian/)、[榴莲云](/brands/liulianyun/)、[神行加速](/brands/shenxing/)、[环球梯](/brands/huanqiuti/) 与 [梯子云](/brands/tiziyun/)。对于此类品牌，建议先在 [K-Bridge 兼容性中心](/compatibility/) 查询已知记录，或先购买月付入门档测试实际订阅接口，切勿直接盲买多年长周期。另需注意 [宇宙云](/brands/yuzoucloud/)、[灵动云](/brands/lingdongcloud/)、[浪网](/brands/wavenet/)、[边缘节点](/brands/edgenova/) 四家属于历史归档记录，当前客户端与运营状态均未知。

## 四、多设备协同与并发共享的五条核心规则

几乎所有跨平台用户都会问：“我买一个套餐，能不能同时装在电脑、手机、平板和家里的路由器上？”要回答这个问题，必须拆解服务商后台判定多设备共用的五项底层机制：

### 1. 区分「允许安装设备数」与「同时在线终端数 / IP 数」

很多营销文案把「不限设备」写得很模糊。事实上，<strong>允许安装 10 台设备，并不等于允许 10 台设备同时并发联网</strong>。服务商后台常见的限制维度有三类：第一类是明确限制<strong>同时在线终端数</strong>，例如 [Roxi](/brands/roxi/) 在资料中透明写明免费版 1 台、VIP 3 台、SVIP 5 台同时在线；第二类是限制<strong>同时在线出口 IP 数</strong>，即同一个家庭 Wi-Fi 下的电脑和手机共享同一个宽带公网 IP，可能只算 1 个 IP，但一旦手机切换到 4G/5G 蜂窝网络、且公司电脑同时在线，就会立即变成 2 个以上活跃 IP；第三类是虽然宣称不限设备（如光速云部分套餐、星岛梦、U1S1、唯兔云、一翻云），但服务条款中仍会保留「禁止多人合租、禁止公开分享节点或商业级高并发转发」的风控条款。

### 2. 家庭 OpenWrt 路由器接入的并发与算力账本

把机场订阅部署在 OpenWrt 软路由上，确实能让家里的手机、电视盒子、游戏机和智能音箱无需各自安装客户端就实现分流。在计费特征上，由于路由器作为统一网关向机场节点建立隧道，服务端通常只感知到 1 个出口客户端 IP。然而，这并不代表完全没有边界：一方面，客厅多台 4K 流媒体设备加上多台电脑大流量下载，会快速消耗月度总流量（如 69GB/月 的入门年付档很难支撑全家路由器长期高清视频消费）；另一方面，现代加密协议（如 VLESS + Reality 或 Shadowsocks 2022）对路由器单核加解密性能要求较高，老旧百兆路由器强行跑大流量极易 CPU 满载掉线。

### 3. 跨系统订阅格式对齐：YAML、JSON 与节点 URI 的边界

多设备共用最常遭遇的软件故障是「格式错位」。目前主流订阅分为三种格式（详见 [订阅格式中心](/formats/)）：
- <strong>Clash YAML（`.yaml / .yml`）</strong>：包含节点（proxies）、策略组（proxy-groups）与分流规则（rules），是 Clash Verge Rev、FlClash、Clash Party、Clash Meta for Android、Stash 与 OpenClash 的共同语言。如果你的跨端设备主要使用上述软件，体验最统一。
- <strong>sing-box JSON（`.json`）</strong>：面向 sing-box 官方全端（Windows/Linux/macOS/Android/iOS）、HomeProxy，也是 Hiddify 和 Karing 的核心配置语言。结构化程度高，但不同版本之间字段演进快，需保持客户端内核同步更新。
- <strong>节点分享链接（URI / Base64 列表）</strong>：例如 `vless://`、`ss://`、`trojan://` 列表，不包含服务商预置的分流规则。v2rayN、v2rayNG、Shadowrocket、PassWall2 都能直接导入，但客户端需要自行加载本地路由规则集（如绕过中国大陆 IP 与域名）。

<strong>重要安全原则：</strong>如果某家机场只提供单一格式订阅，切勿将自己的私有订阅 URL 粘贴到陌生的在线订阅转换网站。部分现代客户端（如 Karing、Hiddify、v2rayN）自身就具备本地格式解析或转换能力，或者优先使用机场官网面板直接切换生成的官方链接。

### 4. 本地端口冲突与 VPN 接口互斥

在桌面端，Clash 系默认常用 `7890`（混合端口）或 `7897`，v2rayN 默认常用 `10808`/`10809`。如果电脑上同时安装并启动了自研客户端与第三方客户端，或是同时开了两个代理软件的「系统代理」与「TUN 模式」，就会发生本地端口被占用、系统代理指针互相覆盖，导致浏览器直接报错 `ERR_PROXY_CONNECTION_FAILED`。在移动端（Android 与 iOS），系统底层同一时间严格只允许存在 1 个活动的 VPN 隧道（Android `VpnService` / iOS `NEPacketTunnelProvider`），开启游戏加速器、企业 VPN 或其他网络抓包/去广告 VPN 时，原本运行的机场客户端会被系统强制断开。

### 5. 移动热点共享与局域网代理（Allow LAN）的差异

在外出差时，很多用户习惯用手机开热点给笔记本电脑，并期望电脑自动继承手机的代理通道。真实情况是：<strong>原生非 Root 的 Android 手机和未越狱的 iPhone，其系统个人热点流量默认不经过手机端代理软件创建的 VPN 隧道</strong>。想要实现热点共享，必须在手机代理软件设置中打开「允许局域网连接（Allow LAN）」，记录客户端分配的局域网监听端口（例如 `10809` 或 `7890`），再在笔记本连上热点后，手动于操作系统网络设置中填入手机的热点网关 IP（常见为 `192.168.43.1` 或 `172.20.10.1`）与对应端口；或者更简单直接的做法，是在笔记本电脑上直接运行桌面版客户端。

## 五、三大代理核心（Mihomo、Xray-core、sing-box）与跨端生态搭配

挑选跨端客户端，本质上是在挑选它们背后的<strong>代理核心（Core）</strong>。根据 `cores.json` 与 `protocols.json` 的记录，当前桌面、移动与路由端已经高度收敛为三大核心家族：

| 代理核心 | 核心定位与特色 | 支持配置文件格式 | 支持主流传输协议 | 跨六大平台代表客户端家族 |
|---|---|---|---|---|
| <strong>Mihomo (原 Clash.Meta)</strong> | Clash 系开源接棒内核，规则语法丰富、策略组灵活 | Clash YAML | Shadowsocks、VMess、Trojan、VLESS、Hysteria 2 | Clash Verge Rev（桌）、FlClash（全）、Clash Party（桌）、Clash Meta for Android、Stash（iOS 兼容语法）、OpenClash / Nikki（路由） |
| <strong>Xray-core</strong> | V2Ray 衍生核心，VLESS 与 Reality/XTLS 协议发源与主力支持核心 | 节点 URI、Xray JSON | VLESS、VMess、Trojan、Shadowsocks | v2rayN（桌）、v2rayNG（安）、v2rayA（Linux/Web）、PassWall2（路由） |
| <strong>sing-box</strong> | 新一代通用统一网络代理内核，结构化 JSON 与多端官方客户端 | sing-box JSON、节点 URI（部分端兼容 Clash YAML） | VLESS、VMess、Trojan、Shadowsocks、Hysteria 2、AnyTLS | sing-box 官方全端（SFW/SFL/SFM/SFA/SFI）、Hiddify、Karing、v2rayN（多核）、PassWall2、HomeProxy（路由） |

对于普通跨端用户而言，<strong>最推荐的做法是「同生态跨端组合」</strong>，这样无论在电脑还是手机上，对节点分组、延迟测试逻辑、规则分流概念的理解都是相通的：
- <strong>Mihomo 规则生态方案</strong>：Windows/macOS/Linux 使用 [Clash Verge Rev](/clients/clash-verge-rev/)，Android 使用 Clash Meta for Android 或 FlClash，iOS 使用 Stash（如果偏好更轻量的多协议导入也可搭配 [Shadowrocket](/clients/shadowrocket/)），OpenWrt 使用 [OpenClash](/clients/openclash/) 或 Nikki。这套方案对主流机场的 Clash YAML 订阅开箱即用，策略组界面几乎完全一致。
- <strong>sing-box 极简统一生态方案</strong>：如果希望五台设备界面和操作逻辑完全长得一模一样，可以选择 Hiddify 或 Karing 覆盖 Windows、macOS、Android、iOS 与 Linux，路由端搭配 HomeProxy（面向 ImmortalWrt x86_64/arm64）。此外，若机场部署了如 AnyTLS 等新近协议（在光速云 2026-08-19 实测截图中出现过的协议类型），基于较新版 sing-box 内核的客户端往往在协议适配迭代上更具代表性。
- <strong>Xray 轻量多核心方案</strong>：Windows/macOS/Linux 使用 [v2rayN](/clients/v2rayn/)，Android 使用 v2rayNG，Linux 无桌面主机使用 v2rayA，路由端使用 PassWall2。这套方案体积轻量，非常擅长管理单节点 URI 与多核心切换对比。

## 六、四大典型多设备组合实战蓝图

### 蓝图 A：Windows 办公电脑 + Android 手机（零软件授权成本方案）

这是国内用户基数最大的一组搭配，最大优势是<strong>所有主流第三方客户端均免费开源</strong>，预算可以 100% 投入到合适的机场套餐上。
1. <strong>软件选择</strong>：追求界面一致可选 FlClash（Windows + Android）或 Hiddify；追求功能深度则 Windows 装 Clash Verge Rev（或 v2rayN），Android 装 Clash Meta for Android（或 v2rayNG）。
2. <strong>订阅与分流对齐</strong>：购买开放第三方订阅的套餐后，双端均导入同一个 Clash 订阅链接；在工作时间，Windows 端如无需接管命令行和容器，仅开「系统代理」即可；Android 端开启「分应用代理」，把国内银行、微信、支付宝、导航与外卖软件列入绕过名单，既省电又防止支付风控。
3. <strong>防掉线关键动作</strong>：Windows 端将客户端安装路径避开中文目录并加入杀毒软件白名单（仅针对官方校验后的内核）；Android 端在国产 ROM（HyperOS/ColorOS/OriginOS/HarmonyOS）中把客户端电池优化设为「无限制」并允许后台自启动。

### 蓝图 B：macOS 笔记本 + iPhone / iPad（苹果生态合规方案）

苹果生态的最大特点是<strong>安全边界清晰，但 iOS 端需要准备软件购买预算及合规地区的 App Store 账号</strong>。
1. <strong>软件选择</strong>：Mac 端若使用免费开源方案，优先下载匹配 Apple Silicon (`arm64`) 或 Intel (`x86_64`) 的 Clash Verge Rev 或 FlClash；若追求原生网络扩展与深度抓包调试，可在官网独立购买 Surge Mac。iPhone / iPad 端必须在对应地区 App Store 购买或下载正版应用——新手性价比首选 Shadowrocket（小火箭），习惯 Clash 规则的用户首选 Stash，进阶脚本用户选 Quantumult X 或 Surge 5，免费替代方案可核对 sing-box for iOS (SFI) 与 Streisand。
2. <strong>苹果生态红线</strong>：坚决不在系统设置 iCloud 中登录任何网上搜索到的“共享已购 Apple ID”，以免设备被远程触发激活锁；同时注意 Surge Mac 与 Surge 5 iOS 版在官网授权规则上并非自动买一送一，切勿默认互通。
3. <strong>开发联动技巧</strong>：Mac 终端（zsh/bash）默认不读取图形界面的系统代理，做开发或使用 AI CLI 时，建议在客户端配置或 Shell 中设置临时环境变量别名，而非长期开启全流量增强模式，避免局域网 AirDrop 与公司内网受影响。

### 蓝图 C：Linux 工作站 / 无桌面服务器 + 移动端（极客开发方案）

1. <strong>软件选择</strong>：带 GNOME/KDE 桌面的 Linux 电脑可使用 Clash Verge Rev（AppImage / deb）、FlClash 或 sing-box for Desktop；无图形界面的纯命令行主机或 NAS 宿主机，推荐部署提供 Web UI 管理页面的 v2rayA，或者直接运行 sing-box 核心服务。
2. <strong>权限与回滚准则</strong>：Linux 下启用 TUN 模式需要内核 `/dev/net/tun` 设备与 `CAP_NET_ADMIN` 提权能力，修改 `/etc/resolv.conf` 或 systemd-resolved 配置前务必备份原文件，一旦出现断网可立刻恢复。
3. <strong>容器与终端代理</strong>：Docker 拉取镜像或 Git 克隆仓库时，可通过守护进程 `HTTP_PROXY` 环境变量精准走本地监听端口，不必强制全局 TUN。

### 蓝图 D：家庭 OpenWrt 路由器 + 全屋智能终端（网关托管方案）

1. <strong>固件前置体检</strong>：动手前必须明确路由器是 OpenWrt 23.05/24.10 还是 ImmortalWrt、防火墙是 `fw3 (iptables)` 还是 `fw4 (nftables)`、CPU 架构是 `x86_64`、`aarch64` 还是 `mipsel`，以及剩余 Flash 空间是否足够装下动辄数十 MB 的内核与 GeoIP 数据库。例如 Nikki 当前官方 README 要求 OpenWrt 不低于 24.10 及 `firewall4`，HomeProxy 明确主要面向 ImmortalWrt 的 ARM64/AMD64 设备。
2. <strong>出门与回家的无缝衔接</strong>：家中电视盒子、游戏机和访客手机直接享受路由器透明代理；个人主力手机和笔记本建议依然保留独立的第三方客户端，出门切换移动网络时开启，回家连入家庭 Wi-Fi 时关闭手机端 VPN 防止双重代理叠加损耗。

## 七、跨平台安装安全校验与常见陷阱避坑

无论在哪个系统安装网络工具，安全校验永远排在第一步。由于代理客户端直接接管设备全部或大部分明文 DNS 与加密隧道流量，一旦安装到被篡改的恶意软件，所有账密、Cookie 和订阅链接都可能面临泄露。请严格执行以下四条安全铁律：

1. <strong>只从官方仓库或官方商店下载</strong>：开源软件认准 GitHub 官方仓库 Releases 页面（如 Clash Verge Rev 认准 `clash-verge-rev/clash-verge-rev`，v2rayN 认准 `2dust/v2rayN`，v2rayNG 认准 `2dust/v2rayNG`，Clash Meta for Android 认准 `MetaCubeX/ClashMetaForAndroid`，sing-box 认准 `sing-box.sagernet.org`）；iOS 软件认准 App Store 开发者 ID 与产品 ID。绝不使用百度网盘分享链接、Telegram 陌生群转发的汉化/破解安装包。
2. <strong>警惕已归档项目与仓库迁移风险</strong>：原版 Clash for Windows 与 Clash for Android 早已停止维护，旧内核不支持 VLESS、Hysteria 2 等现代协议且缺失安全更新；<strong>NekoBox for Android</strong> 原仓库（`MatsuriDayo/NekoBoxForAndroid`）也已于 2026-11-21 归档，且官方资料提示其同名 Google Play 版本存在被第三方控制的警告；此外，FlClash 原仓库已跳转至 `concord-net/FlClash`，Mihomo Party 已更名为 Clash Party（`mihomo-party-org/clash-party`），下载时必须以迁移后的最新官方仓库为准。
3. <strong>精确核对 CPU 指令集后缀</strong>：Windows 分 `x64` 与 `arm64`；macOS 分 `arm64`（M1/M2/M3/M4）与 `x86_64`（Intel）；Android 分 `arm64-v8a`（主流手机）与 `armeabi-v7a`（老设备/部分盒子）。选错架构轻则软件无法启动、通过转译运行卡顿，重则内核服务或 TUN 驱动报错崩溃。
4. <strong>区分「软件故障」与「机场服务端故障」</strong>：不要一遇到连不上就急着重装软件或骂机场跑路。依据 [故障诊断中心](/diagnostics/) 的标准化流程，先检查系统时间是否准确（误差超过 90 秒会导致 VMess 及 TLS 握手失败），再尝试在关闭旧节点的前提下更新一次订阅，最后交叉切换 2 至 3 个不同地区节点核实是否属于单节点临时维护。

## 八、跨端故障统一排查速查矩阵

| 异常现象 | 最常见根因 | 跨平台通用排查动作 | 专项指南入口 |
|---|---|---|---|
| 导入订阅提示解析失败或节点数为 0 | 客户端期待格式与订阅返回格式不匹配，或旧内核不识别 VLESS/Hysteria 2 | 核对机场是否提供对应格式入口；升级到活跃维护版内核；移除复制链接首尾空格 | [订阅格式指南](/formats/) |
| 订阅更新超时（Update Timeout） | 当前开启了失效节点或全局代理去请求被阻断的订阅域名 | 先暂时关闭系统代理/VPN 后更新订阅，或检查套餐是否到期、令牌是否被重置 | [故障诊断中心](/diagnostics/) |
| 节点测速有延迟但网页打不开 | 客户端 Fake-IP DNS 与浏览器 DoH 冲突，或系统代理关闭后未恢复 DNS | 暂关浏览器自定义安全 DNS（DoH），清理系统网络残留代理设置并刷新 DNS 缓存 | [网络线路与 DNS](/network/) |
| 浏览器正常但终端/命令行/IDE 不通 | 仅开启了「系统代理」，终端 CLI 与容器默认忽略系统 HTTP 代理 | 临时导出 `http_proxy` / `https_proxy` 环境变量，或按需启用桌面客户端 TUN 模式 | [Windows 指南](/platforms/windows/) |
| 手机切到后台几分钟就自动断网 | 国产安卓 ROM 电池优化冻结后台，或同时开启了另一个 VPN/加速器挤掉连接 | 退出冲突 VPN/加速器；在系统电池设置中设为「无限制」并允许后台自启动 | [Android 指南](/platforms/android/) |
| 普通网页正常但 ChatGPT / Claude 不可用 | 出口 IP 落在未支持地区（如香港常见受限）、IP 风控或账号自身地区/组织受限 | 区分网络连通与账号资格，切至平台官方支持地区节点并清理异常会话 Cookie | [AI 与应用场景](/scenarios/) |

## 九、购买机场前跨平台兼容性七步核查清单

在为多台设备统一采购机场服务前，请对照下表逐项核实，避免后期出现返工：

1. <strong>核实你的主力设备清单</strong>：列出自己真正每天使用的系统（例如「Windows 11 x64 + iPhone + OpenWrt」）。如果包含 Linux 服务器或 OpenWrt 软路由，尽量排除仅提供桌面/手机专属客户端、不开放订阅链接的品牌（如隐形人、灵猫网络、闪跃、全球云、SOGO云正文均注明不提供订阅）。
2. <strong>在 K-Bridge 核对品牌与具体套餐规则</strong>：进入 [K-Bridge 兼容性中心](/compatibility/) 查询目标品牌。特别注意分套餐限制——如快狸仅限一次性套餐支持 Clash 与 Shadowrocket，常规月付须用自研客户端；无忧链接与 Firefly 存在不同资料口径冲突，下单前应先核对商家最新说明。
3. <strong>确认核心格式与协议支持度</strong>：确认机场节点协议（如 VLESS、Trojan、Shadowsocks、Hysteria 2、AnyTLS）与自己拟用客户端的最新内核匹配。
4. <strong>盘点软件额外授权成本</strong>：计算总持有成本时，如果包含 iPhone/iPad 或需要 Surge Mac，记得把 Shadowrocket、Stash、Surge 的 App Store / 官网一次性或订阅软件费用计入首年预算。
5. <strong>核对并发台数与流量重置周期</strong>：看清是按月重置还是总量一次性（例如光速云 99 元轻量版是 69GB/月 而不是一次性总额，147 元是 247GB 一次性总量；小明 Cloud 365 天 600GB 不能误读为每月 600GB），以及同时在线设备限制（如 Roxi 明确区分 1/3/5 台并发）。
6. <strong>预留一个异构备用客户端</strong>：即便主力用自研客户端，在支持第三方订阅的品牌下，也建议手机或电脑额外保留一个开源第三方端（如 v2rayNG / Clash Verge Rev）作为突发故障时的交叉验证工具。
7. <strong>记录初始网络设置以便随时回滚</strong>：无论是 Windows 启用 TUN 服务、macOS 安装特权辅助工具，还是 OpenWrt 安装防火墙透明代理插件，操作前均保留系统原始配置快照或备份，确保任何异常都能一键恢复到干净直连状态。

## 十、跨平台分流规则与本地 DNS 架构深度解析

很多用户把同一套机场账号分别装在电脑、手机和路由器上后，经常疑惑：“为什么手机开着代理，百度和高德地图秒开，但电脑开了全局或者某些脚本之后反而国内网页也绕圈？”核心原因在于不同平台客户端对<strong>「分流规则引擎」与「本地 DNS 解析模式」</strong>的处理机制存在差异。

### 1. 国内直连分流的三种常见策略

无论底层是 Mihomo、Xray-core 还是 sing-box，跨平台分流主要依赖三类匹配条件：
- <strong>域名规则（Domain / GeoSite）</strong>：通过内置的 `geosite:cn` 或第三方维护的规则集（Rule Provider），把常见的国内门户、银行、电商、视频域名直接标记为 `DIRECT`。这种方式优点是无需发起 DNS 解析即可提前分流，速度快；缺点是遇到不在规则集里的小众国内业务域名时可能会误走代理。
- <strong>IP 段规则（GeoIP / IP-CIDR）</strong>：当域名未命中规则列表时，客户端在本地或服务端解析出目标真实 IP，如果属于 `geoip:cn` 或私有内网网段（`10.0.0.0/8`、`172.16.0.0/12`、`192.168.0.0/16`），则放行直连。这在跨平台环境中是兜底防线。
- <strong>进程与包名分流（Process / Package）</strong>：仅部分支持系统级接管的平台独有。例如 Android 的「分应用代理（Per-App Proxy）」在 `VpnService` 层直接按应用包名放行微信、支付宝、银行 App；Windows 与 macOS 的 Mihomo/sing-box TUN 模式支持按 `PROCESS-NAME` 让特定游戏、下载器或公司办公软件强制直连，而无需关心它访问了什么域名。

### 2. Fake-IP vs Redir-Host：跨平台 DNS 行为差异

在支持 Clash YAML 与 sing-box 的客户端中，DNS 通常有「真实 IP（Redir-Host）」与「虚假 IP（Fake-IP）」两种常见模式：
- <strong>Redir-Host 模式</strong>：客户端收到应用请求的域名后，真的去上游 DNS 查询真实 IP 返回给系统，再根据 IP 决定直连或代理。优点是系统内网诊断工具（`ping`、`nslookup`）看到的都是真实地址，与部分企业内网兼容较好；缺点是国内网络环境下容易触发一次额外的 DNS 往返延迟，且若上游 DNS 被污染会影响判断。
- <strong>Fake-IP 模式</strong>：客户端在收到域名查询的瞬间，立刻从保留网段（如 `198.18.0.0/16`）分配一个虚构的临时 IP 骗过本地浏览器，同时把域名和虚构 IP 的映射留在内存里，直接把目标域名连同数据包一起发给机场节点去由远端解析。优点是<strong>零本地 DNS 等待延迟、彻底消除本地 DNS 污染风险</strong>；缺点是如果在 Windows / macOS 上突然异常崩溃或电脑休眠唤醒，系统缓存里可能短时间残留 `198.18.x.x` 地址，或者导致本地浏览器自定义的 DoH（安全 DNS）与之打架，甚至影响某些需要真实 IP 握手的内网工具或局域网 NAS 发现（必须把 `.local` 与公司内网域名加入 `fake-ip-filter` 跳过列表）。

### 3. 跨系统迁移配置的正确姿势：覆写（Override）而非手动改原件

不少用户在拿到机场的 Clash 订阅链接后，喜欢直接用记事本把下载下来的 `.yaml` 文件打开修改，添加几条自己的直连规则或修改端口。然而一旦机场过两天更新了节点列表、用户点了一下「更新订阅」，所有手动修改就会被覆盖清空。<strong>跨平台统一管理的最佳实践是「订阅原件 + 本地覆写脚本（Merge / Override）」</strong>：
- 在 Windows / macOS / Linux 的 Clash Verge Rev 与 Clash Party 中，都自带「全局扩展覆写（Merge / Script）」功能。你可以把「国内银行域名直连」「公司内网段直连」「AI 服务走特定美/日策略组」写进独立的本地覆写规则里。这样无论机场怎么更新订阅，你的个性化策略在所有桌面设备上都能持久生效。
- 在 Android 的 FlClash 与 iOS 的 Stash 中，同样原生支持通过 YAML 覆写或脚本注入追加自定义规则，无需依赖高风险的外部在线转换服务。

## 十一、多设备总拥有成本（TCO）与套餐周期精算指南

选购多端网络服务时，不能只看某一个推广标签里的“折合每月几元”，而要把<strong>实际付款金额、月度流量或总额度口径、多设备并发损耗、以及不同操作系统软件买断费用</strong>放在同一张账单里核对。以下严格依据本资料库收录数据举例拆解常见多端组合的真实账本：

| 使用人群与设备组合 | 典型客户端授权成本 | 套餐账单示例（严格依原表口径） | 多端协同核心注意事项 |
|---|---|---|---|
| <strong>轻度双端用户</strong>（1 台 Windows + 1 部 Android 手机，日常网页与图文检索） | <strong>0 元</strong>（Clash Verge Rev + v2rayNG/FlClash 均开源免费） | 如 [光速云](/brands/guangsuyun/) 轻量版 ¥99/年（69GB/月，非实际月付）；或 [飞猫云](/brands/flycat/) 学生版 ¥84/年（50GB/月，非独立月付，注意身份/退款未详且主打专属端）；或 [暮光加速](/brands/twilight/) 年付轻量版 ¥109/年（70GB/月） | 仅刷网页与社交文字，50–70GB/月双端共用通常足够；但如飞猫云主打专属端、暮光第三方订阅未确认，买前须在 K-Bridge 核对客户端形态 |
| <strong>中重度跨平台用户</strong>（MacBook + iPhone + Windows 台式机，含 AI 办公与高清视频） | <strong>一次性约 ¥20–¥350</strong>（Mac 用开源免费的 Clash Verge Rev；iPhone 端需自备外区账号购买 Shadowrocket 或 Stash 等正版应用，或选用免费开源 SFI/Streisand） | 如 [光速云](/brands/guangsuyun/) 极速版 ¥25/月（168GB/月）或流光版 ¥34/月（268GB/月）；或 [暮光加速](/brands/twilight/) 标准版 ¥40/月（240GB/月） | 苹果生态务必把 App Store 正版软件一次性购置费计入首年总成本，同时选择明确开放 Clash/Shadowrocket 第三方订阅的套餐 |
| <strong>低频备用 / 差旅多端族</strong>（主力已有网络，多台设备仅需应急切换或防单家维护） | 视所选系统而定（桌面/安卓 0 元，iOS 已有正版软件则增量成本 0 元） | 如 [光速云](/brands/guangsuyun/) 致敬斯诺克147套餐 ¥147 一次性（247GB 总量，不过期不代表无限或永久运营）；或 [暮光加速](/brands/twilight/) 不限时轻量包 ¥219 一次性（150GB 总量） | 一次性流量包最适合当多端统一备用库，多台设备共用同一订阅且无需按月续费；但注意如快狸仅一次性套餐支持 Clash/Shadowrocket，常规月付不支持 |
| <strong>多设备明确配额家庭/工作室</strong>（明确需要知道同时在线设备上限） | 按终端平台组合核算 | 如 [Roxi](/brands/roxi/) 明确写明并发台数：免费 1 台、VIP 3 台、SVIP 5 台同时在线（具体客户端及协议未给出） | 若家里超过 5 台设备同时在线，或者经常电脑、手机、平板、电视齐开，优先核实路由器网关接入条款或支持不限设备数量的合规套餐 |

## 十二、34 家收录品牌跨端支持与并发特征全景核查表

为方便跨平台用户快速筛查不同品牌在多设备、自研客户端与第三方订阅方面的已记录信息，下表完整汇总了本资料库收录的 34 个品牌在客户端交付形态上的核心档案边界（所有未知或缺失项均如实标明，不凭品牌宣传推断全面兼容）：

| 序号与品牌 | 档案层级 | 客户端与订阅已知记录 | 协议与设备并发特征备注 |
|---|---|---|---|
| 1. [光速云](/brands/guangsuyun/) | 第一主推 | 自研客户端 + 明确支持 Clash、Shadowrocket 第三方订阅 | 资料列 VLESS；部分套餐宣称不限设备；分月付、年付、一次性 7 档 |
| 2. [暮光加速](/brands/twilight/) | 重点商业推荐 | 资料列 Windows、macOS、iOS、Android、Linux 及多设备在线；具体第三方订阅未确认 | 协议未统一给出；有 9 档套餐（含月付、年付、不限时包） |
| 3. [飞猫云](/brands/flycat/) | 重点商业推荐 | 主打专属客户端下载登录；第三方订阅兼容字段缺失，不默认兼容 Clash | 协议与具体线路未统一标注；记录学生版 84 元/年等 7 档 |
| 4. [微风网络](/brands/breezenet/) | 重点商业推荐 | 原清单未统一明确具体订阅客户端名单 | 资料列 VLESS；具体多端兼容性需在 [K-Bridge](/compatibility/) 进一步核对 |
| 5. [大佬云](/brands/dalaoyun/) | 重点商业推荐 | 资料列自研客户端及第三方订阅，具体兼容软件名单未列 | 资料列 VLESS；具体套餐细则与同时在线限制待核对 |
| 6. [星岛梦](/brands/xingdaomeng/) | 重点商业推荐 | 品牌资料称不限设备，实际同时在线及第三方订阅条件未明 | 不限设备及平台支持不能视为所有套餐无条件保证 |
| 7. [极连云](/brands/jilianyun/) | 重点商业推荐 | 记录自研客户端与第三方客户端资料，具体软件未明确 | 缺原始测速、具体设备数限制与协议统一资料 |
| 8. [速界](/brands/speedworld/) | 重点商业推荐 | 资料列自研客户端与第三方订阅，具体软件支持待核对 | 资料列 VLESS；AI 可用性取决于 IP 地区与平台规则 |
| 9. [隐形人](/brands/invisible/) | 重点商业推荐 | 原文明确仅限专属客户端，不提供第三方订阅链接 | 通用第三方订阅支持待核实；暂无法直接导入 Clash / Shadowrocket |
| 10. [U1S1](/brands/u1s1/) | 重点商业推荐 | 品牌称不限设备同时连接；具体客户端名单与协议未明确 | 跨端使用前须确认其提供自研端还是通用订阅地址 |
| 11. [唯兔云](/brands/weitu/) | 重点商业推荐 | 品牌称不限设备，具体客户端兼容名单未给出 | 资料列 Trojan；限时限量档不默认长期在售 |
| 12. [光年梯](/brands/guangnianti/) | 重点商业推荐 | 记录自研客户端与第三方订阅；具体兼容软件需核对 | 资料列 VLESS；多端并发详情须核查最新面板 |
| 13. [快狸](/brands/kuaili/) | 重点商业推荐 | 自研客户端；<strong>常规月付/周期不支持第三方订阅</strong>，Clash 与 Shadowrocket 仅限一次性订阅 | 资料列 VLESS；目前清单缺失对应一次性价格表，购前须分清套餐 |
| 14. [二猫云](/brands/ermaoyun/) | 重点商业推荐 | 标注定制客户端；具体通用订阅范围未明确 | 资料列 VLESS；购买前确认是否支持自用开源客户端 |
| 15. [Roxi](/brands/roxi/) | 重点商业推荐 | 明确区分设备在线数：免费 1 台、VIP 3 台、SVIP 5 台同时在线 | 具体客户端软件名单与传输协议资料未给出，保持未知 |
| 16. [小明 Cloud](/brands/xiaoming-cloud/) | 其他收录 | 资料明确列明 Clash、Shadowrocket 第三方订阅 | 资料列 VLESS；注意区分 365 天 600GB 总额而非每月 600GB |
| 17. [无忧链接](/brands/worryfree/) | 其他收录 | 存在口径冲突：详细正文为专属客户端，旧汇总提及第三方订阅 | 下单前务必先联系客服确认目前实际是否开放通用订阅 |
| 18. [Firefly](/brands/firefly/) | 其他收录 | 存在口径冲突：正文注明专属客户端且无订阅，其他宣传称不限客户端 | 资料列 VLESS；具体多端导入条件需二次核实 |
| 19. [宇宙云](/brands/yuzoucloud/) | 历史档案 | 历史档案，使用方式与当前客户端兼容性均未知 | 资料曾列 VLESS；缺乏现行在售与客户端证据 |
| 20. [灵猫网络](/brands/civetnet/) | 其他收录 | 明确仅限专属客户端登录，不提供订阅链接 | 无法导入 Clash Verge Rev、v2rayNG 或 Shadowrocket |
| 21. [一翻云](/brands/yifanyun/) | 其他收录 | 品牌称不限设备；具体订阅格式及客户端清单未给出 | 资料列 VLESS、Shadowsocks、Hysteria 2（如用 Hysteria 2 须新版内核） |
| 22. [SOGO云](/brands/sogoyun/) | 其他收录 | 自研客户端资料列四大系统及主流软路由；但正文明确注明不提供订阅 | 资料列 VLESS；路由器专属客户端具体部署支持未知 |
| 23. [可信云](/brands/kexinyun/) | 其他收录 | 资料列第三方客户端支持，具体软件名单与自研情况未给 | 资料列 VLESS；购前需确认支持何种订阅格式 |
| 24. [闪跃](/brands/flashleap/) | 其他收录 | 明确仅限专属客户端登录，不提供订阅链接 | 适合不想折腾配置的用户，但不适合追求多机场聚合的用户 |
| 25. [全球云](/brands/globalcloud/) | 其他收录 | 明确仅限专属客户端，无订阅链接 | 资料列 Trojan、Shadowsocks；协议存在不代表开放外部订阅 |
| 26. [闪电鼠](/brands/shandianshu/) | 其他收录 | 记录自研客户端与第三方订阅；具体兼容软件未知 | 资料列 VLESS；购前需在官网面板确认订阅格式 |
| 27. [云界线](/brands/yunjiexian/) | 其他收录 | 记录自研客户端及第三方订阅；具体软件未知 | 资料列 VLESS；存在两个候选入口需自行核实 |
| 28. [榴莲云](/brands/liulianyun/) | 其他收录 | 记录自研客户端及第三方订阅资料，具体软件未给 | 跨端使用前须实测面板提供的实际订阅格式 |
| 29. [神行加速](/brands/shenxing/) | 其他收录 | 记录自研客户端与第三方订阅，具体软件未知 | 资料列 VLESS；注意区分年付折合单价与实际付款周期 |
| 30. [环球梯](/brands/huanqiuti/) | 其他收录 | 记录自研客户端及第三方订阅，具体软件未知 | 资料列 VLESS；下单前优先验证是否支持主力平台 |
| 31. [梯子云](/brands/tiziyun/) | 其他收录 | 记录全平台自研客户端与通用订阅，具体软件格式仍待核对 | 资料列 VLESS；购买前确认是否需要付费购买 iOS 软件配合 |
| 32. [灵动云](/brands/lingdongcloud/) | 历史档案 | 历史档案，当前客户端与订阅支持均未知 | 资料曾列 VLESS、Trojan；不作为当前现行推荐 |
| 33. [浪网](/brands/wavenet/) | 历史档案 | 历史档案，客户端、设备与订阅信息均未提供 | 缺少现行在售证据与平台适配记录 |
| 34. [边缘节点](/brands/edgenova/) | 历史档案 | 历史档案，具体客户端、协议与设备条件均未给 | 缺少现行在售与多端兼容性证据 |

通过以上全景核对可以看出，<strong>「支持多平台」在机场营销语境里绝不等于「全部平台都能自由导入开源第三方软件」</strong>。如果你手里横跨 Windows、macOS、Android、iOS、Linux 或 OpenWrt 多台不同系统设备，优先锁定明确开放第三方通用订阅且内核规则成熟的品牌与套餐，再配合对应操作系统的正版开源/商店客户端，才能真正做到一次配置、多端协同、随时可逆切换。
