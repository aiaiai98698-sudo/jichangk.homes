---
title: 网络代理协议百科：VLESS、VMess、Trojan、Shadowsocks 与 Hysteria 2｜机场跨 JichangK
shortTitle: 网络协议百科
description: 系统对比机场资料中高频出现的 VLESS、VMess、Trojan、Shadowsocks、Hysteria 2 与 AnyTLS 协议的技术原理、客户端内核要求、实测截图分布及常见误区。
schemaType: TechArticle
sectionTag: 协议与技术百科
dataStatusLabel: 技术实体知识库
datePublished: '2026-12-10'
dateModified: '2026-12-10'
faqs:
  - q: "机场用 VLESS 或 Trojan 协议，是不是一定比 Shadowsocks 更快更稳？"
    a: "不一定。协议本身只决定客户端与服务器之间如何完成握手鉴权、加密封装与传输流控；真正决定带宽上限、日常延迟和晚高峰流畅度的是底层跨境线路质量（例如 IEPL 内网专线与普通公网中转的承载差异）、节点出口带宽余量以及本地宽带运营商链路。例如在 K-Evidence 2026-08-11 批次的 16 品牌测速截图中，有 14 家均以 Shadowsocks 协议呈现并跑出了高吞吐。"
  - q: "使用 VMess 节点为什么经常要求手机或电脑系统时间必须准确？"
    a: "因为传统 VMess 协议的认证哈希机制直接以当前系统时间戳作为校验输入之一，对客户端与服务器之间的时钟偏差非常敏感，通常要求误差不得超过 90 秒。一旦设备系统时间错误（例如刚双系统切换过 Windows 与 Linux、或者手表电池耗尽重置时间），就会出现节点看似能 Ping 通、但握手静默失败且没有任何流量响应的情况。"
  - q: "Hysteria 2 既然号称针对高丢包弱网有速度优势，为什么有时候反而打不开网页或限速严重？"
    a: "Hysteria 2 基于建立在 UDP 之上的 QUIC 协议。虽然其拥塞控制算法能积极重传对抗弱网丢包，但国内部分宽带运营商、校园网或企业防火墙会在晚高峰对高并发大流量的 UDP 数据包实施严厉的 QoS 限速甚至直接丢包阻断。遇到这种环境时，切换回基于标准 TCP 或 TLS 的 VLESS、Trojan 或 Shadowsocks 节点反而更稳。"
  - q: "什么是 TLS-in-TLS 嵌套特征，为什么近年出现了 XTLS-Reality 和 AnyTLS？"
    a: "当代理软件用带加密的 TLS 隧道去传输内部本来就已经是 HTTPS (TLS) 的网页数据时，数据包会出现两层 TLS 握手嵌套的特征，既增加了额外加解密延迟，也容易暴露流量模式。VLESS 结合 XTLS-Vision/Reality 通过消除冗余内部加密并借用真实网站指纹来降低特征；而新近的 AnyTLS 同样致力于减少嵌套 TLS 指纹特征。"
  - q: "为什么同一家机场在资料里写着「使用 VLESS」，但在 K-Evidence 测速截图里却显示「Shadowsocks」？"
    a: "这并不一定是档案记录矛盾。许多机场的节点后端同时部署了多种协议端口，并通过不同的订阅入口或 User-Agent 分别下发（例如面向 Clash 旧版或轻量测速机器人的入口下发 Shadowsocks 节点，面向新版 Xray/Mihomo 下发 VLESS 节点）。例如光速云在品牌资料中主打 VLESS，但在 2026-08-19 批次中同时留存了 62 节点 Shadowsocks 与 70 节点 VLESS/AnyTLS 两组不同端口的实测截图。"
  - q: "老旧的 Shadowsocks 和现代的 Shadowsocks 2022 有什么区别？"
    a: "早期的 Shadowsocks 存在流密码重放与主动探测漏洞，后来全面演进为基于 AEAD（如 aes-128-gcm、chacha20-ietf-poly1305）的现代加密套件；而 Shadowsocks 2022（如 2022-blake3-aes-128-gcm）进一步引入了预共享密钥强化防重放、时间戳校验与多用户标识机制。老旧客户端无法识别 2022 新加密算法，使用前需升级至 Mihomo、sing-box 或新版 Xray-core。"
  - q: "AnyTLS 协议目前哪些客户端和内核能用？为什么老客户端导入后直接看不到节点？"
    a: "AnyTLS 是较新的协议实现（已出现在光速云 2026-08-19 的 70 节点解锁截图中）。目前它主要受新版 sing-box 内核或特定跟进更新的客户端支持；如果使用未跟进该协议的老版本软件或早期原生 Xray/Clash 客户端，解析器往往会直接忽略不支持的节点类型或报错。"
  - q: "支持 VLESS 的机场，为什么不能直接保证兼容 Clash Verge Rev 和 Shadowrocket？"
    a: "协议名称位于最底层的通信规范，而能否导入第三方软件还受限于机场套餐权限与订阅响应格式。例如全球云资料显示采用 Trojan 与 Shadowsocks，但正文明确只用专属客户端而不提供订阅链接；快狸资料列载 VLESS，但常规月付档必须使用自研端，仅一次性套餐开放 Clash 与 Shadowrocket。"
  - q: "路由器（OpenWrt）CPU 性能较弱时，选哪种代理协议对内存和算力最友好？"
    a: "在嵌入式 ARM 或老旧 MIPS 架构路由器上，Shadowsocks（尤其是配合硬件 AES 指令集支持的 aes-128-gcm）CPU 占⽤率最低、单核吞吐最高；而基于非硬件加速的纯软件 TLS 握手的重度嵌套协议，或者需要高频率 UDP 封包计算的 QUIC 类协议，在低性能路由器上更容易吃满 CPU 导致并发性能下降。"
---

# 主流网络代理协议技术百科：原理、内核与实测真相

在机场跨（JichangK）收录的 <strong>34 家机场品牌档案</strong> 与 <strong>24 张 K-Evidence 实测截图</strong> 中，一共出现了六类主流传输协议：<strong>VLESS、Shadowsocks、Trojan、VMess、Hysteria 2 与 AnyTLS</strong>。对于大多数消费者而言，协议名称往往是最容易产生幻觉的营销词汇——很多人在选购时习惯性地认为「只要看到 VLESS 就代表高端高速」「看到 Shadowsocks 就觉得过时了」「看到 Hysteria 2 就以为永远不卡」。

