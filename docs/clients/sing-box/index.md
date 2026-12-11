---
title: sing-box 生态与桌面客户端详解：统一内核、JSON 架构与机场格式边界｜机场跨 JichangK
shortTitle: sing-box 生态
description: 深度解析 sing-box 通用代理内核及其在 Windows/Linux (SFW/SFL)、macOS (SFM)、Android (SFA)、iOS (SFI) 与 Hiddify、Karing、NekoBox、HomeProxy 的全生态版图，拆解为什么 Clash YAML 机场不能直接导入原生 sing-box，以及 JSON inbounds/outbounds/route/dns 四大配置深坑。
schemaType: SoftwareApplication
appName: sing-box
operatingSystem: Windows, macOS, Android, iOS, Linux, OpenWrt
sectionTag: 客户端深评 · 统一内核生态
dataStatusLabel: 跨平台统一协议栈 · 2026-12-10
sourceNote: 通用机场代理客户端大全 V2.0、核心与格式档案及 K-Bridge 兼容性矩阵
datePublished: '2026-12-10'
dateModified: '2026-12-10'
faqs:
  - q: "为什么机场后台只给了 Clash YAML 订阅链接，sing-box 官方客户端却无法直接导入？"
    a: "原生 sing-box 官方客户端（SFW/SFM/SFA/SFI）只解析结构化的 sing-box JSON 配置文件（包含 inbounds、outbounds、route、dns 模块），无法直接读取包含 proxies 与 proxy-groups 的 Clash YAML 文件。两者即使支持相同的 VLESS 或 Hysteria 2 协议，配置文件语法也完全不互通。"
  - q: "哪些客户端底层使用了 sing-box 内核，它们和官方客户端有什么区别？"
    a: "除官方全平台应用（sing-box for Desktop、macOS、Android、iOS）外，资料库中的 Hiddify、Karing、OpenWrt 路由器插件 HomeProxy，以及支持多核心的 v2rayN 与 PassWall2 均接入了 sing-box 内核。官方端忠实要求原生 JSON，而 Karing、Hiddify 等第三方集成端则内置了多格式订阅解析与可视化规则管理。"
  - q: "sing-box for Desktop / macOS 图形客户端与命令行 sing-box 核心是同一个东西吗？"
    a: "不是同一交付形态。命令行版 sing-box 是纯核心执行程序（适合服务端、Docker 或高级脚本），而 SFW（Windows）、SFL（Linux）、SFM（macOS）等官方图形客户端集成了系统代理、虚拟网卡权限管理、配置订阅更新与菜单栏控制，不能混用命令行安装教程。"
  - q: "找不到旧名称的 sing-box for iOS（SFI）或 Apple 端应用怎么办？"
    a: "根据项目官方 Apple 平台文档，官方端采用 SFI（iOS）、SFM（macOS）、SFT（tvOS）命名体系，且 App Store 展示名称与分发渠道可能随地区或审核政策动态调整。必须从官方 Apple 客户端文档页核实最新商店入口，绝不能在商店随意下载不知名开发者发布的同名软件。"
  - q: "Android 端曾经很火的 NekoBox for Android 现在还能作为首选推荐吗？"
    a: "不宜把原归档项目列为首选。资料库明确记录 MatsuriDayo/NekoBoxForAndroid 原项目已于 2026-11-21 归档，且原资料存在关于同名 Google Play 版本被第三方控制的警示信息。安卓用户当前更建议优先核对官方 sing-box for Android（SFA）、Hiddify、Karing 或 v2rayNG。"
  - q: "HomeProxy 也是基于 sing-box 的吗？所有 OpenWrt 路由器都能装吗？"
    a: "HomeProxy 确实基于 sing-box 内核，但不能概括为适配全部 OpenWrt 路由器。根据项目资料记录，HomeProxy 主要定位 ImmortalWrt 生态及 firewall4 环境，官方说明明确重点支持 ARM64 与 AMD64 架构设备；老旧 mipsel 架构或旧版 OpenWrt 固件需另行核对替代方案。"
  - q: "如果机场面板没有提供 sing-box JSON 订阅，能用第三方在线转换网站把 Clash 链接转成 JSON 吗？"
    a: "强烈反对把私人订阅链接贴进陌生在线订阅转换站。订阅链接包含你的账号鉴权 Token，第三方转换网站可以直接记录甚至盗刷你的全部套餐流量。正确做法是确认机场面板是否自带 sing-box 或通用节点接口，或直接使用原生兼容 Clash YAML 规则的 Karing 或 Clash Verge Rev。"
  - q: "自己编写或修改 sing-box JSON 配置时，为什么经常遇到 DNS 死循环或 rule_set 报错？"
    a: "常见原因包括两点：第一，新版 sing-box 逐步弃用了旧版 GeoIP/GeoSite .db 格式而全面转向基于 .srs 的 rule_set 规则集，套用老教程字段会直接报错；第二，在 dns 模块配置远程 DoH 服务器时忘记给解析请求指定直连/本地解析器打破依赖环，导致核心无法启动或域名解析卡死。"
  - q: "支持 Clash 规则的 Karing 和 Hiddify 在 sing-box 生态里怎么选？"
    a: "如果你的机场主要提供标准 Clash YAML 订阅，或者你想同时合并多个不同格式机场并沿用熟悉的 Clash 规则逻辑，优先对照 Karing；如果你希望新手零配置门槛、导入通用节点链接或 sing-box JSON 即可自动优选切换，可以优先对照 Hiddify。"
---

# sing-box 生态详解：统一代理内核、JSON 架构与机场格式边界

<strong>先看结论</strong>：<strong>sing-box</strong> 是近年来跨平台代理领域最具工程影响力的通用底层平台项目。它不像早期工具只专注单一传输协议或单一系统，而是把 <strong>入站（`inbounds`）、出站（`outbounds`）、分流路由（`route`）与域名解析（`dns`）</strong> 抽象为一套严谨、统一、高度模块化的 <strong>JSON 配置体系</strong>，并在同一套内核代码库里原生支持 <strong>VLESS、VMess、Trojan、Shadowsocks、Hysteria 2 与 AnyTLS</strong> 等现代协议栈。然而，许多新手把「支持 sing-box 内核」与「能直接导入所有国内机场订阅」划了等号，结果一导入常见机场的 Clash 链接就报错。使用 sing-box 生态前，必须彻底理清<strong>官方应用与第三方集成端的版图分工、Clash YAML 不能直导原生 JSON 的根本原因，以及 JSON 四大模块的高频避坑法则</strong>。

