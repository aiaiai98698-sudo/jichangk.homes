---
title: K-Format 订阅格式知识中心：订阅链接、内核、协议与配置安全｜机场跨 JichangK
shortTitle: K-Format 订阅格式
description: 机场跨第二核心工程 K-Format：系统拆解机场服务、订阅链接、配置文件、客户端软件、网络内核与代理协议六层关系，说明订阅令牌隐私安全与 Clash/sing-box/URI 格式区别。
schemaType: TechArticle
sectionTag: K-Format 第二核心工程
dataStatusLabel: 原创技术原理体系
datePublished: '2026-12-10'
dateModified: '2026-12-10'
faqs:
  - q: "机场订阅链接、配置文件、客户端和代理协议之间有什么区别？"
    a: "订阅链接是一个包含用户凭证（Token）的 HTTPS 拉取地址；客户端通过它向机场服务器请求配置文件（如 Clash YAML、sing-box JSON 或 Base64 节点列表）；图形客户端再调用底层网络内核（Mihomo、Xray-core 或 sing-box），由内核使用具体传输协议（VLESS、Trojan、Shadowsocks、Hysteria 2 等）与境外节点握手通信。"
  - q: "为什么两款客户端都宣传支持 VLESS，导入同一家机场却一个成功一个失败？"
    a: "支持同一种传输协议并不意味着支持同一种配置文件格式，也不代表机场向你的套餐开放了对应格式。例如机场接口返回的是 Clash YAML（包含 proxies 与 proxy-groups 缩进文本），而你导入到仅读取 sing-box JSON 或 Base64 节点 URI 的软件中，解析器在第一关就会报错；此外还可能因为你的内核版本过旧，无法识别 Reality 或 Hysteria 2 扩展字段。"
  - q: "为什么不能把自己的机场订阅链接粘贴到网上的在线订阅转换工具？"
    a: "因为订阅链接本身就是免密访问凭证，通常直接在 URL 参数或路径中携带个人鉴权 Token。将其提交给陌生第三方在线转换后端后，对方服务器可以直接记录你的完整订阅地址、拉取你的全部节点信息并消耗你的套餐流量，甚至形成可关联的访问日志线索。如需格式切换，应优先使用机场官网面板原生提供的专用订阅链接，切勿上传私人链接至未知转换站。"
  - q: "Clash YAML、sing-box JSON 和节点 URI / Base64 列表三种格式最核心的差异是什么？"
    a: "Clash YAML 与 sing-box JSON 属于「完整声明式配置文件」，自带分流规则、策略组与 DNS 模块，导入后直接按机场或作者预设逻辑自动分流；而节点 URI（如 vless://、ss://）或整段 Base64 列表仅编码了节点服务器地址、端口和密钥，不包含任何分流规则，导入后完全依赖客户端本地内置规则进行路由判定。"
  - q: "为什么有些机场在软件里导入订阅链接后，却在浏览器里直接打开显示网页或报错？"
    a: "现代机场面板普遍会检查 HTTP 请求中的 User-Agent 请求头来自动判断应该下发哪种配置格式。浏览器访问时携带的是 Chrome 或 Safari 的常规 User-Agent，部分面板因此会返回 HTML 网页、提示错误或回落到默认 Base64 文本；而 Clash Verge Rev 等客户端拉取时会发送特定标识，机场接口据此才会吐出标准 Clash YAML 文件。"
  - q: "如何判断一款机场的某个具体套餐到底支不支持第三方订阅格式？"
    a: "不能仅凭品牌首页宣传「支持多端」就默认开放第三方订阅，必须核对具体套餐条款。例如快狸的原始资料明确规定常规月付和周期套餐必须使用自研客户端，只有一次性订阅才支持 Clash 与 Shadowrocket；而隐形人、灵猫网络、闪跃、全球云与 SOGO云在正文档案中明确使用专属客户端且不提供订阅链接。建议下单前先在 K-Bridge 兼容性中心查核对应记录。"
  - q: "不小心把订阅链接截图发到了社交群，或者粘贴进了可疑网站该怎么补救？"
    a: "应立即登录对应机场品牌的官网用户中心，找到「重置订阅链接」或「Reset Subscription」按钮并点击确认。重置操作会立刻生成全新 Token 并使旧链接彻底作废，随后你只需在自己的所有手机、电脑和路由器客户端中删除旧配置，重新导入新链接即可切断未授权访问。"
  - q: "客户端软件里自带的「Mihomo」「Xray-core」「sing-box」三大内核能随意混用配置文件吗？"
    a: "不能随意混用。Mihomo（原 Clash.Meta）主要解析 Clash YAML；Xray-core 主要消费节点 URI 转换后的 Xray JSON；sing-box 原生消费结构严谨的 sing-box JSON，虽然部分基于 sing-box 的图形外壳（如 Karing、Hiddify）自带前端转换层可兼容读取 Clash 订阅，但其底层执行时依然依赖外壳将其转译为标准内核配置。"
  - q: "订阅更新成功却提示「流量已用尽」或「剩余流量显示不正确」是怎么回事？"
    a: "客户端界面的流量条与到期时间并非通过节点测速算出，而是读取机场订阅 HTTP 响应头中的 Subscription-Userinfo 字段（包含 upload、download、total、expire）。如果机场返回的响应头缺少该字段、或者本地软件未刷新订阅缓存，界面就可能显示为空或停留在旧数值，应登录官网面板核对实时余量。"
  - q: "为什么同一份订阅链接，iOS 的 Shadowrocket 能直接导入，而部分路由器的 OpenClash 或 HomeProxy 却不行？"
    a: "Shadowrocket 具备极强的多格式启发式容错解析能力，能同时吞下 Base64 节点列表、标准 URI 以及部分 Clash 片段；而 OpenWrt 上的 OpenClash 严格要求完整的 Clash YAML 结构（必须匹配 Mihomo 内核版本），HomeProxy 则依托 sing-box 内核且定位 ImmortalWrt 的 ARM64/AMD64 环境。格式与硬件/内核约束不一致就会导致导入失败。"
---

# K-Format 订阅格式、内核与协议分层知识中心