必须明确一个核心工程事实：<strong>在代理网络技术栈中，并不存在单一的「绝对最强协议」</strong>。每一种协议都只是在 OSI 传输层与应用层之间，针对「身份如何鉴权」「数据包如何加密封装」「如何应对高丢包或主动探测」作出的不同工程权衡。真正决定你日常刷网页和看 4K 视频是否流畅的，依然是跨境线路质量（如 IEPL/IPLC 与公网中转负载）、国内入口与境外落地带宽余量，以及本地宽带运营商对特定传输层（TCP vs UDP）的策略。

---

## 一、六大代理协议横向全景对比矩阵

下表基于机场跨 <code>protocols.json</code>、<code>cores.json</code>、<code>brands.json</code> 与 <code>evidence.json</code> 档案，从底层传输机制、时间同步要求、内核支持清单以及站内真实资料记录四个维度进行统一对照：

| 协议名称 | 协议类别与承载层 | 核心设计思路与技术特点 | 时钟同步要求 | 支持核心清单 (`cores.json`) | 资料品牌与实测截图线索 |
|---|---|---|---|---|---|
| <strong>VLESS</strong> | 轻量无状态传输协议（TCP / TLS / Reality） | 剥离冗余对称加密，常搭配标准 TLS 或 XTLS-Reality 消除指纹特征与降低 CPU 开销 | 依赖外部 TLS/Reality 证书与握手校验（建议保持常规对时） | Xray-core、Mihomo、sing-box | <a href="/brands/guangsuyun/">光速云</a>、<a href="/brands/breezenet/">微风网络</a>、<a href="/brands/speedworld/">速界</a>、<a href="/brands/kuaili/">快狸</a>、<a href="/brands/yifanyun/">一翻云</a> 等高频列载；出现在 2026-07 与 2026-08 批次 7 张截图 |
| <strong>Shadowsocks</strong> | 轻量级加密代理协议（TCP + UDP） | 涵盖 AEAD 与现代 2022 加密套件，协议头部极简、硬件加解密开销极低 | 传统 AEAD 极宽松；SS-2022 套件需保持基本时间同步 | Mihomo、Xray-core、sing-box（全生态几乎全覆盖） | <a href="/brands/globalcloud/">全球云</a>、<a href="/brands/yifanyun/">一翻云</a> 等列载；在 2026-08-11 16 品牌测速包中占 14 张，另占光速云 2026-08-19 三网测试 3 张 |
| <strong>Trojan</strong> | TLS 伪装传输协议（TCP + TLS 443） | 直接使用标准 HTTPS (TLS) 加密通道并内嵌密码校验，未授权探测自动回落至正常网页服务 | 依赖标准 TLS 证书有效期校验 | Mihomo、Xray-core、sing-box | <a href="/brands/weitu/">唯兔云</a>、<a href="/brands/globalcloud/">全球云</a> 及历史档案 <a href="/brands/lingdongcloud/">灵动云</a> 文案记载采用 |
| <strong>VMess</strong> | 早期 V2Ray 核心加密协议（TCP / WS / gRPC） | 内置认证与对称加密的完整应用层协议，兼容早期海量面板与多传输层插件 | <strong>极度敏感</strong>：客户端与服务端系统时间差通常须在 90 秒内 | Mihomo、Xray-core、sing-box | 多协议机场常见备选协议；早年 V2Ray 生态核心协议 |
| <strong>Hysteria 2</strong> | QUIC 高速拥塞控制协议（UDP） | 基于修改拥塞控制（Brutal/BBR）的 QUIC 传输，专为高丢包率与跨洋弱网高吞吐设计 | 依赖内部 TLS 1.3 (QUIC) 证书校验 | Mihomo、sing-box（<strong>不支持</strong>老旧 Clash 与 Xray-core 原生列表） | <a href="/brands/yifanyun/">一翻云</a> 品牌资料明确列载与 VLESS-Reality、Shadowsocks 并存 |
| <strong>AnyTLS</strong> | 新近抗特征 TLS 协议（TCP / TLS） | 面向减少传统代理在 TLS 内部嵌套 TLS（TLS-in-TLS）指纹特征而设计的新协议实现 | 依赖 TLS 握手标准时间校验 | sing-box / 特定新版跟进内核 | 已真实出现在 <a href="/brands/guangsuyun/">光速云</a> 2026-08-19 70 节点解锁截图中 |

---

## 二、六大代理协议逐一深度技术剖析

### 1. VLESS（极简无状态协议与 Reality 演进）

<strong>VLESS</strong> 最初由 Xray/V2Ray 社区在总结早期 VMess 冗余开销的基础上设计而成，名字中的「LESS」正是指<strong>剥离了协议层自身多余的对称加密与复杂时间戳鉴权头部</strong>。当用户已经在外部套上了标准 TLS 或 XTLS-Reality 加密外壳时，内部没必要再用 AES 或 ChaCha20 加密第二次，这样不仅大幅降低了电脑、手机和路由器 CPU 的计算负载，也消除了多余的数据包膨胀。

- <strong>为什么 VLESS 常与 XTLS-Reality 绑定出现？</strong> 传统 TLS 协议需要购买域名并申请 SSL 证书，且容易因为自建域名证书链特征或「TLS 里再套一层 HTTPS（即 TLS-in-TLS）」的流量形态被深度包检测识别。而 <strong>XTLS-Reality</strong> 允许节点在握手阶段伪装成正在访问某个正规海外大站（借用该真实网站的 TLS 指纹），同时消除服务端自己买域名挂证书的破绽，并配合 <code>xtls-rprx-vision</code> 流控减少嵌套特征。
- <strong>核查与选型提示</strong>：在本站档案中，<a href="/brands/guangsuyun/">光速云</a>、<a href="/brands/breezenet/">微风网络</a>、<a href="/brands/speedworld/">速界</a>、<a href="/brands/guangnianti/">光年梯</a>、<a href="/brands/ermaoyun/">二猫云</a>、<a href="/brands/xiaoming-cloud/">小明 Cloud</a>、<a href="/brands/yifanyun/">一翻云</a>、<a href="/brands/sogoyun/">SOGO云</a> 等品牌均明确记录采用 VLESS。但请注意：<strong>已归档的老旧原版 Clash 内核完全不支持 VLESS</strong>，使用时必须确认客户端内置 Mihomo、Xray-core 或 sing-box 核心；此外，像 <a href="/brands/kuaili/">快狸</a> 虽然使用 VLESS，但其常规月付档依然锁死在自研客户端中，不支持直接导入第三方 Clash 或 Shadowrocket。

