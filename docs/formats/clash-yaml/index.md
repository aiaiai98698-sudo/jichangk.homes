---
title: Clash YAML 配置格式与 Mihomo 订阅详解｜机场跨 JichangK
shortTitle: Clash YAML
description: 深入解析 Clash YAML (.yaml) 配置文件的核心结构（mixed-port / dns Fake-IP 与 Redir-Host / proxies / proxy-groups / rules 与 rule-providers）、原版 Clash 与 Mihomo (Clash.Meta) 内核的兼容断代，以及导入报错排查顺序。
schemaType: TechArticle
sectionTag: K-Format · 配置格式专题
dataStatusLabel: 原创技术原理详解
datePublished: '2026-12-10'
dateModified: '2026-12-10'
faqs:
  - q: "为什么同一份 Clash YAML 订阅在新版 Clash Verge Rev 能打开，在老旧客户端却报错？"
    a: "现代机场在 Clash YAML 中普遍使用 VLESS、XTLS-Reality、Hysteria 2、dialer-proxy 或新版 rule-providers 语法，这些字段仅受活跃维护的 Mihomo（原 Clash.Meta）内核支持；早已停止更新的老旧 Clash 原版内核无法识别这些类型关键字，解析时会直接抛出 unsupported proxy type 或字段错误。"
  - q: "Clash YAML 里的 proxies、proxy-groups 和 rules 分别起什么作用？"
    a: "proxies 存放真实的机场节点连接参数（协议、域名、端口、密码或 UUID）；proxy-groups 将这些节点按地区、自动测速（url-test）、故障转移（fallback）或手动切换（select）编排成策略组；rules 与 rule-providers 则根据域名、IP 段或进程名，决定每一条流量应该直连（DIRECT）、拦截（REJECT）还是送入某个策略组。"
  - q: "Clash DNS 配置里的 Fake-IP 和 Redir-Host 模式有什么本质区别？普通用户选哪个？"
    a: "Redir-Host 会真实向远程 DNS 服务器查询目标域名对应的 IP 地址后再进行规则匹配；而 Fake-IP 拦截 DNS 请求并立即向系统返回一个 198.18.0.1/16 保留网段的虚假 IP，将域名记录在本地映射表中延后到实际连接阶段再交由境外节点解析。桌面和手机单机场景选 Fake-IP 响应更快且彻底杜绝本地 DNS 泄漏；但在路由器透明代理或配合特殊内网软件时，需注意配置 fake-ip-filter 或根据兼容需要切换 Redir-Host。"
  - q: "为什么只写了一行错误的缩进或 Tab 空格，整份 Clash YAML 配置文件就直接加载失败？"
    a: "YAML 是一种高度依赖空格缩进表示层级关系的标记语言，规范严禁使用 Tab 制表符作为缩进，且冒号后面必须跟随至少一个半角空格。手动修改节点或添加规则时，如果混入了 Tab 键、中文全角冒号或中文引号，YAML 解析器会直接拒绝启动内核。"
  - q: "策略组里的 url-test（自动选择）和 fallback（故障转移）有什么区别？"
    a: "url-test 会定时向所有组内节点发送探测请求，并在延迟波动超过 tolerance 容差值时自动切换到当前延迟最低的节点，因此节点会频繁跳动；fallback 同样定时检测连通性，但只要排序第一的主节点依然可用，就会始终锁定该节点不切换，直到主节点彻底超时才顺延至第二节点。需要固定出口 IP 的 AI 或网银场景更适合 select 手动选择或 fallback，而非 url-test。"
  - q: "分流规则中的 IP-CIDR 后面为什么要经常加上 no-resolve 参数？"
    a: "当客户端收到一条基于域名的访问请求，在规则列表中从上往下匹配时，如果先遇到一条不带 no-resolve 的 IP-CIDR 规则，内核就必须立刻发起 DNS 解析以查明这个域名对应的真实 IP，这可能触发不必要的本地 DNS 污染或额外耗时；加上 no-resolve 后，只有当请求本身就是纯 IP 访问或之前已经完成解析时才会匹配该条规则，从而保护域名直达远程解析流程。"
  - q: "哪些客户端支持原生 Clash YAML 格式？Stash 和 Karing 也能百分百通用所有 Mihomo 配置吗？"
    a: "在机场跨 28 款客户端档案中，Clash Verge Rev、FlClash、Clash Nyanpasu、Clash Mi、Clash Party、Clash Meta for Android、OpenClash、Nikki 与 Potatso 等基于 Mihomo 生态的工具原生读取 Clash YAML。而 Stash 属于自研引擎兼容 Clash 规则，Karing 与 PassWall2、HomeProxy 等则通过前端转译支持 Clash YAML，遇到高级 Mihomo 专属语法时仍需分别核对文档。"
  - q: "机场订阅自带的 rule-providers 远程规则集下载失败，会导致整个订阅无法连接吗？"
    a: "会。如果机场下发的 Clash YAML 依赖远程托管在 GitHub 或外部 CDN 的 rule-providers 文件，而你本地网络当时处于直连阻断状态又没有预先缓存这些规则集文件，Mihomo 内核首次初始化拉取超时就会导致整个配置文件加载中断。排障时可检查规则集 URL 是否可直连，或通过可用代理完成首次同步缓存。"
  - q: "可以在购买前仅凭「支持 Clash 订阅」就确定所有套餐都能导出 YAML 吗？"
    a: "不能。能否导出 Clash YAML 首先取决于机场的具体套餐权限，例如快狸常规月付套餐要求必须使用自研客户端，Clash 订阅仅限一次性套餐；而隐形人、灵猫网络、闪跃、全球云与 SOGO云在正文档案中明确仅限专属客户端登录而不提供订阅链接。务必先在 K-Bridge 兼容性中心核对具体套餐状态。"
---

# Clash YAML（Mihomo）配置文件格式深度详解

<strong>Clash YAML</strong> 是目前中文跨境代理生态中使用范围最广、表达能力最完善的声明式订阅配置标准。当你从支持第三方订阅的机场（例如 <a href="/brands/guangsuyun/">光速云</a> 或 <a href="/brands/xiaoming-cloud/">小明 Cloud</a>）获取 Clash 订阅链接，并在 <a href="/clients/clash-verge-rev/">Clash Verge Rev</a>、FlClash、Clash Party 或 <a href="/clients/openclash/">OpenClash</a> 中点击更新时，客户端通过 HTTPS 接口拉取回来的，正是一份以 <code>.yaml</code> 或 <code>.yml</code> 结尾的纯文本配置文件。

