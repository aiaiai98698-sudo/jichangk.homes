---
title: K-Bridge 跨平台兼容性中心：客户端与机场订阅查询矩阵｜机场跨 JichangK
shortTitle: K-Bridge 兼容查询
description: 机场跨第一核心工程 K-Bridge 完整使用手册：按 6 大操作系统、28 款客户端、34 家机场品牌与具体套餐核查真实兼容性，深度解析七态兼容模型、为什么未知不等于不支持、协议与格式陷阱、快狸/光速云/飞猫云/Roxi 品牌特例，以及五大兼容矩阵解读方法。
schemaType: WebApplication
sectionTag: K-Bridge 第一核心工程
dataStatusLabel: 7 态真实兼容模型
sourceNote: 34 品牌档案、28 客户端档案与 74 条显式兼容记录
datePublished: '2026-12-10'
dateModified: '2026-12-10'
faqs:
  - q: 为什么 K-Bridge 要把「未知」和「明确不支持」严格分开？
    a: 当机场原资料或客户端文档没有记录某项搭配时，代表信息尚待核实或原始字段缺失，不能为了填满对比表格而武断标为不支持。只有在找到明确书面依据证明不兼容时（例如快狸常规月付不支持第三方订阅），才会标注为明确不支持。
  - q: 为什么不能仅仅因为某款客户端支持 VLESS，就自动判定它兼容某家采用 VLESS 的机场？
    a: 因为传输协议仅仅是最底层的握手语言。机场是否在特定套餐开放第三方订阅链接、订阅返回的是 Clash YAML、sing-box JSON 还是节点 URI，以及品牌是否强制绑定自研客户端，都会直接决定客户端能否导入使用。
  - q: 快狸机场在查询器里为什么有时显示「明确不支持」，切到一次性套餐又变成「条件支持」？
    a: 这是典型的套餐级权限切割规则。快狸原始资料明确指出，常规月付或周期套餐（15 至 180 元档）仅支持自研客户端，不支持第三方订阅；只有一次性套餐方支持 Clash 与 Shadowrocket，且当前档案仍缺少一次性价格表，因此标记为条件支持。
  - q: 飞猫云和 Roxi 在矩阵里大量显示「未知」，是不是说明它们一定不能用 Clash 或小火箭？
    a: 不是。飞猫云原资料仅列出专属客户端而缺少第三方兼容字段，Roxi 原资料只写明了免费 1 台、VIP 3 台、SVIP 5 台同时在线而完全未给出客户端与协议字段。K-Bridge 拒绝凭空猜测，保持未知状态正是为了提醒您在购买前向品牌面板核实。
  - q: 手机与电脑共用同一个机场套餐，在兼容矩阵里要核对哪两项限制？
    a: 除了核对品牌是否支持对应系统的客户端订阅格式，还必须在「套餐 × 设备并发权益」矩阵中同时核对「绑定设备数」与「同时在线终端/IP 数」。部分品牌宣称不限设备数量，但对同时在线并发会话仍有风控阈值。
  - q: Clash Verge Rev、FlClash、Karing 与 Clash Mi 都标榜跨平台，它们在内核与格式上有什么区别？
    a: Clash Verge Rev、FlClash 与 Clash Mi 围绕 Mihomo 内核生态，核心输入为 Clash YAML（Clash Mi 亦兼顾 sing-box JSON）；而 Karing 与 Hiddify 侧重 sing-box 内核生态（Hiddify 兼顾 Xray，Karing 兼顾解析 Clash YAML 规则）。迁移前必须核对内核对特定协议（如 AnyTLS 或 Hysteria 2）的支持情况。
  - q: 为什么光速云对 Clash Verge Rev 显示「品牌资料支持」，对 OpenClash 显示「条件支持」，对 v2rayN 却显示「待核实」？
    a: 因为光速云原资料明确列出了支持 Clash 与 Shadowrocket 第三方订阅，所以对应常规桌面和 iOS 标注为品牌资料支持；OpenClash 需要额外匹配标准 Mihomo YAML 与 OpenWrt 路由器固件及算力，故为条件支持；而原资料虽提及 VLESS 节点，却未明确说明是否提供 v2rayN 直接导入的订阅格式，故严谨标为待核实。
  - q: 某家机场只提供自研专属客户端且不开放订阅链接，在多端使用上会有什么影响？
    a: 专属客户端虽然降低了新手配置门槛，但通常无法接入第三方开源客户端（如 Clash Verge Rev、Shadowrocket），也难以导入 OpenWrt 软路由或在同一客户端内配置双机场热备。Linux 桌面用户尤其需要提前核实官方是否编译了对应发行版安装包。
  - q: 可以把机场订阅链接上传到网上免费的「在线订阅转换站」转换成其他客户端格式吗？
    a: 强烈不建议。订阅链接属于包含账号与流量权限的高敏感访问令牌，上传至来源不明的第三方在线转换服务极易导致凭据泄露、流量被盗刷甚至账号封禁。如需规则覆写或格式转换，应优先在本地开源客户端内部完成。
---

# K-Bridge 跨平台兼容性研究中心

大多数用户在选择网络订阅服务时，最常遇到的问题并不是节点慢，而是<strong>「买完套餐才发现手里设备装不上，或者装上了却导不进订阅」</strong>：用 iPhone 找不到可用软件，买完某家月付才发现不支持导入 Clash 或软路由，或者把 VLESS 协议与 Clash YAML 配置混为一谈。

<strong>核心结论（Answer-First）</strong>：<strong>K-Bridge</strong> 是机场跨区别于普通导航站的第一核心基础设施。我们拒绝任何「拍脑袋连线」或「靠单一协议名猜兼容」的做法，而是将兼容性拆解为<strong>「机场品牌 → 具体套餐 → 订阅格式 → 客户端软件 → 操作系统 → 代理内核 → 传输协议」</strong>七层独立实体，并通过 <strong>7 态判定模型</strong> 如实呈现 34 家品牌、28 款客户端与 74 条显式兼容记录的真实边界——其中最核心的工程铁律是：<strong>未知不等于不支持，协议相同不等于格式互通</strong>。

<KBridgeCompatibility />

---

## 一、K-Bridge 七层依赖建模原理：为什么不能靠协议名称猜兼容？

在传统导航站或非正式教程中，最常见的逻辑谬误叫做「单协议传递推断」：看到某款客户端文档写着支持 VLESS，又看到某家机场介绍里写着采用 VLESS 协议，便直接下结论「这款客户端兼容这家机场」。在真实工程环境下，这种推断至少会在以下三个环节彻底翻车。