### 2. Shadowsocks（历久弥新的轻量加密套件与 SS-2022）

提到 <strong>Shadowsocks（简称 SS）</strong>，很多受旧教程误导的用户会误以为它是「十年前的老古董、速度慢且不安全」。这其实是对协议演进的巨大误读。Shadowsocks 早期确实存在流密码（如 RC4、AES-CFB）时代的安全隐患，但在全面切换至 <strong>AEAD 加密套件</strong>（如 <code>aes-128-gcm</code>、<code>aes-256-gcm</code>、<code>chacha20-ietf-poly1305</code>）以及现代化的 <strong>Shadowsocks 2022</strong>（如 <code>2022-blake3-aes-128-gcm</code>、<code>2022-blake3-chacha20-poly1305</code>）之后，它在协议安全性和传输效率上完成了彻底迭代。

- <strong>为什么专线上大量机场依然偏爱 Shadowsocks？</strong> 当跨境链路本身已经跑在 <strong>IEPL 或 IPLC 内网专线</strong> 上时（不直接经过公网高强度主动探测壁垒），传输层最需要的是<strong>极低延迟、极小包头开销以及对路由器低功耗芯片的极致友好</strong>。Shadowsocks 没有复杂的 TLS 多轮握手，几乎实现「零额外握手 RTT 损耗」，且现代 CPU（包括手机与路由器 ARM64 芯片）普遍内置硬件 AES 指令集，运行 <code>aes-128-gcm</code> 几乎不占处理器资源。
- <strong>K-Evidence 实测铁证</strong>：在 <a href="/evidence/">K-Evidence 图库</a> 收录的 2026-08-11 16 品牌联合测试批中，高达 <strong>14 家品牌</strong>（包括光速云、暮光兄弟之外的飞猫云、U1S1、唯兔云、星岛梦、SOGO云、二猫云、极连云、可信云、灵猫网络、全球云、速界、一翻云、光年梯）的截图均以 Shadowsocks 协议呈现，并且光速云在 2026-08-19 针对长沙电信、广西移动与河北联通的三网 2Gbps 测试中也专门保留了 62 节点 Shadowsocks 组测试。
- <strong>避坑提示</strong>：如果机场节点采用了最新的 <strong>Shadowsocks 2022</strong> 加密套件，老旧版本客户端或已归档的旧版软件会报 <code>unsupported cipher method</code> 错误，必须升级至最新版 Mihomo、sing-box 或 Xray-core。

### 3. Trojan（基于标准 HTTPS 伪装的经典稳健派）

<strong>Trojan</strong> 的设计哲学非常直白：与其发明一套全新的加密协议去费力解释「我为什么看起来像正常流量」，不如<strong>直接把代理流量塞进一个 100% 标准的 TLS 1.2 / 1.3 (HTTPS 443 端口) 握手会话之中</strong>。客户端与服务器先完成标准 HTTPS TLS 握手，紧接着在加密通道第一行发送经过 SHA224 哈希处理的用户密码。

- <strong>主动探测防御机制</strong>：如果外部扫描器或非授权访客在不知道密码的情况下尝试连接服务器 443 端口，Trojan 服务端不会直接断开或返回异常错误码，而是把连接无缝「回落（Fallback）」转发给本地部署的真实 Nginx/Web 网站，对外表现得就像一个平平无奇的普通 HTTPS 官网。
- <strong>生态与记录</strong>：Trojan 同时受到 Mihomo、Xray-core 与 sing-box 三大主流内核原生支持，在各类跨平台客户端中的历史兼容性极好。在本站资料库中，<a href="/brands/weitu/">唯兔云</a> 与 <a href="/brands/globalcloud/">全球云</a> 档案明确记载采用 Trojan 协议（历史档案灵动云文案中也曾提及）。但注意，在客户端配置中如非必要切勿长期保留 <code>skip-cert-verify: true</code>，否则会削弱对中间人劫持的证书校验能力。

### 4. VMess（V2Ray 时代的功勋协议与「90 秒时间死锁」）

<strong>VMess</strong> 是早年 V2Ray（v2fly）生态的核心协议，把认证信息、指令参数、随机填充与加密载荷全部封装在专属二进制帧中，并支持搭配 TCP、WebSocket（常用于配合 CDN 转发）、gRPC 等多种底层传输方式。

- <strong>高频故障根源——系统时间同步限制</strong>：VMess 在设计防重放攻击机制时，要求客户端与服务端在生成认证摘要时共同代入当前系统 UTC 时间戳。只要双方系统时钟偏差超过约 <strong>90 秒</strong>，服务器就会静默拒绝认证。在实际排障（见 <a href="/diagnostics/">规则式故障诊断</a>）中，无数双系统用户（Windows 与 macOS/Linux 混用导致主板 RTC 时钟差 8 小时）或刚换完电池的设备遭遇「节点 Ping 得通但浏览器一字节流量都走不动」，90% 以上正是 VMess 时间偏差导致的。
- <strong>现代状态</strong>：目前新开业或近期升级面板的机场大多已从 VMess 逐步转向更轻量的 VLESS 或 Trojan，但在多协议兼容机场中仍常作为备选协议存在。若配置文件中看到旧版 <code>alterId</code> 不为 0（如 <code>alterId: 64</code>），由于现代服务端已全面淘汰旧式 MD5 认证，应确认服务端与客户端均已对齐为 <code>alterId: 0</code> 的 AEAD 模式。

### 5. Hysteria 2（基于 QUIC/UDP 的弱网吞吐利器与 QoS 双刃剑）

与前面四款主要跑在 TCP 上的协议完全不同，<strong>Hysteria 2</strong> 直接构建在基于 UDP 的 <strong>QUIC</strong> 传输框架之上，并抛弃了传统 TCP 遇到轻微丢包就保守降速的拥塞控制模型，允许用户在配置中声明上行与下行可用带宽（如 <code>up</code> / <code>down</code>），采用更具侵略性的 Brutal 拥塞控制与前向重传策略。