与只存放节点地址、完全不含分流指令的节点 URI（<code>vless://</code> / <code>ss://</code>）相比，一份完整的 Clash YAML 把<strong>本地监听端口、防污染 DNS 引擎、所有机场节点参数、多维策略编组、精细化分流规则以及远程规则集</strong>全部整合在同一个树状结构文件中。然而，自原版 Clash 项目停止维护、社区全面迁移至 <strong>Mihomo（原 Clash.Meta）</strong> 内核之后，大量机场下发的配置已经启用了全新协议与现代语法。如果用户不了解 YAML 内部各个区块的分工与内核代际断层，一旦出现导入报错、DNS 失效或局部软件不走代理，就很难准确定位问题所在。

---

## 一、Clash YAML 生态客户端与内核适配边界

在动手阅读或修改配置文件之前，必须先明确「谁在读取这份文件」。在机场跨收录的 <a href="/clients/">28 款客户端档案</a> 与 <a href="/formats/">K-Format 体系</a> 中，围绕 Clash YAML 形成了三类不同兼容深度的软件阵营：

| 适配等级 | 代表客户端软件 | 覆盖操作系统 | 底层执行机制与 YAML 兼容边界 |
|---|---|---|---|
| <strong>原生 Mihomo 内核阵营</strong> | Clash Verge Rev、FlClash、Clash Mi、Clash Party（原 Mihomo Party）、Clash Meta for Android、OpenClash（切换 Meta 内核后）、Nikki、Potatso | Windows、macOS、Linux、Android、iOS、OpenWrt | 直接将机场下发的 Clash YAML 交给内置 Mihomo 二进制核心解析。完整支持 VLESS、Reality、Hysteria 2、<code>mrs</code> 二进制规则集与 <code>dialer-proxy</code> 等现代特性。 |
| <strong>独立引擎兼容阵营</strong> | Stash、Surge Mac、Quantumult X | iOS / iPadOS、macOS | Stash 自研引擎深度适配 Clash 风格规则与策略组，但并非直接运行开源 Mihomo 代码，部分 Mihomo 独有新字段或覆写脚本不可默认 100% 通用；Quantumult X 仅在特定导入/转换场景下读取节点或片段。 |
| <strong>跨生态转译阵营</strong> | Karing、v2rayN、v2rayNG、NekoBox（已归档）、PassWall2、HomeProxy、sing-box for macOS、v2rayA | 全平台桌面、移动与 OpenWrt | 底层核心为 sing-box 或 Xray-core，读取 Clash YAML 时依赖图形外壳先将其转换为 JSON 配置或提取节点。常规节点与基础规则通常正常，遇到复杂 Mihomo 高级特性时易被忽略或转译失败。 |

此外，在购买任何服务前，务必记住 <a href="/compatibility/">K-Bridge 兼容性中心</a> 的第一条铁律：<strong>支持 Clash 协议栈不代表具体套餐一定下发 Clash YAML</strong>。例如 <a href="/brands/kuaili/">快狸</a> 虽然采用 VLESS 协议，但其常规月付及周期套餐限制使用自研客户端，Clash 与 Shadowrocket 第三方订阅仅限一次性套餐开放；而 <a href="/brands/sogoyun/">SOGO云</a>、<a href="/brands/globalcloud/">全球云</a>、<a href="/brands/invisible/">隐形人</a>、<a href="/brands/civetnet/">灵猫网络</a>、<a href="/brands/flashleap/">闪跃</a> 在正文档案中明确仅限专属客户端登录，根本不提供订阅 URL。

---

## 二、标准 Clash YAML 全局骨架：六大核心区块全景

一份典型的现代 Mihomo Clash YAML 配置文件，从上到下通常包含六大顶层键（Top-level Keys）。下面展示一份脱敏的教学级极简结构骨架，用以说明各个顶层区块的排布顺序与数据流向（以下域名、IP 与密钥均为教学占位示例，切勿直接用于生产连接）：

```yaml
mixed-port: 7890
allow-lan: false
mode: rule
log-level: info
ipv6: false
unified-delay: true
tcp-concurrent: true
find-process-mode: strict

dns:
  enable: true
  listen: 0.0.0.0:1053
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query

proxies:
  - name: "示例-香港-SS"
    type: ss
    server: hk.example.com
    port: 443
    cipher: aes-128-gcm
    password: "example-password"

proxy-groups:
  - name: "节点选择"
    type: select
    proxies:
      - "自动选择"
      - "示例-香港-SS"
  - name: "自动选择"
    type: url-test
    url: http://www.gstatic.com/generate_204
    interval: 300
    tolerance: 50
    proxies:
      - "示例-香港-SS"

rule-providers:
  reject_domain:
    type: http
    behavior: domain
    url: "https://example.com/rules/reject.yaml"
    path: ./ruleset/reject.yaml
    interval: 86400

rules:
  - RULE-SET,reject_domain,REJECT
  - GEOIP,CN,DIRECT
  - MATCH,节点选择
```

---

## 三、基础运行参数深度拆解（端口、模式与并发优化）

配置最顶部的全局参数决定了客户端如何在你的操作系统上开出本地监听入口，以及内核处理连接的基础行为：

| 配置字段 | 常见取值 | 工程作用与底层原理 | 实战调整建议与避坑要点 |
|---|---|---|---|
| <code>mixed-port</code> | <code>7890</code> | 同时在同一个本地端口上监听 HTTP 与 SOCKS5 两种代理协议，替代了早年分开配置 <code>port: 7890</code> 与 <code>socks-port: 7891</code> 的繁琐写法。 | 绝大多数现代桌面客户端由图形界面接管该端口；若同时运行多个代理软件引发端口冲突（如报错 <code>address already in use</code>），可改为 <code>7897</code> 等未占用端口。 |
| <code>allow-lan</code> | <code>false</code> / <code>true</code> | 控制是否允许局域网内其他设备（如同一 Wi-Fi 下的手机或 Switch 游戏机）通过你的电脑内网 IP + <code>7890</code> 端口共享代理。 | 在公司、咖啡馆或校园网等公共 Wi-Fi 下务必保持 <code>false</code>，防止他人扫描端口蹭用你的机场流量；仅在家庭可信局域网调试其他设备时临时开启。 |
| <code>mode</code> | <code>rule</code> / <code>global</code> / <code>direct</code> | 决定流量转发总模式：<code>rule</code> 按分流规则自动分拣；<code>global</code> 将除本地保留网段外的所有流量强行推入 GLOBAL 组；<code>direct</code> 全走本地直连。 | 长期保持 <code>rule</code>。不少用户抱怨「开着 Clash 访问国内网站变慢或微信图片转圈」，排查后发现正是误点成了 <code>global</code>（全局模式）。 |
| <code>unified-delay</code> | <code>true</code> / <code>false</code> | 开启后，客户端测速计算延迟时会去除额外握手干扰，更接近真实首次传输 RTT（往返延迟），避免传统测速方法带来的虚高或虚低。 | Mihomo 生态推荐设为 <code>true</code>，确保 <code>url-test</code> 自动测速组对不同协议节点之间的对比口径更公平。 |
| <code>tcp-concurrent</code> | <code>true</code> / <code>false</code> | 开启后，当域名同时解析出多个 IP（例如 IPv4 与 IPv6 或多组 CDN IP），内核会并发向所有 IP 发起 TCP 握手并取最先响应者（类似 Happy Eyeballs）。 | 建议设为 <code>true</code>，可显著缓解境外部分节点单 IP 偶发丢包时的网页首屏卡顿。 |
| <code>ipv6</code> | <code>false</code> / <code>true</code> | 控制内核自身是否处理与分配 IPv6 流量及解析 AAAA 记录。 | 如果你的机场节点本身未部署完整 IPv6 出站链路，或本地校园网/宽带 IPv6 路由不稳定，保持 <code>false</code> 往往能大幅减少网页转圈超时。 |
| <code>find-process-mode</code> | <code>strict</code> / <code>off</code> | 允许内核根据本地网络连接反查发起请求的进程名（用于匹配 <code>PROCESS-NAME</code> 规则）。 | 桌面端可保持 <code>strict</code>；在 OpenWrt 路由器透明代理环境下必须设为 <code>off</code>，因为路由器无法读取局域网下属手机电脑的进程名称，强开只会白白消耗 CPU。 |

