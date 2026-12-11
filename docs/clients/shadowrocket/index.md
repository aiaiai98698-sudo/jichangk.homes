---
title: Shadowrocket（小火箭）使用指南：官方商店条件、订阅格式与跨平台区别｜机场跨 JichangK
shortTitle: Shadowrocket
description: 深度解析 iOS / iPadOS 代理客户端 Shadowrocket（小火箭）的 App Store 买断制授权边界、机场订阅分离铁律、严禁共享 iCloud 账号红线、Stash/Quantumult X/Surge 5/Streisand 五强横评及订阅转换安全。
schemaType: SoftwareApplication
appName: Shadowrocket
operatingSystem: iOS, iPadOS
sectionTag: 客户端深评 · Apple 移动端
dataStatusLabel: 商店付费应用 · 核对地区账号
sourceNote: 通用机场代理客户端大全 V2.0
datePublished: '2026-12-10'
dateModified: '2026-12-10'
faqs:
  - q: Shadowrocket 是免费的吗？机场套餐价格里包不包含小火箭软件费用？
    a: 不是免费的，且机场套餐绝不包含小火箭费用。Shadowrocket 在非中国大陆区 App Store 属于独立一次性买断制付费应用（常见售价约 2.99 美元或对应区货币，具体以商店页面实时显示为准），费用归属软件开发者与苹果商店；软件本身不含任何海外节点，机场订阅需另行选择或购买。
  - q: 为什么不能用网上找来的免费共享 Apple ID 下载 Shadowrocket？
    a: 绝不能将任何来历不明的公开共享 Apple ID 登录到设备顶部的 iCloud（查找我的 iPhone）。一旦恶意共享者开启丢失模式或激活锁，整台 iPhone 或 iPad 将被远程锁定勒索；此外共享账号频繁异地验证锁定也会导致软件后续无法更新，安全风险极高。
  - q: Shadowrocket 官方正版下载入口在哪里，如何识别山寨应用？
    a: 官方产品页数字 ID 为 id932747118（美区商店链接 apps.apple.com/us/app/shadowrocket/id932747118 ）。搜索时务必核对应用图标、开发者名称、唯一产品 ID 以及付费买断标识，切勿下载名称相似、打着免费旗号或要求在软件内充值 VIP 的仿冒应用。
  - q: 为什么有些机场的节点链接无法直接导入 Shadowrocket，或者导入后节点列表为空？
    a: 高频原因有三类：第一，所购机场套餐压根未开放第三方订阅（例如快狸常规月付仅限自研客户端，灵猫网络、SOGO云、闪跃等不提供订阅链接）；第二，机场接口默认仅返回需要特定 User-Agent 的纯 Clash YAML 或格式参数，且复制 URL 时首尾夹带多余空格；第三，本地网络阻断了订阅域名解析。
  - q: Shadowrocket、Stash、Quantumult X、Surge 5 与 Streisand 应该怎么选？
    a: 如果只是稳定导入支持第三方订阅的机场（如光速云、小明 Cloud）日常使用，性价比最高且最直观的首选是 Shadowrocket；如果桌面端重度依赖 Clash Verge Rev 的 YAML 规则体系且希望手机端无缝衔接，可选 Stash；如果热衷编写 HTTP 重写与抓包脚本，选 Quantumult X；需要专业移动端网络诊断选 Surge 5；追求零费用开源商店端可核对 Streisand 或 SFI。
  - q: 买了 iOS 版的 Shadowrocket，能在 Windows、Android 或 Intel Mac 上用吗？
    a: 不能直接跨平台。Shadowrocket 是针对 Apple 移动生态（iOS / iPadOS）开发的商店应用，部分 Apple Silicon（M 系列芯片）Mac 与 tvOS 支持情况以商店页面说明为准，绝不存在 Windows 版或 Android 版小火箭，网上任何所谓「安卓版小火箭 APK」均属仿冒软件。
  - q: 能不能把机场给的 Clash 链接贴到百度搜到的「在线订阅转换网站」转成小火箭订阅？
    a: 强烈不建议，且存在严重泄密风险。机场订阅 URL 末尾通常携带你的个人身份令牌（Token），将其粘贴至来历不明的第三方在线转换服务，等于把流量使用权与节点明细暴露给未知服务器。Shadowrocket 原生支持多种协议节点链接与常见机场订阅响应格式，应优先直接复制机场面板提供的对应入口。
  - q: 为什么 Shadowrocket 能连通节点、普通网站秒开，但 ChatGPT 或 Claude 却提示地区不可用或风控拦截？
    a: 网络代理连通不等于自动满足 AI 平台访问条件。ChatGPT、Claude、Gemini 等平台会同步核查出口 IP 所属国家地区（例如许多香港节点并不在网页版 AI 支持区域内）、IP 风险评分、浏览器残留 Cookie 以及账号自身注册策略，需区分网络问题与合规条件差异。
  - q: Shadowrocket 一直显示超时或刚连上就断开怎么排查？
    a: 首先检查 iPhone / iPad 的「设置 → 通用 → 日期与时间」是否开启自动设置（时间误差超过 90 秒会导致 VMess 与 TLS 握手失败）；其次检查是否在系统 VPN 设置中同时安装了多个互相冲突的代理或加速器应用；最后更新一次订阅并交叉切换不同地区节点对比测试。
---

# Shadowrocket（小火箭）客户端详解：App Store 授权、竞品横评与订阅导入安全指南

