---
title: iPhone / iPad (iOS) 机场使用指南：Shadowrocket、Stash 与订阅核对｜机场跨 JichangK
shortTitle: iOS / iPadOS 指南
description: iOS 与 iPadOS 完整网络代理使用手册：详解 Shadowrocket、Stash、Quantumult X、Surge 5、sing-box 与 Streisand 的商店授权与格式差异，解析禁止共享 Apple ID 登录 iCloud、软件费与机场订阅独立核算、订阅导入与转换安全及常见问题排查。
schemaType: TechArticle
sectionTag: 跨端指南 · iOS / iPadOS
dataStatusLabel: 资料整理 · 2026-12-10
sourceNote: 平台档案、28 份客户端数据库、K-Bridge 兼容性矩阵与故障诊断档案
datePublished: '2026-12-10'
dateModified: '2026-12-10'
faqs:
  - q: "买了机场套餐后，还需要自己花钱买 Shadowrocket（小火箭）吗？"
    a: "绝大多数情况下需要分开处理。Shadowrocket、Stash、Quantumult X 与 Surge 5 属于 App Store 独立付费软件，软件授权费用归开发者与苹果应用商店所有，不包含在机场流量套餐中。少数机场提供自研 iOS 客户端，但稳定性与长期维护透明度通常不如个人正规账号在 App Store 购买的正版工具。"
  - q: "为什么绝对不能在网上找「共享已购 Apple ID」登录 iPhone 的 iCloud？"
    a: "将陌生共享账号登录到系统设置的「iCloud / Apple 账户」主界面，对方可立即通过「查找我的 iPhone」触发激活锁远程锁死整台设备，并可能同步读取设备上的相册、通讯录、备忘录与钥匙串密码。本站坚决不提供任何共享账号或破解安装包，iOS 用户必须通过个人注册并安全持有的合规地区 App Store 账号独立购买。"
  - q: "iOS 上支持 VLESS 或 sing-box 生态的免费开源替代客户端有哪些？"
    a: "根据本站客户端资料库，iOS / iPadOS 平台收录了 sing-box for iOS（SFI）、Streisand、Hiddify、Karing 与 Clash Mi 等免费或开源客户端；其中商店上架名称、地区可用性与版本支持协议需在下载前对照官方项目文档与 App Store 实时页面核对。"
  - q: "Shadowrocket、Stash 与 Quantumult X 应该怎么选？"
    a: "若追求上手快、几乎所有开放第三方订阅的机场（例如光速云、小明 Cloud）都直接兼容，优先核对 Shadowrocket；若桌面端习惯 Clash Verge Rev 的 Clash YAML 规则体系与策略组语法，Stash 迁移最自然；若需要 HTTP 请求重写、调试脚本与精细分流，则考虑 Quantumult X，但需额外核对订阅格式映射。"
  - q: "购买机场前，怎么确认某家机场到底支不支持 Shadowrocket？"
    a: "不能看到「支持全平台」宣传就下单。例如快狸在原始资料中明确常规月付需用自研客户端，仅一次性套餐开放 Clash 与 Shadowrocket 订阅；而隐形人、灵猫网络、闪跃、全球云、SOGO云则标注专属客户端登录、不提供通用订阅链接。购买前应先到 K-Bridge 兼容性中心核对具体品牌与套餐档位。"
  - q: "可以把机场给的 Clash 订阅链接贴到第三方在线转换网站转成 Quantumult X 或 Shadowrocket 格式吗？"
    a: "强烈不建议将带有个人订阅令牌（Token / UUID）的私人订阅地址提交给来路不明的公开在线 Subconverter 网站。第三方服务器会直接获取你的完整节点列表、认证凭据与套餐流量配额，存在被盗用或流量耗尽的风险。应优先使用机场用户面板内置的客户端专属导入链接，或客户端原生支持的导入方式。"
  - q: "iOS 可以同时开两个代理客户端或和游戏加速器一起用吗？"
    a: "不可以。受限于 Apple NetworkExtension（NEPacketTunnelProvider）系统级沙盒机制，同一时间 iPhone 或 iPad 仅允许激活一个 VPN 隧道配置。开启新的代理连接或游戏加速器时，系统会自动断开此前正在运行的隧道。"
  - q: "iOS 上购买 Surge 5 后，Mac 上的 Surge Mac 可以直接共用同一个授权吗？"
    a: "不能假定自动通用。根据官方资料库记录，Surge 5（iOS / iPadOS）通过 App Store 分发并采用应用内购买授权，而 Surge Mac 明确声明并非通过 Mac App Store 分发，不同平台与授权档位具有各自独立的购买条件，需以开发者官方授权说明为准。"
  - q: "为什么 iPhone 连上了 Shadowrocket 节点，却打不开网页或 ChatGPT 提示不可用？"
    a: "通常涉及两类原因：第一是本地 DNS 或系统设置冲突，例如 Fake-IP 与 iCloud 专用代理、Safari 隐藏 IP 地址或自定义 DoH 冲突，或者手机系统时间未自动同步导致 TLS/VMess 鉴权失败；第二是 ChatGPT、Claude 与 Gemini 等 AI 服务会同时审查出口 IP 地区与账号风控，例如香港节点常见无法直接访问网页版 AI。"
---

# iPhone / iPad (iOS / iPadOS) 机场与客户端使用指南

<strong>先看结论</strong>：在 iPhone 与 iPad 上使用机场服务，核心瓶颈往往不在机场速度本身，而在于 Apple 生态特有的<strong>商店分发制度、软件授权独立性、共享账号安全红线以及套餐订阅开放权限</strong>。对于绝大多数希望用第三方客户端的 iOS 用户而言，<strong>正规自持的合规地区 App Store 账号 + 正版买断客户端（如 Shadowrocket / Stash）+ 明确开放第三方订阅的机场套餐（如光速云标准档位）</strong>是最可控、最稳妥的组合；若预算偏向零软件成本，则应提前确认目标机场是否直接输出适合 `sing-box for iOS`、Streisand、Hiddify 或 Karing 的配置格式。