---

## 四、DNS 模块核心原理：Fake-IP 与 Redir-Host 终极对比

在所有 Clash YAML 字段中，<code>dns</code> 区块是新手最看不懂、同时也是引发「节点延迟正常却打不开网页」「国内网站解析到境外 CDN 变慢」「退出软件后系统上不了网」等故障的头号元凶。理解清楚 <strong>Fake-IP</strong> 与 <strong>Redir-Host</strong> 两种工作模式，是彻底掌控 Clash 配置的分水岭。

### 1. 为什么代理工具必须自己接管 DNS？

在普通上网时，浏览器输入一个域名后，操作系统会先向宽带运营商（电信/联通/移动）的 53 端口明文发送 DNS 请求询问「这个域名对应的 IP 是多少」。对于大量境外网站，普通明文 DNS 请求要么遭到污染返回一个错误的假 IP，要么因为国内本地解析返回了一个离你物理很近、但离境外代理节点很远的 CDN 节点 IP，导致代理线路绕远路。因此，Clash 内核必须自己内置一个防污染 DNS 模块，把加密的 DoH（DNS over HTTPS）或 DoT 分流到国内外不同 DNS 服务器，或延迟到境外节点再去解析。

### 2. Redir-Host vs Fake-IP：两种截然不同的工作流水线

| 对比维度 | Redir-Host 模式 | Fake-IP 模式（Mihomo 现代默认主流） |
|---|---|---|
| <strong>返回给操作系统的 IP</strong> | 真实解析出的公网 IP 地址（例如 <code>104.16.x.x</code>）。 | 来自保留网段 <code>198.18.0.1/16</code> 的虚拟假 IP（例如 <code>198.18.0.42</code>）。 |
| <strong>连接建立时序</strong> | 浏览器发请求 → Clash 必须等待远程 DNS 查询返回真实 IP → 拿到真实 IP 后去匹配 <code>GEOIP</code> / <code>IP-CIDR</code> 规则 → 再向节点发起连接。 | 浏览器发请求 → Clash <strong>0 毫秒立即返回假 IP</strong> 并在内存建立「假 IP ↔ 域名」映射 → 浏览器立刻发包 → Clash 按映射里的域名走节点，真实 DNS 交给境外节点在落地端完成。 |
| <strong>响应延迟表现</strong> | 在处理未命中的复杂域名规则时，需要等待一轮本地或远程 DNS 解析耗时，首包略慢。 | 几乎消除本地 DNS 查询等待延迟，且从源头上杜绝了境外域名的本地 DNS 泄漏（Remote DNS Resolution）。 |
| <strong>与软件/局域网兼容性</strong> | 极其兼容：系统拿到的都是真实 IP，任何依赖真实 IP 判断的脚本、网游或内网穿透软件都感知不到异常。 | 若局域网设备缓存了 <code>198.18.x.x</code> 假 IP，一旦关闭 Clash 或重启路由器，在 DNS 缓存过期前系统会向无路由的假 IP 发包导致暂时断网；部分游戏登录器或公司 VPN 客户端不认假 IP。 |
| <strong>核心避坑配置项</strong> | 必须配合精准的 <code>nameserver-policy</code> 与 <code>fallback-filter</code>，防止境外域名被国内 DNS 污染或误判。 | 必须维护完善的 <code>fake-ip-filter</code> 白名单列表（放行局域网域名、STUN 打洞、微信/NTP 对时域名以及公司内网后缀），使其跳过假 IP 返回真实地址。 |

### 3. Mihomo DNS 分流关键字段解析

一份设计合理的 Mihomo <code>dns</code> 配置，绝不是简单把 <code>nameserver</code> 填满境外 DoH 就完事了，还需要理清四个核心子字段的职责分工：

- <strong><code>default-nameserver</code></strong>：必须填写纯 IP 地址（例如 <code>223.5.5.5</code>、<code>119.29.29.29</code>），绝对不能填域名。它的唯一使命是帮内核把 <code>nameserver</code> 里写的加密 DNS 域名（如 <code>dns.alidns.com</code>）先解析成 IP，避免出现「先有鸡还是先有蛋」的解析死循环。
- <strong><code>nameserver</code></strong>：常规使用的国内快速 DoH/DoT 解析组（如阿里 DoH、腾讯 DNSPod DoH）。负责快速响应国内常规网站，确保淘宝、B站、微信拿到离你宽带最近的国内 CDN IP。
- <strong><code>fallback</code> 与 <code>fallback-filter</code></strong>：在 <code>redir-host</code> 模式下配合 <code>nameserver</code> 使用，当 <code>nameserver</code> 解析出的 IP 不属于中国大陆（<code>geoip: true</code>）或落在污染名单中时，采纳 <code>fallback</code>（境外加密 DNS 如 <code>https://dns.cloudflare.com/dns-query</code>）的结果。
- <strong><code>nameserver-policy</code></strong>：Mihomo 强烈推荐的精确分流写法，支持按 <code>geosite:cn</code> 或具体域名后缀直接指定某类域名固定走国内 DNS 或境外 DNS，从架构上避免国内域名误跑境外解析、境外域名误跑国内解析的串味现象。

另外需特别留意<strong>与浏览器自带安全 DNS（DoH）的冲突</strong>：在 <a href="/diagnostics/">规则式故障诊断</a> 的常见案例中，如果用户在 Chrome 或 Edge 浏览器里手动开启了自定义 DoH，浏览器就会绕过操作系统的默认 DNS，直接向浏览器内置的 DNS 服务器发包，导致 Clash 的 Fake-IP 机制完全拦截不到域名请求，最终出现「节点连通但网页打不开」的怪象。排障时关闭浏览器内单独开启的 DoH 即可立即恢复。