### 1.1 七层实体链路完整拆解

在 K-Bridge 的底层数据模型（由 `brands.json`、`plans.json`、`formats.json`、`clients.json`、`platforms.json`、`cores.json` 与 `protocols.json` 共同约束）中，一次成功的订阅导入与流量接管，必须同时满足七个串联节点的对齐：

<ol>
  <li><strong>第一层 · 机场品牌本体</strong>：决定基础运营模式——是开放第三方通用订阅生态，还是强绑定自研专属客户端（例如 <a href="/brands/globalcloud/">全球云</a>、<a href="/brands/civetnet/">灵猫网络</a>、<a href="/brands/flashleap/">闪跃</a>、<a href="/brands/invisible/">隐形人</a> 在资料中均明确或主要依赖专属登录且不提供订阅链接）。</li>
  <li><strong>第二层 · 具体套餐权益</strong>：同一品牌内部不同价位或计费周期的套餐，其订阅开放权限与并发限制可能完全不同（最典型案例如 <a href="/brands/kuaili/">快狸</a> 与 <a href="/brands/roxi/">Roxi</a>）。</li>
  <li><strong>第三层 · 订阅交付格式（Format）</strong>：机场后端面板下发的配置文本载体，目前全网主流归结为三大格式——<code>Clash YAML 配置文件（.yaml / .yml）</code>、<code>sing-box JSON 配置文件（.json）</code> 以及 <code>节点分享链接 URI（vless:// / ss:// / trojan:// 等）</code>。</li>
  <li><strong>第四层 · 客户端应用壳（Client）</strong>：负责图形界面交互、订阅定时拉取、系统代理开关或 TUN 权限拉起的宿主软件，例如 <a href="/clients/clash-verge-rev/">Clash Verge Rev</a>、<a href="/clients/shadowrocket/">Shadowrocket</a>、<a href="/clients/v2rayn/">v2rayN</a>、<a href="/clients/openclash/">OpenClash</a> 等 28 款独立档案。</li>
  <li><strong>第五层 · 操作系统与硬件架构（Platform）</strong>：Windows（x64/arm64）、macOS（Apple Silicon vs Intel）、Android、iOS/iPadOS（受 App Store 区域政策与 Network Extension 权限限制）、Linux 桌面以及 OpenWrt 嵌入式路由器固件。</li>
  <li><strong>第六层 · 底层代理内核（Core）</strong>：真正执行路由匹配、DNS 解析与加密握手的底层引擎，三大主流开源内核分别为 <code>Mihomo（原 Clash.Meta）</code>、<code>Xray-core</code> 与 <code>sing-box</code>（另有部分商业 iOS 客户端采用独立或专有闭源内核）。</li>
  <li><strong>第七层 · 传输协议与伪装参数（Protocol）</strong>：节点实际使用的传输层规格，包含 <code>VLESS</code>、<code>VMess</code>、<code>Trojan</code>、<code>Shadowsocks</code>、<code>Hysteria 2</code> 与 <code>AnyTLS</code>。</li>
</ol>

### 1.2 「协议 ≠ 格式 ≠ 订阅开放权限」三大常见陷阱

<ul>
  <li><strong>陷阱一 · 协议支持但面板根本不给订阅链接</strong>：很多用户看到某款机场采用 VLESS 或 Trojan，便默认可以用 v2rayN 或 Shadowrocket 连接。然而如果服务商在后台架构上选择「仅自研客户端拉取加密节点表、不对外暴露标准订阅 URL」，那么不管客户端内核多强大，您都无法拿到可导入的配置文件。</li>
  <li><strong>陷阱二 · 开放了订阅但格式与内核不匹配</strong>：订阅格式和代理内核是两回事。以 <a href="/clients/sing-box/">sing-box</a> 原生客户端（如 SFI、SFA、SFM）为例，它要求标准 `sing-box JSON` 结构；如果一家机场仅下发面向 Mihomo 的 `Clash YAML` 配置，原版 sing-box 客户端就无法直接吞咽该文件，必须经过支持双格式解析的客户端（如 Karing、Clash Mi）或本地转换。</li>
  <li><strong>陷阱三 · 同一客户端在不同版本与内核切换下的隐性不兼容</strong>：以 <a href="/clients/v2rayn/">v2rayN</a> 为例，它本身是一个多核心管理壳，可以在 `Xray-core` 与 `sing-box` 之间按节点或核心类型切换；同一条节点分享 URI，在 Xray-core 下能稳定握手，换到旧版本内核或缺乏对应传输参数的内核下就可能握手报错。因此，K-Bridge 在核查时严禁脱离内核版本和配置格式谈兼容。</li>
</ul>

---

## 二、七态兼容模型完整工程规范（74 条显式记录解析）

为了杜绝商业评测站常见的「非黑即白强行填表」现象，K-Bridge 在工程架构上确立了严格的 <strong>7 态兼容判定模型</strong>。截至当前档案版本，系统在 `data/compatibility.json` 中共维护了 <strong>74 条显式兼容判定记录</strong>，分布如下：<strong>品牌资料支持 5 条</strong>、<strong>条件支持 3 条</strong>、<strong>明确不支持 1 条</strong>、<strong>待核实 37 条</strong>、<strong>未知（非不支持）28 条</strong>，而<strong>已验证兼容目前保持 0 条</strong>（绝不为迎合商业推荐而虚构尚未留痕的实测结论）。