<div class="jk-grid jk-grid-3" style="margin: 18px 0;">
  <div class="jk-card">
    <h3>先查机场是否支持 iOS 订阅</h3>
    <p>购买前先核对品牌与套餐是否开放第三方订阅，避免买到仅限自研客户端的月付套餐。</p>
    <p><a href="/compatibility/">前往 K-Bridge 兼容性查询 →</a></p>
  </div>
  <div class="jk-card">
    <h3>对比 iOS 客户端档案</h3>
    <p>查看 Shadowrocket、Stash、Quantumult X、Surge 5、Streisand 与 SFI 的官方入口与格式。</p>
    <p><a href="/clients/shadowrocket/">Shadowrocket 专页 →</a></p>
  </div>
  <div class="jk-card">
    <h3>订阅失败与断流排查</h3>
    <p>遇到导入报错、节点超时、DNS 失灵或 AI 工具不可用，按可逆步骤逐项排查。</p>
    <p><a href="/diagnostics/">打开故障诊断中心 →</a></p>
  </div>
</div>

---

## 一、iOS / iPadOS 系统底层机制与沙盒约束

要理解为什么 iOS 上的机场配置逻辑与 Windows、macOS、Linux 完全不同，必须先看懂 Apple 移动操作系统的安全隔离模型。

### 1.1 `NetworkExtension` 与单隧道互斥机制

与桌面系统允许用户直接配置全局 HTTP 环境变量、修改系统路由表或以管理员权限安装任意虚拟网卡驱动不同，iOS 与 iPadOS 对网络栈实施了严格的沙盒隔离。所有正规代理软件都必须向 Apple 申请并在系统框架内调用 `NetworkExtension`（具体实现接口通常为 `NEPacketTunnelProvider`）来建立虚拟网络隧道接口（即系统状态栏右侧或控制中心显示的 `VPN` 标识）。

这一系统机制带来三个直接影响：

1. <strong>同一时间只能激活一条隧道</strong>：iOS 底层仅允许一个第三方应用持有当前的活跃隧道控制权。如果你同时安装了 Shadowrocket、Stash、公司内网 VPN 以及游戏加速器，启用其中一个会自动顶掉另一个，不存在「两个机场客户端同时分流接管」的用法。
2. <strong>跨设备生态相对一致但授权各自独立</strong>：iPhone（iOS）与 iPad（iPadOS）均基于 `arm64` 架构构建，商店同一份 iOS/iPadOS 通用二进制应用通常可在同一 Apple 账户下的 iPhone 与 iPad 共用；但部分应用涉及 tvOS（Apple TV）或 macOS（Apple Silicon）时，是否包含跨端授权完全取决于开发者在 App Store 的商品设定（例如 Surge 5 与 Surge Mac 就是彻底独立的分发与授权体系）。
3. <strong>后台内存配额极其克制</strong>：Apple 对 `NEPacketTunnelProvider` 扩展进程施加了严格的内存上限（通常远低于前台 App 可用内存）。一旦订阅配置文件中塞入数万条未经精简的正则规则、庞大的本地 GeoIP 数据库或重型 MITM 脚本，扩展进程极易在切后台后触发系统 OOM（内存超限强杀），表现为「屏幕锁屏几分钟后网络突然断流」。

### 1.2 为什么正规发行渠道严格限定为 App Store

在没有企业证书或开发者签名授权的情况下，非越狱 iPhone 无法像 Android 那样直接下载安装第三方安装包（`.ipa`）。市面上部分仅提供自研 iOS 客户端的机场，往往采用两种变通手段：一种是使用 TestFlight 公测链接（存在 90 天过期与名额上限，且随时可能被下架回收）；另一种则是引导用户信任「企业级开发者证书」（Enterprise Certificate）或安装配置描述文件。

企业签或来历不明的侧载安装包存在显著隐患：证书被苹果吊销后客户端会瞬间无法打开，导致你手中的机场套餐彻底停摆；更重要的是，绕过 App Store 审核的二进制包缺乏苹果基础安全复核。因此，从长期可维护性与设备隐私安全出发，<strong>通过官方 App Store 获取正版客户端是 iOS 平台唯一推荐的软件获取路径</strong>。

---

## 二、iOS 平台主流客户端选型与授权全解

根据机场跨（JichangK）客户端资料库收录的数据，iOS / iPadOS 平台上主流工具可分为「App Store 独立付费阵营」与「免费开源 / 跨平台阵营」两大类。以下对照表严格依据资料库已核对条目整理（均面向 `arm64` 架构设备，具体最新售价、商店上架区域及应用内购买条款请以对应 App Store 实时页面为准）：