---

## 五、节点定义（`proxies`）常见协议字段剖析

<code>proxies</code> 是一个列表，每一行以 <code>- name:</code> 开头代表一个独立节点。根据机场采用的不同传输协议，节点块的必填字段差异显著。下表汇总了 Mihomo 内核中五大主流协议的关键字段含义与安全核对要点（所有字段值均为标准格式示例）：

| 协议类型 (`type`) | 典型核心必填字段 | Mihomo 现代扩展特性字段 | 常见报错或配置陷阱 |
|---|---|---|---|
| <strong><code>ss</code> (Shadowsocks)</strong> | <code>server</code>、<code>port</code>、<code>cipher</code>、<code>password</code>、<code>udp: true</code> | <code>plugin</code>（如 <code>obfs</code> / <code>v2ray-plugin</code>）、<code>2022-blake3-aes-128-gcm</code> 现代套件 | 忘记开启 <code>udp: true</code> 会导致语音通话、游戏或部分 DNS over UDP 无法通过节点转发；SS-2022 套件要求老旧客户端升级到最新 Mihomo 内核。 |
| <strong><code>vmess</code></strong> | <code>server</code>、<code>port</code>、<code>uuid</code>、<code>alterId</code>（现代应为 <code>0</code>）、<code>cipher</code>（常见 <code>auto</code>） | <code>tls: true</code>、<code>servername</code>、<code>network: ws / grpc</code>、<code>ws-opts</code> | <code>alterId</code> 在现代 AEAD 服务端必须为 <code>0</code>；此外 VMess 认证严格依赖客户端系统时间同步，设备时间误差超过约 90 秒会导致握手静默失败。 |
| <strong><code>trojan</code></strong> | <code>server</code>、<code>port</code>、<code>password</code>、<code>sni</code> | <code>skip-cert-verify</code>、<code>alpn</code>、<code>network: ws / grpc</code>、<code>fingerprint</code> | 如果节点没有正规域名证书而机场错误标注了 <code>skip-cert-verify: false</code>，会导致 TLS 握手直接失败；但长期开启跳过证书校验会降低防中间人攻击强度。 |
| <strong><code>vless</code></strong> | <code>server</code>、<code>port</code>、<code>uuid</code>、<code>network</code>、<code>tls: true</code> | <code>flow: xtls-rprx-vision</code>、<code>reality-opts</code>（含 <code>public-key</code> 与 <code>short-id</code>）、<code>client-fingerprint</code> | <strong>原版老旧 Clash 完全不支持 <code>vless</code></strong>；Reality 节点必须包含 <code>reality-opts</code> 与有效的 <code>client-fingerprint</code>（如 <code>chrome</code>），缺字段会无法建立加密伪装通道。 |
| <strong><code>hysteria2</code></strong> | <code>server</code>、<code>port</code>、<code>password</code>、<code>up</code>、<code>down</code> | <code>obfs: salamander</code>、<code>obfs-password</code>、<code>sni</code>、<code>alpn</code> | 基于 QUIC（UDP）传输，若本地宽带运营商对高带宽 UDP 限速（QoS），即便配置语法完全正确也可能出现断流或速度暴跌。 |

针对目前在 <a href="/brands/guangsuyun/">光速云</a>、<a href="/brands/breezenet/">微风网络</a>、<a href="/brands/yifanyun/">一翻云</a> 等品牌档案中高频出现的 <strong>VLESS + Reality</strong> 与 <strong>Hysteria 2</strong>，下面给出两段标准 Mihomo YAML 语法对照结构，便于你在排查订阅返回内容时快速辨认字段是否缺失：

```yaml
proxies:
  # VLESS + Vision + Reality 示例结构
  - name: "示例-日本-VLESS-Reality"
    type: vless
    server: jp.example.com
    port: 443
    uuid: 00000000-0000-0000-0000-000000000000
    network: tcp
    tls: true
    udp: true
    flow: xtls-rprx-vision
    servername: www.example-sni.com
    client-fingerprint: chrome
    reality-opts:
      public-key: EXAMPLE_PUBLIC_KEY_BASE64
      short-id: 1a2b3c4d

  # Hysteria 2 示例结构
  - name: "示例-新加坡-HY2"
    type: hysteria2
    server: sg.example.com
    port: 443
    password: "example-hy2-password"
    up: "50 Mbps"
    down: "200 Mbps"
    sni: sg.example.com
    skip-cert-verify: false
```

---

## 六、策略组（`proxy-groups`）逻辑与选型避坑

<code>proxies</code> 里罗列了几十上百个节点，如果每次都要手动在几十个名字里找哪一个能用、哪一个该走 ChatGPT、哪一个该走 Netflix，使用体验会非常糟糕。<code>proxy-groups</code> 的作用就是建立一套「分流决策树」。Mihomo 支持五大核心策略组类型，每一种都有极其明确的适用场景：

| 策略组类型 (`type`) | 调度机制与核心行为 | 关键控制参数 | 适用场景与常见使用误区 |
|---|---|---|---|
| <strong><code>select</code>（手动选择）</strong> | 由用户在客户端界面手动点选某一个子节点或子策略组。 | <code>proxies</code>（可嵌套其他策略组名称） | 适合作为顶层总开关（如「节点选择」）或专用业务组（如「AI 专用组」「流媒体组」）。日常使用 AI 平台时务必使用 <code>select</code> 锁定固定地区节点，避免 IP 频繁飘移触发账号风控。 |
| <strong><code>url-test</code>（自动测速选择）</strong> | 按固定周期向组内全部节点发送探测请求，自动选中延迟最低的节点。 | <code>url</code>、<code>interval</code>（探测周期秒数）、<code>tolerance</code>（容差毫秒数） | <strong>最易被滥用的分组</strong>：若 <code>tolerance</code> 设得过小（例如 0 或 10ms）而 <code>interval</code> 很短，网络微小波动就会导致节点每隔几分钟跳换一次，引起网页登录态失效或视频中断。通常建议 <code>interval: 300</code>、<code>tolerance: 50</code> 至 <code>100</code>。 |
| <strong><code>fallback</code>（故障转移）</strong> | 按列表顺序探测节点可用性，始终优先使用排在最前面且探测成功的节点，只有当前节点彻底超时失效才顺延下一位。 | <code>url</code>、<code>interval</code> | 非常适合「主用专线节点 + 备用中转节点」的容灾组合。相比 <code>url-test</code> 的激进跳变，<code>fallback</code> 能保证在主节点健康期间出口 IP 高度稳定。 |
| <strong><code>load-balance</code>（负载均衡）</strong> | 将多个并发请求分散到组内多个节点同时发送。 | <code>strategy: consistent-hashing</code>（一致性哈希）或 <code>round-robin</code>（轮询） | <strong>强烈不建议普通用户盲目用于登录态网站</strong>：<code>round-robin</code> 会让同一网站的不同资源请求从香港、日本、新加坡不同 IP 发出，极易被银行、AI 平台或流媒体判定为异常盗号直接封禁；即使要用也应设为 <code>consistent-hashing</code>。 |
| <strong><code>relay</code>（链式代理，已在 Mihomo 废弃迁移）</strong> | 让流量先后经过「入口节点 → 落地节点」串联转发。 | Mihomo 现代语法已改用节点内的 <code>dialer-proxy</code> 字段替代旧版 <code>relay</code> 组 | 如果你的机场下发的 YAML 或老旧教程还在教写 <code>type: relay</code>，在最新 Mihomo 内核日志中会收到弃用警告甚至不兼容报错，应改用节点属性 <code>dialer-proxy: "前置代理组名"</code> 实现落地 IP 固定跳转。 |