<strong>K-Format（第二核心工程）</strong> 的创立初衷，是彻底终结中文网络消费环境里最顽固的一类认知混乱——把「套餐服务权限」「订阅链接」「配置文件格式」「图形客户端」「底层代理内核」和「传输协议」六个完全不同的工程层级混为一谈。在日常交流中，我们经常听到诸如「这个机场用 VLESS，所以我能用 v2rayN 导入」「我买了支持 Clash 的机场，为什么老版软件打开全是报错」「两个软件都说支持 Trojan，怎么一个能连一个直接解析失败」之类的困惑。

造成这些困惑的根本原因，在于用户缺少一张精确的<strong>分层技术依赖地图</strong>。只有把这六个独立层级逐一剥离并看清每一层的输入与输出接口，你才能从根本上解决订阅导入报错、分流规则失效、内核不识别以及订阅令牌泄漏等一系列棘手问题。

---

## 一、六层技术依赖链条：从付费套餐到跨境握手的全景拆解

在实际网络运行过程中，一条成功的代理连接并非「软件直接连上服务器」这么简单，而是严格沿着从上到下的六层依赖链条逐级传递凭证与参数。任何一层出现断档、权限封锁或语法不匹配，整条链路都会在抵达境外节点之前就宣告中断。

<img src="/diagrams/subscription-flow.svg" alt="机场订阅拉取、客户端解析与内核握手流程原理示意图" width="960" height="320" loading="lazy" />

| 层级编号 | 层级名称 | 核心工程实体 | 决定什么能力 / 权限 | 常见失误与故障源头 |
|---|---|---|---|---|
| <strong>第 1 层</strong> | 机场服务与套餐权限 | 机场面板、计费档位、并发策略 | 决定是否允许导出第三方订阅、允许哪些客户端、并发台数上限 | 买错仅限自研端的套餐（如快狸常规月付），或超出同时在线 IP 数 |
| <strong>第 2 层</strong> | 订阅链接（Subscription URL） | HTTPS 拉取地址、个人 Token、UA 识别 | 作为动态同步通道，向客户端下发最新节点清单与套餐余量响应头 | 链接含空格换行、本地死锁超时、Token 泄漏导致流量被盗刷 |
| <strong>第 3 层</strong> | 配置文件格式（Config Format） | Clash YAML、sing-box JSON、节点 URI / Base64 | 决定参数如何被结构化组织、是否自带规则集与策略组树状逻辑 | 格式张冠李戴（把 Clash YAML 喂给仅认 URI 的工具，或反之） |
| <strong>第 4 层</strong> | 图形客户端（GUI Client） | Clash Verge Rev、v2rayN、Shadowrocket、Hiddify 等 | 负责用户交互界面、订阅定时更新、系统代理开关与 TUN 虚拟网卡提权 | 下载到已归档软件或山寨李鬼包；芯片架构选错；未安装系统服务 |
| <strong>第 5 层</strong> | 代理内核（Proxy Core） | Mihomo（原 Clash.Meta）、Xray-core、sing-box | 真正执行加密运算、路由规则匹配、Fake-IP/Redir-Host DNS 拦截的引擎 | 仍在使用停止维护的旧 Clash 原核，无法识别 VLESS 或 Hysteria 2 |
| <strong>第 6 层</strong> | 传输协议（Protocol） | VLESS、VMess、Trojan、Shadowsocks、Hysteria 2、AnyTLS | 规范客户端内核与境外落地服务器之间的数据包封装与握手鉴权方式 | 本地系统时间误差超限（影响 VMess）、运营商对 UDP/QUIC 限速 |

### 1. 第 1 层：机场服务与套餐权限（被 90% 新手忽略的源头闸门）

在讨论任何代码或软件之前，决定你能否使用第三方客户端的第一道闸门其实是<strong>机场服务商的商业策略</strong>。很多新手默认「买了机场就一定会给一条链接」，但在机场跨收录的 34 家品牌档案中，服务端的订阅开放度至少分化为三种截然不同的模式：

- <strong>全面开放第三方订阅模式</strong>：以第一主推 <a href="/brands/guangsuyun/">光速云</a> 与 <a href="/brands/xiaoming-cloud/">小明 Cloud</a> 为代表。光速云除了提供自研客户端，还明确开放 Clash 与 Shadowrocket 第三方订阅接口；小明 Cloud 同样明确记载兼容 Clash 与 Shadowrocket。
- <strong>分套餐差异化开放模式</strong>：以 <a href="/brands/kuaili/">快狸</a> 最为典型。其原始资料明确记录：快狸常规月付及周期套餐必须使用自研客户端登录，Clash 与 Shadowrocket 第三方订阅仅限一次性流量套餐开放（且当前资料库暂缺对应一次性套餐价格表）。如果你只看品牌宣传里有「支持 Clash」四个字就下单了 15 元/50GB 月付档，第 1 层就直接把第三方订阅权限锁死了。
- <strong>纯自研封闭客户端模式</strong>：如 <a href="/brands/invisible/">隐形人</a>、<a href="/brands/civetnet/">灵猫网络</a>、<a href="/brands/flashleap/">闪跃</a>、<a href="/brands/globalcloud/">全球云</a> 与 <a href="/brands/sogoyun/">SOGO云</a>，在正文档案中均明确使用自研专属客户端，不提供第三方通用订阅链接；此外 <a href="/brands/flycat/">飞猫云</a> 也主打专属客户端登录，第三方订阅字段在原档案中缺失且不默认兼容 Clash。购买前务必前往 <a href="/compatibility/">K-Bridge 兼容性中心</a> 核查对应品牌和套餐。

### 2. 第 2 层：订阅链接（Subscription URL）与动态协商机制

当你拥有的套餐确实支持第三方导出时，机场面板会生成一条类似 `https://sub.example-domain.com/api/v1/client/subscribe?token=a1b2c3d4e5f6` 的地址。这条链接本质上是一个<strong>免密 API 接口</strong>。当你点击客户端里的「更新订阅」时，客户端会向该网址发起一次标准的 HTTPS GET 请求，并发生两次关键的信息交互：