- <strong>真正优势场景</strong>：如果你的物理网络距离服务器极远（例如连接美西、欧洲高延迟节点）、或者处于信号不佳的移动蜂窝网络 / 高丢包 Wi-Fi 环境下，传统 TCP 会因为几次丢包就把窗口压得很低导致看视频反复缓冲；而 Hysteria 2 往往能顶着 5%–10% 的链路丢包把宽带跑满。在本站档案中，<a href="/brands/yifanyun/">一翻云</a> 明确在资料中列载 Hysteria 2 与 VLESS-Reality、Shadowsocks 共存。
- <strong>为什么有时 Hysteria 2 反而比 TCP 更慢甚至直接断流？</strong> 这正是许多用户踩过的「UDP QoS 陷阱」。因为国内部分省市家用宽带、部分移动运营商以及企业/校园防火墙，对长时间高占用的 UDP 流量存在严格限速（QoS 压制）或直接阻断策略。一旦命中运营商 UDP 限速，Hysteria 2 的速度不仅无法爆发，还可能出现频繁断连。因此它最适合作为复杂网络环境下的「强力补充备胎」，而非唯一依赖。同时注意，<strong>Xray-core 官方列表与老旧原版 Clash 均不支持 Hysteria 2</strong>，必须使用 Mihomo 或 sing-box 内核。

### 6. AnyTLS（面向消除嵌套 TLS 指纹的新近实验/前沿实现）

在机场跨 <code>ev-guangsuyun-2026-08-19-70nodes-vless-anytls-unlock</code> 这张 2026-08-19 的 70 节点流媒体/AI 解锁原始截图中，出现了最新一代协议名称——<strong>AnyTLS</strong>。

- <strong>核心技术意图</strong>：正如前文 FAQ 所阐释的，无论是传统 TLS 代理还是套壳传输，一旦被外部网络链路识别出内部又套了一层 TLS 握手（即 TLS-in-TLS 流量模式特征），就可能增加被主动识别或干扰的风险。AnyTLS 旨在通过创新的传输层封装和填充策略，尽量削弱嵌套 TLS 所呈现出的特征。
- <strong>极度关键的客户端兼容警告</strong>：由于 AnyTLS 属于非常新的协议实现，根据本站 <code>cores.json</code> 与 <code>protocols.json</code> 记录，它目前主要出现在 <strong>sing-box</strong> 及少数紧跟上游的最新内核分支中。如果你在机场面板或实测图中看到了 AnyTLS 节点，但你的手机端或路由器插件已经半年没有更新版本，导入订阅后这些新协议节点大概率会被直接隐藏或报错无法启动，务必先核对客户端与内核版本。

---

## 三、从 K-Evidence 24 张实测截图看协议的真实分布与测量真相

很多用户在查看测速榜单时，常常会把测试截图顶部展示的协议名称当成这家机场的「唯一底层技术」。通过对 <a href="/evidence/">K-Evidence 图库</a> 全部 <strong>24 张原始截图</strong> 的协议分布进行交叉统计，我们能发现几个极易被忽视的行业真相：

| 实测批次与日期 | 测试工具与本地网络环境 | 涵盖品牌与截图数量 | 截图内展示协议分布 | 关键工程解读与局限性边界 |
|---|---|---|---|---|
| <strong>补充批次 (2026-07-18 / 19)</strong> | 主端 4.3.3 (696) / 喵速 4.7.0（珠海联通 9Gbps 32线程） | 微风网络 1 张、无忧链接 2 张（共 3 张） | 全部 3 张均展示 <strong>VLESS</strong> | 展示 50 节点 TLS RTT、HTTPS 延迟与平均/最高速度及御三家解锁（含 0.00B 故障节点与香港部分送中样本）。 |
| <strong>联合测试批次 (2026-08-11)</strong> | <code>MAI-TEST-BOT 2.0.0-dev</code>（14 家）与 <code>miaosu 4.7.0</code>（2 家） | 16 家品牌各 1 张（共 16 张） | <strong>Shadowsocks</strong> 占 14 张；<strong>VLESS</strong> 占 2 张（快狸、宇宙云） | 不同品牌测试时刻从凌晨 00:21 跨越到晚高峰 22:46，工具不同且无机器可读原始表，<strong>严禁据此制作跨品牌性能天梯排名</strong>。 |
| <strong>光速云深度批次 (2026-08-19)</strong> | 喵速 SC-2.3.1（三网@2Gbps 6线程）+ 喵速 4.7.0（珠海联通 9Gbps 单线程） | 光速云专题 5 张（连同 08-11 共 6 张） | 三网 62 节点测速均为 <strong>Shadowsocks</strong>；70 节点单线程测速为 <strong>VLESS</strong>；70 节点解锁为 <strong>VLESS / AnyTLS</strong> | 同一家品牌在同一天内同时测出了 Shadowsocks、VLESS 与 AnyTLS 三种协议路径；且 6 线程与单线程结果、电信/移动/联通表现方差极大（如广西移动德国 01 仅 43.08KB/s）。 |

从这组一手的真实证据中，我们可以提炼出三条关于协议评估的硬核原则：

1. <strong>测速图里的协议，很多时候取决于测试脚本拉取了哪一种订阅格式</strong>：例如 <a href="/brands/guangsuyun/">光速云</a> 在品牌资料中主打 VLESS，但在 2026-08-11 <code>MAI-TEST-BOT</code> 和 2026-08-19 三网 62 节点截图中全部跑的是 Shadowsocks，同一天的 70 节点测试则跑在 VLESS 和 AnyTLS 上。如果仅凭单张截图就武断地说「某机场只支持 SS」或「某机场没有 VLESS」，属于典型的以偏概全。
2. <strong>协议名无法替代线程数与运营商对速度的决定性影响</strong>：对比光速云 2026-08-19 批次中 6 线程@2Gbps 与单线程@9Gbps 的结果就会明白，单线程测速受限于 TCP 窗口往返时间（BDP），远距离节点（如美国 02 出现 1.60KB 异常样本）极易暴跌；而多线程测试能迅速拉高总吞吐。脱离测试工具线程数、本地运营商（电信/联通/移动）与测试时段去空谈「哪个协议最快」，没有任何工程意义。
3. <strong>流媒体与 AI 解锁能力与传输协议几乎毫无关系</strong>：在光速云 70 节点 VLESS/AnyTLS 解锁图与无忧链接 VLESS 解锁图中，真正决定 Netflix、Disney+、OpenAI 或 Gemini 能否解锁的，是节点落地服务器出口 IP 所属的 ASN 类型（商宽、机房 IP 还是住宅/原生 IP）及其所属地区合规策略，与外部隧道到底跑 VLESS、Trojan 还是 Shadowsocks 毫无因果关系。