此外，在现代 Mihomo 配置中，为了避免在每增加一个地区分组时都要重复抄写几十行节点名称，机场或进阶作者常使用 <strong><code>include-all: true</code> 配合正则表达式 <code>filter</code></strong> 自动抓取节点。例如：

```yaml
proxy-groups:
  - name: "日本节点"
    type: url-test
    include-all: true
    filter: "(?i)日本|JP|Tokyo|Osaka"
    url: http://www.gstatic.com/generate_204
    interval: 300
    tolerance: 80
```

这段配置会自动把所有名称中包含「日本」「JP」「Tokyo」或「Osaka」（不区分大小写 <code>(?i)</code>）的节点纳入「日本节点」自动测速组，极大精简了配置文件的体积。

---

## 七、分流规则（`rules`）与规则集（`rule-providers`）运行顺序解析

当一个网络连接进入 Mihomo 内核后，内核会严格按照 <code>rules:</code> 列表<strong>从第一行到最后一行依次向下比对，一旦命中某一条规则，立即停止向下检索并按该条规则指定的动作执行</strong>。因此，规则的排列先后顺序直接决定分流成败（例如「特定精准拦截或 AI 域名规则必须放在大范围直连规则之上，兜底的 <code>MATCH</code> 必须放在最后一行」）。

### 1. 常用核心规则关键字速查

| 规则关键字 | 匹配依据与示例 | 执行要点与高频避坑 |
|---|---|---|
| <strong><code>DOMAIN</code></strong> | 精确匹配完整域名：<code>DOMAIN,api.example.com,节点选择</code> | 仅匹配完全一致的主机名，不会匹配其子域名。 |
| <strong><code>DOMAIN-SUFFIX</code></strong> | 匹配域名后缀：<code>DOMAIN-SUFFIX,openai.com,AI专用组</code> | 会同时匹配 <code>openai.com</code> 及 <code>chat.openai.com</code> 等所有子域名，最常用且不易误杀。 |
| <strong><code>DOMAIN-KEYWORD</code></strong> | 域名包含关键词即命中：<code>DOMAIN-KEYWORD,google,节点选择</code> | 匹配面较宽，慎用过短关键词（如单独写 <code>ai</code> 可能会误伤大量正常国内域名）。 |
| <strong><code>IP-CIDR</code> / <code>IP-CIDR6</code></strong> | 匹配目标 IP 网段：<code>IP-CIDR,192.168.0.0/16,DIRECT,no-resolve</code> | <strong>务必理解 <code>no-resolve</code></strong>：只要该条规则不是专门用来按 IP 分流域名请求的，都应加上 <code>no-resolve</code>，防止内核为了校验这条 IP 规则而提前在本地触发不必要的 DNS 解析。 |
| <strong><code>GEOIP</code></strong> | 根据 MaxMind GeoIP 数据库判定目标 IP 所属国家地区：<code>GEOIP,CN,DIRECT</code> | 仅靠 <code>GEOIP,CN,DIRECT</code> 前置条件是本地不能开启无效 DNS，且需在最后紧跟 <code>MATCH,节点选择</code> 兜底。 |
| <strong><code>GEOSITE</code></strong> | 匹配 Mihomo 内置的域名分类集合库（需 GeoSite 数据库）：<code>GEOSITE,cn,DIRECT</code> | 规则极其精炼，一行即可覆盖数万个已分类国内或特定平台域名，但依赖客户端内置或定期更新 <code>geosite.dat</code> 文件。 |
| <strong><code>PROCESS-NAME</code></strong> | 匹配本机发起请求的可执行文件名：<code>PROCESS-NAME,Code.exe,节点选择</code> | 仅在客户端运行于本机桌面系统且未关闭 <code>find-process-mode</code> 时生效；在 OpenWrt 路由器上完全无效。 |
| <strong><code>RULE-SET</code></strong> | 引用 <code>rule-providers</code> 中定义好的外部规则集：<code>RULE-SET,ai_domains,AI专用组</code> | 把数万行规则拆分成可定时热更新的独立模块，是目前大型机场订阅的标准写法。 |
| <strong><code>MATCH</code></strong> | 兜底规则（必须放在最后一行）：<code>MATCH,节点选择</code> | 凡是前面所有规则都未命中的流量，全部交由 <code>MATCH</code> 指定的策略组处理（一般设为代理组，或白名单模式下设为 <code>DIRECT</code>）。 |

### 2. `rule-providers` 与 Mihomo 专属 `.mrs` 二进制格式

传统 Clash 配置直接把几万行规则全部硬编码在主 YAML 的 <code>rules:</code> 下面，导致一份订阅文件动辄好几兆字节，导入与解析极其卡顿。现代 Mihomo 引入了 <code>rule-providers</code>，支持从远程 URL 按设定的 <code>interval</code>（例如 86400 秒即每天一次）自动拉取规则集并缓存到本地。在配置 <code>rule-providers</code> 时，务必核对两个关键字段：

- <strong><code>behavior</code>（规则集行为类型）</strong>：分为 <code>domain</code>（纯域名文件，检索速度极快）、<code>ipcidr</code>（纯 IP 段文件，可配合 <code>no-resolve</code>）与 <code>classical</code>（传统混合写法，每行需带 <code>DOMAIN-SUFFIX,</code> 等前缀）。如果实际文件格式与声明的 <code>behavior</code> 不一致，内核加载时会直接报错。
- <strong><code>format</code>（存储编码格式）</strong>：除纯文本 <code>yaml</code> 外，Mihomo 新版还支持高性能二进制规则集 <strong><code>mrs</code></strong>（Mihomo Rule Set）。<code>mrs</code> 格式加载速度比文本 YAML 快数倍且内存占用极低，但老旧内核及部分兼容外壳软件完全无法识别 <code>.mrs</code>，遇到此类报错时需确认客户端版本是否处于最新 Mihomo 核心序列。

