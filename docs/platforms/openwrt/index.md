---
title: OpenWrt 路由器机场客户端指南：OpenClash、PassWall2、Nikki 与 HomeProxy｜机场跨 JichangK
shortTitle: OpenWrt 指南
description: OpenWrt 与 ImmortalWrt 路由器代理插件完整部署指南：深度对比 OpenClash、PassWall2、Nikki 与 HomeProxy，详解 fw3(iptables) 与 fw4(nftables) 防火墙代际差异、x86_64/aarch64/mipsel 架构匹配、Flash 与 RAM 硬件约束、DNS 劫持排查及系统配置备份回滚 SOP。
schemaType: TechArticle
sectionTag: 跨端指南 · OpenWrt
dataStatusLabel: 资料整理 · 2026-12-10
sourceNote: 平台档案、OpenWrt 四大插件资料、K-Bridge 兼容性矩阵与固件诊断档案
datePublished: '2026-12-10'
dateModified: '2026-12-10'
faqs:
  - q: "为什么 OpenWrt 安装 OpenClash 或 PassWall2 经常失败甚至导致全屋路由器断网？"
    a: "路由器代理插件深度绑定固件防火墙代际（fw3 iptables 与 fw4 nftables 的区别）、CPU 指令集架构（x86_64、aarch64、mipsel）以及剩余 Flash 存储空间与可用内存。跨版本混装 ipk、缺少 kmod 内核模块或空间耗尽，都会直接引起规则注入报错或 dnsmasq 崩溃断网。"
  - q: "OpenClash、PassWall2、Nikki 和 HomeProxy 四个插件应该怎么选？"
    a: "如果使用传统固件或希望直接导入机场标准的 Clash YAML 订阅，生态最成熟的是 OpenClash（但对 Flash 与 RAM 要求较高）；若运行 OpenWrt 24.10 及以上且为 firewall4 环境并想使用轻量 Mihomo 方案，可核对 Nikki；若使用 ImmortalWrt 的 ARM64/AMD64 现代设备并偏向 sing-box 生态，优先对照 HomeProxy；若希望兼顾 Xray 与 sing-box 多核心及灵活访问控制，则核对 PassWall2。"
  - q: "OpenWrt 23.05 固件可以直接安装最新版 Nikki 吗？"
    a: "不能按当前版本直接承诺兼容。根据本站核对的 Nikki 官方项目 README，当前版本明确列出前置要求为 OpenWrt 不低于 24.10、Linux 内核不低于 5.13 以及 firewall4，OpenWrt 23.05 用户必须单独核实历史兼容版本或改选适配当前固件分支的插件。"
  - q: "16MB 或 32MB 闪存的百元入门级硬路由适合刷 OpenClash 吗？"
    a: "极不建议强行安装。OpenClash 的 LuCI 插件加上 Mihomo 核心二进制、GeoIP/GeoSite 规则库与运行依赖往往需要数十 MB 空间，而 16MB/32MB Flash 路由器的可用 overlay 分区常常不足 10MB，强行写入会导致存储爆满甚至无法保存任何路由器设置，还常因 128MB 内存不足触发 OOM 死机。建议至少具备 128MB 以上 Flash 存储与 256MB 以上内存。"
  - q: "用 OpenWrt 路由器挂机场给全屋设备用，会触发机场的设备数限制吗？"
    a: "在网关转发架构下，局域网多台终端对外通常仅表现为路由器这一个出口与单个并发入口，但部分机场服务条款禁止超大规模局域网共享、商用转发或对异常高并发连接数进行风控限制。下单前仍需在对应品牌页面核实设备权益与服务协议，并注意家庭全屋流量消耗通常远高于单机使用。"
  - q: "PassWall2 和旧版 PassWall 是同一个软件包吗？"
    a: "不是同一个安装包，切勿混同。PassWall2（luci-app-passwall2）拥有独立的项目仓库、包名与依赖体系，底层聚焦 Xray 与 sing-box 核心及分流规则，不能把旧版 PassWall 的配置文件、ipk 依赖或旧教程命令直接套用到 PassWall2 上。"
  - q: "HomeProxy 适用于所有 OpenWrt 路由器设备吗？"
    a: "不能这样概括。根据项目资料记录，HomeProxy 主要面向 ImmortalWrt 与兼容现代 firewall4/sing-box 生态的环境，官方说明明确重点列出了 ARM64 与 AMD64 架构设备；老旧的 mipsel 低配硬路由或旧版官方 OpenWrt 分支不能直接假定开箱兼容。"
  - q: "在 OpenWrt 上安装或升级代理插件前，最可靠的防变砖回滚准备是什么？"
    a: "操作前必须通过 LuCI 后台「系统 -> 备份与升级 -> 生成备份」将完整配置压缩包下载到个人电脑本地，同时记录原始 WAN/LAN 与 dnsmasq 状态。一旦配置错误导致无法上网或失联，可通过本地保留的备份压缩包一键恢复原配置，或进入 Failsafe 安全模式还原。"
  - q: "哪些机场订阅可以导入 OpenWrt 的 OpenClash 或 HomeProxy？"
    a: "只有明确开放第三方标准订阅（如 Clash YAML、sing-box JSON 或节点 URI）的机场才能接入路由器。例如光速云在兼容性矩阵中标注若使用标准 Mihomo YAML 可有条件接入 OpenClash（需同时核对固件与硬件）；而快狸常规月付、隐形人、灵猫网络、闪跃、全球云等仅限专属客户端登录的套餐无法运行在路由器上。"
---

# OpenWrt / ImmortalWrt 路由器代理客户端使用指南

<strong>先看结论</strong>：在 OpenWrt 或 ImmortalWrt 路由器上部署网关级代理插件，确实能让家中的智能电视、Apple TV、游戏主机（Switch / PS5）以及多台手机平板免装客户端即实现统一网络分流；但与电脑和手机软件「下载双击即用」不同，路由器插件本质上是直接修改<strong>操作系统防火墙钩子、内核路由转发与局域网 DNS 解析中枢</strong>。成败取决于四个硬性前提：<strong>`fw3` (`iptables`) 与 `fw4` (`nftables`) 防火墙匹配、CPU 指令集架构与内核二进制对齐、充足的 Flash 闪存与 RAM 内存余量，以及不可省略的备份回滚 SOP</strong>。