---

## 四、协议、线路与订阅兼容性的三大认知防火墙

为了避免在后续配置排障或选购套餐时再次掉入概念混淆，请牢记以下三道「认知防火墙」：

### 防火墙一：协议握手延迟 ≠ 跨境物理线路延迟

许多用户看到某机场宣传「采用最新极简 VLESS 协议，延迟低至 20ms」，便误以为是 VLESS 协议本身跑得快。事实上：
- <strong>物理线路决定传输时间下限</strong>：从深圳跨过海关抵达香港服务器，光在光纤里的物理往返时间配合良好内网专线（IEPL/IPLC）大概在 15–30ms；如果走普通公网绕路美国一圈再回来，光速物理传输延迟就注定超过 150ms 以上。
- <strong>协议只能优化「建立连接时多跑几趟」的握手耗时</strong>：比如早期 TCP + 传统 TLS 1.2 需要 2 到 3 个 RTT 才能开始传第一字节网页数据，而 Shadowsocks 或 TLS 1.3 / QUIC 0-RTT 可以减少 1–2 次握手往返。但在建立起长连接开始下载大文件或看视频流时，占主导地位的永远是跨境线路有没有拥堵丢包，而不是协议名字听起来新不新。

### 防火墙二：支持同一个协议 ≠ 能够互相导入订阅

正如 <a href="/formats/">K-Format 订阅格式中心</a> 所反复强调的：<strong>协议位于最底层的第 6 层，订阅权限与格式位于第 1 层与第 3 层</strong>。以真实品牌档案为例：
- <a href="/brands/globalcloud/">全球云</a> 资料中写明采用 <strong>Trojan 与 Shadowsocks</strong>，几乎所有开源客户端都支持这两种协议，但全球云正文档案明确标注「专属客户端，无订阅链接」，因此你在手机上装了 Shadowrocket 也完全无法直接导入使用；
- <a href="/brands/kuaili/">快狸</a> 资料明确列载 <strong>VLESS</strong> 协议，但同样规定常规月付/周期套餐必须使用自研客户端，仅一次性套餐开放 Clash 与 Shadowrocket 第三方订阅。

### 防火墙三：节点协议支持 ≠ 你的当前客户端内核版本支持

即使机场确实开放了 Clash YAML 或 sing-box JSON 订阅，如果你在电脑上安装的是早已停止更新的老旧 Clash 原版内核，或者在手机上使用了某款长期未更新的软件，面对机场下发的 <strong>VLESS Reality</strong>、<strong>Hysteria 2</strong> 或 <strong>AnyTLS</strong> 节点，客户端要么直接弹出解析错误，要么悄悄隐藏掉所有新协议节点只剩下一堆旧节点。核对版本时务必配合 <a href="/clients/">28 款客户端官方仓库档案</a> 确认内核是否处于活跃维护序列。

---

## 五、按网络环境与硬件条件的协议选型与排障决策表

在支持多协议切换或拥有多组节点的客户端界面中，当你面对不同节点列表不知如何挑选、或连上后遇到诡异卡顿时，可以直接对照下表执行精准决策：

| 你的实际网络环境或硬件条件 | 首选推荐协议策略 | 需重点规避的协议 / 配置 | 对应故障诊断排查要点 |
|---|---|---|---|
| <strong>OpenWrt 软路由（百元级 ARM / 老旧芯片）</strong> | 优先 <strong>Shadowsocks (AEAD)</strong> 或 <strong>VLESS (非重度加解密)</strong> | 避免在无硬件加速的低算力设备上高并发跑重度 UDP/QUIC 加密 | 检查路由器 CPU 负载（<code>top</code> 命令）；若跑满单核会导致全屋网络延迟骤升。 |
| <strong>长距离欧美节点 / 高丢包 Wi-Fi 或移动蜂窝网</strong> | 可尝试 <strong>Hysteria 2</strong>（配合 <strong>Mihomo</strong> 或 <strong>sing-box</strong>） | 避开未优化参数的纯传统 TCP 远距离直连 | 若发现刚连接很快、几分钟后突然断流或速度归零，立刻检查是否触发运营商 UDP QoS 限速，切回 TCP 系节点对照。 |
| <strong>严苛企业内网 / 校园网 / 阻断非标准端口环境</strong> | 优先 <strong>Trojan (TLS 443)</strong> 或 <strong>VLESS + TLS/Reality (443)</strong> | 避开使用冷门高位随机端口且无 TLS 伪装的裸协议 | 确认端口为标准 <code>443</code>；若公司网关拦截未知 TLS 指纹，测试 Reality 或标准 HTTPS 伪装节点。 |
| <strong>遇到 VMess 节点显示正常延时却网页打不开</strong> | 检查并开启操作系统自动网络对时 | 禁止关闭系统 NTP 自动对时或混用双系统不统一硬件时钟 | 核对电脑/手机当前时间与标准北京/UTC 时间是否偏差超过 90 秒（见 <a href="/diagnostics/">故障诊断中心</a>）。 |
| <strong>遇到订阅里看不到机场宣传的新协议（如 AnyTLS）</strong> | 更新至最新 <strong>sing-box</strong> 系或官方最新跟进版本 | 禁止使用早已归档的旧内核（如原版 Clash 或已归档 NekoBox） | 前往 <a href="/formats/">K-Format</a> 与 <a href="/clients/">客户端目录</a> 核对核心对目标协议的支持矩阵。 |

---

## 六、底层传输方式叠加解剖：TCP、WebSocket、gRPC 与 QUIC 的性能差异