- <strong>请求头协商（User-Agent Sniffing）</strong>：大多数机场后端（如 V2Board、SSPanel 等常见面板架构）会读取客户端发送的 <code>User-Agent</code>（简称 UA）字符串或 URL 尾部参数（例如 <code>&flag=clash</code> 或 <code>&flag=singbox</code>）。如果检测到 UA 来自 Clash Verge Rev、Stash 或 OpenClash，服务器就会现场组装一份包含 <code>proxies</code>、<code>proxy-groups</code> 和 <code>rules</code> 的 Clash YAML 文本返回；如果检测到 UA 来自 Shadowrocket 或 v2rayNG，服务器则可能返回一段 Base64 编码的纯节点 URI 列表。
- <strong>响应头状态回传（Subscription-Userinfo）</strong>：除了正文里的节点配置，服务器还常在 HTTP Response Headers 中附带 <code>Subscription-Userinfo: upload=...; download=...; total=...; expire=...</code> 以及 <code>Profile-Update-Interval</code> 等元信息。客户端界面上看到的「已用流量」「剩余总额」和「套餐到期日」，全部解析自这几个响应头字段，一旦缺失或被中间代理缓存，界面就会显示异常。

### 3. 第 3 层：配置文件格式（Configuration Format）

机场服务器响应返回的纯文本内容，构成了第 3 层——配置文件格式。这是目前引发「同一协议却无法导入」最频繁的断层所在。根据本站 <a href="/formats/">数据规范</a>，当前中文网络生态存在三大主流配置格式家族：Clash YAML（<code>.yaml</code> / <code>.yml</code>）、sing-box JSON（<code>.json</code>）与节点 URI / Base64 列表（如 <code>vless://</code>、<code>ss://</code>、<code>trojan://</code>），后文第二节将做逐行结构对比。

### 4. 第 4 层：图形客户端（GUI Client）

图形客户端（如 Windows/macOS/Linux 上的 <a href="/clients/clash-verge-rev/">Clash Verge Rev</a>、<a href="/clients/v2rayn/">v2rayN</a>、FlClash、Hiddify、Karing，iOS 上的 <a href="/clients/shadowrocket/">Shadowrocket</a>、Stash、Quantumult X，以及 OpenWrt 路由器的 <a href="/clients/openclash/">OpenClash</a>、PassWall2、Nikki、HomeProxy）本质上都是<strong>配置调度外壳与系统网络控制面板</strong>。图形界面本身通常不亲自写加密算法，它的核心职责包括：管理多条订阅链接、提供测速与切换菜单、设置或清理操作系统的 HTTP/SOCKS5 系统代理、以及申请管理员权限或安装系统服务来拉起虚拟网卡（TUN 模式）。在机场跨收录的 <a href="/clients/">28 款客户端档案</a> 中，每款软件支持的格式、平台架构与许可证模式（免费开源 vs App Store 付费买断）各不相同。

### 5. 第 5 层：代理内核（Proxy Core）

真正藏在图形界面背后、每秒钟处理成千上万个 TCP/UDP 数据包加解密与分流规则匹配的引擎，是代理内核。依据本站 <code>cores.json</code> 档案，当前主流生态围绕三大开源内核运转：

| 内核名称 | 生态定位与演进背景 | 主要支持配置格式 | 原生支持核心协议清单 | 典型搭载客户端举例 |
|---|---|---|---|---|
| <strong>Mihomo（原 Clash.Meta）</strong> | 原版 Clash 停止维护后的事实标准接班人，Clash 系现代桌面与路由主力内核 | Clash YAML (<code>.yaml</code>) | Shadowsocks、VMess、Trojan、VLESS、Hysteria 2 | Clash Verge Rev、FlClash、Clash Mi、Clash Party、CMFA、OpenClash、Nikki、Potatso |
| <strong>Xray-core</strong> | V2Ray 衍生核心，长期深耕 VLESS、XTLS 与 Reality 抗检测传输特性 | 节点 URI、Xray JSON | VLESS、VMess、Trojan、Shadowsocks | v2rayN、v2rayNG、NekoBox（历史归档）、v2rayA、PassWall2、sing-box Desktop |
| <strong>sing-box</strong> | 统一通用代理平台内核，架构严谨、内存占用友好且持续跟进新协议 | sing-box JSON (<code>.json</code>)、节点 URI | VLESS、VMess、Trojan、Shadowsocks、Hysteria 2、AnyTLS | sing-box 官方全端（SFA/SFI/SFM/SFW）、Hiddify、Karing、HomeProxy、v2rayN、PassWall2 |

请注意上表中一个极易踩坑的细节：<strong>Xray-core 官方原生清单并不涵盖 Hysteria 2，而早年已停止更新的老旧 Clash 原版内核既不支持 VLESS 也不支持 Hysteria 2</strong>。另外像 2026-08-19 光速云 70 节点解锁截图中已经出现的 <strong>AnyTLS</strong> 新近协议，目前主要出现在 sing-box 及特定新版内核生态中，老版本软件甚至部分未跟进该协议的第三方端都会直接忽略或报错。

### 6. 第 6 层：传输协议（Protocol）

处于最底层的传输协议（VLESS、VMess、Trojan、Shadowsocks、Hysteria 2、AnyTLS），负责定义客户端内核与境外节点服务器之间如何完成身份认证、如何加密载荷以及在 TCP 还是 UDP/QUIC 上承载流量。它只关心「包怎么发」，完全不关心你手机上装的是哪个 App，也不关心配置文件是 YAML 还是 JSON。关于六大协议的细节差异，请参阅 <a href="/protocols/">网络代理协议百科</a>。

---

## 二、为什么「协议支持」不等于「订阅兼容」？三大格式深度对照

理解了六层架构后，我们就能直观回答行业里最常被问及的问题：<strong>为什么两款软件都宣称支持 VLESS，同一条机场订阅却在一款软件里顺畅运行，在另一款软件里彻底罢工？</strong>

<img src="/diagrams/protocol-format-map.svg" alt="代理协议与 Clash YAML / sing-box JSON / URI 配置格式关系示意图" width="960" height="400" loading="lazy" />

如上图所示，协议（左列）与配置格式（中列）之间是典型的「多对多映射关系」，而不是一一绑定。假设某家机场向用户下发了一条支持 VLESS 的节点，但它在配置格式层面的交付形态可能是完全不同的三种文件：