<table>
  <thead>
    <tr>
      <th>K-Bridge 兼容状态</th>
      <th>当前显式记录数</th>
      <th>严格工程判定准入标准</th>
      <th>代表品牌与客户端组合实例</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>已验证兼容</strong></td>
      <td>0 条（待留痕补充）</td>
      <td>必须具备可追溯的端到端导入证据、真实订阅截图与明确客户端版本号</td>
      <td>需在可控测试环境下完成订阅拉取、规则解析与实际握手后方可升级为此状态</td>
    </tr>
    <tr>
      <td><strong>品牌资料支持</strong></td>
      <td>5 条</td>
      <td>原始品牌清单或官方资料中明确点名支持该客户端或对应第三方订阅类型</td>
      <td>光速云 × Clash Verge Rev（Windows/macOS）、光速云 × Shadowrocket（iOS）、小明 Cloud × Clash/Shadowrocket</td>
    </tr>
    <tr>
      <td><strong>条件支持</strong></td>
      <td>3 条</td>
      <td>仅在特定套餐周期、特定配置文件格式或特定路由器固件/算力条件成立时可用</td>
      <td>快狸 × Clash/Shadowrocket（仅限一次性套餐）、光速云 × OpenClash（须核对标准 Mihomo YAML 及路由器性能）</td>
    </tr>
    <tr>
      <td><strong>明确不支持</strong></td>
      <td>1 条</td>
      <td>存在确凿无疑的原始书面限制条款，直接排除该客户端或订阅模式</td>
      <td>快狸常规月付/周期套餐 × Clash Verge Rev 等第三方客户端（资料明文规定常规月付须用自研客户端）</td>
    </tr>
    <tr>
      <td><strong>待核实</strong></td>
      <td>37 条</td>
      <td>资料中存在「支持第三方订阅」或「全平台客户端」等线索，但未列出具体软件名录，或不同来源文本之间存在矛盾</td>
      <td>光速云 × v2rayN（列了 VLESS 但未明确 v2rayN 格式）、暮光加速、大佬云、星岛梦、无忧链接、Firefly、SOGO云等</td>
    </tr>
    <tr>
      <td><strong>未知（非不支持）</strong></td>
      <td>28 条</td>
      <td>原资料完全缺失该维度字段（未肯定亦未否定），严格保持空白留疑，严禁脑补</td>
      <td>飞猫云（仅列专属客户端，第三方字段缺失）、Roxi（客户端与协议字段均未给出）、微风网络、U1S1、4 家历史档案</td>
    </tr>
    <tr>
      <td><strong>尚未实测</strong></td>
      <td>查询器未入表兜底</td>
      <td>技术路径合理但尚未进入人工导入与真实节点握手实测环节的组合</td>
      <td>未进入 74 条显式矩阵的长尾客户端与小众发行版搭配</td>
    </tr>
  </tbody>
</table>

### 2.1 为什么「未知 ≠ 不支持」是整套系统的信用基石？

在消费决策场景下，如果把「资料没写是否支持 Clash」的机场直接标成「不支持」，不仅是对品牌事实的歪曲，还会误导老用户错过原本能用的工具；反之，如果把「没写」标成「支持」，用户下单后一旦发现仅限专属客户端，就会产生直接经济损失。

因此，K-Bridge 把 <strong>「明确不支持」</strong> 的门槛设得极高——只有在品牌原文件里白纸黑字写出「仅限自研客户端、常规套餐不支持第三方导入」时才给红色拒绝徽章；只要是「字段缺失」或「口径冲突」，一律落入 <strong>「未知」</strong> 或 <strong>「待核实」</strong>，并在查询器下方直接把原始限制说明原文透传给用户（例如「飞猫云原资料仅列出专属客户端，第三方订阅兼容字段缺失，保持未知」）。

### 2.2 状态升降级审计规则：一条记录如何从「未知」走向「已验证兼容」？

在 K-Bridge 的维护生命周期中，每一条兼容记录都不是静态死数据，而是严格受限于证据等级的动态状态机：

<ol>
  <li><strong>降级触发条件（防误导机制）</strong>：只要出现以下任一情形——品牌官方更新说明撤回第三方订阅权限、老客户端仓库停止维护或被新项目取代、或出现两份以上相互矛盾的原始资料（如 SOGO云、无忧链接、Firefly 的正文与汇总矛盾）——系统会自动将其降级或锁定为「待核实」或「条件支持」，严禁继续保留乐观结论。</li>
  <li><strong>升级为「品牌资料支持」的条件</strong>：须有品牌官网面板、官方帮助文档或原始结构化清单明确列出该客户端名称或标准订阅类型（例如光速云与小明 Cloud 明确列出 Clash / Shadowrocket）。</li>
  <li><strong>升级为「已验证兼容」的硬性门槛</strong>：必须同时集齐四项可追溯要素——(a) 可核对的测试时间戳与测试者环境说明；(b) 真实客户端版本号与所用核心（如 Mihomo / Xray-core / sing-box 具体版本）；(c) 订阅导入成功的配置解析与节点握手记录；(d) 对特殊限制（如倍率、并发台数、iOS 内存阈值）的复核注释。在尚未完成可控实测闭环前，本站宁可让该列保持 <code>0 条</code>，也绝不把「资料抄录」伪装成「已验证」。</li>
</ol>

---

## 三、品牌级特殊兼容规则深度案例（必读避坑档案）

把 34 家机场放进同一套查询系统后，我们发现品牌在客户端策略上分化出了五种截然不同的商业模型。在您打开上方查询器勾选品牌之前，务必先看懂以下五类典型案例的判定逻辑。

### 3.1 光速云：标准第三方生态基准与精细化分支判定

在 34 家品牌中，<a href="/brands/guangsuyun/">光速云</a> 是目前第三方兼容信息最清晰的基准样本之一。其原始档案明确记录「自研客户端 + 支持第三方订阅导入（Clash、Shadowrocket）」，且核心协议涉及 VLESS（结合 2026-08-19 测试证据亦覆盖 Shadowsocks）。但在 K-Bridge 中，光速云针对不同终端依然呈现出三种精确区分的状态：

<ul>
  <li><strong>Windows / macOS × Clash Verge Rev（品牌资料支持）</strong>：原资料明文支持 Clash 第三方订阅，因此在桌面端采用 Mihomo 内核的 Clash Verge Rev 具备直接匹配依据（macOS 端仅需提示区分 Apple Silicon 与 Intel 安装包）。</li>
  <li><strong>iOS × Shadowrocket（品牌资料支持）</strong>：原资料明文支持 Shadowrocket 订阅，同时 K-Bridge 在限制栏明确提示：Shadowrocket 属于 App Store 付费软件，用户需自行合规准备外区 Apple ID 购买安装。</li>
  <li><strong>Windows × v2rayN（待核实）与 OpenWrt × OpenClash（条件支持）</strong>：尽管光速云采用 VLESS 节点，但原资料未点名列出 v2rayN 的专属订阅格式，因此谨慎标为「待核实」；而在软路由 OpenClash 上，由于还要取决于订阅文本是否为标准 Mihomo YAML 以及用户路由器的闪存与 CPU 性能，故标为「条件支持」。</li>
</ul>

### 3.2 快狸：全库最典型的「套餐级权限切割」案例

在常规认知里，同一家机场的客户端权限应该是全局一致的，但 <a href="/brands/kuaili/">快狸</a> 是 K-Bridge 中最需要警惕的套餐切割案例：