很多用户在阅读节点配置或客户端参数时，常会把「外层传输承载（Transport / Network）」误认为协议本身。实际上，诸如 VLESS、VMess 与 Trojan 这类应用层代理协议，下面还可以挂载完全不同的底层传输管道。哪怕协议名同样叫 VLESS，跑在原生 TCP、WebSocket 还是 gRPC 上，实际握手延迟、抗丢包能力与穿透性也截然不同：

| 底层传输管道 (`network`) | 封装方式与核心工程特征 | 典型适用网络场景 | 潜在性能瓶颈与短板 |
|---|---|---|---|
| <strong>原生 TCP + TLS / Vision</strong> | 直接在纯 TCP 连接上完成 TLS 1.3 或 Reality 握手，无多余 HTTP 封装帧 | 最适合 <strong>IEPL/IPLC 内网专线</strong> 或直连优质 BGP 路由，追求极低首包延迟与高吞吐 | 若直接裸露在恶劣国际公网上且缺乏合适指纹伪装，容易遭到长连接特征探测。 |
| <strong>WebSocket (WS + TLS)</strong> | 把代理字节流伪装成浏览器标准的 HTTP/1.1 WebSocket 长连接升级请求 | 适合需要经过标准 Web 反向代理服务器（如 Nginx 或各类 CDN 节点）中转穿透的环境 | 每次新建连接都要多走 HTTP Upgrade 握手文本开销，单线程高并发小文件请求时略逊于纯 TCP Vision。 |
| <strong>gRPC (HTTP/2 + TLS)</strong> | 利用 HTTP/2 多路复用帧（Stream Multiplexing）在同一条 TLS 连接里并发传输多个网页请求 | 适合对连接并发数敏感、或反向代理后端支持标准 HTTP/2 转发的落地架构 | 由于底层仍依赖单条 TCP 连接承载多个 HTTP/2 子流，在国际公网出现 3% 以上丢包时容易引发 HTTP/2 队头阻塞（Head-of-Line Blocking），导致全部网页瞬间同步卡顿。 |
| <strong>QUIC / UDP (Hysteria 2)</strong> | 彻底脱离 TCP，直接在 UDP 之上实现多流独立重传与 Brutal 主动发包流控 | 最适合跨太平洋美西/欧洲远距离节点，以及高丢包无线 Wi-Fi 或弱信号移动网络 | 极度依赖本地运营商对大流量 UDP 数据包保持宽容；一旦遇到晚高峰 UDP QoS 限速或企业防火墙禁 UDP，速度会瞬间归零断流。 |

理解了这张传输管道对照表，你就能看明白为什么同一家机场在提供多个节点分组时，有时会同时放出一组常规 TCP/Shadowsocks 节点和一组 VLESS-Reality 或 Hysteria 2 节点：前者在稳定专线和路由器低算力环境下效率最高、最省电省 CPU；后者则在复杂弱网或高丢包公网环境下充当「破局备胎」。

---

## 七、34 家品牌档案协议标注全景与「缺省留白」治理（基于 `brands.json`）

为了防止将商业推广标签硬套成全行业规律，机场跨对收录的 <strong>34 家品牌档案</strong> 严格按照原始资料记载标注协议字段——有明确记载的如实列出，原始清单未明确说明的坚决留空，绝不凭猜测脑补。对照 <code>brands.json</code> 与 <code>evidence.json</code>，全库呈现以下四类分布图谱：

### 1. 明确列载 VLESS 协议的品牌集群（共 19 家档案记录）

包括第一主推 <a href="/brands/guangsuyun/">光速云</a>，重点推荐中的 <a href="/brands/breezenet/">微风网络</a>、<a href="/brands/dalaoyun/">大佬云</a>、<a href="/brands/speedworld/">速界</a>、<a href="/brands/guangnianti/">光年梯</a>、<a href="/brands/kuaili/">快狸</a>、<a href="/brands/ermaoyun/">二猫云</a>，其他收录中的 <a href="/brands/xiaoming-cloud/">小明 Cloud</a>、<a href="/brands/firefly/">Firefly</a>、<a href="/brands/yifanyun/">一翻云</a>、<a href="/brands/sogoyun/">SOGO云</a>、<a href="/brands/kexinyun/">可信云</a>、<a href="/brands/shandianshu/">闪电鼠</a>、<a href="/brands/yunjiexian/">云界线</a>、<a href="/brands/shenxing/">神行加速</a>、<a href="/brands/huanqiuti/">环球梯</a>、<a href="/brands/tiziyun/">梯子云</a>，以及历史档案中的 <a href="/brands/yuzoucloud/">宇宙云</a> 与 <a href="/brands/lingdongcloud/">灵动云</a>。这说明 VLESS 已成为当前新近机场资料标注率最高的协议标识，但再次提醒：其中像快狸、SOGO云、Firefly 等品牌的客户端订阅开放策略各不相同，不可仅凭 VLESS 标签默认支持 Clash。

### 2. 列载 Trojan、Shadowsocks、Hysteria 2 与多协议并存的品牌

- <strong>Trojan 记录</strong>：重点推荐中的 <a href="/brands/weitu/">唯兔云</a> 明确记录采用 Trojan 与 1 倍流量；其他收录中的 <a href="/brands/globalcloud/">全球云</a> 记录采用 Trojan 与 Shadowsocks（但明确只使用专属客户端且无订阅链接）；历史档案 <a href="/brands/lingdongcloud/">灵动云</a> 站点文案混提 VLESS 与 Trojan。
- <strong>多协议并发混合记录</strong>：<a href="/brands/yifanyun/">一翻云</a> 是全库档案中罕见明确同时列出 <strong>IEPL + Hysteria 2 + VLESS-Reality + Shadowsocks</strong> 的品牌，并且留存有 2026-08-11 的 <code>MAI-TEST-BOT</code> Shadowsocks 测速截图。
- <strong>文字未载明但截图实际测出协议的对照案例</strong>：例如 <a href="/brands/worryfree/">无忧链接</a> 在文字品牌清单中未统一标明协议字段，但在 2026-07-18 补充实测批次的两张原始截图中（50 节点测速与流媒体解锁），清晰展示其测试路径运行在 <strong>VLESS</strong> 协议之上；而许多在文字档案里标注 VLESS 的品牌（如光速云、微风网络以外的速界、光年梯、二猫云、可信云、SOGO云等），在 2026-08-11 批次的 <code>MAI-TEST-BOT 2.0.0-dev</code> 测速截图里却是以 <strong>Shadowsocks</strong> 协议呈现的，这从侧面印证了多协议兼容后端在真实机场生态中的普遍存在。