| 对比维度 | Clash YAML (<code>.yaml</code> / <code>.yml</code>) | sing-box JSON (<code>.json</code>) | 节点 URI / Base64 列表 |
|---|---|---|---|
| <strong>语法结构特征</strong> | 采用严格的空格缩进与键值对树状结构，对制表符（Tab）零容忍 | 标准 JSON 对象结构，严格区分 <code>inbounds</code>、<code>outbounds</code>、<code>route</code> 与 <code>dns</code> | 单行 URI 字符串（如 <code>vless://uuid@host:port?...#名称</code>）或全文 Base64 编码 |
| <strong>是否自带分流规则</strong> | <strong>是</strong>：直接内置 <code>rules</code> 或 <code>rule-providers</code>，规定国内直连、国外代理与广告拦截 | <strong>是</strong>：通过 <code>route.rules</code> 与 <code>rule_set</code> 独立编排路由规则，控制粒度极细 | <strong>否</strong>：仅包含服务器地址、端口与加密认证参数，完全不含分流逻辑 |
| <strong>是否自带策略组</strong> | <strong>是</strong>：包含 <code>proxy-groups</code>（支持自动测速 <code>url-test</code>、故障转移 <code>fallback</code>、手动选择 <code>select</code>） | <strong>是</strong>：通过 <code>selector</code>、<code>urltest</code> 类型的 outbound 实现编组与测速切换 | <strong>否</strong>：导入后所有节点平铺展示，只能手动切换或使用软件全局自动模式 |
| <strong>DNS 模块耦合度</strong> | 在文件顶层内置 <code>dns</code> 区块，支持 Fake-IP 与 Redir-Host 切换 | 独立 <code>dns.servers</code> 与 <code>dns.rules</code> 体系，能按域名与出站策略精细分离 DNS 查询 | 节点字符串完全不含 DNS 设置，全权交由客户端自身的全局 DNS 模板接管 |
| <strong>典型原生读取端</strong> | Clash Verge Rev、FlClash、Clash Party、Stash、OpenClash、Nikki | sing-box 官方全端（SFA/SFI/SFM/Desktop）、HomeProxy、Hiddify、Karing | v2rayN、v2rayNG、Shadowrocket、Streisand、OneClick、NekoBox |
| <strong>常见导入报错原因</strong> | 机场实际下发了 Base64 文本；或使用老旧原版 Clash 打开含 VLESS/HY2 的 YAML | 将 Clash YAML 直接喂给只认原生 JSON 的官方 sing-box 客户端 | 机场仅下发 Clash YAML，而轻量工具无法解析复杂 YAML 策略组 |

让我们用两个真实的排障场景来还原为什么「协议相同也会失败」：

- <strong>场景一（格式错位）</strong>：某用户看到 <a href="/clients/sing-box/">sing-box for Desktop</a> 官方支持 VLESS、Trojan 和 Shadowsocks，于是从机场后台复制了默认写着「Clash 订阅」的 URL 直接粘贴进去。结果因为该 URL 返回的是缩进格式的 Clash YAML 文本，而官方原生 sing-box 客户端（未套用第三方多格式外壳转译器）只解析标准 sing-box JSON 或特定订阅格式，导入瞬间直接报错。同理，如果把机场专门给 v2rayNG 准备的 Base64 纯节点链接硬塞给只认 Clash YAML 的某些路由器插件，由于缺少 <code>proxies:</code> 根节点与 <code>rules:</code> 规则段，同样会解析失败。
- <strong>场景二（外壳兼容与内核版本断层）</strong>：部分跨平台客户端（如 Karing、v2rayN、v2rayNG、PassWall2、HomeProxy）在客户端档案中同时列出了 Clash YAML、sing-box JSON 与节点 URI 三种格式。但必须清醒认识到：<strong>当 Xray 系或 sing-box 系客户端导入 Clash YAML 时，客户端内部其实是在运行一层「格式翻译器」</strong>。这层翻译器往往只能转换常规节点与基础规则，遇到机场在 Clash YAML 中使用了复杂的 Mihomo 新特性（如 <code>sub-rules</code>、自定义 <code>rule-providers</code>、特定 <code>dialer-proxy</code> 链式代理或最新协议字段），翻译器极易丢字段甚至报错，此时只有原生搭载 Mihomo 内核的客户端才能完整还原配置意图。

---

## 三、sing-box JSON 与节点 URI / Base64 格式深度解剖

虽然 <a href="/formats/clash-yaml/">Clash YAML</a> 在国内桌面和软路由人群中拥有极高知名度，但如果你使用的是官方 sing-box 系列客户端（SFA / SFI / SFM / Desktop）、HomeProxy、Hiddify、Karing，或者在 Android 与 iOS 上长期使用 v2rayNG、v2rayN 与 Shadowrocket，就必须彻底理解另外两种底层配置格式的设计逻辑。

### 1. sing-box JSON（结构化模块化标准）

sing-box 是近年来成长最快的统一通用代理内核，从最初设计起就摒弃了容易因缩进出错的 YAML，全面采用结构严谨的 <strong>JSON</strong> 格式。一份完整的 sing-box 配置文件由五大顶层对象模块协同运转（以下为教学占位结构，域名与密钥已脱敏）：

```json
{
  "dns": {
    "servers": [
      { "tag": "dns_proxy", "address": "https://dns.cloudflare.com/dns-query", "detour": "proxy_group" },
      { "tag": "dns_direct", "address": "223.5.5.5", "detour": "direct" }
    ],
    "rules": [
      { "rule_set": "geosite-cn", "server": "dns_direct" }
    ]
  },
  "inbounds": [
    { "type": "tun", "tag": "tun-in", "inet4_address": "172.19.0.1/30", "auto_route": true }
  ],
  "outbounds": [
    { "type": "selector", "tag": "proxy_group", "outbounds": ["hk-vless-01"] },
    { "type": "vless", "tag": "hk-vless-01", "server": "hk.example.com", "server_port": 443, "uuid": "00000000-0000-0000-0000-000000000000" },
    { "type": "direct", "tag": "direct" }
  ],
  "route": {
    "rules": [
      { "protocol": "dns", "outbound": "dns-out" },
      { "rule_set": "geoip-cn", "outbound": "direct" }
    ],
    "final": "proxy_group"
  }
}
```