<ul>
  <li><strong>常规月付 / 年付档（¥15–¥180 月付、¥120 年付）→ 明确不支持第三方</strong>：快狸原资料明确规定，常规周期套餐必须使用快狸自研客户端，不向 Clash 与 Shadowrocket 开放第三方订阅链接。如果您在查询器里选了快狸并保持「全部通用套餐」，系统会直接给出红色「明确不支持」警告。</li>
  <li><strong>一次性套餐 → 条件支持</strong>：只有当您在查询器第 4 步切换至「快狸 · 一次性套餐」时，状态才会转为黄色「条件支持」。更关键的是，K-Bridge 同时标注了一条重要事实提示：当前收集到的快狸价格明细表中缺少一次性套餐的具体定价与在售链接，因此切勿仅凭旧攻略盲目下单，购买前必须登录官方面板确认一次性套餐的实时库存与格式细则。</li>
</ul>

### 3.3 飞猫云与 Roxi：字段缺失下的严谨留白

这两家品牌代表了行业资料常见的「信息不对称」现状，也最能体现 K-Bridge 的中立原则：

<ul>
  <li><strong>飞猫云（含 ¥84 学生版、银河版、宇宙版、不限时版）</strong>：原始资料中只列出了「专属客户端下载登录」，对第三方订阅政策只字未提。K-Bridge 绝不将其武断判死刑，而是把 Clash Verge Rev、Shadowrocket 与 v2rayN 全部标记为「未知（非不支持）」，明确告知用户第三方兼容字段缺失。</li>
  <li><strong>Roxi（免费档 / VIP ¥18.75 / SVIP ¥37.5）</strong>：Roxi 的亮点在于非常坦诚地写出了并发台数阶梯——免费档限 1 台、VIP 限 3 台、SVIP 限 5 台同时在线；然而其原始资料却完全没有给出支持哪些客户端与哪种传输协议。因此，Roxi 在 K-Bridge 的客户端维度同样保持「未知」，但会在「套餐 × 设备并发权益」矩阵中占据重要席位。</li>
</ul>

### 3.4 专属客户端封闭阵营与内部文本冲突样本

除了上述代表外，其余品牌在矩阵中主要分为两大阵营：

<ul>
  <li><strong>明确主打专属客户端、无订阅链接阵营</strong>：包括 <a href="/brands/invisible/">隐形人</a>（原文明确专属客户端，不提供订阅链接）、<a href="/brands/globalcloud/">全球云</a>（专属客户端，无订阅链接）、<a href="/brands/civetnet/">灵猫网络</a>（专属客户端登录，不提供订阅链接）以及 <a href="/brands/flashleap/">闪跃</a>（专属客户端登录，不提供订阅链接）。在查询器中选择这些品牌搭配第三方客户端时，系统会给出「待核实」或「未知」提示，并提醒其主要路径为自研客户端。</li>
  <li><strong>资料前后文本存在冲突的「待核实」阵营</strong>：例如 <a href="/brands/sogoyun/">SOGO云</a> 在概要资料中提及覆盖四大系统及主流软路由，但详细正文又注明不提供订阅链接；<a href="/brands/worryfree/">无忧链接</a> 详细正文为专属客户端，而旧汇总文档对第三方订阅有不同说法；<a href="/brands/firefly/">Firefly</a> 正文注明专属客户端且无订阅，但其他宣传文案又称不限客户端。面对这类「自己打架」的原始资料，K-Bridge 全部锁定为「待核实」，等待后续人工购买复核。</li>
  <li><strong>历史归档品牌（4 家）</strong>：<a href="/brands/yuzoucloud/">宇宙云</a>、<a href="/brands/lingdongcloud/">灵动云</a>、<a href="/brands/wavenet/">浪网</a> 与 <a href="/brands/edgenova/">边缘节点</a> 属于历史档案，当前在售状态与客户端兼容性均未知，绝不混入现行可用推荐。</li>
</ul>

### 3.5 全库 34 家机场品牌客户端生态分类汇总

为了让您在翻阅 34 家独立品牌页面前先建立全局坐标，下表依据 `data/brands.json` 与 `data/compatibility.json` 的原始档案记录，将全部 34 家品牌划分为五大生态阵营（注意：除「品牌资料支持」与「明确不支持」外，其余未列明具体软件清单或字段缺失的品牌一律按规范保留「待核实」或「未知」）：

<table>
  <thead>
    <tr>
      <th>客户端生态阵营</th>
      <th>归属品牌（按档案序号）</th>
      <th>档案原话核心特征</th>
      <th>选型建议与兼容确认动作</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>明确列出主流第三方订阅</strong></td>
      <td>01 光速云、16 小明 Cloud</td>
      <td>原资料直接点名支持 Clash 与 Shadowrocket 第三方订阅（光速云同时具备自研客户端）</td>
      <td>可直接搭配 Clash Verge Rev、FlClash、Shadowrocket 等开源/第三方端；购买前仍需在后台核实对应套餐细则与格式版本</td>
    </tr>
    <tr>
      <td><strong>套餐级切割（条件支持第三方）</strong></td>
      <td>13 快狸</td>
      <td>常规月付/年付档强制使用自研客户端，Clash 与 Shadowrocket 仅限一次性套餐开放</td>
      <td>若需使用第三方客户端或软路由，务必先在官网核实一次性套餐当前是否仍有售及其定价，切勿误买常规月付档</td>
    </tr>
    <tr>
      <td><strong>提及第三方或全平台但未列名（待核实）</strong></td>
      <td>02 暮光加速、05 大佬云、06 星岛梦、07 极连云、08 速界、12 光年梯、23 可信云、26 闪电鼠、27 云界线、28 榴莲云、29 神行加速、30 环球梯、31 梯子云</td>
      <td>资料中出现「自研客户端与第三方订阅」「支持全平台」「不限设备」等概括描述，但缺少具体客户端软件名录或格式说明</td>
      <td>在 K-Bridge 中全部严谨标记为「待核实」；若计划使用非官方客户端，下单前须向商家确认是否直接下发 Clash YAML 或节点 URI</td>
    </tr>
    <tr>
      <td><strong>专属客户端主导或前后文本冲突</strong></td>
      <td>09 隐形人、14 二猫云、17 无忧链接、18 Firefly、20 灵猫网络、22 SOGO云、24 闪跃、25 全球云</td>
      <td>隐形人、灵猫网络、闪跃、全球云明确标注专属客户端无订阅链接；二猫云为定制客户端；无忧链接、Firefly、SOGO云在正文与汇总资料间存在冲突描述</td>
      <td>优先按「专属客户端生态」评估设备兼容性（尤其是 Linux 桌面与 OpenWrt 软路由用户需警惕无订阅可用的风险）</td>
    </tr>
    <tr>
      <td><strong>字段缺失（未知）与历史归档</strong></td>
      <td>03 飞猫云、04 微风网络、10 U1S1、11 唯兔云、15 Roxi、21 一翻云；以及历史档案：19 宇宙云、32 灵动云、33 浪网、34 边缘节点</td>
      <td>飞猫云仅列专属客户端而第三方字段缺失；Roxi 仅列并发台数；微风/U1S1/唯兔云/一翻云缺少具体软件清单；4 家历史档案现行状态不明</td>
      <td>严格遵循「未知不等于不支持」原则留白展示；现行在售品牌请直接核查用户面板，4 家历史档案仅作数据留痕研究，不作购买推荐</td>
    </tr>
  </tbody>