<strong>Shadowrocket</strong>（中文用户俗称「<strong>小火箭</strong>」，官方 App Store 产品 ID 为 `id932747118`）是 Apple 移动端生态（iOS / iPadOS）中装机量与知名度最高的独立付费网络代理客户端之一。与 Windows、Android 和 Linux 拥有大量 GitHub 免费开源客户端不同，苹果系统的沙盒安全机制决定了所有稳定合规的网络代理工具都必须通过官方 App Store 审核与分发。正因如此，围绕「去哪里买」「能不能用共享账号」「和机场套餐是什么关系」「与 Stash / Quantumult X / Surge 5 / Streisand 怎么选」以及「订阅导入与转换安全」的问题，长期以来一直是新手踩坑最密集的重灾区。

在进入具体技术与选型拆解之前，先确立三项绝对底线结论：第一，<strong>软件买断与机场订阅完全分离</strong>——购买 Shadowrocket 只是买了一把空工具，里面没有任何免费节点；第二，<strong>严禁使用陌生共享 Apple ID 登录设备 iCloud</strong>——任何省几美元买共享号或用公开页面账号登录 iCloud 的行为，都在把整台手机的控制权交给未知陌生人；第三，<strong>购买机场前先查 K-Bridge</strong>——务必确认目标品牌及具体套餐支持 Shadowrocket 第三方订阅，避免买完才发现被锁定在品牌专属自研客户端内。

## 一、App Store 独立授权机制与「软件买断 ≠ 机场订阅」铁律

许多刚接触代理工具的苹果手机用户，在搜索引擎或社交平台上常会看到令人困惑的混淆宣传，甚至以为买了某款 20 元的机场套餐就会免费附带小火箭，或者以为花钱买了 App Store 的 Shadowrocket 之后就能直接科学上网。要彻底扫除这种认知盲区，必须从 iOS 系统底层的网络架构说起。

### 1. 苹果系统的 `NEPacketTunnelProvider` 沙盒约束

在 iPhone 和 iPad 上，任何代理工具要想接管设备全局或分流网络流量，都必须调用苹果官方提供的 Network Extension 框架（特别是 `NEPacketTunnelProvider` 隧道扩展接口）。苹果对这一高权限系统接口实施极其严格的开发者签名与 App Store 分发审查：普通未越狱设备无法像 Android 那样随手从网页下载一个 `.apk` 安装包运行，也无法像桌面端那样自行替换底层开源二进制文件。因此，开发者必须承担苹果开发者账号年费、长期适配新版本 iOS 系统 API 变动以及商店上架维护成本，这也是 Shadowrocket 等核心 iOS 工具采用独立商业付费模式的技术与商业背景。

### 2. 两次完全独立的商业交易边界

<table>
  <thead>
    <tr>
      <th>交易对象与项目</th>
      <th>Shadowrocket（客户端软件本身）</th>
      <th>机场网络订阅服务（节点与流量）</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>收费主体与渠道</strong></td>
      <td>软件开发者（通过非中国大陆区 Apple App Store 结算）</td>
      <td>独立第三方网络服务商（如光速云、小明 Cloud 等各自官网面板）</td>
    </tr>
    <tr>
      <td><strong>计费模式</strong></td>
      <td><strong>一次性买断</strong>（参考约 2.99 美元或对应区货币，以商店实时显示为准）</td>
      <td>按月付费、按年付费或一次性按量计费（例如 99 元/年或 25 元/月等）</td>
    </tr>
    <tr>
      <td><strong>交付物是什么</strong></td>
      <td>安装在手机里的本地图形程序，具备配置解析、规则分流、延迟测速与隧道调度能力</td>
      <td>可拉取境外服务器参数与线路资源的订阅链接（或专属客户端登录权益）</td>
    </tr>
    <tr>
      <td><strong>常见诈骗混淆点</strong></td>
      <td>假冒免费版小火箭在应用内弹窗引导充值所谓「VIP 会员」；安卓端出现同名山寨木马包</td>
      <td>部分低价黑产兜售所谓「送小火箭+永久节点」捆绑包，实际交付的是即将掉签的企业证书包或受控共享 ID</td>
    </tr>
  </tbody>
</table>