sing-box JSON 相比 Clash YAML 有三个显著的工程特征：
- <strong>入站与出站彻底分离（<code>inbounds</code> vs <code>outbounds</code>）</strong>：Clash 把监听端口写成一个简单的 <code>mixed-port: 7890</code>，而 sing-box 允许你在 <code>inbounds</code> 数组里同时定义多个独立入站（如混合端口、TUN 虚拟网卡、TProxy 透明代理），并在 <code>route.rules</code> 中针对不同入站来源分别指定路由逻辑，极适合复杂多网卡环境与 ImmortalWrt 的 HomeProxy 插件。
- <strong>DNS 与出站代理直接绑定（<code>detour</code>）</strong>：在 sing-box 中，每一个 DNS 服务器对象都必须显式指明这个 DNS 查询数据包本身要从哪个出口发出去（<code>"detour": "proxy_group"</code> 代表加密 DNS 请求走代理节点，<code>"detour": "direct"</code> 代表国内 DNS 直连阿里/腾讯）。这种强约束彻底消灭了模糊不清的隐式回环问题。
- <strong>对最新协议支持最敏捷</strong>：依据机场跨 <code>cores.json</code> 记录，sing-box 是目前唯一在核心定义清单中同时原生覆盖 VLESS、VMess、Trojan、Shadowsocks、Hysteria 2 与最新 <strong>AnyTLS</strong> 的统一内核。

### 2. 节点 URI 与 Base64 节点列表（轻量无规则数据流）

当你使用 v2rayN、v2rayNG、Shadowrocket、Streisand 或 OneClick 导入某些「通用订阅」时，服务器返回的内容往往是一长串 Base64 编码的文本。客户端将其在本地解码后，得到的是一行行以协议开头的纯节点链接（URI）：

- <strong>Shadowsocks URI</strong>：形如 <code>ss://Base64编码的加密方式与密码@server:port#节点备注名称</code>
- <strong>VLESS URI</strong>：形如 <code>vless://uuid@server:port?security=reality&sni=example.com&fp=chrome&pbk=公钥&type=tcp&flow=xtls-rprx-vision#节点备注名称</code>
- <strong>Trojan URI</strong>：形如 <code>trojan://password@server:port?sni=example.com#节点备注名称</code>
- <strong>Hysteria 2 URI</strong>：形如 <code>hysteria2://password@server:port?sni=example.com&obfs=salamander#节点备注名称</code>

这种格式最关键的局限性在于：<strong>它是一份「只有地址本、没有交通规则」的纯裸数据</strong>。导入到客户端后，所有分流行为（国内直连还是国外代理、屏蔽广告还是放行 AI 平台）全靠你使用的客户端软件自己套用本地默认规则（例如 v2rayN 的内置绕过大陆规则集，或 Shadowrocket 自己加载的本地 <code>.conf</code> 规则模板）。如果机场换了新域名需要特殊分流，纯 URI 订阅无法像 Clash YAML 那样由服务端随配置一并下发更新，必须用户自己在客户端本地规则里调整。

---

## 四、订阅链接的 User-Agent 协商机制与响应头读取原理

为了给不同操作系统的用户提供「一条链接通用」的便利，绝大多数现代机场面板在生成订阅接口时，都会部署一套动态内容协商机制。理解这套机制，能帮你解释 90% 看似灵异的订阅拉取故障：

| 客户端发起的请求特征 | 机场面板后端判定逻辑 | 面板实际返回的内容形态 | 容易触发的现实故障 |
|---|---|---|---|
| <code>User-Agent: ClashVerge/1.7.7</code> 或 <code>ClashMetaForAndroid</code> / <code>mihomo</code> | 识别为现代 Clash/Mihomo 生态请求 | 动态组装完整 <strong>Clash YAML</strong>，包含现代 VLESS/Hysteria 2 节点、策略组与 <code>rule-providers</code> | 如果老旧或小众 Clash 衍生端发送了不被机场面板白名单认识的冷门 UA，面板可能错误回落返回 Base64 文本，导致软件报 YAML 解析错误。 |
| <code>User-Agent: Shadowrocket/2000</code> | 识别为苹果小火箭请求 | 返回 Base64 节点列表（含小火箭兼容参数），或附带面板适配的分流标签 | 若用户在 iPhone 上复制链接到 Safari 浏览器打开测试，Safari 的 UA 会让面板以为是人类网页访问而直接返回报错或登录页面。 |
| <code>User-Agent: v2rayNG/1.8.x</code> 或 <code>v2rayN/6.x</code> | 识别为 Xray/V2Ray 节点列表客户端 | 返回标准 Base64 编码的多行节点 URI（不含策略组与规则） | 在新版本多核心客户端中，若用户希望拉取 Clash YAML 却用了默认 UA，可能只能拿到无规则的纯节点。 |
| <code>User-Agent: sing-box</code> / <code>SFI</code> / <code>Hiddify</code> | 识别为 sing-box 生态请求 | 返回原生 <strong>sing-box JSON</strong>（若面板已适配），或回退到节点 URI 由客户端本地转译 | 目前仍有部分中小机场面板尚未编写完整的 sing-box JSON 后端模板，直接拉取时需确认面板是否单独提供 sing-box 专用订阅按钮。 |

此外，很多用户在导入订阅后发现「客户端明明连上了节点，为什么顶部显示剩余流量 0GB 或者到期时间显示 1970 年？」这是因为客户端的流量统计栏依赖服务器在 HTTP 响应头里传回的 <code>Subscription-Userinfo</code> 字段（格式为 <code>upload=字节数; download=字节数; total=总字节数; expire=Unix时间戳</code>）。如果机场未在响应头输出该字段，或者中间经过了会丢弃自定义 HTTP 响应头的在线转换服务，客户端就无法渲染流量进度条。此时一切真实额度均以登录机场官网用户面板显示的数值为准。

---

## 五、图形客户端与底层内核映射全景（基于 28 款客户端实录）

为了方便你在安装软件或排查「明明导入了却连不上」的问题时快速对照，下表依据机场跨 <code>clients.json</code> 与 <code>cores.json</code> 档案，梳理三大内核阵营及 Apple 生态独立客户端的格式消费关系。请注意，部分软件（尤其是 iOS 商店端如 Shadowrocket、Stash、Quantumult X、Surge 5、Streisand、OneClick 及 macOS 的 Surge Mac）拥有自研或闭源网络引擎，不直接对外暴露开源内核版本号，但它们对配置文件的格式要求同样非常明确：