</table>

---

## 四、五大静态兼容性矩阵深度解读指南

在页面上方的 `<KBridgeCompatibility />` 组件下半部分，我们为您预置了五张可实时切换、筛选的静态研究矩阵。学会交叉阅读这五张表，您可以在 60 秒内完成从「选机场」到「定软件」的全链路核对。

### 4.1 矩阵一：品牌 × 客户端（34 家全景筛选）

这张表按编号 `01–34` 完整收录了全站 34 家机场品牌，核心列为「自研/专属客户端」「Clash 系列兼容」「Shadowrocket 兼容」以及「资料记载摘要与限制」。
<ul>
  <li><strong>高效用法</strong>：利用右上角的关键词搜索框（例如输入 `Clash`、`Shadowrocket`、`不限` 或品牌名），即可瞬间过滤出明确列出第三方订阅支持的品牌（如光速云、小明 Cloud），或识别出哪些品牌属于「待核实（称支持第三方）」（如大佬云、速界、光年梯、可信云、闪电鼠、云界线、榴莲云、神行加速、环球梯、梯子云等）。</li>
  <li><strong>阅读禁忌</strong>：看到绿色「品牌资料支持」时，仍需核对右侧摘要列的限定词（例如是否注明具体系统与单档限制）；看到黄色「条件支持（仅一次性）」时，务必点进品牌详情页查看适用套餐范围。</li>
</ul>

### 4.2 矩阵二：客户端 × 操作系统（28 款跨平台覆盖对照）

该矩阵完整展示了收录的 <strong>28 款网络客户端</strong> 在 Windows、macOS、Android、iOS / iPadOS、Linux 与 OpenWrt 六大系统上的覆盖情况与软件授权方式：

<table>
  <thead>
    <tr>
      <th>生态阵营</th>
      <th>包含客户端（出自 28 款档案）</th>
      <th>覆盖系统范围</th>
      <th>授权与获取提示</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>全能五端跨平台新锐</strong></td>
      <td>Hiddify、Karing、Clash Mi</td>
      <td>Windows、macOS、Android、iOS/iPadOS、Linux（五端全覆盖）</td>
      <td>以开源或免费发行版为主；iOS 端在部分区 Store 需留意发布者与外区获取条件</td>
    </tr>
    <tr>
      <td><strong>主流桌面四端 / 三端 Mihomo 系</strong></td>
      <td>Clash Verge Rev、Clash Nyanpasu、Mihomo Party（Clash Party）、FlClash</td>
      <td>Win/Mac/Linux 三端（FlClash 额外覆盖 Android）</td>
      <td>全部基于官方开源仓库，安装前须从对应 GitHub Release 核对文件完整性，严防假冒镜像站</td>
    </tr>
    <tr>
      <td><strong>桌面多核心老牌与官方端</strong></td>
      <td>v2rayN、v2rayA、sing-box for Desktop（SFW/SFL）</td>
      <td>Windows、macOS、Linux（SFW/SFL 主打 Win/Linux，Mac 另对应 SFM）</td>
      <td>v2rayN 与 v2rayA 支持多核心切换；sing-box 桌面端与移动端界面命名随发行版更新</td>
    </tr>
    <tr>
      <td><strong>iOS / iPadOS 专属生态（8 款）</strong></td>
      <td>Shadowrocket（小火箭）、Stash、Quantumult X（圈X）、Surge 5、sing-box（SFI）、Streisand、Potatso、OneClick</td>
      <td>iOS / iPadOS（Surge 另设有独立的 Surge Mac 桌面版）</td>
      <td>Shadowrocket、Stash、Quantumult X、Surge 5 均为付费商业软件（SFI 等部分工具免费）；均须以官方 App Store 现行规则为准</td>
    </tr>
    <tr>
      <td><strong>Android 专属主力（4 款）</strong></td>
      <td>v2rayNG、Clash Meta for Android（CMFA）、NekoBox for Android、sing-box for Android（SFA）</td>
      <td>Android</td>
      <td>开源免费，下载 APK 时须注意区分 `arm64-v8a`、`armeabi-v7a` 与通用包架构</td>
    </tr>
    <tr>
      <td><strong>OpenWrt 软路由生态（4 款）</strong></td>
      <td>OpenClash、PassWall2、Nikki（luci-app-nikki）、HomeProxy</td>
      <td>OpenWrt（LuCI Web 管理界面）</td>
      <td>开源免费插件，但强烈依赖路由器架构（x86_64 / aarch64 / mips）与内核版本兼容性</td>
    </tr>
  </tbody>
</table>

### 4.3 矩阵三：客户端 × 内核与格式（技术对齐核心表）

这张表揭示了 28 款软件背后的技术血统：
<ul>
  <li><strong>Mihomo 内核生态</strong>：包括 Clash Verge Rev、FlClash、Clash Mi、Mihomo Party、CMFA、Potatso、OpenClash、Nikki。这一阵营的黄金配置格式是 <code>Clash YAML</code>，对各类分流规则组（Rule Providers）支持最为成熟。</li>
  <li><strong>Xray-core 内核生态</strong>：包括 v2rayN、v2rayA、v2rayNG、NekoBox、PassWall2、sing-box Desktop（部分多核心版本）。擅长处理 `VLESS + REALITY`、`VMess` 与传统 `node-uri` 节点分享链接。</li>
  <li><strong>sing-box 内核生态</strong>：包括 Hiddify、Karing、SFA、SFI、SFM、SFW/SFL、HomeProxy、PassWall2（兼容）。原生格式为 <code>sing-box JSON</code>，同时部分前端壳（如 Karing、Clash Mi、v2rayN、OpenWrt HomeProxy）支持将 Clash YAML 或 URI 转换为内部结构运行。</li>
  <li><strong>独立或专有内核（iOS/macOS 商业软件）</strong>：Shadowrocket、Stash、Quantumult X、Surge 5 / Surge Mac、Streisand、OneClick 拥有各自独立的商业网络栈与配置文件语法，部分支持导入 Clash YAML 或节点 URI 后在本地重映射规则。</li>