<div class="jk-grid jk-grid-3" style="margin: 18px 0;">
  <div class="jk-card">
    <h3>K-Format 订阅格式中心</h3>
    <p>彻底搞懂为什么协议相同但 Clash YAML 与 sing-box JSON 完全不是一回事。</p>
    <p><a href="/formats/">查阅格式分层原理 →</a></p>
  </div>
  <div class="jk-card">
    <h3>v2rayN 多核心对照</h3>
    <p>对比桌面端如何通过 v2rayN 在 Xray-core 与 sing-box 之间灵活调度节点。</p>
    <p><a href="/clients/v2rayn/">查看 v2rayN 指南 →</a></p>
  </div>
  <div class="jk-card">
    <h3>K-Bridge 机场兼容矩阵</h3>
    <p>购买前先核实机场是否开放第三方通用订阅，避开纯专属端限制陷阱。</p>
    <p><a href="/compatibility/">查询品牌兼容状态 →</a></p>
  </div>
</div>

---

## 一、sing-box 全生态版图：官方全家桶 vs 第三方生态端

与 Mihomo（原 Clash.Meta）生态几乎由大量独立第三方图形外壳驱动不同，sing-box 官方团队（SagerNet）本身就维护着覆盖全操作系统的官方客户端家族，同时又向开源社区输出了标准内核接口，孕育出一批各具侧重的第三方集成软件。根据机场跨 `clients.json` 与 `platforms.json` 档案库实录，整个 sing-box 生态必须区分以下三大梯队：

### 1.1 官方原生客户端家族（严格遵循原生 JSON）