| 生态阵营 | 收录代表客户端 | 覆盖操作系统 | 主要读取配置格式 | 内核与配置适配核心注意事项 |
|---|---|---|---|---|
| <strong>Mihomo 生态系</strong> | Clash Verge Rev、FlClash、Clash Mi、Clash Party、Clash Meta for Android、OpenClash、Nikki、Potatso | Windows、macOS、Android、iOS、Linux、OpenWrt | <strong>Clash YAML</strong>（部分兼读 URI / JSON） | 必须确认软件已切换或内置 Mihomo 内核；Clash Party 原名 Mihomo Party；Nikki 要求 OpenWrt 24.10+ 与 fw4。 |
| <strong>sing-box 生态系</strong> | sing-box 官方全端（SFA/SFI/SFM/Desktop）、Hiddify、Karing、HomeProxy | Windows、macOS、Android、iOS、Linux、OpenWrt | <strong>sing-box JSON</strong>（Hiddify/Karing 兼容多格式转译） | 官方客户端（SFA/SFI/SFM）严格偏向原生 JSON；HomeProxy 明确面向 ImmortalWrt 的 ARM64/AMD64。 |
| <strong>Xray 生态系</strong> | v2rayN、v2rayNG、v2rayA、PassWall2、NekoBox for Android（历史归档） | Windows、macOS、Android、Linux、OpenWrt | <strong>节点 URI / Base64</strong>（新版本增强多核心与 YAML 转译） | v2rayN 与 PassWall2 可同时调度 Xray 与 sing-box 双核心；需警惕 NekoBox 原仓库已于 2026-11-21 归档及 Play 李鬼警告。 |
| <strong>Apple 生态独立规则端</strong> | Shadowrocket、Stash、Quantumult X、Surge 5、Surge Mac、Streisand、OneClick | iOS / iPadOS、macOS | <strong>节点 URI</strong>、<strong>Clash YAML</strong>、各自专属 Conf | 全为外区 App Store（或 Surge Mac 官网）付费或独立授权软件；Stash 侧重 Clash 规则但不等同完全兼容 Mihomo 所有新语法；OneClick 须核对 App Store ID 辨别李鬼。 |

通过这张表可以看出一个核心选型规律：<strong>如果你买的机场主要提供 Clash 订阅，最稳妥的跨端方案是围绕 Mihomo 生态（或 Stash）组建设备矩阵；如果你购买的是偏重最新协议（如 AnyTLS）或习惯精细 JSON 控制的服务，则 sing-box 生态（官方端或 Hiddify、Karing）兼容性最前瞻</strong>。而像 v2rayN 和 PassWall2 这类支持「双核心切换」的工具，在遇到某条节点连不上时，往往只需核对当前节点究竟分配给了 Xray 核心还是 sing-box 核心运行。

---

## 六、订阅安全红线：为什么切忌泄露订阅链接与使用不明在线转换

在 K-Format 的全部技术规范中，<strong>订阅安全红线</strong>的优先级高于一切性能优化技巧。大多数刚接触代理工具的用户都会把订阅链接当成「类似网页书签的普通网址」，这是极其危险的误解。

### 1. 订阅链接 = 免密访问令牌 + 节点清单 + 流量扣费入口

一条典型的机场订阅 URL 由「机场面板接口域名 + 路径 + 个人唯一密钥（Token）」组成。为了实现客户端一键点击就能静默自动更新节点（例如每天凌晨自动拉取最新服务器 IP），订阅接口<strong>在设计上刻意免除了二次登录密码和图形验证码校验</strong>。这就意味着：

- <strong>任何拿到这条 URL 的人，都能立刻下载你的全部节点配置</strong>，包括服务器真实域名或 IP、端口、UUID/密码以及加密方式，并在他自己的电脑和手机上全速消耗你花钱购买的套餐流量。
- <strong>泄露场景往往极度隐蔽</strong>：除了直接发给朋友合租之外，更常见的泄露方式包括——在微信群或论坛求助「为什么导入报错」时把包含完整地址栏的客户端截图发出去；或者把整段订阅 URL 粘贴到搜索引擎前几页来历不明的「免费在线订阅转换网站」。

### 2. 在线订阅转换工具的三大隐蔽风险

所谓「在线订阅转换（Subconverter Web）」，其技术原理是你把自己的机场订阅链接提交给第三方网站的表单，该网站后端服务器替你去向你的机场发起请求、把拿回来的节点重新排版成目标格式（例如把节点 URI 转成 Clash YAML，或套用某个第三方远程规则模板），再把生成好的文件返还给你。如果这个在线转换站并非你自己在本地或完全可信的私有服务器上搭建，将带来三层严重隐患：

1. <strong>原始 Token 持久化留存风险</strong>：当你点击转换生成「新短链接」时，第三方后端为了让你每次在客户端点击更新都能拿到最新节点，必须把你原始的机场订阅 URL 连同你的个人 Token 长期保存在它的请求参数或数据库缓存里。第三方运营者随时可以批量提取这些有效订阅。
2. <strong>配置投毒与恶意规则劫持风险</strong>：不可信的转换后端完全可以在为你生成的 Clash YAML 或 sing-box JSON 文件中，悄悄修改 <code>rules</code> 或 <code>dns</code> 字段——例如把特定网银、交易平台或常用域名重定向到恶意代理节点，或者注入被污染的 DNS 解析服务器。
3. <strong>行为轨迹与元数据关联风险</strong>：每一次你的客户端定时自动更新转换后的链接，都会向该陌生转换服务器的日志提交你的真实家庭宽带出口 IP、更新时间规律以及客户端类型（User-Agent）。

### 3. 安全获取与转换订阅格式的四条黄金操作守则

为了彻底杜绝订阅泄漏与投毒风险，请严格遵守以下四条可操作的安全原则：