<div class="jk-grid jk-grid-3" style="margin: 18px 0;">
  <div class="jk-card">
    <h3>OpenClash 核心专页</h3>
    <p>查看 OpenClash 与 Mihomo 内核配合、依赖组件核查及典型报错定位。</p>
    <p><a href="/clients/openclash/">阅读 OpenClash 专页 →</a></p>
  </div>
  <div class="jk-card">
    <h3>K-Bridge 订阅兼容性核查</h3>
    <p>先确认目标机场开放标准 Clash YAML 或 sing-box 订阅，再折腾路由器插件。</p>
    <p><a href="/compatibility/">查询机场兼容矩阵 →</a></p>
  </div>
  <div class="jk-card">
    <h3>路由器故障诊断档案</h3>
    <p>排查 fw4 依赖缺失、dnsmasq 端口冲突、节点通但网页打不开等常见异常。</p>
    <p><a href="/diagnostics/">查看故障诊断中心 →</a></p>
  </div>
</div>

---

## 一、路由器网关代理与终端客户端的本质差异

在决定把机场订阅放进家里的主路由或旁路由之前，必须先看清路由器方案与在 Windows / macOS / iPhone 上各自安装客户端的底层边界差异：

1. <strong>故障影响半径彻底不同</strong>：电脑上的 Clash Verge Rev 或手机上的 Shadowrocket 出错时，影响的只是单台设备，退出软件就能恢复上网；而 OpenWrt 掌控着全屋所有联网设备的 DHCP 地址分配、默认网关与 53 端口 DNS 解析（`dnsmasq`）。一旦代理插件防火墙规则写错或核心崩溃，全家手机、电脑、电视与智能家居会同时断网。
2. <strong>硬件算力与存储天花板</strong>：现代家用 x86_64 软路由（如搭载 N100/J4125 处理器）性能充沛，处理高带宽加密转发轻松自如；但大量运营商光猫改桥接后接的百元硬路由仍使用低主频 MIPS 或入门 ARM 芯片，且 Flash 空间极小，强行运行复杂规则分流会导致转发吞吐量暴跌甚至机器死机重启。
3. <strong>流控与设备条款差异</strong>：路由器对上游机场通常呈现为统一的家庭宽带出口，看似规避了「多台电脑手机分别配置」，但并不意味着所有机场都允许无限制商用网关转发。同时，全家设备后台更新、电视 4K 流媒体与系统自动同步会瞬间吃光小流量套餐（例如 69GB/月 轻量档在家庭全屋模式下往往几周就会耗尽）。

---

## 二、四大 OpenWrt 代理插件深度对比（OpenClash / PassWall2 / Nikki / HomeProxy）

根据机场跨 `platforms.json` 与 `clients.json` 资料库收录的官方仓库事实，当前 OpenWrt / ImmortalWrt 生态主流四大代理插件在底层核心、固件前置条件与架构侧重点上差异显著，切勿混用教程或盲目互相覆盖安装：