从上表可以清晰看出：<strong>Shadowrocket 相当于一台高性能咖啡机，机场订阅相当于咖啡豆</strong>。在官方 App Store 买断了正版 Shadowrocket 之后，你的个人 Apple ID 名下就永久拥有了该应用及其后续版本更新的使用权，可以在同一 Apple ID 登录的多台 iPhone、iPad（以及商店页标注支持的 Apple Silicon Mac / tvOS 设备）上重复免费下载。但它本身绝对不会附带任何一条海外节点。如果你还没有兼容的网络服务或服务器配置，仍需要另行评估合法可用的机场或自建配置，同时注意核对官方产品页数字 ID `id932747118`（[App Store 官方页面](https://apps.apple.com/us/app/shadowrocket/id932747118)），杜绝搜索结果中的仿冒高价山寨 App。

## 二、严禁使用共享 Apple ID 登录 iCloud 的安全红线与合规获取路径

由于中国大陆区 App Store 未上架主流网络代理工具，国内用户获取正版 Shadowrocket 时往往卡在「没有外区 Apple ID」这一步。此时，搜索引擎和部分低价店铺充斥着「1 元租号下载小火箭」「免费共享美区账号密码」的诱饵。这是苹果生态中最危险的安全陷阱，必须从系统机制层面理解其危害。

### 1. 混淆「App Store 商店登录」与「设备设置顶部的 iCloud 登录」的致命后果

在 iOS 系统中，Apple ID 可以在两个完全不同的层级登录：一个是系统「设置」最顶部（头像栏），负责同步照片、通讯录、备忘录、钥匙串密码以及最关键的「<strong>查找我的 iPhone（Find My）与激活锁</strong>」；另一个则是打开 App Store 应用后点击右上角头像进入的「媒体与购买项目」。

许多黑产钓鱼账号的套路是：故意提供一个看似正常的共享账号，诱导毫无防备的新手在系统「设置 → 顶部 iCloud」中登录，或者在登录过程中点击了系统弹出的「合并数据 / 开启查找」确认框。一旦账号进入 iCloud 激活锁绑定状态，后台控制者只需点击「远程抹掉并标记为丢失」，你的整台 iPhone 或 iPad 就会瞬间变成一块砖头，屏幕弹出勒索联系方式，即便刷机也无法绕过苹果服务器端的激活锁校验。

哪怕某些共享号表面上叮嘱「仅限 App Store 登录」，依然存在三大隐患：第一，同一时间成百上千人登录同一账号，极易触发苹果风控锁号（需要回答密保或接收原机主短信验证），导致后续 Shadowrocket 发布重要协议更新或 iOS 大版本升级闪退时，你根本无法更新应用（删除重装亦无效）；第二，存在误操作点进双重同步导致个人相册、通讯录或验证码短信暴露给陌生人的隐私风险；第三，部分二手商家售卖的所谓「独享成品号」实际也是用批量脚本注册后重复转卖的灰色账号，随时可能被苹果封号清退。

### 2. 安全、合规的个人获取标准流程

1. <strong>注册并完全掌控自己的外区个人 Apple ID</strong>：通过苹果官方注册流程建立归属于你自己邮箱与手机双重认证的外区个人账号（例如美区、港区、日区等商店页面可见 Shadowrocket 的区域），密保与绑定邮箱 100% 掌握在自己手中。
2. <strong>通过官方礼品卡渠道完成充值买断</strong>：不建议将不明来源的第三方虚拟卡绑定到个人长期主力账号；可以通过苹果官方合作电商渠道购买对应币种的正规 App Store 礼品卡兑换余额，随后在 App Store 内直接完成 Shadowrocket（`id932747118`）的买断购买。
3. <strong>下载时仅切换 App Store「媒体与购买项目」</strong>：手机顶部的 iCloud 始终保持登录你自己的中国大陆区主力账号（确保照片、通讯录、备忘录、Apple Pay 与查找功能安然无恙）；仅在需要下载或更新外区已购应用时，于 App Store 内部退出商店账户并切换你的个人外区号完成操作，更新完毕即可切回，全程不触碰 iCloud 设置。

## 三、iOS 生态五大主流客户端横评：Shadowrocket vs Stash vs Quantumult X vs Surge 5 vs Streisand

在苹果官方商店里，并非只有 Shadowrocket 一款代理工具。根据 `data/clients.json` 完整收录的 iOS 端软件档案，当前最具代表性的五大主力工具以及其余免费/开源备选工具各有截然不同的技术定位与配置逻辑。很多用户在买完软件后才发现「别人分享的教程界面和我不一样」「买完后还要另开内购」，本质上是没有搞清楚这五款软件的边界差异。

### 1. 五大 iOS 代理客户端核心规格对比表

<table>
  <thead>
    <tr>
      <th>客户端名称与官方 ID</th>
      <th>授权与收费机制</th>
      <th>支持配置格式</th>
      <th>核心技术定位与学习曲线</th>
      <th>最适合哪类 Apple 用户</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Shadowrocket（小火箭）</strong><br><code>id932747118</code></td>
      <td>App Store 一次性买断付费（约 2.99 美元档位，以商店为准）</td>
      <td><code>node-uri</code>、<code>clash-yaml</code></td>
      <td>直观易上手；原生偏向节点列表 / Base64 订阅与轻量本地 <code>.conf</code> 分流规则；新协议跟进迅速</td>
      <td><strong>85% 常规用户的首选</strong>——只希望稳定导入机场订阅、切换节点、按默认规则分流且看重性价比的 iPhone / iPad 用户</td>
    </tr>
    <tr>
      <td><strong>Stash</strong><br><code>id1596063349</code></td>
      <td>App Store 一次性买断付费（商店售价相对高于小火箭）</td>
      <td><code>clash-yaml</code>、<code>node-uri</code></td>
      <td>高度贴合 Clash 风格规则、策略组与覆写语法；注意兼容性不等同于 100% 桌面 Mihomo 所有字段，需按版本核对</td>
      <td>桌面端主力使用 <code>Clash Verge Rev</code> / <code>Clash Party</code>，希望手机端直接复用同一套 Clash YAML 逻辑与覆写体验的用户</td>
    </tr>
    <tr>
      <td><strong>Quantumult X（圈 X）</strong><br><code>id1443988620</code></td>
      <td>App Store 一次性买断付费</td>
      <td><code>clash-yaml</code>、<code>node-uri</code></td>
      <td>学习门槛较高；主打精细规则分流、HTTP 请求重写（Rewrite）、脚本扩展、MitM 抓包与自定义 DNS</td>
      <td>有网络调试经验、热衷自定义分流与脚本规则的进阶玩家（<strong>注意审慎审核第三方脚本与 MitM 根证书</strong>）</td>
    </tr>
    <tr>
      <td><strong>Surge 5（Surge iOS）</strong><br><code>id1442620678</code></td>
      <td>App Store 付费购买（含应用内购买高级授权，按地区与版本核对）</td>
      <td><code>node-uri</code> 及自有专业配置体系</td>
      <td>专业级移动端网络诊断工具、精细策略组与模块体系；<strong>购买 iOS 授权不自动获得 Surge Mac 授权</strong></td>
      <td>重度网络工程调试人员、看重实时流量抓包诊断视图与多设备深度管控的极客用户</td>
    </tr>
    <tr>
      <td><strong>Streisand</strong><br><code>id6450534064</code></td>
      <td>开源 / 免费（商店页以官方发布为准）</td>
      <td><code>sing-box-json</code>、<code>node-uri</code></td>
      <td>列举支持 VLESS、VMess、Trojan 及 Hysteria 等多协议；需按当前版本核对 Hysteria 与 Hysteria 2 参数差异</td>
      <td>不想花费外区付费买断成本、使用通用节点 URI 或 sing-box 配置体系的 iOS 用户</td>
    </tr>
  </tbody>
</table>

### 2. 其余收录 iOS / 跨平台备选工具补充边界

除了上述五强之外，`data/clients.json` 档案库中还记录了另外五类 Apple 移动端选择，同样需要注意各自的身份核对与授权变化：

- <strong>SFI（sing-box for iOS）</strong>：sing-box 官方团队推出的 Apple 原生免费图形端（归属 `SFI / SFM / SFT` 命名体系），原生读取 `sing-box JSON` 结构化配置，适合服务端或机场直接提供标准 sing-box 配置的用户。官方特别提示，App Store 的应用名称与分发渠道可能随审核政策调整，下载前务必先从官方文档页（`sing-box.sagernet.org/clients/apple/`）核对当前正版入口，不要仅凭名称盲搜安装。
- <strong>Hiddify / Karing / Clash Mi</strong>：三者均为跨五大系统的开源免费新锐客户端（覆盖 Windows、macOS、Linux、Android 与 iOS/iPadOS）。其中 `Karing` 基于 `sing-box` 内核且支持读取 Clash/sing-box 路由规则，`Clash Mi` 基于 `Mihomo` 内核聚焦跨平台 YAML 配置，`Hiddify` 则结合 `sing-box` 与 `Xray` 支持多种多协议订阅。如果你在全平台都想使用同一个开源免费界面，它们是重要备选，但同样需核实机场对具体格式的支持情况。
- <strong>Potatso 与 OneClick</strong>：`Potatso`（`id1239860606`）早期资料常被描述为轻量旧协议工具，但最新 App Store 资料已显示其兼容 `Mihomo (Clash)` 并列出了月订阅、年订阅或一次性购买的内购选项，已不再是纯粹的免费旧工具；`OneClick`（`id1545555197`）虽定位轻量，但商店内同名山寨应用繁多，必须严格核对数字 ID 与开发者后再操作。

## 四、节点 URI、Base64 与 Clash YAML 订阅格式导入实操及兼容核对

把正版 Shadowrocket 下载到手机后，下一步就是接入机场提供的节点服务。很多用户在此环节最常遇到的报错是「导入失败」「提示无效格式」或者「订阅添加成功但节点列表空白（0 个节点）」。这些现象绝大多数源于<strong>配置格式错位</strong>与<strong>套餐权限不符</strong>。

### 1. 节点 URI 与 Clash YAML 在 Shadowrocket 中的解析差异

依据 `data/formats.json` 的定义，机场面板向外部客户端下发的数据常见为三种格式，Shadowrocket 对它们的接纳逻辑如下：

1. <strong>节点分享链接（URI / Base64 节点列表）</strong>：形如 `vless://...`、`ss://...`、`trojan://...` 或一长串经过 Base64 编码的文本。这类格式只包含服务器地址、端口、加密方式和传输参数，<strong>不包含复杂分流规则</strong>。Shadowrocket 最原生、最稳定的对接形式正是这种通用订阅或专门针对小火箭优化的节点订阅——导入节点后，本地会自动套用 Shadowrocket 当前选中的 `.conf` 默认规则配置（实现国内直连、国外代理）。
2. <strong>Clash YAML 配置文件（`.yaml` / `.yml`）</strong>：包含 `proxies`、`proxy-groups` 与 `rules` 的完整声明式文件。虽然新版 Shadowrocket 逐步增强了对部分 Clash 配置的兼容导入能力，但如果某些机场在服务端强行校验请求头 `User-Agent`，或者 YAML 文件内使用了高度定制的 Mihomo 专有扩展语法（如复杂的 `rule-providers` 嵌套或实验性字段），就可能出现导入后规则丢失或部分节点参数解析异常。因此，如果机场面板同时提供了「Shadowrocket 一键导入 / 通用订阅」与「Clash 订阅」两个按钮，<strong>小火箭用户务必优先选用前者</strong>。
3. <strong>sing-box JSON 配置文件（`.json`）</strong>：专为 `sing-box` 生态设计的模块化格式，<strong>不建议强行导入 Shadowrocket</strong>；若机场只提供 JSON 配置，应选用 `SFI`、`Karing`、`Hiddify` 或 `Streisand`。

### 2. 主流机场品牌对 Shadowrocket 兼容实证（购买前必查）

在打开机场网站准备下单之前，请对照下表（数据严格来源于 `data/compatibility.json` 与 `data/brands.json`）确认你打算购买的套餐是否允许使用 Shadowrocket：

<table>
  <thead>
    <tr>
      <th>代表品牌</th>
      <th>Shadowrocket 第三方订阅状态</th>
      <th>关键套餐限制与事实依据</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>光速云</strong></td>
      <td><strong>服务商资料明确支持</strong></td>
      <td>资料明确列明自研客户端及 Clash、Shadowrocket 第三方订阅，VLESS 协议；覆盖极速版 25 元/月 168GB、轻量版 99 元/年 69GB/月、一次性 147 元 247GB 等全系 7 档记录（商店付费软件需自备外区账号，具体分套餐细则以面板为准）。</td>
    </tr>
    <tr>
      <td><strong>小明 Cloud</strong></td>
      <td><strong>服务商资料明确支持</strong></td>
      <td>资料明确列出支持 Clash、Shadowrocket 第三方订阅，VLESS 协议；记录含月付 5 元 600GB、7.9 元 1500GB、16 元 3000GB 及 365 天 20 元 600GB / 40 元 2000GB。</td>
    </tr>
    <tr>
      <td><strong>快狸</strong></td>
      <td><strong>常规月付不支持；一次性套餐按条件支持</strong></td>
      <td>原始资料明确规定：快狸常规月付/周期套餐（15 元 50GB、22 元 100GB、35 元 250GB 等）仅限自研客户端，<strong>不支持 Shadowrocket</strong>；仅一次性套餐有条件支持 Shadowrocket（且当前清单缺失一次性套餐具体价格表）。</td>
    </tr>
    <tr>
      <td><strong>灵猫网络 / SOGO云 / 闪跃 / 全球云 / 隐形人</strong></td>
      <td><strong>仅限自研客户端（不支持导入）</strong></td>
      <td>上述品牌正文档案均明确采用专属客户端登录、<strong>不提供通用订阅链接</strong>，无法配合 Shadowrocket 使用。</td>
    </tr>
    <tr>
      <td><strong>微风网络 / 一翻云 / 速界 / 暮光加速</strong></td>
      <td><strong>待核实 / 原清单未统一明确</strong></td>
      <td>微风网络、一翻云、暮光加速原始清单均未统一明确 Shadowrocket 兼容名单；速界列有第三方订阅但具体软件待核对。购买前请先在 <a href="/compatibility/">K-Bridge</a> 确认或咨询商家面板。</td>
    </tr>
  </tbody>
</table>

### 3. Shadowrocket 订阅导入四步规范操作

1. <strong>第一步：确认订阅链接纯净度</strong>。从支持第三方订阅的机场用户面板复制订阅 URL，建议先粘贴到手机备忘录检查一眼：确保以 `https://` 或 `http://` 开头，末尾没有误带中文文字、换行符或多余空格。
2. <strong>第二步：在 Shadowrocket 内新建订阅</strong>。点击首页右上角「+」号，在类型（Type）栏选择「Subscribe（订阅）」，将完整链接粘贴至「URL」栏，在「备注（Remarks）」填写易于辨识的机场名称（如光速云），随后点击右上角「完成」或「保存」。若机场面板支持直接点击「一键导入 Shadowrocket」跳转协议拉起应用，也可直接点击并核对弹出列表。
3. <strong>第三步：调整自动更新与全局路由模式</strong>。导入成功后，在首页点击「全局路由（Global Routing）」，日常使用请务必选择「<strong>配置（Config）</strong>」模式（由内置规则区分国内外直连与代理），而非「代理（Proxy / 全局）」模式，避免打开国内电商、银行或视频 App 变慢并白白浪费机场流量。此外，建议进入「设置 → 订阅」开启「打开时更新」或适度手动下拉更新订阅，确保机场节点 IP 调整时能及时同步。
4. <strong>第四步：延迟测试与时间校准</strong>。点击「连通性测试」，确认返回毫秒延迟数值而非全部超时。测试前请顺手核对 iPhone 的「设置 → 通用 → 日期与时间 → 自动设置」处于开启状态，确保系统时钟精准。

## 五、在线订阅转换安全红线与规则配置最佳实践

在早期教程中，很多文章会顺手推荐各种公开的「在线订阅转换网站」，教用户把 Clash 订阅链接贴进去转换成 Shadowrocket 链接，或者加上花哨的规则模板。但在当前网络安全环境下，这种做法已经被列入最高级别的隐私风险红线。

### 1. 为什么「把订阅链接贴进陌生转换站」极其危险？

根据 `data/risk-events.json` 中 `risk-sub-leak` 的风险定性，<strong>机场订阅 URL 属于高敏感访问令牌</strong>。每一条订阅 URL 中包含的 `token=` 或随机路径哈希，就是你的机场账密替代凭证——任何拿到这条完整 URL 的第三方，不需要你的登录密码和邮箱，就能直接向机场服务器拉取你的全套节点 IP、端口与校验密钥，从而盗刷你的套餐流量，甚至因异地多 IP 并发触发机场风控封号。当你将私人订阅链接提交给搜索出来的不明在线订阅转换网页时，对方的后端服务器会在日志中完整记录你的原始订阅 URL，是否存在静默转存或流量盗用完全处于黑盒状态。

### 2. 安全、可审计的分流规则获取与转换替代方案

- <strong>首选机场面板原生提供</strong>：现阶段主流支持第三方客户端的机场（如光速云、小明 Cloud），面板后台本身就已经针对 Shadowrocket、Clash 等主流格式分别做好了标准化下发接口，直接点击面板的「Shadowrocket 订阅」或「一键导入」即可使用，<strong>根本不需要再去第三方网页转换</strong>。
- <strong>分流规则（Config）与节点订阅（Subscribe）分离</strong>：在 Shadowrocket 中，「节点列表」和「分流规则文件（`.conf`）」本来就是相互独立的两个模块。如果你希望增强广告屏蔽、AI 服务（如 ChatGPT / Claude）分流或指定流媒体策略组，只需在底栏「配置（Config）」标签中，使用 Shadowrocket 内置的默认规则模板，或者手动加载 GitHub 上高星标开源纯规则配置文件（纯规则文件里没有任何你的节点 Token）。
- <strong>万一已经贴过不明转换站怎么补救</strong>：立即登录机场官网用户中心，找到「重置订阅链接（Reset Subscription / Token）」按钮并点击确认。旧链接会即刻作废，随后用新生成的订阅链接重新导入 Shadowrocket 即可彻底止损。

## 六、iOS 端常见故障诊断与排查矩阵（连接、DNS、AI 访问边界）

移动端网络环境比桌面电脑更复杂，涉及蜂窝 5G 与 Wi-Fi 无缝切换、系统省电与锁屏休眠机制以及多个 VPN 扩展并存冲突。下表结合 `data/diagnostics.json` 的标准排查路径，梳理了 Shadowrocket 六类最高频疑难杂症的精准应对策略：

<table>
  <thead>
    <tr>
      <th>故障症状</th>
      <th>高概率原因定位</th>
      <th>可逆排查与解决步骤</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>订阅导入提示失败或节点数为 0</strong>（<code>diag-ios-sub</code>）</td>
      <td>机场套餐本身不支持第三方订阅（如快狸常规月付）；URL 首尾有空格；机场订阅域名被当前本地网络 DNS 污染或阻断。</td>
      <td>先在 K-Bridge 核实套餐权限；删掉重写确保链接无空格；尝试切换蜂窝移动网络与家庭 Wi-Fi 对比拉取；或查看机场官网是否发布了备用订阅域名。</td>
    </tr>
    <tr>
      <td><strong>全部节点连通性测试超时</strong>（<code>diag-timeout</code>）</td>
      <td>手机系统时间未自动同步（误差超 90 秒导致 TLS/VMess 失效）；机场套餐流量耗尽或到期；单地区线路临时波动。</td>
      <td>前往 iOS「设置 → 通用 → 日期与时间」开启「自动设置」；登录机场面板核实剩余流量与有效期；跨地区切换香港、新加坡、日本、美国节点交叉验证。</td>
    </tr>
    <tr>
      <td><strong>连接开关刚打开就自动弹回关闭</strong></td>
      <td>手机中同时安装了多个代理软件、企业 VPN、去广告 DNS 工具或校园网认证软件，iOS 同一时刻仅允许激活一个个人 VPN 扩展。</td>
      <td>打开 iOS「设置 → 通用 → VPN 与设备管理 → VPN」，删除或关闭其他多余的 VPN 配置项；仅保留 Shadowrocket 的配置并重新授权开启。</td>
    </tr>
    <tr>
      <td><strong>能连上节点但 Safari 打不开网页，或国内 App 卡死</strong>（<code>diag-dns</code>）</td>
      <td>全球路由误选为「代理（Proxy）」而非「配置（Config）」；或手机中额外开启了冲突的私人 DNS / 浏览器安全 DNS，与小火箭本地 DNS 劫持冲突。</td>
      <td>将首页「全局路由」切回「配置（Config）」；检查 iOS「设置 → VPN 与设备管理 → DNS」是否挂载了第三方加密 DNS 描述文件，暂改为自动后对比排查。</td>
    </tr>
    <tr>
      <td><strong>锁屏几分钟或从 Wi-Fi 切换到 5G 后断网</strong></td>
      <td>底层 TCP/UDP 长连接在网络切换瞬间未及时重建（尤其 Hysteria 2 等 UDP 协议在部分移动基站上表现更明显）。</td>
      <td>在 Shadowrocket 中进入「设置 → 按需连接（On Demand）」按需配置网络切换重连；或在地下室、高铁等弱网蜂窝环境下优先选择 VLESS / Trojan 节点。</td>
    </tr>
    <tr>
      <td><strong>普通网站流畅，但 ChatGPT / Claude / Gemini 提示不可用</strong>（<code>diag-ai-block</code>）</td>
      <td>出口 IP 位于平台不支持区域（例如香港节点常不可直接访问网页版 AI）；IP 风控分值较高；或浏览器残留旧地区会话 Cookie。</td>
      <td>在节点列表切换至美国、日本、新加坡或台湾等非香港节点测试；使用 Safari 无痕模式清除旧会话后重新核验；区分网络连通与账号自身合规资格限制。</td>
    </tr>
  </tbody>
</table>

## 七、Shadowrocket 配置模块进阶、TCO 精算与多苹果设备协同

对于已经完成软件买断和基础订阅导入的 Apple 用户来说，要想让 Shadowrocket 在日常通勤、跨境流媒体、AI 办公以及家庭局域网环境中做到「省电、不掉线、不撞墙、不超预算」，还需要掌握 `.conf` 分流规则模块原理、全生命周期持有成本核算，以及跨 iPhone / iPad / Mac / Apple TV 协同细节。

### 1. 读懂 Shadowrocket 本地 `.conf` 配置文件的五大核心区块

很多用户打开小火箭底部「配置（Config）」页面时会看到一个 `default.conf` 或第三方规则文件，点击编辑后满屏英文指令让人望而生畏。其实它的结构比桌面 Clash YAML 更直观，主要围绕五大核心区块运转：

<table>
  <thead>
    <tr>
      <th>配置段落标识</th>
      <th>核心控制职责</th>
      <th>新手日常安全注意事项</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>[General]</code></td>
      <td>定义底层开关，包括 <code>bypass-system</code>、<code>skip-proxy</code>（绕过代理的局域网 IP 段与特定域名）、<code>dns-server</code> 与 IPv6 开关。</td>
      <td>确保保留 <code>192.168.0.0/16</code>、<code>10.0.0.0/8</code>、<code>172.16.0.0/12</code> 及苹果 Captive Portal 探测域名在绕过列表内，否则连酒店/高铁/机场免费 Wi-Fi 时无法弹出认证登录页。</td>
    </tr>
    <tr>
      <td><code>[Rule]</code></td>
      <td>自上而下逐行匹配域名、IP-CIDR 与 GeoIP 规则，最后以兜底规则收尾（常见 <code>FINAL,PROXY</code> 或 <code>FINAL,DIRECT</code>）。</td>
      <td>国内主流软件直连（<code>DIRECT</code>）、常见境外服务走代理（<code>PROXY</code>）、广告域名阻断（<code>REJECT</code>）；不建议随意修改兜底策略顺序，以免造成国外冷门网站打不开。</td>
    </tr>
    <tr>
      <td><code>[Host]</code></td>
      <td>本地静态域名解析映射，可将特定域名直接绑定至固定 IP 或本地地址。</td>
      <td>无明确调试需求时保持空白或仅用官方默认项，错误的静态 Host 记录会导致网站证书校验失败。</td>
    </tr>
    <tr>
      <td><code>[URL Rewrite]</code></td>
      <td>对 HTTP 请求路径进行重定向或响应拦截修改（常用于网页跳转优化）。</td>
      <td>仅使用完全开源且自己看得懂的规则条目，绝不引入陌生加密或不明作者的重写脚本。</td>
    </tr>
    <tr>
      <td><code>[MITM]</code></td>
      <td>安装本地自签名 CA 根证书对特定域名 HTTPS 流量解密，配合 URL 重写使用。</td>
      <td><strong>最高风险警示</strong>：启用 MITM 根证书意味着应用具备解密指定域名明文流量的权限，<strong>普通订阅用户应始终保持 MITM 处于关闭状态</strong>，更绝不要对银行、支付、Apple ID 或邮箱域名开启解密。</td>
    </tr>
  </tbody>
</table>

### 2. Apple 移动生态全周期持有成本（TCO）与性价比算账

很多刚入坑的苹果用户习惯盯着「小火箭要花大约 20 多块钱买断」纠结半天，甚至因此去冒险买 1 元共享号，却忽略了把「软件成本 + 机场年度套餐成本」放在一年或两年周期里统筹计算。依据 `data/plans.json` 与 `data/brands.json` 的真实价格体系，我们可以算一笔明白账：

1. <strong>主用办公与高频日常组合（光速云年付 + Shadowrocket 买断）</strong>。以<strong>光速云</strong>轻量版为例，年付价格为 99 元/年（每月 69GB 流量，折合 8.25 元/月）；加上外区 App Store 一次性买断 Shadowrocket（按约 2.99 美元折合人民币约 21–22 元计算），<strong>第一年软件与服务总支出约 120 元出头，合每月 10 元左右</strong>；到了第二年由于软件早已买断且随个人 Apple ID 永久更新，软件边际成本降为 0 元，每年仅需承担机场套餐续费。对比去淘宝买来历不明随时锁机的共享号，省心程度与资产安全性完全不在一个量级。
2. <strong>低频备用与出差应急组合（光速云一次性包 + 零成本开源端对比）</strong>。如果你平时几乎不怎么用手机翻墙，只是偶尔查阅海外文献或旅游应急，选择<strong>光速云致敬斯诺克 147 永久套餐</strong>（147 元一次性付费 247GB 总额，产品原文称不过期；注意「不过期」指流量不按月清零，而非无限流量或永久运营担保）时，如果预算极其敏感，可以先用商店开源免费的 <code>Streisand</code>（`id6450534064`）或官方 <code>SFI</code> 验证体验，确认长期高频使用后再决定是否花 2.99 美元升级买断 Shadowrocket。
3. <strong>避开软件授权与平台不匹配造成的沉没成本</strong>。部分用户看到网上推荐高端工具，直接在 iOS 上买断并开通了 <code>Surge 5</code> 的高阶内购，后来买了一台 MacBook Air 又以为能直接免费用桌面端，结果发现官网明文规定 <code>Surge Mac</code> 需独立购买而非商店通用授权。因此，如果你在 Mac 桌面端主力使用的是开源免费的 <code>Clash Verge Rev</code>，手机端完全没必要强求昂贵的同品牌套件，<code>Shadowrocket</code> 或界面规则最接近 Clash 生态的 <code>Stash</code>（`id1596063349`）往往是总拥有成本最合理的搭配。

### 3. 跨 Apple 设备协同要点（iPhone / iPad / Apple Silicon Mac / Apple TV）

在现代多设备苹果全家桶环境下，如何既安全又高效地让所有苹果终端联动起来？记住以下四条实操原则：

- <strong>同一外区个人 Apple ID 跨端免重复购买</strong>：你在 iPhone 上买断正版 Shadowrocket 后，只要在自己的 iPad 上同样于 App Store（非 iCloud）登录同一个外区个人账号，在「已购项目」中即可免费直接下载，无需二次付费；商店页面明确标注兼容的部分 Apple Silicon（M 系列芯片）Mac 与 Apple TV（tvOS）设备亦遵循同样的商店授权归属（具体可用设备列表以实时商店页显示为准）。
- <strong>慎重对待 iCloud 配置同步冲突</strong>：Shadowrocket 支持在本地与 iCloud 间同步配置与节点记录，但前提是你设备的系统顶部 iCloud 登录的是你自己长期稳定的主力个人账号；如果你曾在不同设备间切换过不同苹果账号，切忌开启混合同步，建议在重要修改前手动将 `.conf` 文件导出保存至「文件（Files）」App 本地目录备份。
- <strong>Apple Silicon Mac 用户的桌面端替代建议</strong>：虽然部分 M 系列 Mac 理论上能从外区商店运行 iPad 版 Shadowrocket，但在桌面键鼠操作、终端 CLI 环境变量注入、浏览器插件协同与精细化 TUN 虚拟网卡接管方面，原生桌面端 [Clash Verge Rev](/clients/clash-verge-rev/) 或 [v2rayN](/clients/v2rayn/) 的体验远胜过移动端兼容套壳界面，且完全开源免费。
- <strong>同时在线设备数与并发 IP 核查</strong>：当你同时在 iPhone（5G 蜂窝网络）、iPad（家里 Wi-Fi）以及桌面电脑上挂着同一家机场的订阅链接时，它们在外网出口会呈现多个不同终端与 IP。购买机场时务必查阅品牌档案的并发限制（例如资料库中部分品牌标注「不限设备安装」，但对同时在线终端或 IP 数另有细则要求），避免因全家桶同时在线触发风控限流。

### 4. 按需连接（On Demand）、续航控制与公共 Wi-Fi 认证门户逃生实战

移动端代理与桌面端最大的区别在于「网络环境时刻在变」以及「电池续航敏感」。善用 Shadowrocket 内置的按需连接与系统绕过机制，可以大幅减少日常手动开关隧道的繁琐操作：

1. <strong>利用「按需连接（On Demand）」实现自动化场景切换</strong>。如果你家里的路由器已经部署了 OpenWrt 透明代理（例如 OpenClash 或 Nikki），回家连上家庭 Wi-Fi 时如果手机再开着 Shadowrocket，就会出现流量被手机和路由器转发两次的冗余与延迟飙升问题。此时可在 Shadowrocket「设置 → 按需连接」中，将家里 Wi-Fi 名称（SSID）加入排除/断开规则（遇到该 Wi-Fi 时自动休眠断开），而一旦走出家门切换至蜂窝网络或未知 Wi-Fi 时自动拉起连接，既省电又零人工干预。
2. <strong>外出连酒店、高铁或机场免费 Wi-Fi 无法弹出认证页面怎么办</strong>。公共 Wi-Fi 通常依靠拦截 HTTP 明文请求重定向至登录认证门户（Captive Portal）。如果在连接这类 Wi-Fi 之前 Shadowrocket 已经处于开启状态，苹果的认证探测请求可能会被代理隧道或自定义 DNS 规则截胡，导致网页认证框死活弹不出来、整台手机一直处于无网假死状态。标准逃生步骤是：先手动关闭 Shadowrocket 主开关 → 在 Wi-Fi 列表忽略重连或打开 Safari 访问一个常规直连页触发认证弹窗 → 完成验证码登录后再重新打开 Shadowrocket，并核对当前使用的 <code>.conf</code> 配置中是否保留了标准局域网与认证门户绕过规则。
3. <strong>移动续航与后台保活平衡</strong>。iOS 系统在锁屏后会自动收紧后台进程的网络唤醒频率。Shadowrocket 依托系统的 <code>NEPacketTunnelProvider</code> 原生通道，在配置合理分流规则（国内流量直连不进隧道）且未乱开无意义日志抓包的情况下，日常耗电增幅极低；如果你发现小火箭异常耗电或手机发烫，通常是因为开启了「全局代理（Proxy）」模式把国内高清视频和网盘下载流量全部拉进了加密隧道，或者在后台误开启了全局抓包与 MITM 解密调试开关，检查关闭后即可立刻恢复正常续航。同时建议在 iPhone「设置 → 通用 → 后台 App 刷新」中保持正常系统默认状态，无需安装来历不明的所谓「永不掉线保活描述文件」，避免额外引入系统级配置安全隐患。
4. <strong>旧设备与跨系统版本升级注意事项</strong>。当苹果推送 iOS 重大系统版本升级后，正版 App Store 购买的 Shadowrocket 会通过官方商店同步推送适配补丁；而过去通过企业证书侧载、第三方签名的盗版安装包不仅会在升级后直接闪退无法打开，还可能丢失所有本地节点记录与自定义规则。坚持个人外区账号正版买断，是保障跨代换机与系统升级平滑过渡的唯一可靠方式。

## 八、购买与配置前自检清单及延伸导航

在决定购买外区商店软件或下单机场套餐前，建议花 60 秒逐项核对以下六条自检清单，能够规避 95% 以上的金钱损失与安全隐患：

1. <strong>个人外区 Apple ID 就绪</strong>：已拥有完全受自己控制的个人外区 Apple ID，且绝不将其登录进陌生人的设备或借用公开共享账号登录 iCloud。
2. <strong>正版 ID 双重核对</strong>：确认 App Store 中点击购买的是开发者原版 Shadowrocket（`id932747118`），理解其费用仅归软件作者，不含任何机场节点。
3. <strong>套餐兼容性提前确认</strong>：在 [K-Bridge 兼容性中心](/compatibility/) 确认目标机场明确开放 Shadowrocket 第三方订阅（如光速云、小明 Cloud），避开仅限自研客户端的套餐档位（如快狸常规月付）。
4. <strong>协议与格式匹配</strong>：尽量从机场面板直接复制「Shadowrocket 订阅」或通用节点 URI，不将私人订阅贴给第三方在线转换站。
5. <strong>系统设置基线正常</strong>：手机系统开启自动校准时间，且无其他冲突的 VPN 描述文件同时抢占隧道权限。
6. <strong>并发设备数评估</strong>：若你同时在 iPhone、iPad 与桌面电脑（如搭配 [Clash Verge Rev](/clients/clash-verge-rev/)）上使用同一机场账号，需提前在品牌页面确认套餐允许的同时在线设备数或 IP 数限制（注意「不限安装设备数」并不等同于「不限同时在线终端数」）。

### 相关指南与排错资源

- [iOS / iPadOS 平台代理完全指南](/platforms/ios/) — 深入了解 Apple 系统沙盒机制与外区应用维护要点。
- [28 份全平台客户端档案目录](/clients/) — 检索比对 Stash、Quantumult X、Surge 5、Streisand 与跨平台开源端。
- [K-Format 订阅格式与协议图鉴](/formats/) — 搞懂节点 URI、Clash YAML 与 sing-box JSON 的本质区别。
- [K-Diagnostics 全平台故障诊断中心](/diagnostics/) — 按症状排查订阅超时、DNS 异常与 AI 地区风控提示。