1. <strong>首选原生多格式输出机场</strong>：在选购阶段就核查机场面板是否直接提供面向 Clash、Shadowrocket、v2ray 或 sing-box 的原生分流入口。例如 <a href="/brands/guangsuyun/">光速云</a> 与 <a href="/brands/xiaoming-cloud/">小明 Cloud</a> 均原生列出 Clash 与 Shadowrocket 支持，无需经过第三方公网转换站中转。
2. <strong>善用客户端自带的「本地转译」或「本地覆写」</strong>：如果手头仅有标准节点 URI 列表却想使用规则代理，可以直接使用支持本地规则注入的客户端（如 v2rayN、Shadowrocket、Karing、Hiddify），所有格式转换和规则匹配全部在你的本机内存中完成，订阅 Token 不会经过任何无关第三方的服务器。
3. <strong>截图求助必打码，遇泄密立即重置</strong>：在论坛或社群贴图排查报错时，务必将订阅 URL 中的域名后半段与 <code>token=</code> 参数彻底涂抹遮盖。一旦怀疑链接曾在不安全的环境暴露或发现面板流量异常暴涨，立刻登录机场官网执行「重置订阅链接」，使旧链接秒级失效。
4. <strong>坚持机场跨隐私中立边界</strong>：本站作为纯技术资料与消费核查站点，绝不收集、存储、中转或转换任何用户的真实私人订阅链接；任何要求你交出私人订阅 URL 才能帮你测速或转换的网站都值得高度警惕。

---

## 七、订阅导入失败时的标准诊断流水线（五步定位法）

当你把一条订阅链接粘贴进客户端却遭遇「导入失败」「节点数量为 0」或「YAML Parse Error」时，切忌病急乱投医地把链接扔进陌生转换站，请严格按照 K-Format 的六层模型从上到下执行五步排查：

### 第一步：验证链接完整性与机场套餐权限（排除第 1 层问题）

- 检查复制的 URL 开头是否为 <code>https://</code>（或面板指定的 <code>http://</code>），末尾是否误带了多余的空格、换行符或中文逗号。
- 登录机场官网用户中心，确认两项前置条件：第一，当前账号套餐仍在有效期内且剩余流量大于 0；第二，你在 <a href="/compatibility/">K-Bridge</a> 或官网说明中确认该具体套餐确实向第三方客户端开放（例如避开已明确仅限专属客户端登录的品牌，或确认没有买成仅自研客户端的月付档）。

### 第二步：判断订阅请求本身是否被网络阻断（排除第 2 层问题）

- 订阅更新本质上是一次普通的 HTTPS 下载。如果你当前电脑正开启着一个已经失效的「全局代理」，客户端就会试图通过死节点去下载新订阅，造成「死锁超时」。请先关闭客户端的代理开关，在纯直连状态下更新一次。
- 如果直连仍然提示 Timeout 或 Connection Reset，说明机场当前的订阅API域名在你的本地宽带环境下存在 DNS 污染或连接阻断，可登录机场官方最新备用域名面板获取替代订阅域名，或使用机场提供的离线本地导入包。

### 第三步：侦测服务端真实返回的格式内容（排除第 3 层问题）