</ul>

<h3>三大订阅格式与六大协议跨端兼容差异深解</h3>

<p>很多用户在更换客户端时（例如从 Windows 端的 v2rayN 迁移到 Clash Verge Rev，或从手机端 Shadowrocket 迁移到软路由 HomeProxy），经常发现「同一条订阅链接换个软件就报错」。下面从格式结构与协议支持度两个层面把底层差异一次讲透：</p>

<table>
  <thead>
    <tr>
      <th>技术层次</th>
      <th>实体名称</th>
      <th>数据结构与核心特点</th>
      <th>跨软件迁移时的真实局限</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>订阅格式</strong></td>
      <td>Clash YAML（<code>.yaml / .yml</code>）</td>
      <td>完整的结构化配置文件，同时包含代理节点列表（proxies）、策略组（proxy-groups）、分流规则（rules）与 DNS 配置</td>
      <td>仅面向 Mihomo / Clash 系或兼容 YAML 解析的客户端（如 Karing、Clash Mi、Stash）；若强行把 YAML 文本导入仅认单行节点 URI 的老旧工具会直接解析失败</td>
    </tr>
    <tr>
      <td><strong>订阅格式</strong></td>
      <td>sing-box JSON（<code>.json</code>）</td>
      <td>新一代模块化路由配置结构，严格区分 <code>inbounds</code>、<code>outbounds</code>、<code>route</code> 与 <code>dns</code> 字段，适合现代高性能并发调度</td>
      <td>sing-box 官方系客户端（SFI/SFA/SFM/SFW）与 HomeProxy 对字段版本校验极严；若服务端下发了已废弃的旧版 DNS 或入站语法，新版内核会直接拒绝启动</td>
    </tr>
    <tr>
      <td><strong>订阅格式</strong></td>
      <td>节点分享链接（<code>node-uri</code>）</td>
      <td>以 Base64 编码或纯文本行形式交付单条节点参数（如 <code>vless://</code>、<code>ss://</code>、<code>trojan://</code>），体积小巧、通用性强</td>
      <td>只携带节点连接参数，<strong>不包含机场预制的国内外分流规则组与策略组</strong>；导入后需依赖客户端本地自带的绕过规则库（如 GeoSite/GeoIP）才能正常国内外分流</td>
    </tr>
    <tr>
      <td><strong>传输协议</strong></td>
      <td>VLESS / Shadowsocks / Trojan / VMess</td>
      <td>目前覆盖面最广的四大基础协议，绝大多数主流核心（Mihomo、Xray-core、sing-box）及主流 iOS 商业端均已支持</td>
      <td>需要额外核对具体传输参数（如 VLESS 是否启用 REALITY、XTLS Vision 或 WebSocket/gRPC 路径），老旧版本内核或停更客户端常因缺少 REALITY 指纹参数而握手失败</td>
    </tr>
    <tr>
      <td><strong>传输协议</strong></td>
      <td>Hysteria 2 / AnyTLS</td>
      <td>近年兴起的新一代协议：Hysteria 2 基于 QUIC/UDP 拥塞控制以应对高丢包链路；AnyTLS 侧重连接复用与抗特征识别（如一翻云资料含 Hysteria 2，光速云 2026-08-19 测试快照覆盖 AnyTLS）</td>
      <td>部分停更客户端（例如原版老旧 Clash 客户端、早期 v2rayN 旧核心版本或未升级的固件）<strong>完全无法识别 Hysteria 2 或 AnyTLS 字段</strong>，导入时会跳过该节点或报未知协议错误</td>
    </tr>
  </tbody>
</table>

### 4.4 矩阵四与矩阵五：典型套餐 × 订阅限制 / 设备并发权益

最后两张矩阵将视角从「品牌总体」下沉到「具体档位」：
<ul>
  <li><strong>矩阵四（套餐 × 订阅限制）</strong>：帮您一眼揪出快狸常规月付（不支持第三方）与快狸一次性（条件支持）的断层、飞猫云 84 元学生版的未知字段，以及 Roxi 全档位缺失客户端协议说明的风险。</li>
  <li><strong>矩阵五（套餐 × 设备并发权益）</strong>：把光速云（前三档标不限设备，680 元定制档标多端无门槛）、暮光加速（全平台多设备在线）、Roxi（1 / 3 / 5 台严格阶梯）与星岛梦（多设备支持但分周期条款需核实）摆在同一水平线上比较，防止多人拼车或软路由共享时踩中并发风控。</li>
</ul>

### 4.5 28 款客户端主流迁移与跨平台替代选型指南

由于部分早期客户端已经停止维护、仓库发生迁移或底层核心架构演进（例如部分 Mihomo / sing-box 新锐软件取代了老旧单核客户端），用户在参考互联网上的历史教程时经常会遇到「旧软件找不到下载」或「设置界面完全对不上」的困境。以下结合 `clients.json` 中的官方仓库核验备注，为您提供常见生态位的安全迁移路线：