---

## 八、原版 Clash 与 Mihomo（Clash.Meta）语法断代全清单

自 2023 年底原版 Clash（Dreamacro / Clash Premium）官方仓库归档停更后，整个开源社区的活跃开发已全面转向 <strong>Mihomo（Clash.Meta）</strong> 内核。然而，互联网上仍流传着大量多年前的旧版客户端安装包（如已停更的老版 Clash for Windows、老版 ClashX、旧版 Clash for Android）以及过时的配置教程。以下汇总导致老内核直接崩溃的五大语法断代点：

| 特性 / 字段名称 | 原版 Clash（已归档老内核）状态 | Mihomo（现代活跃内核）状态 | 错配导致的典型故障表现 |
|---|---|---|---|
| <strong><code>vless</code> 协议与 <code>reality-opts</code></strong> | 完全不支持 | 原生完整支持 | 导入后直接报错 <code>unsupported proxy type: vless</code>，全部节点无法加载。 |
| <strong><code>hysteria2</code> 协议</strong> | 完全不支持 | 原生完整支持 | 无法解析配置文件，或仅忽略该协议导致订阅列表里缺少高速节点。 |
| <strong>Shadowsocks 2022 套件</strong> | 不支持 | 原生支持 | 提示 <code>unsupported cipher method: 2022-blake3-...</code> 报错。 |
| <strong><code>format: mrs</code> 二进制规则集</strong> | 完全不识别 | 原生支持 | 报错 <code>unknown rule-provider format: mrs</code>，配置文件拒绝激活。 |
| <strong><code>include-all</code> 与 <code>filter</code> 正则选节点</strong> | 仅支持手工枚举或有限字段 | 原生支持 | 策略组里没有任何节点（空组），测速按钮全灰无法连接。 |
| <strong><code>dialer-proxy</code> 链式跳转</strong> | 需依赖已弃用的 <code>type: relay</code> | 原生支持节点级 <code>dialer-proxy</code> | 老内核忽略 <code>dialer-proxy</code>，导致原本该走双跳落地的流量直接从前置节点裸奔出去。 |

因此，当你在网上下载桌面或路由器软件时，<strong>绝对不要再去搜索下载早已停止维护的旧版 Clash 分支或第三方未知汉化打包版</strong>。请严格按照机场跨 <a href="/clients/">28 款客户端官方入口档案</a> 获取基于活跃 Mihomo 内核的正版客户端（如 Clash Verge Rev、FlClash、Clash Party、OpenClash 最新内核或 Nikki）。

---

## 九、Clash YAML 导入与运行异常九步排查树

当你手头的 Clash YAML 配置无法导入、导入后节点全灰，或启动后网络失灵时，请不要盲目把私人订阅链接丢进网上陌生转换网站（切记 <a href="/formats/">K-Format 安全红线</a>），而是按以下顺序逐层排查：

1. <strong>核对返回文件是否为真 YAML 而非 HTML 或 Base64</strong>：在客户端「编辑配置文本」或日志中查看文件首行。如果看到 <code>&lt;html&gt;</code>，说明订阅已失效或地址复制出错；如果看到一长串无换行字符（Base64 节点列表），说明机场接口未识别出 Clash UA，应回到机场官网面板复制明确标有「Clash 订阅」的专用链接（部分面板需在网址末尾确认格式参数）。
2. <strong>核对机场套餐权限是否封锁了第三方订阅</strong>：前往 <a href="/compatibility/">K-Bridge 兼容性查询</a> 核实品牌与具体套餐。例如 <a href="/brands/kuaili/">快狸</a> 常规月付不支持 Clash，必须用自研端。
3. <strong>核对内核代际是否已经切换至 Mihomo</strong>：特别在使用 OpenWrt 的 OpenClash 或跨核心软件时，检查设置里的内核选项是否仍停留在旧版原版内核，务必下载更新至最新 Meta / Mihomo 内核。
4. <strong>检查 YAML 语法的缩进与隐形字符（本地离线核对）</strong>：如果曾手动用记事本编辑过 YAML，重点检查三处：第一，是否混入了 <code>Tab</code> 制表符（YAML 必须全部使用半角空格，通常每层 2 个空格）；第二，冒号后面是否漏了空格（如 <code>port:7890</code> 非法，必须是 <code>port: 7890</code>）；第三，节点名称或密码中是否误用了中文全角引号 <code>“”</code> 或特殊未转义字符（如节点名含 <code>@</code>、<code>:</code>、<code>#</code> 却未加英文双引号包裹）。
5. <strong>检查本地自定义覆写（Merge / Script）冲突</strong>：如果你在 Clash Verge Rev 或 Clash Party 中开启了「全局扩展脚本」或「全局覆写 YAML」，先暂时全部关闭并还原为机场原生配置再更新一次，排查是不是自己写的 JavaScript 覆写脚本破坏了原配置字段。
6. <strong>排查 <code>rule-providers</code> 远程规则集下载卡死</strong>：查看内核运行日志（Logs），如果频繁刷出 <code>rule-provider ... download failed</code> 或超时，说明规则集源站（常见于 GitHub Raw）在当前直连网络下访问受阻。可尝试先切换到简单的内置规则测试通畅后，开启全局代理再更新规则集缓存。
7. <strong>排查系统时间与端口占用</strong>：确保操作系统自动对时已开启（误差需在 90 秒内）；若日志报错端口被占（如 <code>7890</code> 或 DNS <code>1053</code>），检查是否同时打开了另一个代理客户端或加速器，将其完全退出或修改 <code>mixed-port</code>。
8. <strong>排查 Fake-IP 与浏览器 DoH 冲突</strong>：如果节点测速有毫秒数但浏览器打不开任何域名，关闭浏览器安全设置里的自定义 DoH，并点击客户端的「刷新 DNS 缓存」或短暂切换至 Redir-Host 对比验证。
9. <strong>OpenWrt 路由器专属排查</strong>：确认剩余 Flash 存储空间足够存放内核与 GeoIP/GeoSite 数据库（通常至少预留几十 MB 可用空间，视具体机型与规则大小而定）；核对路由器固件是 <code>iptables (fw3)</code> 还是 <code>nftables (fw4)</code>，并在操作前留存配置备份以便异常秒级回滚。更多系统级故障可直达 <a href="/diagnostics/">规则式跨平台故障诊断中心</a>。

---

## 十、桌面端全局覆写与 OpenWrt 软路由调优实战指南

理解了 Clash YAML 的基本字段后，绝大多数进阶用户都会立刻面临一个实际痛点：<strong>机场每天都会自动更新订阅配置，如果我手动在订阅文件里改了规则或 DNS，下次点「更新订阅」时岂不是全被覆盖清空了？</strong> 为解决这一问题，现代 Mihomo 客户端与 OpenWrt 插件都设计了非破坏性的「覆写（Override / Merge / Script）」机制。