### 3. 原始档案未统一标注协议的品牌（保持未知、不臆造）

包括 <a href="/brands/twilight/">暮光加速</a>、<a href="/brands/flycat/">飞猫云</a>、<a href="/brands/xingdaomeng/">星岛梦</a>、<a href="/brands/jilianyun/">极连云</a>、<a href="/brands/invisible/">隐形人</a>、<a href="/brands/u1s1/">U1S1</a>、<a href="/brands/roxi/">Roxi</a>、<a href="/brands/civetnet/">灵猫网络</a>、<a href="/brands/flashleap/">闪跃</a>、<a href="/brands/liulianyun/">榴莲云</a> 以及历史档案 <a href="/brands/wavenet/">浪网</a>、<a href="/brands/edgenova/">边缘节点</a>。这些品牌中部分虽在 2026-08-11 留有 Shadowsocks 测试截图，但文字档案缺失协议清单，因此本库在品牌字段上坚持保留空白或待核状态，绝不为填满参数表而强行推断其全部节点只跑单一协议。

---

## 八、协议级故障诊断与可逆排障实战树

当你确认了机场套餐权限、配置文件语法与客户端内核全部匹配，却依然遇到特定协议节点「能 Ping 通但连不上」「刚连上就断流」或「直接报握手错误」时，可以按照下表逐一排查并执行可逆修复操作：

| 故障症状现象 | 最可能涉及的协议根因 | 标准化排查与可逆解决步骤 |
|---|---|---|
| <strong>节点测速有延迟，但所有网页一字节都打不开（零上传/零下载）</strong> | <strong>VMess / SS-2022 系统时间同步偏差</strong> | 打开系统时间设置并启用「自动设置时间/网络对时」（Windows 双系统用户尤需留意 UTC 与本地时间 8 小时时差）；误差回归 90 秒以内后重启核心即可恢复。 |
| <strong>Hysteria 2 节点起步飞快，几分钟后突然彻底断网或速度跌到几 KB/s</strong> | <strong>本地宽带运营商对高带宽 UDP 实施 QoS 限速或阻断</strong> | 在节点列表暂时关闭 Hysteria 2 节点，手动切换回同地区的 TCP 系节点（VLESS / Trojan / Shadowsocks）进行 5 分钟对比测试；若 TCP 稳定而仅 UDP 断流，即可确认本地网络存在 UDP 限制。 |
| <strong>订阅更新后看不到机场宣传的新协议（如 AnyTLS 或 Reality 节点）</strong> | <strong>本地客户端或核心版本过旧，解析器静默过滤了未知节点</strong> | 检查软件关于页面中的内核版本：确认 Mihomo、Xray-core 或 sing-box 处于最新活跃维护版本；切勿继续使用早已停止维护的老旧原版 Clash 或已归档的 NekoBox。 |
| <strong>Trojan 或 VLESS TLS 节点日志报错 <code>x509: certificate</code> 或握手超时</strong> | <strong>本地时间错误导致证书被判过期，或中间网络节点劫持 TLS 证书</strong> | 先核对设备系统年份日期是否正确；其次排查是否有人误改了 YAML 中的 <code>sni</code>（<code>servername</code>）字段；切勿为了图省事把所有节点永久改成跳过证书校验。 |
| <strong>Shadowsocks 节点导入后直接报错 <code>unsupported cipher</code></strong> | <strong>节点采用了 Shadowsocks 2022 套件，而核心版本不支持</strong> | 升级至新版 Mihomo、sing-box 或最新 Xray-core；若使用 OpenWrt 路由器且受限于 Flash 空间无法升级大体积核心，可联系机场核实面板是否保留有标准 AEAD 兼容接口。 |

想进一步了解这些协议在不同跨境电路（IEPL、IPLC、BGP 与中转直连）上的真实表现边界，以及如何看懂出口 IP 属性与测速指标，请继续阅读 <a href="/network/">网络线路与性能指标技术百科</a>。

---

## 九、手机续航、路由器算力与加密开销实战对照

很多用户在挑选节点协议时只盯着最高峰值速度，却忽略了不同协议在移动设备电池续航以及嵌入式路由器 CPU 负载上的巨大差距。当你在手机端全天开启后台隧道，或者在百元级硬路由上跑全家流量时，协议的计算密度直接决定了设备会不会发热掉电或卡顿死机：

| 对比维度 | Shadowsocks (AEAD / 2022) | VLESS (+ Reality / TLS) | Trojan (TLS 443) | VMess (AEAD) | Hysteria 2 (QUIC/UDP) |
|---|---|---|---|---|---|
| <strong>单包加密算力开销</strong> | <strong>极低</strong>：仅单层对称加密，现代手机与路由器硬件 AES 加速支持极佳。 | <strong>低至中等</strong>：Vision 模式免除二次对称加密，仅保留外层 TLS 加密，握手后纯转发极轻量。 | <strong>中等</strong>：依赖完整标准 TLS 加解密开销，在极低算力老旧 MIPS 路由器上略有压力。 | <strong>中等偏高</strong>：早期带复杂帧头及对称加密，加解密与内存分配开销高于 VLESS。 | <strong>较高</strong>：用户态处理高并发 UDP/QUIC 封包与主动重传流控，满载时 CPU 占用显著高于 TCP。 |
| <strong>移动设备待机耗电表现</strong> | <strong>极佳</strong>：无频繁状态维持开销，对 Android 与 iOS 后台保活最省电。 | <strong>良好</strong>：标准 TCP 长连接配合系统原生唤醒机制，日常浏览与消息推送续航友好。 | <strong>良好</strong>：与常规 HTTPS 网页连接类似，不会造成异常电量消耗。 | <strong>一般</strong>：若搭配 WebSocket 心跳维持，后台耗电略高于纯 TCP。 | <strong>耗电相对明显</strong>：密集 UDP 报文处理与较短超时重连保活更容易让移动基带频繁处于高功耗状态。 |
| <strong>嵌入式路由器并发吞吐上限</strong> | <strong>最高</strong>：常见 ARM64 路由器跑满千兆带宽压力最小，推荐作为软路由默认主力。 | <strong>高</strong>：适合中高端 ARM64 或 x86_64 软路由，性能均衡。 | <strong>较高</strong>：在支持 AES 指令集的现代路由芯片上表现稳定。 | <strong>中等</strong>：在低性能硬路由上高并发容易率先触及单核瓶颈。 | <strong>极度依赖芯片与内核</strong>：小内存低主频硬路由跑高速 QUIC 易吃满 CPU，更适合 x86 软路由或高性能旗舰终端。 |