<table>
  <thead>
    <tr>
      <th>常见旧方案或需求痛点</th>
      <th>推荐平替或现代接班方案</th>
      <th>核心与格式兼容性提醒</th>
      <th>仓库与版本核对要点</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>老旧停更 Clash 桌面端用户</strong></td>
      <td><a href="/clients/clash-verge-rev/">Clash Verge Rev</a>、Mihomo Party（Clash Party）、Clash Nyanpasu</td>
      <td>统一基于 Mihomo 内核与 Clash YAML 格式；迁移时切勿直接把旧版全部界面偏好与覆写脚本盲目照搬，应先保留纯净订阅 URL 重新拉取测试</td>
      <td>Clash Nyanpasu 主打桌面配置增强与多内核支持；Mihomo Party（Clash Party）在规则覆写与界面交互上各有侧重，须认准各自官方 GitHub 仓库</td>
    </tr>
    <tr>
      <td><strong>需要一套界面管齐手机与电脑的跨端党</strong></td>
      <td>FlClash（四端）、Karing（五端）、Clash Mi（五端）、Hiddify（五端）</td>
      <td>FlClash 与 Clash Mi 偏重 Mihomo / Clash YAML 生态（Clash Mi 亦兼顾 sing-box JSON）；Karing 与 Hiddify 偏重 sing-box 生态并兼容多订阅导入</td>
      <td>注意历史仓库变更：FlClash 原仓库 `chen08209/FlClash` 已跳转至 `concord-net/FlClash`，下载前务必核实新版发行签名，切忌轻信第三方镜像站</td>
    </tr>
    <tr>
      <td><strong>同时需要 Xray 与 sing-box 双核心的桌面极客</strong></td>
      <td><a href="/clients/v2rayn/">v2rayN</a>、v2rayA、sing-box for Desktop（SFW/SFL/SFM）</td>
      <td>v2rayN 支持 Windows、macOS、Linux 三大桌面并可按需求切换 Xray-core 与 sing-box；v2rayA 适合桌面 Web 端管理</td>
      <td>同一条节点 URI 在不同核心下的默认 TLS 指纹与传输参数解析行为可能不同，切换核心后若断连需核对协议与传输层细节</td>
    </tr>
    <tr>
      <td><strong>iOS 端在付费与免费开源间权衡</strong></td>
      <td>付费：<a href="/clients/shadowrocket/">Shadowrocket</a> / Stash / Quantumult X / Surge 5；免费/开源系：sing-box（SFI） / Streisand</td>
      <td>Shadowrocket 与 Stash 对机场 Clash YAML 或 URI 导入友好；SFI 强依赖标准 sing-box JSON；Surge 5 侧重高级自定义规则配置</td>
      <td>Surge iOS 与 Surge Mac 为独立产品，授权许可分开计算；Quantumult X 侧重重写与脚本生态，导入通用机场前需确认是否支持其配置格式</td>
    </tr>
    <tr>
      <td><strong>Android 端在稳定后台与多协议间选择</strong></td>
      <td>v2rayNG、Clash Meta for Android（CMFA）、NekoBox、sing-box for Android（SFA）</td>
      <td>v2rayNG 以 Xray 核心与节点 URI 为主并支持多种导出；CMFA 围绕 Mihomo/Clash YAML；NekoBox 与 SFA 对新版协议（Hysteria 2 等）适配迅速</td>
      <td>部分机场下发的配置若混用了极新传输参数，老版本 CMFA 若长期未更新可能无法解析，建议定期核对项目仓库的发行更新节奏</td>
    </tr>
    <tr>
      <td><strong>OpenWrt 软路由插件四选一</strong></td>
      <td><a href="/clients/openclash/">OpenClash</a>、Nikki（luci-app-nikki）、PassWall2、HomeProxy</td>
      <td>OpenClash 与 Nikki 围绕 Mihomo 内核与 Clash YAML；HomeProxy 原生绑定 sing-box；PassWall2 兼顾 Xray 与 sing-box</td>
      <td>OpenWrt 官方新版本（如 24.10 及以后防火墙架构迁移至 nftables）对插件的防火墙兼容性要求极高，刷机或安装前务必确认插件支持当前固件的 nftables/fw4 环境</td>
    </tr>
  </tbody>
</table>

---

## 五、六大系统跨端部署避坑与订阅安全 SOP

选定机场与客户端的兼容组合后，在实际下载安装与导入订阅阶段，仍有六个高频操作细节决定成败：

<ol>
  <li><strong>第一步 · 只认官方 GitHub Release 或官方应用商店入口</strong>：全网充斥着大量篡改图标与植入后门的「李鬼 Clash 下载站」。在 <a href="/clients/">28 款客户端档案库</a> 中，我们为每一款软件均记录了经过核对的官方项目仓库地址（例如 Clash Verge Rev 对应 `github.com/clash-verge-rev/clash-verge-rev`，v2rayN 对应 `github.com/2dust/v2rayN`，FlClash 亦记录了从旧仓库跳转至 `github.com/concord-net/FlClash` 的变更历史）。安装前务必核对发行者签名与文件 SHA256 校验值。</li>
  <li><strong>第二步 · macOS 务必核对芯片架构，Windows 注意运行时库</strong>：Apple Silicon（M1/M2/M3/M4）Mac 应下载 `arm64`（aarch64）版本以获得原生能效与低发热；旧款 Intel Mac 则需 `x64`（amd64）版本。Windows 用户启动 TUN 模式时若报错缺少权限，通常需要以管理员身份授权安装虚拟网卡驱动或服务模式（Service Mode）。</li>
  <li><strong>第三步 · iOS 端付费软件合规准备</strong>：Shadowrocket、Stash、Quantumult X 与 Surge 均未在中国区 App Store 上架，且属于付费软件（禁止使用来源不明的第三方公共共享账号登录 iCloud，以免设备被远程锁死或泄露相册备忘录）。</li>
  <li><strong>第四步 · OpenWrt 软路由对齐内核版本</strong>：新装 OpenClash、Nikki 或 HomeProxy 后，先检查路由器可用剩余存储空间（Overlay 分区）是否足够存放 Mihomo/sing-box 核心及 GeoIP/GeoSite 数据库（建议至少预留 50MB 以上）。核心下载失败时可通过本地 PC 上传对应架构核心包。</li>
  <li><strong>第五步 · 处理「订阅拉取失败」的正确顺序</strong>：点击更新订阅报错 `Timeout` 或 `YAML Parse Error` 时，不要急着判定机场跑路或软件不兼容。请依次排查：(1) 本地系统时间误差是否超过 90 秒（TLS/VLESS/VMess 校验强依赖系统时钟同步）；(2) 订阅链接本身是否在浏览器端也被本地宽带 DNS 污染阻断（此时可尝试客户端的「代理拉取订阅」或联系客服获取最新备用订阅域名）；(3) 是否误选了与当前软件不匹配的格式（如把 `node-uri` 纯文本链接直接塞进仅认 `Clash YAML` 的软件里）。</li>
  <li><strong>第六步 · 订阅链接隔离与脱敏保管</strong>：您的机场订阅 URL 包含用户唯一鉴权 Token。严禁将完整订阅 URL 粘贴到公共在线订阅转换器、社交媒体、论坛求助帖或公开 Git 仓库中；若需要修改分流规则，请在本地客户端内通过覆写脚本（Script / Parser）或手动编辑本地规则文件完成。</li>
</ol>

### 5.1 跨平台常见兼容故障快速排查矩阵

当您确认品牌与客户端在理论上匹配，却依然在实际使用时遇到报错或无法联网，请对照下表进行分层排雷：