### 1. Clash Verge Rev / Clash Party 的安全覆写原则（只改局部，不碰 `proxies`）

在桌面端（如 <a href="/clients/clash-verge-rev/">Clash Verge Rev</a> 或 Clash Party）中，正确保存个性化设置的方法绝不是直接去编辑已下载的订阅 YAML 正文，而是使用客户端提供的<strong>「全局扩展覆写配置（Merge）」或「扩展脚本（Script）」</strong>：
- <strong>永远不要在覆写里硬编码覆盖 <code>proxies</code> 节点列表</strong>：节点地址和密钥由机场随时调整维护，应当完全留给远端订阅自动同步；你的覆写文件只负责追加或替换 <code>dns</code>、<code>tun</code>、<code>fake-ip-filter</code>，或在 <code>rules</code> 的最顶部通过 <code>prepend-rules</code> 插入几条你个人最急需的规则（例如公司内网后缀直连、特定科研工具域名锁定某个地区组）。
- <strong>警惕覆写脚本引发的死循环或语法崩溃</strong>：如果在脚本里引用了机场原本根本不存在的策略组名称（例如你的规则写着把域名送往「AI专用组」，但某家备用机场的 YAML 里只叫「节点选择」而没有「AI专用组」），Mihomo 内核加载时会立刻报错 <code>Proxy group not found</code>。因此在脚本中务必做好容错判断，或只引用 <code>DIRECT</code>、<code>REJECT</code> 与机场明确存在的顶层主组。

### 2. OpenWrt 路由器环境下的 Clash YAML 特殊约束（OpenClash / Nikki）

在路由器上运行 Mihomo 内核时，网络环境从「单台电脑」变成了「全家几十台设备共享网关」，以下几个关键字段必须与桌面端区别对待：

| 路由器敏感字段 | 桌面端推荐设置 | OpenWrt 路由器正确设置与工程依据 |
|---|---|---|
| <code>find-process-mode</code> | <code>strict</code> | <strong>必须设为 <code>off</code></strong>。路由器网关收到的是局域网其他手机电脑发来的 IP 数据包，根本看不到对方本机跑的是哪个进程名，开启进程匹配只会白白浪费路由器极宝贵的嵌入式 CPU 算力。 |
| <code>dns.listen</code> 与系统冲突 | <code>0.0.0.0:1053</code> | 路由器的 53 端口通常被系统原生 <code>dnsmasq</code> 占用。Mihomo 必须监听在 <code>1053</code>、<code>7874</code> 等非冲突高位端口，再由 OpenClash 或 Nikki 通过防火墙规则或 <code>dnsmasq</code> 上游转发将局域网 DNS 导流过来。 |
| <code>tun</code> 栈与防火墙架构 | 桌面 WinTUN / System | 需严格核对路由器固件底层是 <code>fw3 (iptables)</code> 还是 <code>fw4 (nftables)</code>。例如 Nikki 插件明确要求 OpenWrt 24.10 及以上、Linux 内核不低于 5.13 与 <code>firewall4</code>；同时应按固件文档确认 <code>kmod-nft-tproxy</code> 等内核模块完备。 |
| <code>geodata-mode</code> 与数据库体积 | 完整 <code>GeoSite.dat</code> + <code>GeoIP.dat</code> | 嵌入式硬路由（如百兆级 Flash 存储与小内存机型）如果强行开启完整内存加载大体积 GeoSite 数据库，极易引发内存溢出（OOM）导致整台路由器反复重启。小内存设备应优先采用精简版规则集或按需启用二进制 <code>.mrs</code> 规则集，并随时核查剩余磁盘空间。 |
| <code>fake-ip-filter</code> 白名单 | 基础局域网放行 | 家庭局域网设备极多（电视投屏、米家智能设备、游戏机 Switch/PS5、NAS 内网穿透、运营商 IPTV），在 Fake-IP 模式下必须将 NTP 对时、STUN 穿透、局域网 <code>.local</code> / <code>.lan</code> 后缀及电视认证域名放入 <code>fake-ip-filter</code>，否则容易出现智能家居离线或联机游戏报错。 |

---

## 十一、典型高需求业务场景的 YAML 策略编排逻辑

不同使用场景对「节点地区」「出口 IP 稳定性」「TCP/UDP 协议」以及「本地接管范围」的要求截然不同。下面总结三大最常见高频场景的标准 Clash YAML 配置思维，供你在检查或微调配置文件时对照参考：

### 1. 海外 AI 工具办公场景（ChatGPT / Claude / Gemini）

在 K-Evidence 2026-08-19 实测截图中已经清晰揭示：大量香港节点对 OpenAI 呈现仅限 APP 访问、而 Gemini 探测直接失败。因此，AI 场景在 Clash YAML 中最忌讳两件事——一是把 AI 域名归入「香港优先」总组，二是把 AI 域名放进会频繁跳换出口 IP 的 <code>url-test</code> 或 <code>round-robin</code> 负载均衡组：
- <strong>独立编组原则</strong>：在 <code>proxy-groups</code> 中单独建立一个 <code>type: select</code>（手动选择）类型的「AI 工具组」，在其中仅保留日本、新加坡、台湾或美国等平台明确支持地区的稳定节点。
- <strong>前置规则拦截原则</strong>：在 <code>rules</code> 列表中，务必把 AI 相关的 <code>RULE-SET</code> 或 <code>DOMAIN-SUFFIX</code> 规则置于 <code>GEOIP,CN,DIRECT</code> 与 <code>MATCH</code> 之前，确保所有 AI 接口请求优先命中该固定组，同时避免同一个登录会话在几分钟内从日本 IP 突然跳到美国 IP 触发风控验证。
- <strong>搭配账号与 IP 核查</strong>：正如 <a href="/diagnostics/">诊断中心</a> 与 <a href="/scenarios/">场景专题</a> 所提醒，即便 YAML 分流已经把出口准确送到美国或日本，如果出口 IP 属于高风控机房段或账号本身地区受限，依然可能被平台拦截，此时应配合 K-Evidence 中的节点属性观测逐一筛选。

### 2. 开发终端、Git、Docker 与本地命令行场景（TUN 虚拟网卡参数）

很多 Windows 和 macOS 开发者导入 Clash YAML 后发现网页能打开 Google，但在命令行里执行 <code>git clone</code>、<code>npm install</code>、<code>pip</code> 或拉取容器镜像时依然超时。这是因为命令行工具默认不读取操作系统的 HTTP 系统代理，或者只部分支持环境变量。除了在图形端安装系统服务并开启「TUN 模式」开关外，现代 Mihomo YAML 中的 <code>tun</code> 区块通常依赖以下核心参数协同工作：