- 很多客户端报错「Invalid YAML」或「JSON syntax error」时，真正原因往往不是语法错了一两个空格，而是机场返回的内容根本不是你以为的那种文件。
- 可以在客户端的日志窗口（或使用本地 <code>curl -A "ClashVerge/1.7.7" "你的订阅URL"</code> 类测试方法排查，注意保护终端历史记录不外泄）观察返回文本的开头几行：
  - 如果开头是 <code>&lt;!DOCTYPE html&gt;</code> 或 HTML 登录界面，说明你的订阅链接已经失效、需要登录、或地址拼写有误；
  - 如果开头是一长串没有空格和换行的字母数字（例如 <code>dmxlc3M6Ly8...</code>），说明服务端返回的是 <strong>Base64 编码节点列表</strong>，不能直接喂给严格要求 Clash YAML 的核心；
  - 如果开头能清晰看到 <code>port:</code>、<code>mixed-port:</code>、<code>proxies:</code>，这才是标准 <strong>Clash YAML</strong>；
  - 如果开头是大括号 <code>{</code> 并包含 <code>"outbounds"</code> 与 <code>"route"</code>，这才是标准 <strong>sing-box JSON</strong>。

### 第四步：核对客户端与代理内核代际（排除第 4、5 层问题）

- 如果确认服务端确实返回了 Clash YAML，但客户端依然提示「Unsupported proxy type: vless」或「unknown field hysteria2」，说明你安装的客户端内置的是<strong>早已停止维护的旧版原版 Clash 内核</strong>。
- 解决方案是彻底卸载旧版归档软件，前往官方仓库换用基于 <strong>Mihomo（Clash.Meta）</strong> 内核的活跃客户端（如 <a href="/clients/clash-verge-rev/">Clash Verge Rev</a>、FlClash、Clash Party、OpenClash 新版核心），并在设置中确认已启用 Mihomo 内核。

### 第五步：隔离本地覆写脚本与损坏的远程规则集（排除局部语法损坏）

- 许多进阶用户喜欢在客户端里开启「全局覆写（Merge / Script）」或引入第三方远程规则集（<code>rule-providers</code>）。当你的订阅自带语法和你的本地覆写脚本字段冲突（例如同时覆写了不兼容的 <code>dns</code> 字段），或者某个境外托管的远程规则集下载失败时，整个配置就会拒绝加载。
- 尝试暂时关闭所有自定义脚本与全局覆写，切换回机场下发的原生配置进行测试；如果能正常加载节点，再逐行排查自己添加的覆写配置。更多系统级故障可继续查阅 <a href="/diagnostics/">规则式跨平台故障诊断中心</a>。

---

## 八、多设备协同与历史客户端迁移配置清单

在跨平台长期使用过程中，许多用户常常需要把配置从旧客户端迁移到新客户端（例如从已停止维护的旧版原版 Clash 迁移至 Clash Verge Rev，或者从已归档的 NekoBox for Android 迁移至 v2rayNG / Hiddify / FlClash），或者同时在 Windows 电脑、MacBook、iPhone 与 OpenWrt 路由器上同步使用同一家机场。要避免迁移时发生「规则丢失」「重复付费」或「并发超限」问题，务必执行以下四项工程规范：

1. <strong>区分「订阅内容」「应用偏好」与「本地覆写脚本」三个文件层</strong>：以 <a href="/clients/">Clash Party（原 Mihomo Party）</a> 与 Clash Nyanpasu 迁移为例，机场订阅链接里下发的只是原始节点和基础规则；而你在软件里勾选的开机自启、TUN 虚拟网卡开关、系统代理端口以及自己写的 JS 覆写脚本属于应用层配置，不能指望只复制一条订阅 URL 就把所有本地习惯搬过去。升级或跨软件迁移前，务必先导出备份原软件的完整配置文件夹与自定义覆写文件。
2. <strong>淘汰已归档项目并严防山寨同名包</strong>：根据机场跨客户端档案记录，<strong>NekoBox for Android</strong> 原官方仓库已于 2026-11-21 归档，且原资料记录其同名 Google Play 版本存在被第三方控制的警告；此外 iOS 上的 <strong>OneClick</strong> 等应用也存在同名混淆风险。迁移软件时必须直接核对 <a href="/clients/">28 款客户端官方仓库链接</a> 或官方 App Store 产品 ID，绝不从搜索引擎广告位或网盘下载未知打包端。
3. <strong>多端协同优先统一配置格式生态，避免混用转换规则</strong>：如果你同时使用 Windows、Android 和 iOS，尽量选择同一条技术路线。例如以 <strong>Clash YAML</strong> 为核心（桌面 Clash Verge Rev / FlClash + 安卓 CMFA / FlClash + 苹果 Stash），或者以 <strong>sing-box JSON</strong> 为核心（Hiddify / Karing / 官方全端），这样不同设备之间的默认分流逻辑与国内直连表现最容易保持一致；如果 iPhone 选用读取能力强且偏重 URI 与本地 Conf 规则的 Shadowrocket，则需留意其桌面/安卓与苹果端的规则库差异（如广告屏蔽规则不同步）。
4. <strong>OpenWrt 路由器透明代理与单机端切勿双层套娃</strong>：当你在家里部署了 OpenWrt（如 OpenClash、PassWall2、Nikki 或 HomeProxy）作为全屋网关代理时，局域网内的手机和电脑连上家中 Wi-Fi 后必须关闭本地桌面端和手机端代理开关。如果路由器已经接管流量并启用了 Fake-IP，电脑上再开一个 Clash Verge Rev 的 Fake-IP 模式，就会引发严重的双层 DNS 映射混乱与数据包环回死锁。

---

## 九、订阅自动更新频率、流量统计与控制端口安全维护

在配置好订阅链接并顺利导入客户端之后，日常长期维护阶段还有三个常被忽视的工程细节，直接关系到你的账号安全性、节点可用率以及局域网隐私边界：

1. <strong>合理设置订阅自动更新频率（避免高频拉取触发风控）</strong>：许多机场会定期替换或新增备用落地节点，因此建议在客户端内开启「定期自动更新（通常每 12 小时或 24 小时更新一次，或遵从机场响应头中的 <code>Profile-Update-Interval</code> 建议值）」。切勿将更新周期设成几分钟一次，部分面板后端对订阅接口设有频率限制（Rate Limit），过于频繁地请求配置可能被防火墙临时封禁拉取权限，导致节点突然无法同步。
2. <strong>保护外部控制端口（<code>external-controller</code>）与局域网共享开关</strong>：无论是 Clash Verge Rev、Clash Party 还是 OpenClash，底层内核往往都会开启一个本地管理接口（常见如 <code>127.0.0.1:9090</code>）供图形界面读取实时网速与日志。如果用户在配置文件或设置里把监听地址改成了 <code>0.0.0.0:9090</code> 且没有配置强密码 <code>secret</code>，在连接咖啡馆、酒店或学校等公共 Wi-Fi 时，同一局域网下的其他设备就能直接通过你的内网 IP 连上控制面板，查看你的节点服务器域名甚至篡改你的代理模式。同理，非家庭调试场景务必保持 <code>allow-lan: false</code>。
3. <strong>定期清理客户端缓存与过时规则数据库</strong>：当遇到某个新上线网站分流错乱或软件升级后界面异常时，可优先在客户端设置中手动更新一次 GeoIP / GeoSite 地理数据库及远程 <code>rule-providers</code> 缓存，并确保软件导出日志时对可能携带个人信息的配置片段做好脱敏。
4. <strong>社区求助分享配置片段前的「六项字段脱敏清单」</strong>：当你确实需要把一段 YAML 或 JSON 报错发给技术人员协助排查语法时，绝对不要把完整订阅文件直接发出去，而应先用占位符替换以下六项敏感字段：第一，订阅 URL 里的 <code>token</code> 或路径密钥；第二，<code>proxies</code> 节点的真实 <code>server</code> 域名或 IP；第三，<code>password</code> 与 <code>uuid</code> 个人鉴权凭证；第四，VLESS Reality 节点中的 <code>public-key</code> 与 <code>short-id</code>；第五，包含内网服务地址的自定义 <code>rules</code>；第六，带有账号信息的 <code>external-controller</code> 密钥。做到这六点，既能完整保留报错的缩进结构供他人诊断，又能百分百保护个人账号与节点资产安全。

---

## 十、K-Format 与其他技术专题的延伸学习路径

配置文件格式只是整个网络代理技术栈的「中枢神经」。在理清六层架构与安全红线后，建议结合你的日常使用工具继续深入以下关联专题：

- <strong>深入剖析 Clash YAML 每一行代码</strong>：前往 <a href="/formats/clash-yaml/">Clash YAML（Mihomo）深度解析专题</a>，彻底掌握 <code>mixed-port</code>、<code>dns</code>（Fake-IP 与 Redir-Host 机制）、<code>proxy-groups</code> 策略组自动测速逻辑，以及原版 Clash 迁移至 Mihomo 时的破坏性语法变更。
- <strong>核对具体客户端支持的格式与官方仓库</strong>：打开 <a href="/clients/">28 款客户端档案大全</a>，查找每一款软件的准确 GitHub 仓库或 App Store 官方 ID，杜绝误装第三方魔改包。
- <strong>排查协议与线路的底层性能差异</strong>：前往 <a href="/protocols/">网络代理协议百科</a> 理解 VLESS、Trojan、Shadowsocks、Hysteria 2 与 AnyTLS 的工作特点，并结合 <a href="/network/">网络线路与指标百科</a> 看懂 IEPL、IPLC、BGP 与出口 IP 属性的真实含义。