<table>
  <thead>
    <tr>
      <th>故障症状</th>
      <th>高频发生的平台 / 客户端</th>
      <th>底层技术原因</th>
      <th>合规自救与核对方法</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>导入订阅提示 Unsupported Proxy Type</strong></td>
      <td>旧版 Clash 客户端、未更新核心的 OpenClash / Shadowrocket</td>
      <td>机场订阅中下发了 AnyTLS、Hysteria 2 或 VLESS REALITY 节点，但当前客户端内核版本过低不认识新协议字段</td>
      <td>从官方 GitHub Release 更新客户端与 Mihomo / sing-box / Xray 核心至最新稳定版，或换用支持新协议的现代客户端</td>
    </tr>
    <tr>
      <td><strong>iOS 端连接后刷几分钟网页突然自动断开</strong></td>
      <td>iOS / iPadOS（Shadowrocket / Stash / SFI 等）</td>
      <td>苹果系统对 Network Extension 虚拟网卡扩展进程施加了严格的内存上限（通常约 50MB），加载超大规则集或海量 GeoSite 数据库容易触发系统强杀</td>
      <td>在客户端设置中关闭不必要的全量臃肿规则文件，精简分流策略组，或开启按需轻量 GeoSite 规则以降低内存占用</td>
    </tr>
    <tr>
      <td><strong>Windows 系统代理已开，但游戏或终端命令不走代理</strong></td>
      <td>Windows（Clash Verge Rev / v2rayN / FlClash）</td>
      <td>系统代理仅监听 HTTP/SOCKS 协议端口，不支持 UDP 转发的底层程序与命令行终端不会主动读取该设置</td>
      <td>在保证管理员权限的前提下启用客户端 TUN 虚拟网卡模式，或针对终端会话显式配置合规的本地代理环境变量</td>
    </tr>
    <tr>
      <td><strong>OpenClash 启动成功但全屋网页打不开或国内极慢</strong></td>
      <td>OpenWrt（OpenClash / Nikki / HomeProxy）</td>
      <td>Fake-IP DNS 模式与路由器上原有的 dnsmasq/adguardhome 缓存冲突，或弱性能硬路由 CPU 在 TLS 解密时跑满丢包</td>
      <td>检查路由器 DNS 上下游转发链路（避免循环解析），核对路由器剩余内存与 CPU 负载，必要时改用 Redir-Host 模式或独立旁路由硬件</td>
    </tr>
    <tr>
      <td><strong>安卓端切后台一段时间后代理掉线</strong></td>
      <td>Android（CMFA / v2rayNG / NekoBox / Karing）</td>
      <td>国产定制安卓系统的激进省电策略或后台内存清理机制把 VPN Service 常驻进程杀掉了</td>
      <td>在手机系统设置中将对应客户端加入「电池优化白名单」「允许后台高耗电」并在多任务视图中锁定应用卡片</td>
    </tr>
  </tbody>
</table>

---

## 六、K-Bridge 查询结果判读与购前客服核实清单

当您在页面最上方的交互查询器中依次选择「操作系统」「目标客户端」「机场品牌」与「套餐范围」后，结果卡片会返回四个关键字段。为了避免理解偏差，请按以下工程口径判读每一格信息，并在遇到「待核实」或「未知」状态时向服务商面板核对：

<ul>
  <li><strong>第一格 · 适用条件与限制</strong>：这里集中提示套餐切割、平台前提与冲突来源（例如快狸常规套餐仅自研、光速云需核对分套餐细则、Shadowrocket 需自备外区账号）。凡看到「待核实」或「未知」，务必将其视为<strong>购前必问清单</strong>而非默认可用。</li>
  <li><strong>第二格 · 配置 / 订阅格式</strong>：展示该组合理论上需要的配置载体（例如 Clash YAML、sing-box JSON 或节点 URI）。如果品牌只发加密自研协议而您打算部署在 OpenWrt 软路由上，两者在格式层面就已经物理断开。</li>
  <li><strong>第三格 · 客户端授权条件</strong>：来自 `clients.json` 的真实软件许可说明，帮您区分免费开源软件（以官方 GitHub 仓库许可为准）与商业付费软件（如 Shadowrocket、Stash、Quantumult X、Surge），提前核算隐性软件采购成本。</li>
  <li><strong>第四格 · 已知价格与来源</strong>：直接透传品牌的已知价格摘要与原始记录出处（例如「推广机场品牌清单 V2.2」），确保您在看兼容性的同时不会被「只看最低年付月均价」的营销口径误导，避免买错低价却受限的单端档位。</li>
</ul>

### 6.1 向机场客服或官网面板核实的四个精准问题

如果您心仪的品牌当前在 K-Bridge 中处于「待核实」或「未知」状态，切忌笼统地问一句「支持苹果和电脑吗？」（客服通常只会机械回答「支持」，却指代的是他们自己的专属客户端）。建议直接复制以下四个精准技术问题去官网工单或面板帮助中心核对：

<ol>
  <li><strong>确认订阅链接开放范围</strong>：「请问我准备购买的这款【具体套餐名称与周期】，在用户后台是否直接提供可复制的 Clash YAML 或通用节点 URI 订阅链接，还是强制要求登录官方自研客户端？」</li>
  <li><strong>确认新协议版本门槛</strong>：「请问当前节点是否包含 Hysteria 2、AnyTLS 或 VLESS REALITY 线路？官方推荐的 Clash / sing-box / Shadowrocket 最低客户端内核版本号是多少？」</li>
  <li><strong>确认并发与设备统计口径</strong>：「请问【具体套餐名称】限制的是后台绑定的客户端设备数量，还是同一时间活跃的出口并发 IP 数？如果在家里 OpenWrt 软路由上挂着使用，同时在手机外出用 5G 网络开启，是否会触发并发风控？」</li>
  <li><strong>确认退款与试用政策</strong>：「如果在当前本地宽带环境下导入第三方客户端后发现兼容异常或晚高峰无法使用，官方是否提供按比例退款或短周期体验档？」</li>
</ol>

## 延伸专题与工具联动

<ul>
  <li>按操作系统查阅安装细节：<a href="/platforms/windows/">Windows</a> ｜ <a href="/platforms/macos/">macOS</a> ｜ <a href="/platforms/android/">Android</a> ｜ <a href="/platforms/ios/">iOS / iPadOS</a> ｜ <a href="/platforms/linux/">Linux</a> ｜ <a href="/platforms/openwrt/">OpenWrt</a></li>
  <li>深入订阅格式与三大内核底层结构：<a href="/formats/">K-Format 订阅格式中心</a> ｜ <a href="/formats/clash-yaml/">Clash YAML 专题</a> ｜ <a href="/protocols/">六大协议科普</a></li>
  <li>按真实使用需求反推配置：<a href="/scenarios/">K-Workspace 应用场景指南</a> ｜ <a href="/diagnostics/">K-Diagnostics 故障排查工具</a></li>
</ul>