```yaml
tun:
  enable: true
  stack: mixed
  dns-hijack:
    - "any:53"
  auto-route: true
  auto-detect-interface: true
```

其中 <code>stack: mixed</code> 兼顾了 TCP 使用系统协议栈的高吞吐与 UDP 使用 gVisor 协议栈的兼容性；<code>dns-hijack</code> 能够把那些写死直连 <code>8.8.8.8:53</code> 而不走系统设置的终端工具 DNS 请求一并劫持进 Mihomo 的内置 DNS 引擎；<code>auto-route</code> 与 <code>auto-detect-interface</code> 则让内核自动接管系统默认出口网卡并配置路由表，避免开发者手动配置复杂的路由命令。在完成大型镜像下载或无需终端走代理时，记得在客户端一键关闭 TUN 开关即可可逆恢复原生网络。

### 3. 高清流媒体跨区与低倍率大流量下载场景

对于主要观看 YouTube、Netflix、Disney+ 或下载大型公开开源数据集的用户，配置文件的调优重心则完全转向「倍率控制」与「容灾平滑切换」：
- <strong>把流量倍率看清并隔离</strong>：如果在机场下发的节点名中同时包含 <code>×1</code> 常规节点和 <code>×2</code>/<code>×3</code> 高倍率特殊节点，建议利用 Mihomo 的正则表达式 <code>exclude-filter</code>（排除过滤器），在日常挂机自动组中排除掉高倍率节点，只把高倍率节点保留在手动选择的「流媒体备用组」里按需调用，防止看一部 4K 电影白白扣掉两三倍套餐流量。
- <strong>用 <code>fallback</code> 替代激进的 <code>url-test</code></strong>：视频播放软件一旦建立流媒体缓冲长连接，中途若因为 <code>url-test</code> 延迟差了 15 毫秒就频繁切线，会导致播放器重新鉴权甚至降画质卡顿。把流媒体组设为 <code>select</code> 或 <code>fallback</code>（故障转移），在主节点健康时保持纹丝不动，只有彻底断线时才自动顺延备用节点，观影体验远胜盲目自动测速。

如需进一步了解 YAML 中各节点所承载的底层传输协议差异，或想查找最适配你当前操作系统的 Mihomo 客户端下载渠道，请前往 <a href="/protocols/">网络代理协议百科</a> 与 <a href="/clients/">28 款客户端官方入口档案</a>。

---

## 十二、控制接口安全（`external-controller`）与常见报错日志速查

在日常使用 Clash YAML 与 Mihomo 客户端时，除了关注节点与规则本身，学会保护本地管理控制端口以及看懂内核日志中的核心报错关键词，可以帮你省去大量盲目重装软件的时间。

### 1. 外部控制器端口的安全边界

Clash 与 Mihomo 内核通常自带一个基于 HTTP/WebSocket 的 RESTful 控制接口（字段为 <code>external-controller</code>，常见默认值为 <code>127.0.0.1:9090</code>），用于向客户端 GUI 或第三方网页控制台汇报实时连接数、网速图表和规则命中日志。使用该接口时必须守住两条安全底线：
- <strong>个人电脑切忌暴露为 <code>0.0.0.0:9090</code> 且无密钥</strong>：<code>127.0.0.1</code> 仅限本机内部访问；一旦改为 <code>0.0.0.0</code> 且未填写 <code>secret: "强随机密码"</code>，同一公共 Wi-Fi 下的任何人都可以直接访问你的控制接口、关闭你的系统分流甚至读取节点名称与连通状态。
- <strong>OpenWrt 路由器如需局域网管理务必加设强密钥</strong>：在路由器插件（如 OpenClash 或 Nikki）中，为了从电脑浏览器打开面板通常需要放行内网接口访问，此时务必确认已启用管理密码且绝不要把控制端口通过端口转发暴露到公网 WAN 口之上。

### 2. Mihomo 内核运行日志高频报错解码表

遇到连接异常时，打开客户端的「日志（Logs）」界面并筛选 Warning 或 Error 级别信息，对照下表即可迅速锁定病灶：

| 日志报错关键词片段 | 真实工程原因 | 对应可逆修复动作 |
|---|---|---|
| <code>unsupported proxy type: vless / hysteria2</code> | 当前软件运行的仍是已归档老旧 Clash 原版内核，不认识现代协议。 | 切换或升级至内置活跃 <strong>Mihomo</strong> 内核的客户端（如 Clash Verge Rev、FlClash）。 |
| <code>Proxy group [...] not found</code> | 分流规则或本地覆写脚本引用了一个在 <code>proxy-groups</code> 中根本不存在的组名。 | 检查规则末尾与覆写脚本拼写，确保引用的策略组名与配置中完全一致（含空格与 Emoji）。 |
| <code>rule-provider [...] download failed</code> | 远程托管的规则集文件在首次拉取时因网络阻断或地址失效下载失败。 | 核查网络连通性，或先用内置基础规则连上可用节点后再点击更新规则集缓存。 |
| <code>bind: address already in use</code> | 本地监听端口（如 <code>7890</code>、<code>9090</code> 或 DNS <code>1053</code>）被其他软件占用。 | 检查后台是否同时运行了多款代理端或下载工具；关闭冲突程序或修改 <code>mixed-port</code>。 |
| <code>yaml: line XX: found character that cannot start any token</code> | 手动编辑 YAML 时混入了 <code>Tab</code> 制表符、全角符号或未加引号的特殊字符（如 <code>@</code>、<code>*</code>）。 | 将缩进全部改为半角空格，并对含特殊符号的值加上英文双引号。 |
| <code>context deadline exceeded</code> / <code>i/o timeout</code> | 到目标节点服务器或订阅拉取地址的 TCP 连接超时（可能节点维护、本地断网或时间偏差）。 | 先同步系统时间并切换 2–3 个不同地区节点对比测试，同时核对机场公告与套餐余量。 |

### 3. 域名嗅探（`sniffer`）与证书校验安全核查

在现代 Mihomo 配置中，还常出现 <code>sniffer</code>（域名嗅探）区块。当部分手机应用或系统服务绕过本地 DNS、直接使用缓存好的纯 IP 地址发起连接时，规则引擎本来只能匹配 IP 规则；开启 <code>sniffer</code> 后，Mihomo 可以安全读取 TLS 握手包明文阶段携带的 SNI（Server Name Indication）或 HTTP Host 头，从而还原出原始目标域名并重新按域名规则精准分流。但需留意，若无必要切勿盲目在所有端口强行嗅探未知非标准协议，以免影响某些特殊局域网软件通信；同时，逐一检查订阅里的节点配置，若发现大量节点被强制写死 <code>skip-cert-verify: true</code> 且节点域名来历不明，则存在中间人流量监听隐患，应优先选择支持完整证书校验或 Reality 鉴权机制的正规配置。