- <strong>官方入口总览</strong>：[sing-box 官方客户端目录](https://sing-box.sagernet.org/clients/) 与 [Apple 平台专属分发文档](https://sing-box.sagernet.org/clients/apple/)。
- <strong>家族成员与命名体系</strong>：
  - <strong>sing-box for Desktop（SFW / SFL）</strong>：官方提供的 Windows 与 Linux 图形桌面客户端，负责图形化配置切换、系统代理与虚拟网卡托管。务必将图形端与纯命令行版 `sing-box` 核心二进制区分开来，不能把服务器端 CLI 命令直接套用在桌面客户端上。
  - <strong>sing-box for macOS（SFM）</strong>：针对 macOS 打造的原生态客户端，采用 Apple NetworkExtension 体系，需按官方发布资产区分 Apple Silicon（`arm64`）与 Intel（`x86_64`）架构。
  - <strong>sing-box for Android（SFA）</strong>：官方安卓图形应用，严格读取原生 `sing-box JSON` 配置文件，通过 Android `VpnService` 接管全局或分应用流量。
  - <strong>sing-box for iOS / tvOS（SFI / SFT）</strong>：官方 Apple 移动与电视端。官方 Apple 文档特别提示，App Store 展示名称与分发渠道可能存在变化，务必从官方 Apple 文档页复核最新入口，切忌按旧名称随意搜索安装陌生开发者上架的仿冒应用。

### 1.2 基于 sing-box 内核的第三方多生态客户端

为了解决「普通用户看不懂手写 JSON、且多数机场默认只给 Clash 或 URI 链接」的现实痛点，第三方生态客户端在底层引入 `sing-box` 内核的同时，在外壳层加上了订阅解析、规则转换或极简 UI：

| 客户端名称 | 覆盖平台 | 底层核心 | 资料库支持格式 | 生态定位与特别注意事项 |
|---|---|---|---|---|
| <strong>Hiddify</strong> | Windows、macOS、Linux、Android、iOS | <strong>sing-box + Xray</strong> | `sing-box-json`、`node-uri` | 官方仓库 [hiddify/hiddify-app](https://github.com/hiddify/hiddify-app)。主打全五端统一界面、极简一键导入与自动节点优选，降低手写 JSON 门槛 |
| <strong>Karing</strong> | Windows、macOS、Linux、Android、iOS | <strong>sing-box</strong> | <strong>`clash-yaml`、`sing-box-json`</strong> | 官方仓库 [KaringX/karing](https://github.com/KaringX/karing)。最大亮点是既吃透 sing-box 路由，又支持直接解析主流 Clash YAML 规则并整合多订阅 |
| <strong>[v2rayN](/clients/v2rayn/)</strong> | Windows、macOS、Linux | <strong>Xray-core + sing-box</strong> | `node-uri`、`sing-box-json`、`clash-yaml` | 经典桌面节点管理器，按节点协议将 Hysteria 2 / AnyTLS 等调度给内部集成的 sing-box 核心 |
| <strong>HomeProxy</strong> | OpenWrt / ImmortalWrt | <strong>sing-box</strong> | `clash-yaml`、`sing-box-json`、`node-uri` | 官方仓库 [immortalwrt/homeproxy](https://github.com/immortalwrt/homeproxy)。<strong>仅定位 ImmortalWrt 生态，明确重点支持 ARM64 / AMD64</strong>，不可宣称适配全部路由器 |
| <strong>PassWall2</strong> | OpenWrt | <strong>Xray + sing-box</strong> | `clash-yaml`、`sing-box-json`、`node-uri` | 路由器 LuCI 多核心方案，独立于早期旧版 PassWall，支持设备级精细访问控制 |
| <strong>NekoBox for Android</strong> | Android | Xray / sing-box 历史分支 | `clash-yaml`、`sing-box-json`、`node-uri` | <strong>归档警示</strong>：原仓库 [MatsuriDayo/NekoBoxForAndroid](https://github.com/MatsuriDayo/NekoBoxForAndroid) 已于 <strong>2026-11-21 归档</strong>，且存在同名 Google Play 版本被第三方控制的警示，不再建议作为当前首选 |

### 1.3 为什么必须警惕「NekoBox 同名分叉与非官方商店包」？

在 sing-box 生态中，名字相近、功能看似相同的分支和仿冒包特别容易误导新手：
1. <strong>已归档项目的安全惯性陷阱</strong>：很多几年前的安卓攻略至今仍把 NekoBox 列为第一推荐，但事实上原项目 `MatsuriDayo/NekoBoxForAndroid` 已经正式归档停止维护，且原资料特别提醒了 Google Play 上同名应用被第三方接管的风险。继续从非原始归档校验渠道盲目更新所谓「新版 NekoBox」，存在极高的配置与流量窃取风险。迁移时应优先转向活跃维护的 <strong>SFA、Hiddify、Karing 或 v2rayNG</strong>。
2. <strong>区别 `Karing` 与同团队另一款产品 `Clash Mi`</strong>：KaringX 团队同时维护着基于 sing-box 的 `Karing`（`KaringX/karing`）和基于 Mihomo 内核的 `Clash Mi`（`KaringX/clashmi`）。两者不是同一个软件实体，底层协议解析行为与适用规则文件各不相同，阅读教程和下载安装包时应核实仓库地址与内核标签。

### 1.4 sing-box 核心协议矩阵与现代特性支持边界

依据 `cores.json` 与 `protocols.json` 档案库记录，`sing-box` 之所以能够作为跨全生态的统一核心底座，关键在于它在同一内核进程内原生集成了六大主流与现代协议家族：
1. <strong>Shadowsocks（含 AEAD 与 2022 现代加密套件）</strong>：经典轻量加密代理，注意 2022 套件对系统时间同步和密钥长度要求极为严格，旧版客户端或残缺参数无法兼容。
2. <strong>VMess 与 Trojan</strong>：传统与主流基于 TLS 的伪装加密协议；其中 VMess 依赖设备系统时间误差在 90 秒以内，Trojan 则高度依赖正确的 SNI 域名与证书验证开关。
3. <strong>VLESS（搭配 TLS / XTLS-Reality / uTLS 指纹仿真）</strong>：当前各大机场主力轻量协议，不依赖冗余加密开销；在 sing-box 中调用 Reality 时必须与节点端公布的公钥、`short_id` 及浏览器指纹参数完全一致。
4. <strong>Hysteria 2（基于 QUIC / UDP 的现代高速传输协议）</strong>：相比传统 TCP 协议在高丢包跨境链路中恢复更快，但高度依赖本地运营商对 UDP 端口的放行策略，若遇极端运营商 UDP QOS 限速或屏蔽，延迟测速正常但实际大文件传输会大幅降速。
5. <strong>AnyTLS（部分品牌 2026 年实测文档中出现的新近协议）</strong>：只有紧跟上游主线更新的 sing-box（以及部分同步支持的生态客户端）才具备完整解析支持，这也是为什么绝不能停留在多年前的老旧归档软件上。

---

## 二、核心困惑拆解：为什么 Clash YAML 机场不能直接导入原生 sing-box？

这是新手接触 sing-box 时踩得最多、最让人困惑的一道坎：「我买的机场明确写了支持 VLESS 和 Hysteria 2，而 sing-box 也支持 VLESS 和 Hysteria 2，为什么我把机场的订阅链接复制到官方 SFI / SFA / SFW 里，却提示格式无效或直接解析失败？」

<img src="/diagrams/protocol-format-map.svg" alt="传输协议（VLESS/Hysteria 2）与配置格式（Clash YAML vs sing-box JSON）并不互通的分层原理示意图" width="960" height="400" loading="lazy" />

### 2.1 三层解耦模型：协议相同 ≠ 格式通用

要从根源上解决这个困惑，必须把代理系统拆成三个完全独立的层级：

1. <strong>传输协议层（Protocol）</strong>：例如 VLESS、Trojan、Shadowsocks、Hysteria 2。这好比「货运集装箱的国际规格标准」——无论谁家的船和卡车，装的都是同一批加密数据包协议。
2. <strong>配置格式层（Format）</strong>：例如 `Clash YAML`、`sing-box JSON`、`节点 URI（Base64）`。这好比「给船长的中文航行指令书」与「给火车司机的英文电子调度表」——哪怕最后运的是同一批货物，调度表格的字段语法、缩进结构、模块命名完全不一样。
3. <strong>执行内核层（Core）</strong>：例如 `Mihomo` 内核专门读懂 `Clash YAML` 调度表；而原生 `sing-box` 官方客户端（SFI/SFM/SFA/SFW）里的 `sing-box` 内核，<strong>从设计上就只认严谨的 `sing-box JSON` 调度表</strong>。

当你把一条只返回 `proxies:`、`proxy-groups:`、`rules:` 的 <strong>Clash YAML</strong> 订阅链接，原封不动塞进原生 <strong>sing-box for iOS (SFI)</strong> 或 <strong>sing-box for Android (SFA)</strong> 时，官方客户端的 JSON 解析器第一眼看到的是 YAML 缩进文本而非 `{ "inbounds": ... }` 结构，当然会立刻报错拒绝导入。

### 2.2 机场订阅接口的真实生态现状与安全转换原则

在国内机场面板的实际运营中，由于历史路径依赖，绝大部分机场后台首先甚至唯一精细维护的第三方订阅格式仍然是 <strong>Clash YAML</strong>（以及面向 Shadowrocket/v2rayN 的通用节点列表）。并非每一家机场都在后台额外部署了原生的 `sing-box JSON` 模板输出接口（或者只为部分自研/第三方端做了适配）。

<img src="/diagrams/subscription-flow.svg" alt="机场订阅拉取、客户端 User-Agent 识别与本地内核加载标准流程示意图" width="960" height="320" loading="lazy" />

面对机场与原生 sing-box 格式不匹配时，有三条截然不同的应对路径，其中一条属于高危雷区：

| 应对路径 | 安全性与可用性评估 | 具体操作指导 |
|---|---|---|
| <strong>路径一：检查机场后台原生 `sing-box` 订阅入口</strong> | <strong>最干净、最安全</strong> | 登录机场用户面板查看「一键导入 / 复制订阅」按钮，确认是否单独提供「sing-box 格式」或通过 UA 自动识别返回 JSON。如果有，直接复制官方原生链接导入 SFI/SFA/SFM/SFW |
| <strong>路径二：改用内置转换/多格式兼容的 sing-box 系生态端</strong> | <strong>安全且省心（强烈推荐）</strong> | 如果机场只给 Clash YAML 或通用节点 URI，改用同样基于 sing-box 内核但原生能读懂 Clash 规则的 <strong>Karing</strong>，或同时兼容多种 URI 的 <strong>Hiddify</strong> / <strong>v2rayN</strong>，把格式适配留在本地设备完成 |
| <strong>路径三：自建受控后端或开源本地转换脚本</strong> | <strong>安全可控（适合技术玩家）</strong> | 在自己完全控制的个人电脑、私有服务器或本地容器内使用可信开源规则模板生成专属 `sing-box.json`，订阅链接与 Token 永不离开自己的设备 |
| <strong>雷区：把私人订阅贴进陌生网站在线「订阅转换」</strong> | <strong>高危泄密（绝对禁止）</strong> | 任何带有鉴权密钥的订阅链接一旦提交给第三方不明转换网页，你的账号额度、节点列表乃至浏览分流偏好都可能被后台记录、转卖或篡改注入恶意规则 |

### 2.3 机场品牌订阅前置核对（基于资料库实录）

在决定围绕 sing-box 生态购买某家机场前，请先查阅 [K-Bridge 兼容性查询](/compatibility/)：
- 例如 <strong>[光速云](/brands/guangsuyun/)</strong> 在资料中明确列出自研客户端以及 Clash、Shadowrocket 第三方订阅，节点协议涵盖 VLESS（且在 2026-08-19 实测文档中记录了 AnyTLS 协议）和 IEPL/企业级内网专线；若希望在苹果或安卓端运行基于 sing-box 内核的客户端，除了核查面板当前是否直接输出原生 sing-box 订阅外，搭配支持读取 Clash 规则的 <strong>Karing</strong> 是兼容性最稳妥的路径之一。预算上，月付极速版 25 元/月（168GB）、流光版 34 元/月（268GB）、轻量版 99 元/年（69GB/月）与 147 元 247GB 一次性档均可按实际用量匹配。
- 例如 <strong>[小明 Cloud](/brands/xiaoming-cloud/)</strong> 资料同样列明 VLESS 与 Clash/Shadowrocket 第三方订阅，具体是否直出 `sing-box JSON` 需在面板确认。
- 反之，<strong>[快狸](/brands/kuaili/)</strong> 常规月付明确限用自研端（仅一次性套餐支持第三方订阅），而 <strong>[隐形人](/brands/invisible/)、[灵猫网络](/brands/civetnet/)、[闪跃](/brands/flashleap/)、[全球云](/brands/globalcloud/)、[SOGO云](/brands/sogoyun/)</strong> 均无第三方订阅链接，无论使用原生 SFI/SFA 还是 Karing、Hiddify 都无法接入这类纯封闭客户端套餐。

---

## 三、sing-box JSON 核心架构与四大模块深坑全解

无论你是直接手动编写 `config.json` 部署在官方客户端（SFW/SFM/SFA/SFI）和服务端，还是排查 Karing / Hiddify / HomeProxy 自动生成的底层配置报错，只要看懂 `sing-box JSON` 的四大顶层模块——<strong>`inbounds`、`outbounds`、`route`、`dns`</strong>——95% 的奇难杂症都能立刻定位根因。

### 3.1 模块一：`inbounds`（入站接管与平台差异坑）

`inbounds` 决定「本机或局域网的流量通过什么门进入 sing-box」。常见入站主要是 <strong>`mixed`（本地 HTTP + SOCKS5 混合代理端口）</strong> 和 <strong>`tun`（系统级虚拟网卡）</strong>。

1. <strong>`tun` 入站 `stack` 栈选型坑（`system` vs `gvisor` vs `mixed`）</strong>：
   - `system` 栈直接调用操作系统原生 TCP/IP 协议栈，吞吐高、CPU 占用低，但在部分精简版 Windows 或特殊 Linux 防火墙环境下偶尔容易和本地安全规则冲突。
   - `gvisor` 用户态网络栈兼容性强、在复杂 NAT/容器环境中更稳，但极端高带宽吞吐时 CPU 略高。
   - `mixed` 栈（TCP 走 `system`、UDP 走 `gvisor`）通常是桌面跨平台最均衡的折中默认项。
2. <strong>`sniff`（协议嗅探）与 `sniff_override_destination` 副作用</strong>：
   - 旧版 sing-box 习惯把 `sniff` 写在 `inbounds` 内；而在 <strong>sing-box 1.11+ 等现代新版本中，流嗅探已逐步迁移到 `route.rules` 的 `action: "sniff"` 路由动作中</strong>，旧格式字段在新内核上会触发 `deprecated` 警告甚至在未来版本失效。
   - 此外，如果开启了目标地址覆盖（`sniff_override_destination`），部分依赖原始 IP 直连的特殊局域网设备或非标准 TLS/QUIC 端口可能会被错误重写域名导致握手失败。
3. <strong>`strict_route` 与 `auto_route` 断网坑</strong>：
   - 开启 `auto_route: true` 会自动修改系统默认路由；若同时盲目开启 `strict_route: true`（严格路由防泄漏），在没有配好 `auto_detect_interface` 或与企业 SSL VPN、WSL2、Docker 网桥共存时，极易把宿主机局域网通信或 Docker 容器网络直接锁死。
4. <strong>iOS NetworkExtension 的内存硬天花板</strong>：
   - 在 iOS 上运行 SFI、Hiddify 或 Karing 时，苹果系统对 `NEPacketTunnelProvider` 扩展进程施加了极严苛的物理内存上限（一般仅几十 MB）。如果在 `inbounds` 开启全量调试日志或挂载过于庞大的本地规则集，系统会毫无征兆地直接杀掉隧道进程，表现为「开关自动弹回关闭」。

### 3.2 模块二：`outbounds`（出站节点、策略组与现代协议坑）

`outbounds` 存放机场下发的所有服务器节点，以及用来控制选路逻辑的策略组（`selector` 手动选择、`urltest` 自动测速优选）和内置出口（`direct` 直连、`block` 拦截、`dns` 废弃与新版 DNS 动作）。

1. <strong>新版路由动作取代旧式 `dns` / `block` 出站</strong>：
   - 老教程常见在 `outbounds` 里写一个 `"type": "dns"` 和 `"type": "block"`，然后让路由规则指向它们。在现代 sing-box（1.11+）中，官方大力推行<strong>路由动作（Route Action，如 `hijack-dns`、`reject`、`route`）</strong>，强行把一年前的旧 JSON 模板喂给最新版本内核，日志会刷屏报弃用警告甚至校验失败。
2. <strong>`urltest` 测速频率过高的 IP 跳变与风控坑</strong>：
   - 很多人把 `urltest` 的 `interval` 设成 `1m` 且 `tolerance`（容差）设得很小（如 `10ms`）。结果香港和新加坡节点只要延迟波动十几毫秒，出口 IP 就来回横跳，不仅浪费套餐流量，还会让正在访问 ChatGPT、Claude 或银行网页的会话因为 IP 瞬间切换触发风控验证（对应 `diag-ai-block`）。建议将 `interval` 设为 `5m`–`10m`，容差设为 `50`–`100` ms。
3. <strong>协议参数严格校验（`hysteria2` / `vless` / `anytls`）</strong>：
   - <strong>Hysteria 2</strong>：对网络 UDP 策略与上下行带宽声明敏感；如果运营商宽带存在严厉的 UDP QOS 限速，或者配置里漏填/错填 `obfs` 混淆密码，连接会表现为延迟能过但网页死活刷不出图片。
   - <strong>VLESS Reality</strong>：高度依赖 `utls` 指纹仿真与 `reality` 公钥/`short_id`，且客户端系统时间误差过大时 TLS 握手会直接失败（对应 `diag-timeout`）。
   - <strong>AnyTLS</strong>：作为在部分品牌 2026 年实测档案中出现的新近协议，必须确保当前使用的 sing-box 核心版本已经包含该协议实现，老旧归档版本客户端（如停更的旧版应用）绝对无法识别。
4. <strong>`domain_strategy`（出站域名解析策略）与 IPv6 卡顿</strong>：
   - 当你家里宽带分配了 IPv6，但机场落地节点不支持 IPv6 出口时，如果 `direct` 或代理出站没有限制策略，连接时可能优先尝试 IPv6 失败后再回退 IPv4，导致网页每次打开都要白白转圈卡顿 5–10 秒。对于纯 IPv4 出口节点，合理设置 `domain_strategy: "prefer_ipv4"` 或 `"ipv4_only"` 能显著消除首包延迟。

### 3.3 模块三：`route`（分流路由与 `.srs` 规则集代际切换坑）

`route` 是 sing-box 的交通指挥中心，决定每个数据包去往哪个出站。

1. <strong>`geosite.db` / `geoip.db` 废弃，全面转向 `.srs` 二进制规则集（`rule_set`）</strong>：
   - 这是当前网上 70% 报错教程的头号大坑！早期 sing-box 1.7 及以前版本直接读取 `geoip.db` 与 `geosite.db` 单体大数据库，内存占用极高且被官方标记废弃移除。现代 sing-box（1.8 及以上，特别是 1.10/1.11+）要求使用按需加载的 <strong>`.srs`（sing-box rule-set）二进制规则集</strong>。把老旧包含 `"geoip": ["cn"]` 的 JSON 丢进新版客户端，核心会直接报错拒绝启动！
2. <strong>规则匹配顺序原则（First-Match）</strong>：
   - `route.rules` 严格从上往下逐条匹配，命中即停止。必须把 <strong>DNS 劫持规则、局域网私有 IP（`ip_is_private: true`）直连规则、以及自定义域名直连白名单</strong> 放在最前面，把大陆分流与广告规则放在中间，最后用 `final`（通常是手动代理策略组）兜底。一旦把 `ip_is_private` 写到后面或漏写，家里的路由器后台 `192.168.1.1` 与 NAS 都会瞬间失联。
3. <strong>多网卡环境下的 `auto_detect_interface`</strong>：
   - 在桌面 Windows/Linux 主机（尤其安装了虚拟机 VMware、Docker 或有线+Wi-Fi 双连接时），`route` 模块必须正确配置 `auto_detect_interface: true`（或显式绑定物理出口网卡 `default_interface`），否则发往机场服务器的数据包可能陷入 TUN 虚拟网卡自身的路由死循环（Routing Loop）。

### 3.4 模块四：`dns`（域名解析防环路与 Fake-IP 边界坑）

在 sing-box 中，「节点全绿但网页打不开」（诊断档案 `diag-dns`）十有八九出在 `dns` 模块。sing-box 的 DNS 设计极其严谨，但也最容易写出「鸡生蛋、蛋生鸡」的死循环。

1. <strong>经典 DNS 死循环（Bootstrap Dependency Loop）</strong>：
   - 假设你配置了一个境外 DoH DNS 服务器 `https://dns.google/dns-query`，并设定它通过代理出站解析；但当 sing-box 需要连接机场节点时，<strong>机场节点自己的服务器地址如果是一个域名（而非纯 IP）</strong>，它也需要先查 DNS 才能连上——如果此时它又去问需要走代理的境外 DNS，就彻底卡死在死循环里！
   - <strong>标准解法</strong>：必须单独定义一个直连本地/国内的解析器（例如通过 `udp://223.5.5.5` 或 `local`，搭配 `detour: "direct"`），并在 `dns.rules` 中显式规定：<strong>所有代理服务器节点自身的域名（旧版可用 `outbound: ["any"]` 匹配规则，新版按官方 DNS 规则范式拆分）或规则集远程 URL 的域名，优先由这个直连解析器在本地解析</strong>，彻底切断死循环。
2. <strong>`fakeip` vs 真实 IP（Redir-Host / DoH）取舍</strong>：
   - 开启 sing-box 原生 `fakeip`（默认分配保留网段如 `198.18.0.0/15`）可以毫秒级响应域名查询、杜绝本地 DNS 污染并减少一次远端查询延迟，在移动端与流媒体上表现极佳。
   - <strong>但 `fakeip` 有明确副作用</strong>：第一，局域网设备（`.local`、`.lan`）、企业内网 VPN 域名、以及需要真实目标 IP 才能建立 P2P 连接的游戏主机与下载软件一旦拿到 `198.18.x.x` 假 IP 就会报错，必须在 `dns.rules` 中把这些域名排除在 `fakeip` 之外；第二，客户端重启后 `fakeip` 缓存清空，浏览器或系统里缓存了旧假 IP 的标签页需要刷新网络才能恢复；第三，部分开启了浏览器独立「安全 DNS（DoH）」的 Chrome/Edge 会直接绕过 TUN/Fake-IP 造成解析异常，排障时需暂关浏览器自定义 DoH。

### 3.5 sing-box 四大 JSON 模块自检速查表

| JSON 模块 | 新手最高频报错特征 | 根本原因 | 正确修正方向 |
|---|---|---|---|
| `inbounds` | Linux/macOS 启动 `tun` 报权限拒绝或 Docker 失联 | 缺 `CAP_NET_ADMIN` 提权；`strict_route` 误伤本地网桥 | 按平台规范授信权限；检查 `auto_detect_interface` 并暂避 `strict_route` 冲突 |
| `outbounds` | 导入旧模板报错 `unknown outbound type: dns/block` 或 `hysteria2` 不通 | 新版内核已转向 `route.rules` 动作模式；UDP 限速或核心版本旧 | 更新内核并迁移至现代 JSON 范式；确认系统时间同步与协议字段匹配 |
| `route` | 报错 `deprecated geoip/geosite` 或局域网 NAS/路由器失联 | 仍在调用已废弃的 `.db` 数据库；漏写 `ip_is_private: true` 直连置顶 | 全面切换为 `.srs` `rule_set`；确保私有网段与本地进程优先走 `direct` |
| `dns` | 启动后 CPU 飙升、所有域名解析超时或开关重连后网页打不开 | 节点域名与远端 DNS 解析形成自引用死循环；`fakeip` 与浏览器 DoH 冲突 | 为节点域名与规则下载配置独立的 `direct` 本地解析通道；排查浏览器自定义 DoH |

### 3.6 现代 sing-box JSON 模块骨架剖析（1.11+ 演进对照）

很多技术用户在网上搜索 sing-box 配置教程时，经常发现一份教程的字段在新版客户端（SFI/SFM/SFA/SFW 1.10/1.11+）里报一堆警告甚至无法加载。把现代 sing-box JSON 的标准骨架拆成五个功能区块来对照理解，就能彻底摆脱「复制旧博客配置必报错」的循环：

```json
{
  "log": { "level": "info", "timestamp": true },
  "dns": {
    "servers": [
      { "tag": "dns_proxy", "address": "https://dns.google/dns-query", "detour": "proxy" },
      { "tag": "dns_direct", "address": "udp://223.5.5.5", "detour": "direct" }
    ],
    "rules": [
      { "outbound": "any", "server": "dns_direct" },
      { "rule_set": "geosite-cn", "server": "dns_direct" }
    ],
    "final": "dns_proxy"
  },
  "inbounds": [
    { "type": "tun", "address": ["172.19.0.1/30"], "auto_route": true, "stack": "mixed" },
    { "type": "mixed", "listen": "127.0.0.1", "listen_port": 2080 }
  ],
  "outbounds": [
    { "type": "selector", "tag": "proxy", "outbounds": ["auto", "direct"] },
    { "type": "urltest", "tag": "auto", "outbounds": [] },
    { "type": "direct", "tag": "direct" }
  ],
  "route": {
    "rules": [
      { "action": "sniff" },
      { "protocol": "dns", "action": "hijack-dns" },
      { "ip_is_private": true, "outbound": "direct" }
    ],
    "rule_set": [
      { "tag": "geosite-cn", "type": "remote", "format": "binary", "url": "..." }
    ],
    "auto_detect_interface": true,
    "final": "proxy"
  }
}
```

对照这段精简工程骨架，有四个核心逻辑必须牢记：
1. <strong>新版路由动作与旧版出站解耦</strong>：过去人们会在 `outbounds` 中定义 `type: "dns"` 与 `type: "block"`，再让 `route.rules` 把流量踢过去；新版规范统一使用 `route.rules` 中的 `"action": "sniff"`、`"action": "hijack-dns"` 与 `"action": "reject"` 完成嗅探、DNS 劫持与广告拦截，结构更扁平且消除了大量冗余出站声明。
2. <strong>`outbound: any` 与新代际 DNS 规则对齐</strong>：上面的 `dns.rules` 中展示的规则逻辑旨在确保「只要是核心自己主动发起的节点外连域名解析」，必须绕开境外代理 DNS 而交给 `dns_direct` 处理（具体在新近版本演进中请以官方文档的 DNS 规则字段更新说明为准，避免旧版弃用提示）。
3. <strong>`rule_set` 二进制按需引用</strong>：所有国家/行业域名规则均通过 `format: "binary"` 的 `.srs` 规则集挂载，既可以指定 `remote` 远程加速下载（注意首次下载 `.srs` 本身也要指定合适的 `download_detour`），也可以预置 `local` 本地文件。
4. <strong>`mixed` 与 `tun` 并存的排障便利性</strong>：即便主用 `tun` 虚拟网卡，在 `inbounds` 里同时保留一个监听 `127.0.0.1:2080` 的 `mixed` 混合端口非常实用——当你在终端需要验证某条单命令直连与代理差异、或需要为局部开发工具单独指向代理端口时，无需重启内核即可随时调用。

---

## 四、桌面与移动端跨平台部署权限及实战要点

即使拿到了完全合法、校验通过的 `sing-box JSON` 配置文件或使用了 Karing / Hiddify，不同操作系统的底层权限边界依然决定了软件能不能顺畅运行：

1. <strong>Windows（SFW / Karing / Hiddify）</strong>：
   - 区分 `x64` (`amd64`) 与 `arm64` 安装包。开启 `tun` 入站需要管理员权限加载 `WinTUN` 驱动；日常仅浏览器使用建议保留 `mixed` 系统代理模式以减少权限介入与企业 VPN 冲突。安装目录保持纯英文并做好安全软件哈希验真与白名单防护。
2. <strong>macOS（SFM / Karing / Hiddify）</strong>：
   - 严格区分 Apple Silicon（M 系列 `arm64`）与 Intel（`x86_64`）。SFM 通过系统网络扩展管理 `utun` 隧道与 DNS 接管；若退出后发现浏览器无法直连，检查系统设置 -> 网络 -> 代理开关是否被正常复位。
3. <strong>Linux（SFL / 命令行 `sing-box`）</strong>：
   - 在 Linux 桌面端或服务端运行 `sing-box` 开启 `tun` 时，不要直接长期以 `root` 运行整个图形界面，而应通过包管理器官方服务单元或使用 `setcap cap_net_admin,cap_net_bind_service=+ep` 赋予核心执行能力，并提前确认 `/dev/net/tun` 内核模块已加载以及 `systemd-resolved` 的 53 端口占用情况。
4. <strong>Android（SFA / Hiddify / Karing）</strong>：
   - Android 操作系统在同一时刻<strong>只允许一个应用持有 `VpnService` 激活态</strong>（对应 `diag-android-vpn`）。启动 SFA 前必须关闭手机上的其他加速器、公司 VPN 或系统自带同类服务；同时在手机电池管理中取消省电限制，防止锁屏后后台进程被杀导致断流。在安卓分应用代理（Per-App Proxy）中把国内微信、网银、本地外卖软件加入绕过列表，能大幅改善日常体验。
5. <strong>iOS / iPadOS（SFI / Karing / Hiddify）</strong>：
   - 所有合规版本均必须通过支持地区的个人正规 App Store 账号获取（切忌使用公开共享 Apple ID 登录设备 iCloud）。受限于 iOS `NetworkExtension` 沙盒内存上限，不要在手机端挂载动辄上百 MB 的全量巨型规则集，精简 `.srs` 规则集能极大提升后台长连接稳定性。

### 4.1 四大生态明星产品深度拆解与迁移指南（Hiddify / Karing / HomeProxy / NekoBox）

在真实日常使用中，普通用户接触到的往往不是冷冰冰的 `config.json` 手写文本，而是围绕 sing-box 构建的四款标志性衍生软件。了解它们的边界与演化现状，能帮你少走两年弯路：

1. <strong>Hiddify（`hiddify/hiddify-app`）：极简主义跨五端多内核集成器</strong>
   - <strong>核心定位</strong>：横跨 Windows、macOS、Linux、Android 与 iOS 的全平台免费开源端，底层同时接入 <strong>sing-box 与 Xray</strong> 能力，支持 `sing-box JSON` 与通用节点 URI（`vless://`、`ss://` 等）导入。
   - <strong>工程优势与注意事项</strong>：Hiddify 最大价值在于把复杂的 `inbounds`/`route`/`dns` 模块全部折叠在图形预设中，用户导入机场链接后即可根据预设地区策略直接开启使用，并且自动提供节点优选。然而正因高度封装，<strong>「自动选择节点」并不保证永远是最快或最适合当前任务的节点</strong>——在流媒体解锁或访问 ChatGPT/Claude 等对出口 IP 地区与纯净度敏感的 AI 服务时，自动切换可能导致出口地区跳变甚至落入受限地区（如香港），此时应切回手动选定日本、新加坡或美国稳定节点（详见 [AI 场景说明](/scenarios/)）。
2. <strong>Karing（`KaringX/karing`）：把 Clash 规则无缝带入 sing-box 的桥接利器</strong>
   - <strong>核心定位</strong>：同样覆盖 Windows、macOS、Linux、Android 与 iOS 五大系统，但单核专注打磨 <strong>sing-box</strong>，同时原生打通了 <strong>`clash-yaml` 与 `sing-box-json`</strong> 两大格式的读取与合并。
   - <strong>为什么很多机场老用户最终转向 Karing？</strong> 因为绝大多数机场面板仍然主要提供标准 Clash 订阅。用原生官方 SFI/SFA 时你会被格式门槛挡在门外，而 Karing 可以直接在本地把标准 Clash 订阅里的节点与常用规则思路融进 sing-box 内核运行，甚至支持把多个不同机场的订阅聚合成一套统一视图。需要提醒的是：资料库特别强调，<strong>「支持 Clash 规则」并不等同于「所有奇葩手写 Clash YAML 都能百分百无损直接复用」</strong>，特殊高级覆写脚本或部分非标准节点字段仍需分别核对实际解析结果；同时切勿把 `Karing` 与同团队基于 Mihomo 内核开发的 `Clash Mi`（`KaringX/clashmi`）混为一谈。
3. <strong>HomeProxy（`immortalwrt/homeproxy`）：ImmortalWrt 现代路由器官方路线</strong>
   - <strong>核心定位</strong>：面向路由器网关端的纯 sing-box LuCI 插件，与现代 `firewall4` (`nftables`) 体系深度咬合。
   - <strong>严守硬件与固件适用边界</strong>：根据 `clients.json` 核实资料，HomeProxy 官方定位是 <strong>ImmortalWrt 生态，并明确聚焦于 ARM64 与 AMD64 架构</strong>（如 NanoPi R4S/R5S、高通/联发科 ARM64 硬路由及 x86_64 软路由）。对于仍运行老旧 `fw3` (`iptables`) 的固件或低配置 `mipsel` 路由器，不能把它描述为通用万能插件，部署前务必先按 [OpenWrt 平台指南](/platforms/openwrt/) 核对 `ubus call system board`、`uname -m` 与 Flash/RAM 余量，并先导出配置备份。
4. <strong>从已归档 NekoBox for Android 安全迁移四步 SOP</strong>
   - 根据资料库记录，经典安卓工具 `MatsuriDayo/NekoBoxForAndroid` 已于 <strong>2026-11-21 正式归档</strong>，且存在关于其同名 Google Play 商店页面被第三方控制的警示信息。如果你现在手机里还装着旧版 NekoBox，或者在老帖子里看到别人推荐它，请严格执行以下迁移策略：
     - <strong>第一步：绝不从第三方商店或不明镜像更新</strong>，以免装入被接管或植入广告/窃取逻辑的变体。
     - <strong>第二步：在旧软件内导出原始节点分享链接或记录好原始机场订阅 URL</strong>（确保没有把带个人 Token 的链接泄漏到外部网页）。
     - <strong>第三步：按订阅格式选择现代接替者</strong>：若机场给的是通用节点列表，可平滑切换至官方 <strong>sing-box for Android（SFA）</strong>、<strong>v2rayNG</strong> 或 <strong>Hiddify</strong>；若机场只给 Clash YAML 订阅，可选择 <strong>Karing</strong>、<strong>FlClash</strong> 或 <strong>Clash Meta for Android</strong>。
     - <strong>第四步：确认 Android 单一 VPN 权限独占</strong>：安装测试新客户端前，彻底断开并退出旧版 NekoBox 的 VPN 服务与后台常驻，确保系统 `VpnService` 无冲突后再关闭旧应用。

### 4.2 sing-box 生态与主流机场品牌的预算及订阅对照

选定软件只是工具准备，最终能不能用、每月花多少钱，还要与具体机场的订阅开放政策与套餐梯度对齐。结合资料库中的品牌与价格明细：
- <strong>月付试错与主力梯队</strong>：在支持第三方订阅的代表品牌中（如 [光速云](/brands/guangsuyun/) 提供自研端以及 Clash、Shadowrocket 第三方订阅，节点协议涉及 VLESS 及在实测记录中出现的 AnyTLS，且具 IEPL/企业级内网专线背景），单人多端轻度日常可关注极速版 25 元/月（168GB/月）或流光版 34 元/月（268GB/月）；多设备高强度使用或大流量开发同步可看量子版 68 元/月（568GB/月）或无界版 138 元/月（900GB/月）；年付入门轻量版 99 元/年（每月 69GB，折合 8.25 元/月，注意非 8.25 元单月购买）；容灾备用或不频繁出差可选致敬斯诺克 147 永久套餐 147 元一次性（247GB 总额）。<strong>由于光速云资料明确列举的是 Clash 与 Shadowrocket 第三方订阅，使用 sing-box 生态时建议在面板内先行确认是否直接输出原生 JSON 或通用链接，或优先通过支持 Clash 规则的 Karing 接入</strong>。
- <strong>必须回避的纯封闭套餐</strong>：如果你执意使用 SFI/SFA/SFW、Hiddify 或 Karing 等第三方开源端，购买前务必在 [K-Bridge 兼容性查询](/compatibility/) 避开明确不提供订阅链接的品牌——例如 <strong>[快狸](/brands/kuaili/)</strong> 常规月付明确仅限自研客户端（仅一次性套餐支持第三方订阅），而 <strong>[隐形人](/brands/invisible/)、[灵猫网络](/brands/civetnet/)、[闪跃](/brands/flashleap/)、[全球云](/brands/globalcloud/)、[SOGO云](/brands/sogoyun/)</strong> 均无通用订阅出口；对于 <strong>[飞猫云](/brands/flycat/)、[暮光加速](/brands/twilight/)、[微风网络](/brands/breezenet/)、[Firefly](/brands/firefly/)</strong> 等信息存在缺失或口径不一致的品牌，下单前一定要向官方核实后再付款。

---

## 五、sing-box 生态客户端选型矩阵：你到底该装哪一款？

面对官网和 GitHub 上琳琅满目的 sing-box 系客户端，对照下表直接按「你的设备组合 + 手里的订阅格式 + 折腾意愿」对号入座：

| 你的真实需求与手里配置 | 最推荐选择的客户端 | 核心理由与避坑提醒 |
|---|---|---|
| <strong>机场只给了 Clash YAML 订阅，但你想用 sing-box 内核且全五端统一</strong> | <strong>Karing</strong>（[KaringX/karing](https://github.com/KaringX/karing)） | 原生把 Clash 规则语法兼容进 sing-box 引擎，支持多订阅聚合，解决「机场没给 sing-box JSON」的最大痛点 |
| <strong>追求全平台极简一键导入，主要用节点 URI 或原生 sing-box 订阅</strong> | <strong>Hiddify</strong>（[hiddify/hiddify-app](https://github.com/hiddify/hiddify-app)） | 跨 Windows/macOS/Linux/Android/iOS 界面一致，自动节点优选，适合不想研究 JSON 细节的新手 |
| <strong>需要纯净官方原生实现，机场明确提供 sing-box JSON 或自写配置</strong> | <strong>官方 SFW / SFM / SFA / SFI</strong>（[官网目录](https://sing-box.sagernet.org/clients/)） | 零冗余壳层开销，严格对齐 sing-box 官方最新 JSON 语法、路由动作与 `.srs` 规则集 |
| <strong>桌面重度节点玩家，需对比 Xray-core 与 sing-box 各自表现</strong> | <strong>[v2rayN](/clients/v2rayn/)</strong>（[2dust/v2rayN](https://github.com/2dust/v2rayN)） | 可在同一界面按协议把 Reality 交给 Xray、把 Hysteria 2 / AnyTLS 交给 sing-box，测试与微调极其趁手 |
| <strong>现代 ARM64/AMD64 设备刷了 ImmortalWrt 路由器想跑 sing-box</strong> | <strong>HomeProxy</strong>（[immortalwrt/homeproxy](https://github.com/immortalwrt/homeproxy)） | 原生适配 ImmortalWrt 与 `firewall4` (`nftables`)，但安装前务必核对路由器架构与 Flash/RAM 余量 |
| <strong>旧教程提到的安卓 NekoBox 用户</strong> | <strong>立即停止新装原归档版，迁移至 SFA / Karing / Hiddify / v2rayNG</strong> | 原项目已于 2026-11-21 归档且 Google Play 同名包存在第三方接管风险，必须及时迁移 |

---

## 六、sing-box 常见报错日志排查与可逆调试规范

在官方客户端或集成端遇到配置加载失败或断流时，不要盲目删配置文件，按下面可逆排查清单逐项核对：

1. <strong>第一步：使用校验命令离线验错（桌面/CLI 调试神技）</strong>
   - 在修改过手写 `config.json` 后，先不要直接覆盖生产配置，保留一份 `config.json.bak` 备份，然后先做结构校验（官方 CLI 支持 `sing-box check -c config.json` 检查语法、已废弃字段与规则集引用错误），确认零致命报错后再启用。
2. <strong>第二步：对照典型日志关键词定位根因</strong>
   - <strong>提示 `unknown field` 或 `deprecated`</strong>：多半是套用了旧版本网帖的 JSON 模板（例如把 `.db` 数据库路径、旧版 `inbound.sniff` 或旧式 `dns`/`block` 出站直接写进了新版内核），应查阅当前版本官方配置文档迁移至 `rule_set`（`.srs`）与 Route Action。
   - <strong>提示 `connection timed out` 且全节点红叉</strong>：检查系统时间是否同步（TLS/VMess 对时间敏感）、是否在开启失效全局代理状态下尝试拉取远程 `.srs` 规则集或订阅（导致死锁）、以及订阅链接本身是否过期或格式错误。
   - <strong>节点延迟正常但国内/海外网页打不开或极其卡顿</strong>：排查 `dns` 模块是否存在引导解析死循环；检查浏览器是否独立开启了 DoH 与客户端 `fakeip` 冲突；检查双栈宽带环境下是否未开启 `prefer_ipv4` 导致 IPv6 超时回退。
   - <strong>iOS 端连接后几分钟自动断开</strong>：检查是否挂载了过多大型第三方规则集导致超出苹果 NetworkExtension 内存上限，适当精简合并 `.srs` 规则集即可稳定。

### 6.1 四大高频实战场景排障树（可逆定位）

结合 `data/diagnostics.json` 高频工单，遇到异常时切勿盲目卸载重装，对照以下四组场景逐步缩小排查半径：

1. <strong>场景 A：Windows / macOS 开启 `tun` 后终端仍超时，或公司内网打不开</strong>
   - 首先检查是否存在第二套虚拟网卡驱动同时运行（例如企业 SSL VPN、WireGuard 或游戏加速器），双隧道几乎必然引发路由表抢占，应彻底退出其他 VPN 进程后再测试。
   - 其次确认 `route.rules` 中已经把 `ip_is_private: true` 与公司内网后缀置顶走 `direct`；若公司需要保持原装企业 VPN 稳定办公，建议关闭 `tun` 模式，改用 `mixed` 本地端口搭配终端环境变量，用完随时撤销。
2. <strong>场景 B：首次部署或更新 `.srs` 规则集卡在下载超时</strong>
   - 很多配置模板把远程 `.srs` 规则集托管在 GitHub 或外部 CDN 上，并且设定了 `download_detour: "direct"` 或默认走了失效代理。如果本地网络直连拉取超时，就会卡住整个配置文件初始化。应先确认能否直连拉取规则集，或在具备可用节点时指定合法的 `download_detour`；同时绝不在开启了已失效节点的全局代理状态下更新订阅。
3. <strong>场景 C：系统时间误差导致 VLESS Reality / VMess 全节点失败</strong>
   - 当电脑主板电池耗尽、双系统（Windows + Linux）切换导致硬件时钟时区错乱，或路由器断电重启未完成 NTP 对时，客户端与服务器之间超过 90 秒的时间偏差会直接导致 TLS 握手与 VMess 鉴权全盘报错。遇到全部节点同步超时，第一时间检查并开启系统网络自动对时。
4. <strong>场景 D：普通海外网页秒开，但 ChatGPT / Claude / Gemini 提示不可用</strong>
   - 这通常不是 sing-box 配置故障，而是业务平台风控拦截（对应 `diag-ai-block`）。AI 平台同时核查出口 IP 所属国家地区（例如香港节点常见无法直接访问网页版 AI）、IP 风险评分、浏览器历史地区 Cookie 以及账号本身的地区与组织权限。此时应手动切换至平台官方支持的地区节点（如美国、日本、新加坡），避免使用激进 `urltest` 自动跳变 IP，并严格遵守合规访问边界。

---

## 七、sing-box 生态部署前核对清单（Checklist）

- [ ] <strong>官方通道与仓库验真</strong>：官方端认准 `sing-box.sagernet.org`，生态端认准 `KaringX/karing`、`hiddify/hiddify-app`、`2dust/v2rayN`、`immortalwrt/homeproxy`；坚决避开已归档的 NekoBox 原版及商店里来历不明的同名仿冒应用。
- [ ] <strong>格式与机场面板匹配</strong>：已确认机场面板提供原生 `sing-box JSON` 或通用节点订阅；若机场只提供 `Clash YAML`，改用原生兼容 Clash 规则的 Karing 或切换至 [Clash Verge Rev](/clients/clash-verge-rev/)，绝不把私人订阅提交给陌生在线转换网站。
- [ ] <strong>JSON 版本代际对齐</strong>：自写或修改 JSON 时已剔除废弃的 `.db` 规则库与老旧出站写法，全面采用现代 `.srs` `rule_set` 与清晰的本地直连 DNS 引导规则，防患死循环。
- [ ] <strong>平台权限与内存约束</strong>：已核对 Windows/macOS/Linux CPU 架构与 Tun 权限边界；Android 确保无第二款 VPN 抢占 `VpnService`；iOS 控制规则集体积在扩展内存安全线以内。
- [ ] <strong>配置快照与回滚习惯</strong>：任何对 `config.json` 或订阅规则的重大修改前已保存 `.bak` 副本，确保异常时 10 秒内恢复正常上网。