因此，对于手机端长时间开启分流挂机的日常用户，或者家用内存/CPU 资源紧张的 OpenWrt 路由器，如果机场提供的线路本身已经具备良好稳定性（例如走内网专线或优质中转），优先选用 <strong>Shadowsocks (AEAD)</strong> 或 <strong>VLESS</strong> 往往能兼顾流畅度与最低功耗；而把 <strong>Hysteria 2</strong> 留给信号不佳的高铁移动场景或远距离欧美高丢包链路按需开启，是更具工程性价比的做法。

---

## 十、向现代协议迁移前的五项核对清单

随着行业从早期 Shadowsocks 流密码和传统 VMess 逐步向 VLESS Reality、Shadowsocks 2022、Hysteria 2 与 AnyTLS 演进，普通用户在升级客户端或购买新套餐前，建议先逐项完成以下五项核对，避免因为信息不对称而踩中兼容或营销陷阱：

1. <strong>核实具体软件与内核版本号，淘汰已归档组件</strong>：确保你的桌面与移动客户端已经更新到活跃维护版本（如 Clash Verge Rev、v2rayN、Shadowrocket、Hiddify、Karing 等官方最新版本），彻底告别早已停更的老旧原版 Clash 以及 2026-11-21 已归档的 NekoBox 原仓库版本，否则看到 VLESS、Hysteria 2 或 AnyTLS 节点时根本无法解析。
2. <strong>向品牌或面板核实协议之外的「订阅开放权限」</strong>：永远记住 <strong>协议 ≠ 订阅</strong>。购买前务必到 <a href="/compatibility/">K-Bridge 兼容性中心</a> 核对具体套餐是否开放第三方订阅（避免像快狸常规月付那样买完后发现只能在自研客户端使用，或者全球云那样仅限专属端）。
3. <strong>分辨「单协议宣传」与「多协议后端现实」</strong>：很多品牌在首页只写了一个主打协议（如 VLESS），但实际订阅接口里可能按不同客户端分别提供了 Shadowsocks 与 VLESS 节点；在观察测速图时务必结合 <a href="/evidence/">K-Evidence 图库</a> 标注的协议和工具版本看清当次到底测的是哪一路节点。
4. <strong>检查本地宽带与单位网络是否封锁或限速 UDP</strong>：如果你打算重度依赖 Hysteria 2 跑美西大流量视频或同步，先找支持按月试用的套餐测一下晚高峰本地宽带的 UDP 表现；若出现起步快、几分钟后直接限速断流的症状，果断以 TCP 系节点（VLESS/Trojan/SS）为主力。
5. <strong>保持系统时间自动网络同步习惯</strong>：无论是应对对 90 秒时间差极度敏感的 VMess、带有防重放时间戳的 Shadowsocks 2022，还是依赖证书有效期校验的 Trojan / TLS / AnyTLS，开启操作系统的网络自动对时都是成本最低、回报最高的一道基础防线。

---

## 十一、协议与本地网络模式（系统代理 vs TUN / UDP 转发 / 域名嗅探）的协同边界

不少用户以为把协议换成 VLESS 或 Hysteria 2 后，电脑上的所有软件就能自动无障碍联网。但在实际系统工程中，<strong>协议只负责「本地内核到境外节点」这一段隧道，至于本机应用程序的数据包能不能顺利进入隧道，则取决于客户端接管模式与协议参数配合</strong>：

1. <strong>HTTP 系统代理模式下，任何协议都无法直接转发非 HTTP/SOCKS 流量</strong>：当你只在 Windows 或 macOS 开启「系统代理」时，浏览器发出的请求能被送进 VLESS、Trojan 或 Shadowsocks 隧道；但命令行工具（如 Git、Docker、Python 脚本）和大部分游戏客户端根本不读取系统代理环境变量，此时即便节点用的是最顶级的 Hysteria 2，终端请求依然会走本地直连导致超时。只有按官方指引安装系统服务并启用 <strong>TUN 虚拟网卡模式</strong>，内核才能在 IP 层把全机流量拦截并封装进代理协议。
2. <strong>Shadowsocks / VLESS / Trojan 节点的 <code>udp: true</code> 开关决定语音与游戏通断</strong>：在 Clash YAML 等配置文件中，TCP 转发默认开启，但部分旧版面板生成的节点可能会遗漏 <code>udp: true</code> 字段。如果缺少 UDP 转发授权，一旦遇到微信国际版/Discord 语音通话、Zoom 实时视频会议、游戏联机或基于 QUIC (HTTP/3) 的网页加速请求，即使网页本身能打开，实时音视频依然会提示连接失败或画面卡死。
3. <strong>域名嗅探（Sniffing）对纯 IP 连接的补救作用</strong>：部分移动端 App 为了防止本地 DNS 劫持，会在客户端内置硬编码 IP 直连服务器。由于没有发出域名 DNS 请求，代理内核原本无法识别目标属于哪个域名规则。借助现代 Mihomo 与 sing-box 内核的流量嗅探功能，核心可以在 TLS 握手包（ClientHello 中的 SNI 字段）或 HTTP 请求头里提取出真实域名，再决定走直连还是代理协议节点，从而大幅减少局部 App 失灵现象。
4. <strong>分清本地 DNS 污染与协议握手失败的日志信号</strong>：如果在客户端日志里看到大量域名被解析成保留网段或超时，优先依照 <a href="/formats/clash-yaml/">Clash YAML 配置指南</a> 与 <a href="/diagnostics/">规则式跨平台故障诊断中心</a> 排查 DNS 模式和本地网络环境，而不是盲目怀疑某种协议本身失效；同时欢迎前往 <a href="/network/">网络线路与性能指标技术百科</a> 继续深入对照跨境传输物理层差异。