| 客户端名称 | 授权与获取模式 | 资料库支持格式 | 核心技术定位与代表特性 | 适合人群与迁移注意点 |
|---|---|---|---|---|
| [Shadowrocket（小火箭）](/clients/shadowrocket/) | App Store 一次付费买断 | Clash YAML、节点 URI | 规则代理、轻量模块、广泛兼容主流节点链接与机场订阅 | 绝大多数 iOS 用户首选；购买前核对机场是否开放第三方订阅 |
| [Stash](/clients/#stash) | App Store 付费购买 | Clash YAML、节点 URI | 高度贴合 Clash 风格规则、策略组、脚本与配置覆写 | 桌面端使用 Clash Verge Rev 且希望规则体系一致的用户 |
| [Quantumult X（圈X）](/clients/#quantumult-x) | App Store 付费购买 | Clash YAML、节点 URI | 精细策略分流、HTTP 请求/响应重写、脚本与自定义 DNS | 具备规则与脚本审计能力的进阶玩家，勿盲目导入陌生脚本 |
| [Surge 5](/clients/#surge-ios) | App Store 下载 + 应用内购买解锁 | 节点 URI 与专用配置 | 移动端深度网络诊断、HTTPS 解密抓包、精细策略控制 | 开发者、重度网络研究人群；授权与 Surge Mac 互不通用 |
| [sing-box for iOS（SFI）](/clients/#sing-box-ios) | 开源免费（分发渠道以官方文档为准） | sing-box JSON | 官方 Apple 生态客户端（SFI/SFM/SFT 体系），原生结构化配置 | 机场明确提供 sing-box 订阅，或自建后端熟悉 JSON 配置的用户 |
| [Streisand](/clients/#streisand) | App Store 免费基础应用 | sing-box JSON、节点 URI | 资料记录支持 VLESS、VMess、Trojan 与 Hysteria 等多协议 | 需在支持地区商店核对实时版本，确认 Hysteria 2 参数兼容性 |
| [Potatso](/clients/#potatso) | 应用内订阅（月/年）或一次性买断 | Clash YAML、节点 URI | 当前商店说明称兼容 Mihomo，收费与协议规则已与早期旧版不同 | 务必先核对商店实时计费周期，避免误触发连续自动续费 |
| [OneClick](/clients/#oneclick) | App Store 免费应用 | 节点 URI | 轻量型节点导入工具，支持 Shadowsocks、Trojan、VMess 等 | 商店同名应用多，必须核对产品 ID（`id1545555197`）与开发者身份 |
| [Hiddify](/clients/#hiddify) / [Karing](/clients/#karing) / [Clash Mi](/clients/#clash-mi) | 开源免费跨平台生态 | sing-box JSON / Clash YAML / 节点 URI | 跨五大系统统一界面，分别侧重 sing-box 与 Mihomo 生态 | 希望在 Windows、Android 与 iOS 保持统一界面体验的多端用户 |

### 2.1 Shadowrocket（小火箭）深度解析：为什么它是机场兼容基准

在中文网络代理生态中，Shadowrocket（官方 App Store 页面为 `id932747118`）拥有最大的用户基数。绝大多数开放第三方订阅的机场用户面板，都会把「一键导入 Shadowrocket」或「Shadowrocket 通用订阅链接」放在首要位置。

它的核心优势在于<strong>对输入容错率高</strong>：无论是机场直接下发的 Base64 编码节点 URI（`vless://`、`ss://`、`trojan://`、`vmess://`），还是结合本地内置/远程规则文件的分流方案，Shadowrocket 都能以较低的内存开销稳定运行在 `NEPacketTunnelProvider` 沙盒中。但需要特别提醒：<strong>Shadowrocket 只是网络工具，软件本身不附送任何节点或机场服务</strong>；在光速云与小明 Cloud 等品牌的兼容性记录中，Shadowrocket 均被明确标注支持第三方订阅，但仍需注意部分机场（如快狸）会区分套餐档位限制导入权限。

### 2.2 Stash 与 Clash Mi：桌面 Clash 用户的无缝衔接方案

如果你在 Windows、macOS 或 Linux 上主力使用 [Clash Verge Rev](/clients/clash-verge-rev/)、FlClash 或 Clash Party，并且已经习惯了机场提供的 `proxies`、`proxy-groups`、`rules` 结构（即标准 [Clash YAML 配置文件](/formats/clash-yaml/)），在手机上迁移到 [Stash](/clients/#stash)（App Store `id1596063349`）往往最为顺手。Stash 原生围绕 Clash 风格规则与策略组构建，支持覆写（Override）与远程规则集。

但根据资料库的技术严谨原则，必须纠正一个常见误区：<strong>「Stash 支持 Clash 配置」并不等同于「100% 自动兼容所有 Mihomo 扩展字段」</strong>。当机场订阅下发了极新版本的实验性参数或特殊传输字段时，仍需核对 Stash 当前版本的更新日志与配置解析状态。同理，跨平台的新兴工具 Clash Mi 虽然同时声明覆盖五大系统并基于 Mihomo，但在 iOS 端的具体商店上架状态与版本功能仍需按官方发布页实时核实。

### 2.3 Quantumult X 与 Surge 5：进阶功能与高门槛辨析

<strong>Quantumult X（俗称圈X，App Store `id1443988620`）</strong> 长期受到高阶用户青睐，原因在于它不仅能做代理分流，还提供了强大的 HTTP 请求/响应重写（Rewrite）、定时任务脚本与精细化 DNS 调度。然而，圈X拥有自己专用的配置文件格式体系，<strong>不能假定任意机场的 Clash YAML 订阅都可以直接拖进 Quantumult X 正常运行</strong>。许多新手为了用圈X而四处寻找第三方远程配置与重写脚本，却忽略了其中潜在的 MITM（中间人 HTTPS 解密）证书风险：一旦安装并信任了来路不明的脚本与根证书，等同于允许未知脚本窥探特定域名的明文请求头甚至 Cookie。

<strong>Surge 5（App Store `id1442620678`）</strong> 则是苹果生态中的专业级网络调试与规则工具，提供详尽的请求时间轴分析、TCP/UDP 连接追踪与自动化场景切换。但它采用应用内购买解锁完整功能的高客单价授权模式，且<strong>购买 Surge 5 绝不自动包含 Surge Mac 桌面授权</strong>。对于仅需稳定连上机场查阅资料、使用 AI 工具的普通用户而言，完全没必要为了「听起来专业」而在初期就投入高昂的软件解锁费用。

### 2.4 sing-box for iOS（SFI）与 Streisand：零软件成本的核对要点

对于不想支付 App Store 软件费用、或机场本身已提供标准 `sing-box JSON` / 通用节点 URI 的用户，重点应关注 <strong>sing-box for iOS（SFI）</strong> 与 <strong>Streisand</strong>。

- <strong>sing-box for iOS（SFI）</strong>：官方 Apple 文档（`sing-box.sagernet.org/clients/apple/`）明确划分了 `SFI`（iOS）、`SFM`（macOS）与 `SFT`（tvOS）命名体系。需特别注意的是，该应用在 App Store 的名称与分发渠道曾出现过动态调整，<strong>绝对不能仅凭搜索「sing-box」就随便下载同名李鬼应用</strong>，必须先打开官方 Apple 分发文档确认当前真实的商店链接或官方 TestFlight/发布说明。
- <strong>Streisand（App Store `id6450534064`）</strong>：官方商店资料收录了 VLESS、VMess、Trojan 与 Hysteria 等多协议能力，并支持导入 `sing-box JSON` 与通用节点 URI。但需要逐版本核对「Hysteria（旧版）」与「Hysteria 2（新版）」的兼容性——仅凭协议家族名称相似不能保证机场新节点直接可用。

---

## 三、iOS 平台不可触碰的四项安全红线

在移动安全与日常售后反馈中，iOS 用户踩坑最惨重的往往不是「买错十几块钱的月付机场」，而是因为贪图省事触碰了系统安全底线。以下四项红线请务必逐条落实。

### 3.1 红线一：严禁使用公开「共享已购 Apple ID」登录 iCloud

由于部分代理客户端未在中国区 App Store 上架，或需要外币买断付费，网络上充斥着大量所谓的「免费共享小火箭账号」「5 元租用已购美区 ID」。无数新手最致命的操作错误，是打开 iPhone 的「设置」最顶部，退出自己的 Apple 账户，把共享账号直接登录到了 <strong>iCloud（系统主账户）</strong> 中！

这样操作会立刻触发两项灾难性后果：

1. <strong>设备远程锁死与勒索</strong>：一旦共享账号开启了「查找我的 iPhone」，控制该账号密码的人或黑产脚本可在后台将你的手机标记为「丢失模式」并触发「激活锁（Activation Lock）」。手机重启或抹除后将彻底变砖，必须出示原始购买发票向苹果官方申诉解锁，甚至遭遇黑产勒索解锁费。
2. <strong>个人隐私数据双向污染与泄露</strong>：登录 iCloud 后，默认开启的「iCloud 照片」「通讯录」「Safari 书签」「备忘录」甚至部分钥匙串数据会自动与该共享账号合并同步，导致你的个人隐私上传至公共账号空间，而他人的垃圾联系人或异常文件也会灌入你的手机。

<strong>安全底线原则</strong>：机场跨（JichangK）坚决不提供、不出售、不推荐任何共享付费 Apple ID 或第三方篡改安装包。需要合规使用外区 App Store 时，唯一安全的做法是使用自己邮箱独立注册并开启双重认证的个人专属账号，通过正规渠道礼品卡兑换余额购买正版应用。此外，即便使用自己名下的备用外区账号下载或更新软件，也应只在「App Store 个人头像 -> 媒体与购买项目」中切换登录，<strong>永远不要退出系统设置顶部的个人主 iCloud 账户</strong>。

### 3.2 红线二：彻底厘清「客户端软件费」与「机场套餐费」两笔账

许多第一次接触 iOS 代理生态的用户容易产生误解，认为「花钱买了 Shadowrocket 就能直接上网」或者「买了 25 元机场套餐应该免费送小火箭」。实际上，这是两笔完全独立、归属不同主体的支出：

1. <strong>客户端软件授权费（一次性或应用内购，付给软件开发者与 Apple）</strong>：你买的是一个本地网络配置管理工具（如同买了一个视频播放器或文本编辑器），软件本身不含任何海外服务器带宽与节点流量。
2. <strong>机场网络订阅费（月付、年付或一次性流量包，付给网络服务提供方）</strong>：你买的是接入节点、IEPL/IPLC 或 BGP 专线带宽以及每月流量额度。

为了让你直观评估 iOS 端真实的首月起步成本，我们结合资料库 `plans.json` 中已记录的真实套餐档位，做一份透明的「双层成本核算参考」（以下价格为品牌原始资料记录，实际在售价格与软件商店实时标价请分别核对）：

| 组合方案思路 | 软件侧成本（App Store） | 机场侧预算参考（资料库实录档位示例） | 适用需求与注意事项 |
|---|---|---|---|
| 零软件成本尝试（开源客户端路线） | sing-box for iOS (SFI) / Streisand / Hiddify（免费基础版） | [光速云·极速版](/brands/guangsuyun/) 25 元/月（168GB/月）或 [小明 Cloud](/brands/xiaoming-cloud/) 5 元/月（600GB，需核对协议与订阅格式） | 必须先确认机场后台提供节点 URI 或 sing-box JSON；仅给 Clash YAML 时可能需要跨端中转或选兼容端 |
| 一次买断最省心主力方案 | Shadowrocket（App Store 买断付费） | [光速云·极速版](/brands/guangsuyun/) 25 元/月（168GB/月），或试用稳定后考虑 [光速云·轻量版](/brands/guangsuyun/) 99 元/年（69GB/月） | 光速云资料明确列出支持 Shadowrocket 第三方订阅，适合长期稳定使用 iPhone/iPad |
| 备用不限时应急方案 | Shadowrocket 或 Stash（一次买断） | [光速云·147 元永久套餐](/brands/guangsuyun/)（247GB 一次性）或 [暮光加速](/brands/twilight/) 219 元（150GB 一次性） | 适合平时仅偶尔查资料、不想每月固定扣费清零的用户；注意「不过期」不等于无限流量或永久运营保证 |
| 多端全 Clash 规则统一方案 | Stash（App Store 付费）+ 桌面端免费 Clash Verge Rev | 开放标准 Clash YAML 的品牌，如光速云（需核对当前节点与规则版本） | 桌面与移动端使用同一套策略组思维，降低跨设备维护成本 |

### 3.3 红线三：购买前先在 K-Bridge 核对机场是否开放第三方订阅

在 iOS 平台，最容易白花钱的情况是：<strong>先买了 Shadowrocket，又买了一家根本不开放第三方订阅链接的机场</strong>；或者反过来，以为全平台通用，结果在 iPhone 上发现只能下载来源不明的 TestFlight 自研端。

对照本站 [K-Bridge 兼容性查询](/compatibility/) 与 34 家品牌档案，购买前务必认清以下三类分化现状：

- <strong>资料明确记录支持 Shadowrocket / 第三方订阅</strong>：例如 <strong>[光速云](/brands/guangsuyun/)</strong>（原资料列出自研客户端及 Clash、Shadowrocket 第三方订阅，覆盖 VLESS 协议，记录 20 个香港、10 个日本、10 个新加坡、10 个美国及台湾、马来西亚等地区节点）与 <strong>[小明 Cloud](/brands/xiaoming-cloud/)</strong>（资料列出 Clash、Shadowrocket 第三方订阅）。但即便如此，购买时仍需在用户面板核对当前所选套餐与客户端最新版本是否完全匹配。
- <strong>按套餐类型区别对待（极易踩坑）</strong>：例如 <strong>[快狸](/brands/kuaili/)</strong> 在原始资料中明确注明，常规月付（如 15 元 50GB、22 元 100GB 等周期套餐）<strong>必须使用自研客户端，不支持 Clash 与 Shadowrocket</strong>，仅一次性套餐才开放 Clash 与 Shadowrocket 订阅（且当前资料库缺失快狸一次性套餐价格表）。如果 iPhone 用户直接买快狸月付想导入小火箭，就会立刻无法使用。
- <strong>仅提供专属客户端或政策未明确</strong>：例如 <strong>[隐形人](/brands/invisible/)</strong>、<strong>[灵猫网络](/brands/civetnet/)</strong>、<strong>[闪跃](/brands/flashleap/)</strong>、<strong>[全球云](/brands/globalcloud/)</strong>、<strong>[SOGO云](/brands/sogoyun/)</strong> 在原资料中均明确标注「专属客户端登录 / 无订阅链接」；而 <strong>[飞猫云](/brands/flycat/)</strong>、<strong>[暮光加速](/brands/twilight/)</strong>、<strong>[微风网络](/brands/breezenet/)</strong>、<strong>[无忧链接](/brands/worryfree/)</strong>、<strong>[Firefly](/brands/firefly/)</strong>、<strong>[Roxi](/brands/roxi/)</strong> 等品牌，或仅展示自研端而未明确通用订阅，或未统一列出具体兼容软件名单。对于这类品牌，iOS 用户在下单前必须向客服或官方页面确认：「是否提供标准第三方订阅链接？在 iOS 上是否必须依赖 TestFlight 或企业签？」

### 3.4 红线四：订阅导入与在线转换的凭据安全

当你拿到机场后台的订阅链接（通常形如 `https://你的订阅域名/api/v1/client/subscribe?token=一串随机密钥`）后，这一长串 URL 里的 `token` 就等同于你的账号与流量密码。任何人拿到这条 URL，都可以直接拉取你的全部节点并在自己设备上消耗你的套餐流量，甚至因并发 IP 过多导致你的账号被机场风控封禁。

在实际操作中，很多使用 Quantumult X、Stash 或 sing-box 的用户，因为发现机场只给了 Clash 链接或 V2Ray Base64 链接，便习惯去搜索引擎找一个「免费在线订阅转换（Subconverter）」网站，把自己的订阅 URL 粘贴进去生成新链接。<strong>这是一个高危操作</strong>：你无法审计陌生转换网站的后端是否记录日志（Log）。许多恶意转换站专门收集用户提交的订阅 URL，用于倒卖节点或盗刷流量。

<strong>安全导入与转换操作规范</strong>：

1. <strong>优先使用机场面板原生入口</strong>：登录机场官网后台，先查看「使用文档」或「一键导入」区域是否已经自带了针对 Shadowrocket、Stash、Quantumult X 或 sing-box 的专用参数开关（许多现代面板本身就会根据请求参数或 User-Agent 输出对应格式）。
2. <strong>让客户端在本地解析</strong>：Shadowrocket 本身既支持 Base64 节点列表，也支持部分 Clash YAML 节点提取；Stash 与 Clash Mi 可直接解析 Clash YAML；Hiddify 与 Karing 则内置多格式本地解析器，无需经过第三方中转服务器。
3. <strong>确需复杂规则转换时坚持本地或自建后端</strong>：将订阅转换工具部署在自己的本地电脑（macOS/Linux Docker 容器或本地二进制）或完全自主控制的私有服务器上，绝不向公共陌生域名提交真实订阅令牌。

---

## 四、iOS 订阅导入、分流策略与省电配置 SOP

为了帮助新手在购买正规 App Store 客户端与兼容机场后一次配置成功，下面给出一套可直接执行的标准操作流程（所有系统开关均具备可逆性，可随时还原）。

<img src="/diagrams/subscription-flow.svg" alt="机场订阅与 iOS 客户端加载及节点解析流程示意图" width="960" height="320" loading="lazy" />

### 4.1 订阅导入前准备（2 分钟检查）

1. <strong>核对系统时间</strong>：进入 iPhone「设置 -> 通用 -> 日期与时间」，确认开启「自动设置」。VMess 协议要求客户端与服务端时间误差通常控制在 90 秒以内，TLS 证书校验也高度依赖准确的系统时钟，时间偏差会直接导致全部节点握手失败。
2. <strong>关闭冲突连接</strong>：确认控制中心或「设置 -> VPN」中没有残留的其他 VPN 配置处于连接状态，避免 `NetworkExtension` 抢占冲突。
3. <strong>清理复制文本</strong>：在 Safari 或机场面板点击「复制订阅链接」后，切忌用微信等聊天工具中转时顺手多复制出换行符或全角空格；若手动输入，务必确保以 `https://` 开头且首尾无空白字符。

### 4.2 在 Shadowrocket / Stash 中的标准导入与模式选择

以最常见的 Shadowrocket 为例，标准导入步骤如下：

1. 打开 Shadowrocket，点击右上角 `+` 号，类型选择 `Subscribe`（订阅）。
2. 在 `URL` 栏粘贴刚刚复制的机场订阅地址，在 `Remark`（备注）栏填入清晰的品牌名称（如「光速云主力」）以便后续区分多个备用机场。
3. 点击右上角「完成/保存」，应用会自动发起一次 HTTPS 请求拉取节点列表。若拉取成功，主界面会出现带国旗与地区标识的节点组。
4. <strong>配置「全局路由（Global Routing）」模式</strong>：
   - <strong>配置（Config / 规则分流）</strong>：日常强烈推荐模式。国内网站与常见国内 App（微信、淘宝、支付宝、网银）直接走本地宽带或 5G 直连，海外学术、开发、流媒体与 AI 服务自动走代理节点。既节省机场每月流量，又避免国内网站绕远路变慢。
   - <strong>代理（Proxy / 全局代理）</strong>：仅用于排查「是否因分流规则漏掉某个海外域名导致无法访问」时的临时测试，日常长期开启会大幅浪费流量并拖慢国内访问。
   - <strong>直连（Direct）</strong>：相当于保留 VPN 隧道框架但所有流量直连，仅作测试或保留本地 DNS 模块时使用。
5. <strong>执行真实连通性测试，而非只看延迟数字</strong>：Shadowrocket 内的「延迟测试（Ping）」通常在 TCP 或 HTTP HEAD 层面进行。有时节点显示 `30ms` 并不代表实际能打开网页（例如节点已被目标站点屏蔽或 DNS 异常）。建议选中某个节点开启连接后，用浏览器实际访问测试页或核对节点所在地区。

### 4.3 iPadOS 多任务与蜂窝网络/Wi-Fi 切换优化

在 iPhone 频繁进出电梯、从家庭 Wi-Fi 切换到 5G 蜂窝网络，或者在 iPad 使用「台前调度」长期挂机办公时，常会遇到网络切换瞬间的短暂假死。以下三项细节设置能显著改善体验（均可在设置中随时恢复默认）：

- <strong>关闭不必要的 Wi-Fi 助理</strong>：进入「设置 -> 蜂窝网络」拉到最底部，若发现每次 Wi-Fi 信号略弱时代理连接就频繁重连断流，可尝试关闭「Wi-Fi 助理」以减少底层物理网卡频繁切换对 `NEPacketTunnelProvider` 路由表的冲击。
- <strong>审慎启用「按需连接（On Demand）」</strong>：Shadowrocket 与 Stash 均支持规则触发自动重连。若你希望特定网络环境下才自动开启，或者避免在公司/校园局域网内死循环重连，务必按当前 Wi-Fi SSID 白名单仔细配置，不要盲目勾选全时段强制重连，否则在没有外网权限的认证 Wi-Fi（如机场、酒店登录页）下会陷入「死活弹不出认证网页」的窘境。
- <strong>酒店 / 校园网 Portal 认证技巧</strong>：连接需要网页登录的公共 Wi-Fi 时，先关闭代理客户端开关，完成认证页登录并确认能打开普通国内网页后，再重新打开代理开关。

---

## 五、iOS 端协议兼容性与多设备协同实战

在完成基础导入之后，许多用户会在「协议升级」和「多设备共享」两个阶段遇到隐性障碍。了解底层协议特性与 Apple 生态的设备分工，能避免反复重装与无谓切换软件。

### 5.1 常见代理协议在 iOS 端的版本核对要点

根据机场跨 [协议与格式数据库](/formats/)，目前主流机场下发的节点主要覆盖五大协议家族，但「支持协议名称」不等于「任意旧版客户端都能直接握手成功」：

1. <strong>VLESS（常见搭配 TLS / XTLS-Reality）</strong>：如光速云、微风网络、大佬云、快狸、小明 Cloud、一翻云等品牌资料均记录了 VLESS 协议。VLESS 本身轻量无状态，但若机场节点启用了 Reality 或特定传输参数，必须确认 iOS 客户端已更新至当前活跃版本（例如 Shadowrocket、Streisand、sing-box for iOS 或 Hiddify 的较新发行版），切勿使用多年前停止更新的旧版代理软件。
2. <strong>Shadowsocks（含 AEAD 与 2022 现代加密套件）</strong>：几乎所有 iOS 主流客户端都支持标准 AEAD 套件；但如果服务端升级至 `2022-blake3` 等现代密码学套件，部分长期未维护的老旧客户端（或早期未同步上游代码的轻量端）会直接报错无法解析节点。
3. <strong>VMess 与 Trojan</strong>：Trojan 伪装标准 HTTPS 流量，对 Mihomo、Xray 与 sing-box 生态客户端兼容极广（如唯兔云、全球云记录 Trojan 协议）。VMess 则严格依赖手机系统时钟与服务端时间同步，误差超过 90 秒即被服务器静默拒连。
4. <strong>Hysteria 2 与 AnyTLS 等新兴协议</strong>：一翻云资料列出了 Hysteria 2（基于 QUIC/UDP 的高速传输协议）；而部分 2026-08 实测记录中亦出现了 AnyTLS 协议形态。需要特别强调两点：第一，旧版 Hysteria v1 与 Hysteria 2 参数完全不兼容，在 Streisand 等应用上需核对当前版本说明；第二，国内部分家庭宽带或移动蜂窝基站在晚高峰会对 UDP 大包进行 QoS 限速，若发现 Hysteria 2 节点在 Wi-Fi 下很快但切到 5G 突然卡顿，可切换回基于 TCP/TLS 的 VLESS 或 Trojan 节点对比验证。

### 5.2 同名应用防伪、Potatso 计费变化与 OneClick 辨别

App Store 审核虽然比野路子网站安全得多，但依然存在「名称极其相似的第三方仿冒应用」以及「历史老牌软件变更商业模式」的现象。结合资料库已核实档案，下载安装前请务必执行以下三项核查：

- <strong>核对 App Store 唯一数字 ID 与开发者名称</strong>：例如搜索 `OneClick` 时商店常跳出多个名字带 OneClick 的 VPN 工具，资料库核对的正规条目为产品 ID `id1545555197`（`oneclick-safe-easy-fast`），不能只看搜索排名第一位就盲目点击获取。同理，Shadowrocket 对应 `id932747118`，Stash 对应 `id1596063349`，Quantumult X 对应 `id1443988620`，Surge 5 对应 `id1442620678`，Streisand 对应 `id6450534064`。
- <strong>留意 Potatso 协议与收费模式更新</strong>：早期很多老教程将 Potatso 归类为仅支持旧版 Shadowsocks 的免费入门工具；但根据最新核对的商店页面资料，Potatso 已宣称兼容 Mihomo（Clash），并在商店页列出了月订阅、年订阅或一次性购买等多档收费选项。安装前务必看清应用内购说明，不要习惯性认为它是纯免费软件而误点试用自动续费。
- <strong>sing-box for iOS（SFI）官方入口核对</strong>：由于官方 Apple 平台客户端在商店的名称和区域可见性曾出现调整，务必先访问官方 Apple 分发页 `https://sing-box.sagernet.org/clients/apple/` 确认最新的 SFI 正版入口，切勿在商店里凭猜测下载第三方套壳应用。

### 5.3 iPhone 开热点与 iPad 局域网共享机制限制

不少出差用户习惯用 iPhone 开通个人热点给笔记本电脑使用，希望电脑直接享受手机上 Shadowrocket 或 Stash 的代理网络。这里存在一个苹果底层系统级限制：<strong>在未越狱的常规 iOS 设备上，iPhone 开启「个人热点」后，下游连接热点的电脑默认走的是蜂窝直连路由，而不会经过手机端 `NEPacketTunnelProvider` 建立的代理隧道</strong>。

如果需要在出门时让电脑与手机共用同一家机场套餐，正确的做法是：

1. 在笔记本电脑端直接安装对应的桌面客户端（如 Windows / macOS 上的 [Clash Verge Rev](/clients/clash-verge-rev/)、FlClash 或 sing-box），并导入同一套机场订阅（前提是所选套餐允许至少 2 台设备同时在线）；
2. 若在局域网同一 Wi-Fi 下（如酒店或家中），iPad 或笔记本可临时通过「允许局域网共享（HTTP/SOCKS 端口转发）」功能将代理端口暴露给同 Wi-Fi 下的另一台设备填写手动代理，但这种模式一旦锁屏或切出后台便容易休眠中断，远不如双端各自运行正版客户端稳定。

### 5.4 多机场主备配置思路与长期稳定性控制

对于重度依赖 iPhone 办公、收发邮件或访问海外技术文档的用户，单靠一家机场往往难以应对突发线路维护或区域光缆波动。第三方客户端（Shadowrocket / Stash / Hiddify / Karing）相比机场自研端最大的价值，就在于<strong>可以在同一个客户端内同时保留「主力月付/年付订阅」与「备用一次性不限时订阅」</strong>：

- <strong>主力订阅选型原则</strong>：优先挑选明确开放第三方订阅且多地区节点充足的品牌（如光速云提供 20 个香港、5 个台湾、10 个日本、10 个新加坡、10 个美国与马来西亚等节点，月付 25 元 168GB 起步验证，或 99 元/年 69GB/月轻量档），作为日常主力列表。
- <strong>备用不限时订阅思路</strong>：在客户端内新增第二条订阅链接，填入按总量计费的一次性套餐（例如光速云 147 元 247GB 一次性档，或暮光加速 219 元 150GB 一次性档，前提是确认当前套餐开放所需客户端格式）。平时保持关闭或置于备用分组，一旦主力路线局部维护，两秒钟切换过去即可应急，同时避免为第二家机场每月重复支付月租。

---

## 六、iOS 平台高频故障诊断与恢复树

以下排查流程严格依据本站 [故障诊断数据档案](/diagnostics/) 与常见 iOS 系统特性梳理，每一项操作均可逆，不会破坏系统原有网络配置。

### 6.1 症状一：导入订阅失败、提示超时或节点列表为空

- <strong>排查步骤 1（核对套餐与客户端匹配度）</strong>：对照 [K-Bridge 兼容性中心](/compatibility/) 确认你购买的机场套餐确实支持当前客户端。例如确认不是「仅限自研客户端的月付套餐」，也不是「只返回 Clash YAML 但你导入了仅读原始节点 URI 的工具」。
- <strong>排查步骤 2（解决订阅域名自身被干扰）</strong>：订阅拉取本质上是一次向机场 API 域名的 HTTPS 请求（对应诊断项 `diag-sub-update`）。如果当前本地网络无法解析机场订阅域名，或者你开启了一个已经失效的旧节点并在全局模式下更新订阅，就会自相矛盾导致超时。<strong>解决方法</strong>：先暂时关闭代理（切回直连）测试更新；若直连仍打不开，尝试切换为手机 5G 流量或联系机场官网获取最新备用订阅域名。
- <strong>排查步骤 3（检查 User-Agent 与格式转换）</strong>：部分机场接口会识别客户端请求头 `User-Agent` 来决定返回 Shadowrocket 格式还是 Clash YAML。如果后台提供了专门的「Shadowrocket 订阅地址」，请勿与「Clash 订阅地址」混用。

### 6.2 症状二：显示已连接节点，但 Safari 打不开网页或国内 App 变慢

这属于典型的 DNS 异常或路由冲突（对应诊断项 `diag-dns`）：

1. <strong>排查 iCloud 专用代理（Private Relay）与 Safari 隐藏 IP</strong>：如果你开通了 iCloud+ 并在「设置 -> Apple 账户 -> iCloud -> 专用代理」中开启了该功能，或者在 Safari 设置开启了「对跟踪器和网站隐藏 IP 地址」，它与 Shadowrocket/Stash 的 Fake-IP / TUN 接管机制极易发生底层冲突，表现为网页无限转圈。排查方法：暂时关闭 iCloud 专用代理或更换正常节点交叉验证。
2. <strong>排查浏览器与客户端 DNS 冲突</strong>：部分客户端默认开启 Fake-IP 模式（返回 `198.18.x.x` 虚拟保留地址），而部分局域网环境或内网 App 无法识别 Fake-IP 结果。可尝试在客户端 DNS 设置中对照官方文档切换或关闭冲突的自定义 DoH（DNS-over-HTTPS），测试是否恢复正常解析。
3. <strong>验证是否开启了「按规则分流」的正确配置文件</strong>：如果在 Shadowrocket 中「全局路由」选了「配置」，但当前选中的规则文件本身是空模板（只包含 `FINAL,DIRECT`），那么所有流量实际都走了直连。务必检查规则列表是否正常加载。

### 6.3 症状三：普通网站秒开，但 ChatGPT / Claude / Gemini 提示不可用

对应诊断项 `diag-ai-block`，请务必区分「网络通畅」与「AI 平台资格合规」是两件完全不同的事：

- <strong>出口 IP 地区限制</strong>：绝大多数主流 AI 平台（尤其是 OpenAI ChatGPT、Google Gemini）明确不支持香港地区 IP，且部分机房 IP 段风控分值较高。即使品牌资料（如光速云、暮光加速）记载「支持或视节点而定」，如果你当前选中的是香港节点，打开网页版 AI 仍会直接报错或被拦截。应切换到该机场标明支持对应 AI 服务且落在合规支持地区的节点（如日本、新加坡、美国或台湾，具体视平台官方支持名单与机场实际节点状态而定）。
- <strong>iOS 客户端 App 与网页缓存残留</strong>：iPhone 上的 ChatGPT 官方 App（通常也需对应地区 App Store 下载）会在本地缓存设备风控状态与旧地区 Session。切换节点后，建议彻底划掉 AI App 后台进程或清除浏览器对应站点 Cookie，确认新节点 IP 已生效后再重新打开，并确保自身账号符合平台地区、年龄及组织政策要求（不采用任何违规绕过手段）。

### 6.4 症状四：全部节点突然超时或局部地区断流（区分本地问题与机场维护）

对应诊断项 `diag-timeout`，切忌一看到全红超时就立刻恐慌认为「机场跑路」。在 iOS 端遇到大面积超时，应按以下三步快速交叉排查：

1. <strong>核对手机网络切换与飞行模式重置</strong>：从地下车库或高铁切回地面 5G 时，iOS 底层无线基带与 `NetworkExtension` 隧道套接字有时会卡死在旧接口状态。先关闭客户端代理开关，打开控制中心开启「飞行模式」等待 5 秒再关闭，重新获得正常蜂窝/Wi-Fi 连接后再开启代理开关。
2. <strong>跨地区与跨运营商交叉验证</strong>：同时测试香港、日本、新加坡、美国等 2 到 3 个不同地区的节点，并切换 Wi-Fi 与手机 5G 网络分别测试。如果仅某个单地区不可用，往往是该地区上游机房或海底光缆临时维护；如果仅家宽 Wi-Fi 不通而 5G 秒开，则是家庭宽带光猫 DNS 或局域网路由器存在干扰。
3. <strong>登录机场官网面板查看公告与流量余量</strong>：许多时候节点全部失效仅仅是因为当月套餐流量刚好用尽、套餐到期或机场刚更换了中转入口域名需要点击「更新订阅」。务必养成先更新一次订阅并核对官网公告的习惯。

---

## 七、iOS / iPadOS 购前与装机核对清单（Checklist）

在向任何机场或 App Store 付费软件付款之前，请花 1 分钟逐项打勾确认：

- [ ] <strong>账号安全核对</strong>：绝不在 iPhone 系统设置顶部的 iCloud 登录任何共享 Apple ID；若使用外区商店账号购买客户端，仅在 App Store「媒体与购买项目」内切换，且账号为个人独立持有并开启双重认证。
- [ ] <strong>双层预算核对</strong>：明确区分「App Store 客户端软件买断/订阅费」与「机场套餐流量费」是两笔独立支出；先算清软件 + 首月试错套餐总预算。
- [ ] <strong>兼容性预查核对</strong>：已前往 [K-Bridge 兼容性矩阵](/compatibility/) 确认目标品牌和具体套餐档位支持 Shadowrocket / Stash / sing-box 第三方订阅，而不是仅限自研客户端。
- [ ] <strong>试用周期核对</strong>：初次接触某家机场时，优先选择月付入门档（例如 20–25 元月付）或合理评估不限时流量档，验证当地宽带、5G 网络在晚高峰的真实表现后，再决定是否考虑年付。
- [ ] <strong>订阅令牌保护</strong>：绝不将含个人 Token 的订阅 URL 贴入未知在线格式转换网站；订阅链接妥善保存在个人密码管理器中，如怀疑泄露立即去机场用户后台点击「重置订阅链接」。
- [ ] <strong>资料更新复核</strong>：由于 App Store 上架状态、机场套餐条款与协议支持（如 VLESS、Hysteria 2、AnyTLS）会随时间动态变化，如遇到新协议报错，及时查阅 [协议与格式中心](/formats/) 并更新至客户端官方最新版本。