| 插件名称与入口 | 底层核心 | 资料库支持格式 | 固件、防火墙与硬件硬性前置条件 | 核心定位与选型建议 |
|---|---|---|---|---|
| [OpenClash](/clients/openclash/) | Mihomo (Clash.Meta) | Clash YAML、节点 URI | 兼容 `fw3` (`iptables`) 与 `fw4` (`nftables`)，但需手动配齐对应 `kmod` 依赖；Flash 与 RAM 消耗较大 | 生态最成熟，直接读取机场标准 Clash YAML 订阅，适合配置充裕的软路由或大内存硬路由 |
| [PassWall2](/clients/#passwall2) | Xray、sing-box | Clash YAML、sing-box JSON、节点 URI | 独立于旧版 PassWall 的包名与依赖树；需确认目标固件仓库提供完整的对应 `ipk` 依赖 | 侧重 LuCI 直观节点切换、多核心自由调度与精细局域网终端访问控制 |
| [Nikki](/clients/#nikki) | Mihomo | Clash YAML、节点 URI | 官方 README 明确要求：<strong>OpenWrt >= 24.10、Linux 内核 >= 5.13、firewall4 (`nftables`)</strong> | 面向全新官方 OpenWrt 架构的 Mihomo 透明代理方案，界面精简、与原生 `fw4` 契合度高 |
| [HomeProxy](/clients/#homeproxy) | sing-box | Clash YAML、sing-box JSON、节点 URI | 官方资料定位 <strong>ImmortalWrt</strong> 生态及 `fw4`，明确重点支持 <strong>ARM64 / AMD64</strong> | 原生贴合 ImmortalWrt 与 sing-box 现代协议栈（VLESS、Hysteria 2 等），不保证适配全部分支 |

### 2.1 OpenClash vs Nikki：同样跑 Mihomo 内核，为什么不能随便二选一

许多用户看到 OpenClash 和 Nikki 底层都使用 Mihomo（原 Clash.Meta）内核且都支持读取 Clash YAML 配置，便误以为两者可以随意互换。实际部署时，核心分水岭在于<strong>固件版本号与硬件资源</strong>：

- <strong>OpenClash</strong>（官方仓库 `https://github.com/vernesong/OpenClash`）发展历史最长，兼容从旧版 `fw3` 到新版 `fw4` 的多种分支固件，内置了覆写、规则集同步与面板调试的庞大生态，对国内机场默认下发的 Clash YAML 支持度几乎是行业基准（如本站兼容性矩阵中对光速云的记录 `compat-5` 即以 OpenClash 作为典型网关对照）。但代价是插件体积、Ruby/依赖包数量及运行时内存占用都偏高。
- <strong>Nikki</strong>（官方仓库 `https://github.com/nikkinikki-org/OpenWrt-nikki`）则彻底抛弃了历史包袱，专为现代 `firewall4` (`nftables`) 设计透明代理路径。但根据项目 README 硬性规定，<strong>必须运行在 OpenWrt 24.10 及以上、内核 >= 5.13 且启用了 firewall4 的系统上</strong>。如果你的硬路由官方最高只编译到 OpenWrt 21.02 或 23.05，直接照搬 Nikki 的最新教程大概率会因为依赖包与防火墙钩子版本不兼容而报错。

### 2.2 PassWall2 vs HomeProxy：多核心路线与原生 sing-box 路线的取舍

- <strong>PassWall2（`luci-app-passwall2`）</strong>（官方仓库 `https://github.com/Openwrt-Passwall/openwrt-passwall2`）的最大特点是<strong>内核灵活与访问控制细致</strong>：它既能调度 Xray-core，也能对接 sing-box，允许用户按局域网设备 IP/MAC 划分「哪些设备走代理、哪些设备直连、哪些设备仅分流」。需要注意的坑是：PassWall2 与早期 PassWall 并非同一个软件，老教程里的软件源与配置结构不能直接套用。
- <strong>HomeProxy</strong>（官方仓库 `https://github.com/immortalwrt/homeproxy`）由 ImmortalWrt 生态维护，围绕 `sing-box` 单一统一内核构建，与现代 ImmortalWrt（基于 `nftables`）深度融合。但必须尊重官方资料边界：其明确面向 `ARM64` 与 `AMD64` 架构及兼容的 ImmortalWrt 环境，不能将其夸张描述为「所有 OpenWrt 老路由器都能装」。

### 2.3 软件包管理器演进（`opkg` vs `apk`）与安装源安全校验

OpenWrt 生态近年来另一项重要变化是包管理器的演进：OpenWrt 23.05 及更早的稳定发行版普遍使用经典的 `opkg` 工具安装 `.ipk` 软件包，而部分基于最新主线或 OpenWrt 24.10+ 新架构构建的固件分支开始引入轻量高效的 `apk` 包管理器（`.apk` 格式包）。这意味着你在下载第三方发布页资产时，除了看清 CPU 架构与防火墙版本，还必须核对包文件后缀与包管理器是否对应（不能把 `.ipk` 直接喂给纯 `apk` 系统）。

同时，切勿轻信网帖里一键执行的未知第三方软件源脚本（尤其是直接 `curl ... | sh` 或盲目向 `/etc/opkg/customfeeds.conf` 添加未经审核的陌生源）。所有四大插件的本体与依赖均应从各项目官方 GitHub Releases 或固件原生官方源获取，安装前核对文件校验和，防止恶意修改版内核在路由器网关层劫持全屋通信。

---

## 三、部署前必查的三道硬件与内核铁门槛

在点击「安装 `.ipk`」或执行 `opkg install` / `apk add` 之前，请先通过 SSH 登录路由器或打开 LuCI 后台「状态 -> 概览」，逐项核实以下三项硬指标。

### 3.1 门槛一：防火墙代际（`fw3` `iptables` vs `fw4` `nftables`）

这是过去几年 OpenWrt 生态变化最剧烈的底层分界线，也是导致插件装上去却完全无法转发流量的头号元凶（对应诊断档案 `diag-openwrt-fw`）：

- <strong>OpenWrt 21.02 及更早版本（`fw3` 时代）</strong>：底层使用 `iptables` 及其扩展模块（如 `iptables-mod-tproxy`、`ipset`）。旧版社区固件（许多老硬路由出厂魔改版）往往停留在这一代。
- <strong>OpenWrt 22.03 / 23.05 / 24.10 及现代 ImmortalWrt（`fw4` 时代）</strong>：官方彻底移除传统 `iptables` 栈，全面转向基于内核净过滤框架的 `nftables`（`firewall4`）。此时插件必须使用原生 `nftables` 规则（如 `kmod-nft-tproxy`、`kmod-nft-socket`、`kmod-tun`），而不再依赖旧版 `ipset` 或 `iptables-legacy`。

<strong>如何快速自检当前路由器处于哪一代防火墙？</strong>（以下命令均为只读查询，不会修改任何配置）：

```sh
ubus call system board
opkg list-installed | grep -E 'firewall|nftables|iptables'
```

如果在输出中看到 `firewall4` 与 `nftables`，说明你处于 `fw4` 环境；若看到 `firewall`（版本号为 3.x）与 `iptables`，则是 `fw3` 环境。切记：<strong>绝对不要在一个纯 `fw4` 系统里按旧博客教程强行混装依赖 `iptables-mod-tproxy` 的老版本插件</strong>，轻则规则不生效，重则破坏原有 NAT 转发导致全屋上不了网。

### 3.2 门槛二：CPU 指令集架构与内核二进制精准匹配

OpenWrt 与通用桌面 Linux 最大的区别在于嵌入式芯片种类极多，不仅 LuCI 网页前端插件（部分纯脚本为 `all`/`noarch`，但 C 编译模块区分架构）要选对，更关键的是底层代理核心（Mihomo、Xray、sing-box）的二进制文件必须与路由器芯片严丝合缝。常见三大架构对照如下：

| CPU 架构代号 | 常见硬件设备举例 | 核心二进制与选包注意事项 |
|---|---|---|
| `x86_64`（`amd64`） | Intel N100/J4125/N5105 软路由、工控机、PVE/ESXi 虚拟机 | 算力与内存通常充沛；区分 UEFI/Legacy 与传统 x86-64/v3 指令集优化版（老旧 CPU 勿选 `x86_64-v3`/AVX2 专用编译包） |
| `aarch64`（`arm64`） | 树莓派 4/5、NanoPi R2S/R4S/R5S、高通/联发科 Filogic 820/830 等中高端 ARM 硬路由 | 注意区分具体子架构目录（如 `aarch64_cortex-a53`、`aarch64_generic`、`aarch64_cortex-a72`），避免浮点或指令集不兼容 |
| `mipsel`（如 `mipsel_24kc`） | 早期经典百元 MT7621 / MT7628 等 MIPS 小内存硬路由 | 硬件算力弱且通常缺乏硬件浮点单元；需核对核心二进制是否为 `mipsle-softfloat`（软浮点），否则运行直接报 `Illegal instruction` 或无响应 |

自检本机架构的只读命令如下：

```sh
uname -m
cat /etc/openwrt_release | grep DISTRIB_ARCH
```

### 3.3 门槛三：Flash 闪存空间与 RAM 运行内存红线

很多新手看到某款 80 元的二手硬路由能刷 OpenWrt，便兴冲冲买回来想装 OpenClash，结果一安装就报错退出甚至系统只读。让我们算一笔实打实的存储与内存账：

1. <strong>Flash 闪存空间账</strong>：一套完整的代理插件环境至少包含：LuCI 界面包及运行时依赖（例如 OpenClash 需要的 Ruby/Curl/Core 工具链）+ 代理核心二进制（Mihomo 或 sing-box 压缩后通常在 8MB–18MB 左右，解压后更大）+ GeoIP / GeoSite / ASN 规则数据库（合计常在 10MB–25MB）。如果你的路由器总 Flash 只有 16MB 或 32MB，刷入基础系统后留给用户的 `/overlay` 可写分区往往只剩 <strong>3MB–12MB</strong>，根本装不下哪怕一个完整的现代核心！一旦强行写入塞满 `/overlay`，JFFS2 文件系统会退化为只读模式，导致任何修改都无法保存。
2. <strong>RAM 运行内存账</strong>：128MB 内存的硬路由在跑完无线驱动、`dnsmasq` 和系统服务后，可用空闲内存常常不足 50MB。而 Mihomo 或 sing-box 加载大型机场数百个节点加上海量 Clash 规则集、Fake-IP 映射表及并发连接追踪后，内存占用轻易突破 60MB–120MB。内存一旦耗尽，Linux 内核的 OOM Killer 就会随机杀掉核心进程甚至 `dnsmasq`，表现为「看一会儿视频网络就突然全断，过几分钟或者重启才恢复」。
3. <strong>务实硬件门槛建议</strong>：若打算在路由器长期稳定运行 OpenClash、PassWall2、Nikki 或 HomeProxy，强烈建议硬件满足 <strong>至少 128MB Flash（或具备可靠的 USB 外接扩展存储）以及 256MB 以上 RAM（多设备高频并发或加载全量规则库建议 512MB 及以上 RAM）</strong>。若手中设备不满足该门槛，最理性的做法是让路由器专注做好稳健的 PPPOE 拨号与 Wi-Fi 覆盖，把代理客户端装在手机、电脑或 Apple TV 等终端本身。

### 3.4 USB 外接存储扩容（`extroot`）与内存 Swap 的真实边界

有些折腾玩家手头只有 16MB Flash 的带 USB 接口旧路由器，常会想到通过插入 U 盘配置 `extroot`（把 `/overlay` 挂载到外部 USB 存储）并开启 Swap 虚拟内存来强行安装 OpenClash。这里需要讲清真实的工程边界：

- <strong>`extroot` 确实能解决 Flash 空间不足</strong>：把几十 MB 的核心二进制和 GeoSite 规则库放进外接 U 盘后，不会再轻易触发 `/overlay` 爆满只读的问题，但前提是 U 盘品质可靠且供电稳定，否则 U 盘掉盘会导致路由器重启后配置丢失或插件失效。
- <strong>Swap 无法拯救低主频 CPU 与极小物理内存</strong>：把运行中的 Mihomo 或 sing-box 路由表与并发连接缓存换出到慢速 U 盘 Swap 中，会导致全屋网页延迟瞬间飙升到数秒甚至直接卡死；同时老式单核/双核 MIPS 芯片在进行高频加密解密时 CPU 长期满载 100%，往往跑不满百兆宽带。因此，「16MB Flash + 128MB RAM 强刷重型插件」在投入产出比上远不如直接升级到一台入门级 ARM64 或 x86_64 软路由，或者回归各终端分别装客户端的轻量方案。

---

## 四、DNS 劫持链路、`dnsmasq` 协作与典型模式辨析

在 OpenWrt 上，「节点测速绿了但全屋网页打不开」（对应诊断档案 `diag-dns`）90% 源自局域网 DNS 劫持链路没有理顺。

<img src="/diagrams/client-core-map.svg" alt="代理客户端、底层网络内核与操作系统路由及 DNS 协作架构图" width="960" height="440" loading="lazy" />

### 4.1 `dnsmasq` 与代理核心的 53 端口协作关系

在标准 OpenWrt 局域网中，所有手机、电脑连上 Wi-Fi 后通过 DHCP 拿到的默认 DNS 服务器地址就是路由器本身的 LAN IP（例如 `192.168.1.1:53`），监听该端口的是系统级服务 `dnsmasq`。当你启用 OpenClash、PassWall2、Nikki 或 HomeProxy 时，通常存在两种常见的 DNS 接管路径：

- <strong>路径 A：`dnsmasq` 作为前端缓存，将上游转发给核心（推荐且相对安全）</strong>：`dnsmasq` 继续稳稳守住 53 端口，负责局域网本地域名解析（如 `openwrt.lan`、NAS 内网主机名），同时把外网域名请求转发给代理核心监听的高位 DNS 端口（如 `7874` 或 `5353`）。即使代理核心意外挂掉，关闭转发后 `dnsmasq` 也能迅速恢复本地解析。
- <strong>路径 B：防火墙重定向或核心直接接管 53 端口</strong>：如果配置不当，让核心去强行抢占 `0.0.0.0:53` 而 `dnsmasq` 仍占着端口，核心就会启动失败；或者两者形成转发死循环（`dnsmasq -> 核心 -> 核心上游又指回 127.0.0.1:53`），导致 CPU 瞬间 100% 且所有域名超时。

### 4.2 Redir-Host vs Fake-IP 与旁路由（旁路网关）注意要点

在 OpenClash / Mihomo 生态中，你经常会遇到两个运行模式名词：

- <strong>Redir-Host（真实 IP 映射）</strong>：客户端先向安全 DNS 查询真实公网 IP，再由规则判断走直连还是代理。兼容性好，对局域网内网穿透、游戏主机 NAT 类型检测和某些不认虚拟 IP 的软件最友好，但首次域名解析略慢于 Fake-IP。
- <strong>Fake-IP（虚假保留 IP 池，如 `198.18.0.0/16`）</strong>：路由器收到任何外网域名查询时，立刻毫秒级返回一个 `198.18.x.x` 的保留地址给手机/电脑，等真实数据包发到路由器后再由核心还原域名并走代理。响应极快且能彻底规避本地 DNS 污染，但需要注意两点：第一，若路由器重启或重置映射表，终端缓存的旧 `198.18.x.x` 会短暂失效（需刷新终端网络或重启网卡）；第二，某些需要获取真实目标 IP 才能正常运行的局域网服务或游戏联机，需将相关域名加入 `fake-ip-filter` 直连过滤列表。

若采用「<strong>主路由负责拨号与 Wi-Fi + OpenWrt 旁路网关（单臂旁路由）</strong>」架构，则必须额外核对：非必要不乱改主路由 DHCP 除非已验证旁路由极其稳定；对不想受旁路由波动影响的设备（如工作电脑或智能门锁），可在主路由手动维持原有网关，仅把需要分流的电视盒子的网关和 DNS 指向旁路由 IP。

### 4.3 主路由模式 vs 单臂旁路由（旁路网关）拓扑对比

家庭网络中部署 OpenWrt 代理插件，本质上有两种物理拓扑可选，两者在性能、容错率与配置复杂度上差异极大：

| 对比维度 | 主路由模式（光猫桥接 -> OpenWrt 拨号） | 单臂旁路由模式（主路由拨号 + OpenWrt 接在 LAN 口） |
|---|---|---|
| 网络结构与损耗 | 单层 NAT，内网设备直连网关，转发路径最短 | 所有走代理的设备需在局域网绕行一次旁路由，对单网口转发效率有要求 |
| 容灾与降级难度 | 一旦插件把防火墙或 `dnsmasq` 弄崩，全家设备立即全断 | 主路由保持原状，哪怕拔掉旁路由网线、把终端改回主路由网关，全家立刻恢复正常上网 |
| 设备按需分流灵活性 | 通过插件内置的访问控制（黑白名单 IP/MAC）区分直连设备 | 既可以在主路由全屋下发旁路由网关，也可以保持主路由默认网关，仅在需要代理的设备（如 Apple TV / 电脑）上手动修改网关与 DNS 指向旁路由 |
| 防坑重点 | 严格保护光猫 PPPOE 拨号稳定性与无线驱动兼容 | 单网口旁路由在关闭「桥接/硬件加速」冲突、关闭 IPv6 通告干扰及防止双 `dnsmasq` 抢 DHCP 上必须仔细核对 |

<strong>旁路由三条最易踩的隐藏配置陷阱</strong>：

1. <strong>忘记关闭旁路由的 DHCP 服务器</strong>：在一个局域网里只能有一台主 DHCP 服务器（通常由主路由担任）。如果旁路由也开着 DHCP 抢着分配 IP，家里设备每次连 Wi-Fi 都会随机拿到冲突网关，导致网络时断时续。正确做法是在旁路由「网络 -> 接口 -> LAN -> DHCP 服务器」中勾选「忽略此接口（Ignore interface）」。
2. <strong>单网口防火墙 NAT（IP 动态伪装）与 SYN 洪泛误判</strong>：部分单网口旁路由架构中，客户端请求发给旁路由、而回包如果直接由主路由返回客户端，会因非对称路由导致 TCP 状态表异常。常见稳妥做法是在旁路由 LAN 防火墙开启必要的 IP 动态伪装（Masquerade）或确保回程流量对称，同时在排查阶段暂关不兼容的硬件 Flow Offloading（硬件流卸载），因为部分硬路由开启硬件流卸载后会绕过软件代理钩子。
3. <strong>IPv6 广播抢占与半双栈泄漏</strong>：国内运营商宽带普遍给主路由下发公网 IPv6 前缀。如果旁路由既没有完善接管 IPv6 代理转发、又开了 RA/DHCPv6 通告，手机和电脑拿到 IPv6 DNS 后就会直接跳过旁路由直连海外，导致「规则看似配置好了，却始终打不开部分仅限代理的站点」。前期调试最稳妥的办法是在旁路由接口暂且禁用多余的 IPv6 通告，确保全链路可控后再按需开启。

### 4.4 智能电视（Apple TV）与游戏主机（Switch / PS5）分流实战

很多人折腾 OpenWrt 的初衷就是为了客厅大屏设备和游戏主机，但这两类设备对路由器的要求截然相反：

- <strong>Apple TV / Android TV 流媒体设备</strong>：主要依赖稳定的 TCP/TLS 转发与干净的 DNS 解析（避免流媒体平台识别出跨区 DNS 泄漏或高风控机房 IP）。建议优先在路由器上为电视分配静态 DHCP 租约固定局域网 IP，并在代理插件中将其纳入代理分流组；同时注意部分机场对特定流媒体地区（如香港、台湾、新加坡、日本、美国）的节点分组不同，可在策略组里为电视相关域名单独指定固定地区节点，避免自动测速跳来跳去触发流媒体风控踢下线。
- <strong>Nintendo Switch / PlayStation 5 / Xbox 游戏主机</strong>：<strong>千万不要盲目把游戏主机所有流量都无脑塞进普通网页代理节点</strong>！游戏联机高度依赖原生 UDP 直连与宽松的 NAT 类型（NAT Type A / B 或 Open），而经过普通机场节点中转往往会导致联机延迟翻倍、掉线甚至 NAT 类型退化为严格的 D 类。最合理的配置是在 PassWall2 / OpenClash / Nikki 的分流规则或访问控制中，<strong>对游戏联机 UDP 端口与国内直连区保持直连</strong>，仅把商店浏览、游戏更新下载域名或确实存在地区验证的登陆接口按需走分流规则（如果开启了 Hysteria 2 或 UDP 转发功能，也需确保核心版本及上游节点支持稳定的 Full Cone NAT）。

---

## 五、OpenWrt 机场订阅兼容性与家庭流量预算核算

并不是随便买一家便宜机场，都能直接把账号塞进 OpenWrt 路由器里跑。购买之前，必须经过与桌面/手机完全一致的<strong>第三方订阅准入审查</strong>。

### 5.1 路由器端绝对不能踩的「封闭客户端」坑

OpenWrt 上所有的开源插件（OpenClash、PassWall2、Nikki、HomeProxy）都<strong>只认识标准开放格式</strong>：即 `Clash YAML`、`sing-box JSON` 或通用节点分享链接（`vless://`、`ss://`、`trojan://` 等），无法运行任何机场的 Windows/Android 闭源专属登录客户端。

对照本站 [K-Bridge 兼容性查询](/compatibility/) 与 [34 家品牌档案](/brands/)：

- <strong>适合在购买后核对面板导入 OpenWrt 的品牌方向</strong>：例如 <strong>[光速云](/brands/guangsuyun/)</strong> 在兼容性记录 `compat-5` 中明确了若获取标准 Mihomo Clash YAML 订阅，可在核对 OpenWrt 固件内核与路由器性能后接入 OpenClash（原资料记录其具备 VLESS 协议与 IEPL/企业级内网专线架构）；<strong>[小明 Cloud](/brands/xiaoming-cloud/)</strong> 资料同样列明支持 Clash 第三方订阅。
- <strong>路由器用户必须避开或提前严格核实的套餐</strong>：例如 <strong>[快狸](/brands/kuaili/)</strong> 常规月付套餐明确限制仅限自研客户端，不支持 Clash 第三方订阅（仅一次性套餐开放）；<strong>[隐形人](/brands/invisible/)</strong>、<strong>[灵猫网络](/brands/civetnet/)</strong>、<strong>[闪跃](/brands/flashleap/)</strong>、<strong>[全球云](/brands/globalcloud/)</strong>、<strong>[SOGO云](/brands/sogoyun/)</strong> 均在资料中记录专属客户端登录且不提供订阅链接；<strong>[暮光加速](/brands/twilight/)</strong>、<strong>[飞猫云](/brands/flycat/)</strong>、<strong>[微风网络](/brands/breezenet/)</strong> 等未在原清单统一明确 Clash 订阅细节的品牌，也应在下单前向官方核实是否开放通用 Clash YAML / sing-box 订阅。

### 5.2 全屋转发的流量与预算核算（基于 `plans.json` 实录）

很多用户单人用手机电脑每月只需要 50GB 流量，但一旦部署到 OpenWrt 路由器接管全屋设备，流量消耗会因为系统更新、客厅电视流媒体与多台终端并发而倍增。结合资料库实际套餐档位，家庭网关场景建议按以下三类梯度评估：

1. <strong>轻度双人/小户型网关（建议先月付验证再看年付）</strong>：若家中主要是手机、电脑与偶尔电视浏览，可关注月付 150GB–268GB 档位进行首月真实用量摸底，例如 [光速云·极速版](/brands/guangsuyun/) 25 元/月（168GB/月）或流光版 34 元/月（268GB/月）；务必注意像光速云轻量版 99 元/年（69GB/月）这类小流量年付档，若全家全天挂在路由器上极易月中耗尽。
2. <strong>客厅 4K 流媒体与多终端高频家庭</strong>：建议在首月实测后评估 500GB 以上月付档（例如光速云量子版 68 元/月 568GB 或无界版 138 元/月 900GB；暮光加速旗舰版 100 元/月 700GB），且务必配置严格的国内直连分流与大文件下载绕过规则，防止国内网盘、系统镜像更新或 P2P 下载白白烧掉代理流量。
3. <strong>备用容灾不限时路线</strong>：如果在主路由配置了主备两条线路（故障自动切换），备用线路最适合选择不按月清零的一次性流量包（如光速云 147 元 247GB 一次性档，或暮光加速 219 元 150GB / 529 元 400GB 一次性档），平时主线正常时不消耗备用额度，主线波动时自动顶上。

### 5.3 OpenWrt 适用机场品牌实查对照表

结合 [K-Bridge 兼容性矩阵](/compatibility/) 与品牌原始字段，OpenWrt 路由器用户在选购前可直接参考下表避坑：

| 品牌代表 | 资料记载协议与订阅政策 | OpenWrt 插件接入可行性 | 购前行动建议 |
|---|---|---|---|
| [光速云](/brands/guangsuyun/) | VLESS；明确列出自研端及 Clash/Shadowrocket 第三方订阅 | 有条件支持 OpenClash（`compat-5`） | 核对后台是否为标准 Mihomo Clash YAML，并确保路由器固件与硬件性能达标 |
| [小明 Cloud](/brands/xiaoming-cloud/) | VLESS；资料列 Clash/Shadowrocket 第三方订阅 | 具备导入 Clash YAML 基础 | 结合家庭实际负载先行月付测试，核对协议与节点可用状态 |
| [快狸](/brands/kuaili/) | VLESS；常规月付需自研客户端，仅一次性套餐开放第三方订阅 | 常规月付不可接入路由器；仅一次性套餐有条件支持 | 路由器用户切忌误购快狸常规月付，且当前清单缺失其一次性套餐具体价格 |
| [隐形人](/brands/invisible/)、[灵猫网络](/brands/civetnet/)、[闪跃](/brands/flashleap/)、[全球云](/brands/globalcloud/)、[SOGO云](/brands/sogoyun/) | 原文或正文记录专属客户端登录、无订阅链接 | 不适用 OpenWrt 第三方插件 | 无法提供通用 Clash/sing-box 订阅的套餐不应买来用于路由器网关 |
| [暮光加速](/brands/twilight/)、[飞猫云](/brands/flycat/)、[微风网络](/brands/breezenet/)、[一翻云](/brands/yifanyun/) | 原资料未统一明确具体第三方软件列表或存在自研端说明 | 未知 / 待核实 | 下单前务必先向官方确认是否开放标准 Clash YAML、sing-box JSON 或节点 URI |

---

## 六、四大插件规则集精简与稳定运行调优实务

装好插件并导入订阅只是第一步，想要路由器几个月不重启、不死机、不误伤内网设备，必须做好以下四项日常运维调优：

1. <strong>精简 GeoIP 与 GeoSite 规则库，给小闪存留出呼吸空间</strong>：全量社区 GeoSite 数据库动辄十余 MB，包含数万条冷门海外域名。如果路由器闪存空间在 64MB–128MB 之间，建议在 OpenClash 或 PassWall2 设置中开启「精简版（Lite）规则数据库」或关闭不必要的规则自动高频更新，避免每次更新都在 `/tmp` 或 `/overlay` 写入临时大文件导致存储空间瞬间溢出。
2. <strong>配置严谨的 Fake-IP 与内网直连过滤列表</strong>：开启 Fake-IP 模式时，务必将路由器本地管理域名、局域网主机后缀（`.lan`、`.local`）、常用国内银行客户端域名、网盘 P2P 域名以及公司内网 VPN 域名加入 Fake-IP 过滤白名单，防止这些服务因为拿到 `198.18.x.x` 虚拟地址而报错无法连接。
3. <strong>错峰设置订阅自动更新与延迟检测频率</strong>：千万不要把所有设备的定时订阅更新和高频测速全设成每 5 分钟一次。高频 URL-Test 自动测速不仅会在低端硬路由上持续消耗 CPU 资源，还可能在机场节点短暂抖动时频繁切换出口 IP，导致正在登录的账号或 AI 会话（ChatGPT / Claude）因 IP 频繁跳变而被风控。建议将订阅更新周期设为每天凌晨低峰时段一次（或按需手动更新），测速间隔设为 300–600 秒并设置合理的容差阈值（Tolerance）。
4. <strong>主备机场订阅与故障转移组搭配</strong>：在 OpenClash 或 HomeProxy 中，可以将主力月付套餐（例如 [光速云](/brands/guangsuyun/) 极速版或量子版）设为默认优选组，同时把一份不限时一次性备用套餐作为 `Fallback`（故障转移）兜底组。只有当主力组全部节点探测超时时，核心才会自动接管切换至备用线路，兼顾稳定性与流量经济性。

### 6.1 订阅凭据安全、闪存磨损保护与散热运维规范

路由器属于 7×24 小时全年无休运行的嵌入式网络基础设施，日常维护除了关注节点通断，还必须兼顾隐私安全与硬件寿命：

- <strong>订阅转换安全</strong>：部分 OpenWrt 用户习惯使用 PassWall2 或 HomeProxy，在导入仅提供 Clash YAML 的机场链接时切勿把含有个人认证 Token 的完整订阅地址粘贴到陌生网站进行在线格式转换，以免个人套餐流量被第三方转换站窃取滥用。应优先选择机场后台原生提供的通用订阅入口或兼容对应格式的插件直接本地解析。
- <strong>减少 Flash 闪存频繁读写磨损</strong>：嵌入式路由器内部的 SPI Flash 或 eMMC 擦写寿命远低于电脑固态硬盘。配置 OpenClash、Nikki 等插件的运行日志路径与临时缓存目录时，务必确认实时调试日志与高频更新的 GeoIP 临时缓存落在内存文件系统 `/tmp` 下，不要把动辄数十 MB 的调试日志长期持久化写入 `/overlay` 闪存分区，避免半年后闪存出现坏块或空间耗尽。
- <strong>关注紧凑机身散热与无线干扰</strong>：紧凑型无风扇金属壳软路由（如四网口 N100/J4125）或塑料壳硬路由在连续跑满百兆以上加密转发时，SoC 温度极易突破 75°C 引发降频卡顿。建议保留底部通风空间或加装静音 USB 小风扇辅助散热，切勿把路由器塞进密闭弱电箱后盖板内长期满载运行。

---

## 七、OpenWrt 常见报错日志与断流定位手册

遇到问题时，切忌「重启大法」掩盖症状。打开对应插件的「运行日志（Logs）」或通过 SSH 执行 `logread | tail -n 50`，对照下表快速定位真实根因（对应本站 [故障诊断中心](/diagnostics/)）：

| 日志特征或典型症状 | 对应底层根因 | 可逆排查与解决动作 |
|---|---|---|
| `nft` 命令报错或 `Table inet ... does not exist` | `fw3` 与 `fw4` 防火墙不匹配，或缺少 `kmod-nft-tproxy` / `kmod-nft-socket` 内核模块 | 核对 `ubus call system board` 确认固件版本；对照插件官方文档补齐 `fw4` 对应的 `kmod` 包，切勿混装旧版 `iptables` 插件 |
| `No space left on device` 或设置保存后重启还原 | 路由器 `/overlay` 分区被核心二进制、GeoIP 数据库或调试日志彻底写满 | 先暂停插件并删除 `/tmp` 或插件缓存目录下多余的核心备份文件与大体积日志；确认 `df -h /overlay` 留有余量 |
| 启动核心立即退出，报 `Illegal instruction` 或无输出 | 下载的 Mihomo / Xray / sing-box 核心二进制 CPU 架构或浮点参数与芯片不匹配 | 用 `uname -m` 核对架构；如 `mipsel` 设备需核实是否误用了硬浮点版本而未选 `softfloat` 版本 |
| 路由器重启后所有节点 TLS/VMess 全红超时 | 嵌入式无电池路由器断电重启后系统时间回到出厂年份，NTP 尚未同步即拉起核心 | 核对系统「系统 -> 时间同步」NTP 服务器可达性，并确保代理插件在获取正确系统时间后再启动连接（或放行 NTP 123 端口直连） |
| 节点全部绿灯延迟正常，但手机网页打不开 | `dnsmasq` 与代理核心 53 端口冲突、形成 DNS 转发死循环，或手机缓存了失效的 Fake-IP | 检查 `netstat -tulnp | grep :53` 确认监听者唯一；临时切换至 Redir-Host 对比，并刷新手机端 Wi-Fi 重连清理 DNS 缓存 |
| 更新订阅提示 `Connection timed out` 或节点全空 | 开启全局代理时用了已失效的旧节点去拉取订阅、订阅域名被本地干扰，或格式不匹配 | 先临时停用代理让路由器直连拉取订阅；核对机场后台提供的是 Clash YAML 还是节点 URI，勿将格式选错 |

---

## 八、OpenWrt 配置备份、安全调试与紧急回滚 SOP

在路由器上操作网络与防火墙插件，<strong>「没有备份就等于裸奔」</strong>。无论你是第一次装插件，还是准备把 OpenClash 升级替换成 Nikki 或 HomeProxy，请严格执行以下可逆工作流。

### 8.1 变更前强制备份（LuCI 与 SSH 双重保险）

<strong>方式一：LuCI 网页后台图形化备份（新手必做）</strong>

1. 登录 OpenWrt 管理后台，进入顶部菜单「系统（System）-> 备份与升级（Backup / Flash Firmware）」。
2. 在「备份（Backup）」区域点击「生成备份（Generate archive）」，浏览器会下载一个类似 `backup-OpenWrt-YYYY-MM-DD.tar.gz` 的压缩包到你电脑本地硬盘。
3. 确认文件大小非零，将其妥善留在电脑桌面（即使待会儿路由器彻底上不了外网，你只要用网线直连路由器 LAN 口依然能打开后台上传这个压缩包一键还原）。

<strong>方式二：SSH 命令行对核心配置文件打快照（进阶快捷）</strong>

```sh
mkdir -p /root/jk_backup
cp /etc/config/network /etc/config/dhcp /etc/config/firewall /root/jk_backup/
sysupgrade -b /root/jk_backup/pre-proxy-backup.tar.gz
ls -lh /root/jk_backup/
```

### 8.2 新插件上线安全验证四步法

1. <strong>第一步：离线验包与空间余量核对</strong>：执行 `df -h /overlay` 确认剩余可写空间显著大于插件及核心总体积；执行 `free -m` 确认空闲内存足够。
2. <strong>第二步：先关闭自启，手动前台验证配置</strong>：导入机场订阅后，先不要勾选「开机自启」，在插件日志页观察核心是否能正常下载或加载配置文件、是否报 YAML 语法错误或缺少核心二进制。
3. <strong>第三步：验证局域网 DNS 与直连网站</strong>：启动插件后，先在电脑打开一个国内常用网页和一个已知海外测试页，同时检查 `dnsmasq` 与局域网 NAS 是否依然能秒开，确认无 DNS 环路与内网阻断。
4. <strong>第四步：确认稳定运行 24 小时后再开启开机自启</strong>：避免有缺陷的配置在半夜自动重启后把全家锁死在断网状态。

### 8.3 断网紧急回滚 SOP（从轻到重三级恢复）

如果不幸在调试后发现电脑打不开任何网页，按以下顺序冷静回滚，99% 的情况无需重刷固件：

1. <strong>一级恢复（能进 LuCI 后台或 SSH）</strong>：进入代理插件界面直接关闭总开关并取消开机自启；若后台插件页面报错，直接进入「系统 -> 备份与升级 -> 恢复备份」，上传第一步保存的 `backup-*.tar.gz` 压缩包并等待路由器重启即可回到修改前状态。若可通过 SSH 连接但网页卡顿，执行命令清理异常插件服务并重启防火墙与 DNS：

```sh
/etc/init.d/openclash stop 2>/dev/null || true
/etc/init.d/passwall2 stop 2>/dev/null || true
/etc/init.d/nikki stop 2>/dev/null || true
/etc/init.d/homeproxy stop 2>/dev/null || true
/etc/init.d/firewall restart
/etc/init.d/dnsmasq restart
```

2. <strong>二级恢复（后台无响应但 DHCP 正常）</strong>：将电脑网卡手动临时配置为路由器同网段静态 IP（如 `192.168.1.100`，掩码 `255.255.255.0`，网关与 DNS 填路由器 IP `192.168.1.1`），通过网线直连 LAN 口尝试 SSH 登录并执行一级恢复或使用 `sysupgrade -r /root/jk_backup/pre-proxy-backup.tar.gz && reboot` 恢复快照。
3. <strong>三级兜底（OpenWrt Failsafe 安全模式）</strong>：当错误插件在开机启动瞬间就耗尽内存或锁死所有网络端口时，根据具体路由器型号在通电启动指示灯闪烁窗口期按住物理 Reset 键进入 Failsafe 模式，使用 `192.168.1.1` Telnet/SSH 登录后挂载分区并手动还原或重置配置。正因如此，前期保持一份本地 `tar.gz` 备份比什么都重要。

---

## 九、OpenWrt 路由器部署前核对清单（Checklist）

- [ ] <strong>固件分支与防火墙核对</strong>：已用 `ubus call system board` 与 `opkg list-installed` 确认是 OpenWrt（21/22/23/24）还是 ImmortalWrt，分清 `fw3` (`iptables`) 与 `fw4` (`nftables`)，绝不混装 Nikki（需 24.10+）或跨代际 `ipk`。
- [ ] <strong>CPU 架构精准对齐</strong>：已核对 `uname -m` 与 `DISTRIB_ARCH`，确保 LuCI 插件和 Mihomo / Xray / sing-box 内核二进制匹配 `x86_64`、`aarch64` 或 `mipsel` 软浮点要求。
- [ ] <strong>存储与内存硬门槛</strong>：已用 `df -h` 与 `free -m` 确认拥有充裕的 Flash 剩余空间（建议 >= 128MB 总闪存）与运行内存（建议 >= 256MB RAM），不强行在 16MB/32MB 小闪存硬路由硬塞全量规则。
- [ ] <strong>机场订阅与条款确认</strong>：已在 [K-Bridge 兼容性查询](/compatibility/) 确认所选机场开放标准 Clash YAML 或 sing-box 订阅，且家庭全屋流量需求与该套餐额度、并发条款匹配。
- [ ] <strong>本地备份档案已落盘</strong>：已将完整的 `backup-*.tar.gz` 系统配置备份下载至个人电脑硬盘，清楚网线直连恢复步骤。
- [ ] <strong>分流绕过与隐私保护</strong>：已完成国内直连规则与内网网段排除配置，绝不把个人订阅链接提交给不可信的第三方在线格式转换网站。
