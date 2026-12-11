---
title: OpenClash 使用指南与固件核对：Mihomo 内核、fw3/fw4 防火墙与回滚 SOP｜机场跨 JichangK
shortTitle: OpenClash
description: 深度解析 OpenWrt 路由器插件 OpenClash 的部署架构：Mihomo 内核与 x86_64/aarch64/mipsel 架构匹配、fw3(iptables) 与 fw4(nftables) 防火墙冲突治理、Flash 闪存与 RAM 内存测算、与 PassWall2/Nikki/HomeProxy 深度选型对比，以及完整的配置备份与断网回滚 SOP。
schemaType: SoftwareApplication
appName: OpenClash
operatingSystem: OpenWrt
sectionTag: 客户端深评 · 路由器端
dataStatusLabel: 高度依赖固件与架构 · 2026-12-10
sourceNote: 通用机场代理客户端大全 V2.0、OpenWrt 平台档案与 K-Bridge 兼容性矩阵
datePublished: '2026-12-10'
dateModified: '2026-12-10'
faqs:
  - q: "为什么 OpenClash 导入光速云或其他支持 Clash 的订阅后，节点绿了却全屋打不开网页？"
    a: "在路由器网关架构下，节点导入成功仅代表配置文件被读取，实际能否透明转发取决于三层条件：是否已下载匹配路由器 CPU 架构的 Mihomo 内核二进制文件、OpenWrt 防火墙（fw3 iptables vs fw4 nftables）对应的 kmod 内核模块是否完整安装，以及 dnsmasq 与 OpenClash 之间的 53 端口 DNS 劫持链路是否形成环路或阻塞。"
  - q: "OpenClash 到底需要多大的路由器 Flash 闪存与 RAM 运行内存？"
    a: "千万不要在 16MB 或 32MB Flash 闪存、128MB 内存的百元旧硬路由上硬装 OpenClash。OpenClash 插件连同 Ruby/curl 运行依赖、Mihomo 核心二进制以及 GeoIP/GeoSite 规则库往往需要数十 MB 存储空间与 60MB–120MB 运行内存。强烈建议具备至少 128MB Flash（或可靠外接扩展）与 256MB 以上 RAM，多设备高并发建议 512MB 及以上内存。"
  - q: "OpenClash、PassWall2、Nikki 和 HomeProxy 四个 OpenWrt 插件应该怎么选？"
    a: "如果希望直接沿用机场标准的 Clash YAML 策略组、需要兼容 fw3 到 fw4 的各类固件且硬件资源充裕，选择生态最成熟的 OpenClash；若运行 OpenWrt 24.10 及以上且为 firewall4 环境并想用轻量 Mihomo 方案，可核对 Nikki；若使用 ImmortalWrt 下的 ARM64/AMD64 设备并倾向 sing-box 原生架构，优先核对 HomeProxy；若需要 Xray 与 sing-box 双核切换及精细设备访问控制，选择 PassWall2。"
  - q: "如何确认我的路由器属于 fw3（iptables）还是 fw4（nftables）防火墙？"
    a: "可通过 SSH 登录路由器运行只读诊断命令 ubus call system board 与 opkg list-installed | grep -E 'firewall|nftables|iptables'。OpenWrt 21.02 及更早版本通常为 fw3（iptables），而 OpenWrt 22.03、23.05、24.10 及现代 ImmortalWrt 已全面转向 fw4（firewall4 / nftables）。切勿把旧版 iptables 教程的 ipk 依赖包混装进 fw4 系统。"
  - q: "为什么路由器安装好 OpenClash 后启动核心会立即闪退或提示 Illegal instruction？"
    a: "这是最典型的 CPU 指令集架构或浮点运算参数不匹配。x86_64（amd64）、aarch64（arm64）与 mipsel 三大平台各自存在细分变体：例如老旧 x86 处理器不支持 x86_64-v3（AVX2）优化内核，而经典的 MT7621 等 mipsel_24kc 路由器则往往需要专门的 mipsle-softfloat 软浮点版本内核，选错版本就会直接触发非法指令崩溃。"
  - q: "OpenWrt 23.05 可以直接换装最新版的 Nikki 代替 OpenClash 吗？"
    a: "不能按当前版本直接承诺兼容。根据 Nikki 官方项目 README 明确标注的前置要求，最新版要求 OpenWrt 不低于 24.10、Linux 内核不低于 5.13 且运行 firewall4。OpenWrt 23.05 用户如需轻量方案，应核实历史兼容版本或继续使用匹配 fw4 依赖的 OpenClash / PassWall2。"
  - q: "路由器挂 OpenClash 给全屋设备用，与电脑单独装 Clash Verge Rev 相比有哪些风险？"
    a: "路由器掌控全屋 DHCP、网关与 dnsmasq 53 端口解析，一旦插件规则崩溃或 Flash 写满，全家手机、电脑、电视与智能家居会同时断网，排障门槛远高于桌面软件随时退出的可逆性。单人办公或出差场景通常在终端装 Clash Verge Rev 更稳妥；仅当需要接管 Apple TV、智能电视或游戏主机等无法装客户端的设备时，才建议部署路由器透明代理。"
  - q: "OpenClash 部署或升级翻车导致全屋断网，如何最快安全回滚？"
    a: "在安装任何插件前必须通过 LuCI 后台「系统 -> 备份与升级 -> 生成备份」把 backup-*.tar.gz 下载到个人电脑本地。断网时先关闭插件开机自启并停止 openclash 服务、重启 firewall 与 dnsmasq；若无法打开管理页，可通过网线直连 LAN 口配置同网段静态 IP 上传本地备份包还原，或进入 OpenWrt Failsafe 安全模式重置。"
  - q: "购买了任意机场都能导入 OpenClash 吗，家庭流量预算怎么算？"
    a: "绝对不能保证。OpenClash 只能读取开放了标准 Clash YAML 或节点 URI 的第三方订阅（例如光速云在兼容性矩阵 compat-5 中标注若使用标准 Mihomo YAML 可有条件接入，同时需核对固件与硬件性能）；像快狸常规月付、隐形人、灵猫网络、闪跃、全球云、SOGO云等仅限专属客户端的套餐无法运行在路由器上。此外全屋流量极易跑爆 69GB/月 轻量档，建议先用 168GB–568GB 月付档实测摸底。"
---

# OpenClash 客户端详解：OpenWrt 透明代理、架构内核匹配与防变砖指南

<strong>先看结论</strong>：<strong>OpenClash</strong>（官方开源仓库 [vernesong/OpenClash](https://github.com/vernesong/OpenClash)）是 OpenWrt 与 ImmortalWrt 路由器固件生态中使用最广泛、功能最完备的 LuCI 透明代理管理插件，底层主要调度 <strong>Mihomo（原 Clash.Meta）</strong> 内核并结合路由器的防火墙钩子与 `dnsmasq` 服务，实现对局域网内智能电视、Apple TV、游戏主机、手机与电脑的无感统一分流。然而，路由器插件与桌面端 [Clash Verge Rev](/clients/clash-verge-rev/) 本质完全不同——<strong>桌面端装错只影响一台电脑，OpenClash 装错会直接锁死全屋宽带</strong>。成功稳定运行 OpenClash 必须同时满足四道硬门槛：<strong>CPU 指令集与 Mihomo 二进制精确匹配、`fw3` (`iptables`) 与 `fw4` (`nftables`) 防火墙依赖对齐、充裕的 Flash 闪存与 RAM 运行内存，以及部署前落盘的备份回滚 SOP</strong>。

<div class="jk-grid jk-grid-3" style="margin: 18px 0;">
  <div class="jk-card">
    <h3>OpenWrt 平台全景指南</h3>
    <p>对比主路由与单臂旁路由拓扑，深入拆解路由器网关透明代理的全局影响。</p>
    <p><a href="/platforms/openwrt/">阅读 OpenWrt 平台指南 →</a></p>
  </div>
  <div class="jk-card">
    <h3>K-Bridge 机场兼容矩阵</h3>
    <p>购买前确认机场是否开放标准 Clash YAML 订阅，避开纯专属端限制套餐。</p>
    <p><a href="/compatibility/">查询品牌兼容状态 →</a></p>
  </div>
  <div class="jk-card">
    <h3>路由器故障诊断中心</h3>
    <p>定位 nft 报错、overlay 空间耗尽、53 端口死循环与节点通但打不开网页。</p>
    <p><a href="/diagnostics/">进入排障档案 →</a></p>
  </div>
</div>

---

## 一、OpenClash 工作原理与路由透明代理边界

许多用户在电脑上用惯了桌面代理软件，以为把 OpenClash 装进路由器也只是「多了一个装在路由器上的软件」。事实远非如此。理解 OpenClash 的底层工作链路，是避开「全屋断网」的第一课。

<img src="/diagrams/client-core-map.svg" alt="OpenClash LuCI 管理界面、Mihomo 代理内核与 OpenWrt 防火墙及 dnsmasq 协作架构示意图" width="960" height="440" loading="lazy" />

1. <strong>三层耦合结构</strong>：
   - <strong>控制界面层（`luci-app-openclash`）</strong>：运行在路由器 Web 后台（uHTTPd + LuCI）的一组 Lua/Shell 控制脚本，负责订阅拉取、YAML 覆写拼装、核心启停与运行状态展示。
   - <strong>核心转发层（`Mihomo` 二进制）</strong>：实际驻留在 `/etc/openclash/core/` 目录下的独立代理核心进程，负责解析 Clash YAML 节点、执行 VLESS / Shadowsocks / Trojan / Hysteria 2 等加密握手与规则匹配。
   - <strong>系统网络劫持层（防火墙 + `dnsmasq`）</strong>：通过 `iptables`（`fw3`）或 `nftables`（`fw4`）将局域网设备发往网关的 TCP/UDP 流量重定向给 Mihomo 监听端口，同时协同 `dnsmasq` 接管局域网 53 端口的域名解析请求。
2. <strong>故障半径与单机端截然不同</strong>：在电脑上用 [Clash Verge Rev](/clients/clash-verge-rev/) 或 [v2rayN](/clients/v2rayn/) 遇到配置报错，只要退出软件就能瞬间恢复上网；但在 OpenWrt 上，只要 OpenClash 注入的防火墙重定向表残留或 `dnsmasq` 转发环路卡死，家里所有连接 Wi-Fi 的手机、办公电脑、监控摄像头都会同时断网。因此，<strong>如果只是单人出差或仅需一两台电脑手机使用，直接在终端装原生客户端往往更省心、更安全可控</strong>；只有明确需要让 Apple TV、电视盒子或无法安装软件的终端统一接入分流时，才值得折腾路由器透明代理。

---

## 二、安装前硬件与内核第一门槛：CPU 架构与 Mihomo 核心匹配

安装 OpenClash 最大的初学者陷阱是：「我明明在 LuCI 软件包里装好了 `luci-app-openclash`，导入光速云或自建订阅后点击启动，为什么底部一直提示『内核文件缺失』或者启动两秒后自动停止？」——因为<strong>LuCI 插件包本身通常不包含针对你路由器特定芯片编译的 Mihomo 核心二进制文件</strong>（或者需要匹配架构单独下载放置到 `/etc/openclash/core/clash_meta`）。

### 2.1 三大主流 OpenWrt CPU 架构自检与选包规则

在下载插件包与核心前，先通过 SSH 登录路由器执行两条只读查询命令（不改变任何配置）：

```sh
uname -m
cat /etc/openwrt_release | grep DISTRIB_ARCH
```

根据输出结果，严格对照下表匹配对应的架构版本：

| 芯片架构大类 | 常见硬件代表设备 | 核心二进制匹配要点与常见翻车坑 |
|---|---|---|
| <strong>`x86_64`（`amd64`）</strong> | Intel N100/J4125/N5105 软路由、工控机、PVE/ESXi 虚拟机 | 算力最充沛。注意区分标准 `amd64`（`x86-64`）与 `amd64-v3`（要求 AVX2 指令集优化版）。老旧赛扬 J1900 或部分低功耗 Atom 软路由若误选 `v3` 优化版内核，会直接因不支持 AVX2 指令而崩溃报错 |
| <strong>`aarch64`（`arm64`）</strong> | NanoPi R2S/R4S/R5S、树莓派 4/5、高通/联发科 Filogic 中高端硬路由 | `uname -m` 输出 `aarch64`，注意核对固件 `DISTRIB_ARCH` 细分（如 `aarch64_cortex-a53`、`aarch64_generic`、`aarch64_cortex-a72`）；下载 Mihomo 核心时通常对应 `linux-arm64` 版本 |
| <strong>`mipsel`（如 `mipsel_24kc`）</strong> | 早期经典百元 MT7621 / MT7628 小内存硬路由 | <strong>极易踩坑</strong>：多数 MIPS 嵌入式路由器缺乏硬件浮点运算单元（FPU）。下载 Mihomo 核心时<strong>必须选择明确标注 `mipsle-softfloat`（软浮点）的编译版本</strong>；若误用常规硬浮点版，运行瞬间就会在日志报 `Illegal instruction` 退出 |

### 2.2 遗留旧版内核 vs 现代 Mihomo（Meta）内核

早期 OpenClash 曾兼容原版 Clash（Dev 内核）与 Clash Premium 闭源内核，但原版 Clash 项目早已停止维护归档，彻底缺失 VLESS、XTLS-Reality、Hysteria 2 等现代主流协议支持。目前 OpenClash 生态已全面以 <strong>Mihomo（Meta 内核）</strong> 作为绝对主力。部署时在 OpenClash 「插件设置 -> 版本更新」或手动上传时，务必确保使用的是持续维护的 Mihomo 内核，并在全局设置中确认已将默认运行核心切换至 Meta 内核。

### 2.3 核心路径校验与离线手动部署技巧

由于新刷机的 OpenWrt 路由器在尚未联网翻墙前直接通过 LuCI 后台点击「在线下载更新 Mihomo 内核」经常遇到 GitHub 连接超时或下载残缺文件，手动离线上传核心二进制往往是最可靠的首次启动姿势：
1. <strong>核对核心存放路径与文件名</strong>：OpenClash 默认在 `/etc/openclash/core/` 目录下查找特定命名的 Meta 内核可执行文件（常见为 `clash_meta`）。通过 SSH 或 SFTP 上传官方对应架构解压后的二进制文件时，不要弄错目标文件名。
2. <strong>检查可执行权限与磁盘余量</strong>：上传完毕后必须在终端执行 `chmod 0755 /etc/openclash/core/clash_meta`，随后执行 `/etc/openclash/core/clash_meta -v` 验证内核能否正常输出版本号而无报错。如果这一步就报权限拒绝或 `not found`，需检查是否使用了正确的动态/静态链接库版本（OpenWrt 默认普遍采用轻量 `musl` C 库而非桌面 Linux 常见的 `glibc`，下载第三方编译的核心包时若选错 `glibc` 版也会报找不到解释器）。
3. <strong>来源安全验真</strong>：切勿随意在贴吧、网盘下载他人打包好的「集成全部核心大礼包」，所有内核文件应仅通过 OpenClash 官方仓库指引或 Mihomo 官方 GitHub Release 获取并核对校验和，确保路由器网关核心零篡改。

---

## 三、第二门槛：`fw3` (`iptables`) vs `fw4` (`nftables`) 防火墙冲突治理

如果说 CPU 架构错了会导致内核启动不了，那么 <strong>防火墙代际不匹配就是导致「插件能启动、日志不明显报错，但全屋设备就是没法转发流量」的头号元凶</strong>（对应诊断档案 `diag-openwrt-fw`）。

### 3.1 OpenWrt 防火墙演进与包管理器分界线

| 固件代际 | 防火墙底层架构 | 核心依赖包特征 | 常见翻车原因 |
|---|---|---|---|
| <strong>OpenWrt 21.02 及更早版本</strong>（以及部分老魔改厂商源码固件） | <strong>`fw3`（`iptables` 体系）</strong> | 依赖 `iptables`、`iptables-mod-tproxy`、`iptables-mod-extra`、`ipset`、`dnsmasq-full` | 错装了只面向纯 `fw4` 的新插件，或软件源被替换导致 `iptables-mod-tproxy` 版本与当前 Linux 内核版本不一致无法挂载 |
| <strong>OpenWrt 22.03 / 23.05 / 24.10+ 与现代 ImmortalWrt</strong> | <strong>`fw4`（`nftables` 体系）</strong> | 官方已彻底移除传统 `iptables` 默认栈，全面依赖 `firewall4`、`nftables`、`kmod-nft-tproxy`、`kmod-nft-socket`、`kmod-tun` | 照搬几年前的老博客命令执行 `opkg install iptables-mod-tproxy` 或混装依赖 `ipset` 的老版插件，破坏原有 NAT 规则链导致全屋上不了网 |

<strong>另外需关注包管理器的演进（`opkg` vs `apk`）</strong>：OpenWrt 23.05 及以前稳定版本普遍使用 `opkg` 工具管理 `.ipk` 软件包，而部分基于 OpenWrt 24.10+ 或最新主线 snapshot 构建的分支正逐步转向轻量高效的 `apk` 包管理器（`.apk` 包）。下载任何插件或依赖文件时，必须确认包后缀与固件当前包管理器对应。

### 3.2 一键自检当前防火墙代际与必备模块

通过 SSH 执行以下只读查询命令，30 秒内看清路由器真实底座：

```sh
ubus call system board
opkg list-installed | grep -E 'firewall|nftables|iptables|dnsmasq|kmod-tun|kmod-nft'
```

- 如果返回包含 `firewall4` 与 `nftables`，请确保完整具备官方 `fw4` 模式所需的内核模块（如 `kmod-nft-tproxy`、`kmod-nft-socket`、`kmod-tun` 等，具体以 OpenClash 当前版本官方依赖列表为准），切忌强行混装老教程里的 `iptables-legacy` 补丁包。
- <strong>必须补齐 `dnsmasq-full`（按需对照与断网防坑顺序）</strong>：OpenWrt 官方默认镜像内置的是精简版 `dnsmasq`，在部分转发模式（如配合特定 `ipset` 或增强特性）下可能缺乏完整功能支持，需按 OpenClash 官方文档核对是否需要替换为 `dnsmasq-full`。<strong>关键防坑操作顺序</strong>：切勿直接执行 `opkg remove dnsmasq && opkg install dnsmasq-full`，因为一旦卸载精简版 `dnsmasq`，路由器在没有新包到位前会瞬间失去本地 DNS 解析能力，导致紧随其后的在线下载 `dnsmasq-full` 彻底失败断网！正确做法是先运行 `opkg update && opkg download dnsmasq-full` 把离线包先下载到 `/tmp` 或当前目录并核对文件完整存在，再执行卸载与本地离线安装（`opkg remove dnsmasq && opkg install ./dnsmasq-full*.ipk`），随后立即重启 `dnsmasq` 服务。

### 3.3 透明代理转发模式（Redir-Host vs Fake-IP 与 TUN 模式）

<img src="/diagrams/proxy-vs-tun.svg" alt="透明代理规则转发模式与 TUN 虚拟网卡流量接管机制对比示意图" width="960" height="360" loading="lazy" />

在 OpenClash 「运行模式」设置中，最核心的两个选择维度是 <strong>DNS 模式（Redir-Host vs Fake-IP）</strong> 与 <strong>流量接管方式（TProxy/增强模式 vs TUN 模式）</strong>：

1. <strong>Redir-Host（真实 IP 映射）</strong>：收到局域网设备 DNS 查询后先向安全上游解析出真实公网 IP，再决定转发方向。优点是兼容性最好、不影响局域网内网穿透和游戏主机 NAT 检测；缺点是首次访问海外域名的解析响应略慢，且如果国内本地 DNS 被污染容易引发误判（需配合严谨的国内外分流 DNS）。
2. <strong>Fake-IP（虚拟保留 IP 池 `198.18.0.0/16`）</strong>：路由器收到外网域名请求时立刻返回一个保留假 IP，等真实数据包到达网关后再由 Mihomo 根据域名还原并走代理。响应极快、彻底防污染、且对规则分流最友好；<strong>但必须做好两点防护</strong>：第一，在 `fake-ip-filter` 中把局域网主机后缀（`.lan`、`.local`）、常用国内网银、下载 P2P 与公司 VPN 域名排除在 Fake-IP 之外；第二，重启路由器或重置映射表后，电脑或手机缓存的旧 `198.18.x.x` 地址会短时失效，需要重新开关 Wi-Fi 刷新系统 DNS 缓存。
3. <strong>Fake-IP（TUN 模式） vs Redir-Host（混合/增强模式）</strong>：在 `fw4` 现代固件下，如果遇到 UDP 转发或游戏主机需求，需核对「TUN 混合模式」下的 `kmod-tun` 及 `kmod-nft-tproxy` 模块状态，切勿与固件内置的「硬件流卸载（Hardware Flow Offloading）」冲突开启——<strong>许多硬路由开启硬件加速后数据包会直接绕过软件防火墙钩子，导致 OpenClash 看似正常启动却完全不代理任何流量</strong>。

### 3.4 局域网 `dnsmasq` 53 端口协作与浏览器 DoH 冲突治理

除了内核与防火墙代际，局域网设备访问体验好坏还高度取决于 OpenWrt `dnsmasq` 与 OpenClash 之间的端口分工。标准 OpenWrt 下，所有手机电脑连上 Wi-Fi 后拿到的 DHCP DNS 服务器都是路由器的 LAN IP（例如 `192.168.1.1:53`），该端口由 `dnsmasq` 守卫：

- <strong>推荐的稳健联动方式</strong>：保持 `dnsmasq` 继续独占 53 端口处理局域网本地域名（如 `openwrt.lan`、NAS 域名），同时将外网域名查询按 OpenClash 生成的转发配置送往 Mihomo 核心的内部 DNS 监听端口（例如 `7874`），再由核心内置的 `nameserver`（国内直连 DNS）与 `fallback`（境外加密 DoH/DoT）精准分流。这种链路的好处是可逆性极强——哪怕 Mihomo 意外退出，只需在 LuCI 停用 OpenClash 即可让 `dnsmasq` 秒速接管恢复基础解析。
- <strong>警惕双重劫持与浏览器内置 DoH 绕过</strong>：不要同时在路由器上开启「多套互不兼容的外部 DNS 加速插件」去互相争抢 53 端口，否则极易写出 `dnsmasq -> OpenClash -> 又回指 127.0.0.1:53` 的死循环导致 CPU 跑满 100%；此外，如果手机或电脑上的 Chrome/Edge 浏览器手动开启了独立「安全 DNS（DoH）」，且在 Fake-IP 模式下未被规则正确接管，就会出现「某台电脑打不开海外网页、但同屋另一台手机却完全正常」的假象（对应诊断档案 `diag-dns`），排查时可暂关浏览器自定义 DoH 做交叉对照。

---

## 四、第三门槛：Flash 闪存空间与 RAM 内存真实容量账

为什么很多技术老手反复劝退「别拿百元二手硬路由折腾 OpenClash」？因为把所有组件的真实字节数摊开来算一遍账，物理硬件的天花板一目了然：

### 4.1 逐 MB 核算存储（Flash）与运行内存（RAM）账本

| 资源消耗项 | 典型体积 / 内存占用范围 | 为什么低配硬路由必炸？ |
|---|---|---|
| <strong>OpenClash 插件本体与工具链依赖</strong> | 约 <strong>15MB–30MB</strong>（含 `ruby`、`ruby-yaml`、`curl`、`unzip`、`coreutils` 等完整依赖） | 16MB 或 32MB 总闪存的硬路由刷完基础 OpenWrt 系统后，留给用户的 `/overlay` 可写分区往往只剩 <strong>3MB–12MB</strong>，连基础依赖都装不完就会报 `No space left on device` |
| <strong>Mihomo 核心二进制文件</strong> | 压缩包 8MB–12MB，解压后约 <strong>20MB–30MB</strong> | 解压瞬间如果闪存写满，JFFS2 文件系统会自动退化为<strong>只读保护模式</strong>，之后任何页面保存都会在重启后丢失 |
| <strong>GeoIP / GeoSite / ASN / 规则集缓存</strong> | 常规全量合计约 <strong>10MB–25MB</strong> | 若开启定时自动更新规则库，每次更新还需双倍临时写入空间，极易写爆空间 |
| <strong>运行时 RAM 内存消耗</strong> | 基础系统跑完 Wi-Fi 驱动 + `dnsmasq` 后约占 70MB–90MB；Mihomo 加载机场数百节点 + 大型 YAML 规则 + Fake-IP 表后常占 <strong>60MB–120MB+</strong> | 在 <strong>128MB RAM</strong> 路由器上空闲内存根本兜不住峰值，Linux 内核的 <strong>OOM Killer（内存溢出杀手）</strong> 会随机强杀 Mihomo 或 `dnsmasq`，表现为「看 10 分钟 4K 视频全屋突然断网，过一会或重启才好」 |

### 4.2 硬件选型建议与 `extroot` / 闪存寿命保护边界

- <strong>务实硬件红线</strong>：长期稳定运行 OpenClash，强烈建议设备至少具备 <strong>128MB 以上 Flash（或可靠扩容空间）以及 256MB 以上 RAM</strong>；若家庭设备超过 10 台、同时跑千兆带宽或加载大量社区规则集，建议直接选择 <strong>512MB 及以上 RAM</strong> 的 ARM64 路由器（如 R4S/R5S、中高端 MT7981/7986 设备）或 x86_64 软路由。
- <strong>USB `extroot` 扩容与 Swap 的真实边界</strong>：如果老路由器恰好带 USB 接口，把 `/overlay` 通过 `extroot` 挂载到高速 U 盘确实能解决存储空间不够的问题，但前提是 U 盘供电极其稳定且不掉盘；至于指望 U 盘划分 Swap 虚拟内存来拯救 128MB 物理内存，在实战中几乎不可行——频繁换页会导致全屋网页延迟飙升到数秒甚至卡死系统。
- <strong>保护 SPI Flash / eMMC 闪存寿命</strong>：不要把 OpenClash 的实时运行调试日志（Debug Log）以及频繁下载的临时规则文件持续持久化写入 `/overlay` 闪存区，确认日志级别处于精简状态且临时缓存在内存盘 `/tmp` 处理，防止一年后把内置闪存颗粒擦写报废。

---

## 五、OpenWrt 四大代理插件深度对比：OpenClash vs PassWall2 vs Nikki vs HomeProxy

在 OpenWrt 固件上，OpenClash 并不是唯一选择。根据机场跨 `clients.json` 与 `platforms.json` 资料库严格核对各项目官方文档与 README 条件，四款主流插件的真实定位、硬性前置门槛与适用范围对比如下：

| 对比维度 | <strong>[OpenClash](/clients/openclash/)</strong> | <strong>PassWall2</strong> | <strong>Nikki</strong> | <strong>HomeProxy</strong> |
|---|---|---|---|---|
| <strong>官方项目仓库</strong> | [vernesong/OpenClash](https://github.com/vernesong/OpenClash) | [Openwrt-Passwall/openwrt-passwall2](https://github.com/Openwrt-Passwall/openwrt-passwall2) | [nikkinikki-org/OpenWrt-nikki](https://github.com/nikkinikki-org/OpenWrt-nikki) | [immortalwrt/homeproxy](https://github.com/immortalwrt/homeproxy) |
| <strong>底层代理核心</strong> | <strong>Mihomo (Clash.Meta)</strong> | <strong>Xray-core + sing-box</strong> | <strong>Mihomo</strong> | <strong>sing-box</strong> |
| <strong>资料库支持格式</strong> | `clash-yaml`、`node-uri` | `clash-yaml`、`sing-box-json`、`node-uri` | `clash-yaml`、`node-uri` | `clash-yaml`、`sing-box-json`、`node-uri` |
| <strong>官方固件与防火墙前置要求</strong> | 兼容范围最广，同时支持 `fw3` (`iptables`) 与 `fw4` (`nftables`)，需配齐对应依赖 | 独立于早期 PassWall 的新包名（`luci-app-passwall2`）与依赖树；需软件源对应完整 `ipk` | <strong>README 明确要求：OpenWrt >= 24.10、Linux 内核 >= 5.13 及 `firewall4`</strong> | <strong>官方资料定位 ImmortalWrt 生态，明确列出 ARM64 / AMD64 架构</strong> |
| <strong>硬件资源开销</strong> | <strong>偏高</strong>（依赖 Ruby/工具链与完整界面，对 Flash 与 RAM 要求最高） | 中等（无 Ruby 笨重依赖，界面简洁，适合按核心轻装上阵） | <strong>较低</strong>（专为现代原生 `fw4` 与 Mihomo 精简打造，剔除历史兼容包袱） | <strong>较低</strong>（直接由 ImmortalWrt 集成编译 sing-box 生态） |
| <strong>核心强项与适用场景</strong> | 机场 Clash YAML 原汁原味导入、强大覆写/Dashboard 面板与最成熟的排障资料 | 灵活在 Xray 与 sing-box 间切换、支持极其细致的局域网 IP/MAC 黑白名单访问控制 | 已经升级到 OpenWrt 24.10+ 最新官方固件且喜爱 Mihomo 生态的轻量玩家 | 使用 ImmortalWrt 现代 ARM64/AMD64 路由器且追求纯 sing-box 协议栈的用户 |
| <strong>选型红线提醒</strong> | 不适合 16/32MB Flash 低配硬路由 | <strong>绝不能与老版 PassWall 的配置文件或旧教程命令混用</strong> | <strong>OpenWrt 23.05 及更早固件不能直接承诺兼容最新版 Nikki</strong> | <strong>不能宣传为适配全部 OpenWrt 路由设备（如老旧 mipsel）</strong> |

### 四插件选型实战决策指南

1. <strong>如果你看重机场 Clash YAML 策略组开箱即用，且软路由/高配硬路由存储充裕</strong>：<strong>OpenClash</strong> 依然是兼容性最稳的行业基准。无论你跑的是 OpenWrt 21.02 还是 23.05/24.10，只要依赖补齐，几乎所有开放 Clash 第三方订阅的机场（如 [光速云](/brands/guangsuyun/)）都能完整还原策略组与规则。
2. <strong>如果你刚刷了官方最新的 OpenWrt 24.10+ 且嫌 OpenClash 太臃肿</strong>：对照核实 <strong>Nikki</strong>，它同样跑 Mihomo 内核、吃标准 Clash YAML，但专门为 `fw4` + 5.13+ 内核写就，界面轻量干脆。
3. <strong>如果你的路由固件是 ImmortalWrt（ARM64/AMD64 设备），且偏爱 sing-box 内核</strong>：优先核对原生集成的 <strong>HomeProxy</strong>。
4. <strong>如果你持有通用节点 URI、需要精细控制家里哪几台设备走代理、哪几台直连</strong>：选择 <strong>PassWall2</strong>，避免在不需要完整 Clash YAML 策略组的机器上浪费宝贵的存储空间。

### 5.1 从 OpenClash 平滑迁移至 Nikki / HomeProxy / PassWall2 操作纪律

如果你最初安装了 OpenClash，但后来升级到 OpenWrt 24.10+ 想换用更轻量的 <strong>Nikki</strong>，或者更换为 ImmortalWrt ARM64/AMD64 设备想体验原生 sing-box 生态的 <strong>HomeProxy</strong>，<strong>绝对不要在未停止卸载旧插件的情况下直接「同时启用两个透明代理插件」</strong>！两个插件同时向 `fw4` 注入 `tproxy` 规则并抢占 `dnsmasq` 转发端口，几乎百分百导致全屋断网与路由死循环。

安全切换的标准迁移流程是：
1. <strong>第一步：记录并导出原始机场订阅链接</strong>：进入 OpenClash「配置订阅」，把你正在使用的机场原始 Clash/通用订阅 URL 复制备份到电脑本地纯文本文件（同时确认是否保留了自定义直连规则片段）。
2. <strong>第二步：完成全量可逆配置备份</strong>：通过 LuCI 「系统 -> 备份与升级 -> 生成备份」保存一份当前完整系统配置压缩包。
3. <strong>第三步：彻底停用并清理旧插件钩子</strong>：在 OpenClash 关闭总开关与开机自启 -> SSH 确认 `/etc/init.d/openclash stop` -> 重启防火墙与 `dnsmasq` 验证全屋直连完全正常；若空间紧张，再通过 `opkg remove luci-app-openclash` 卸载插件并手动检查残留规则。
4. <strong>第四步：按新插件前置门槛单兵部署</strong>：确认满足目标插件要求（如 Nikki 核对 OpenWrt >= 24.10 与内核 >= 5.13、HomeProxy 核对 ImmortalWrt 与 ARM64/AMD64 架构）后再安装新插件并先以非开机自启模式验证稳定 24 小时。

### 5.2 OpenClash 长期稳定运维：YAML 覆写、规则瘦身与防风控调优

在确认硬件达标并选定 OpenClash 后，以下四项实战微调能将路由器连续无故障运行时间从「几天一崩」提升到「数月零维护」：

1. <strong>善用「开发者选项 / 覆写设置」保护个性化直连规则</strong>：千万不要手动直接编辑从机场拉取下来的 YAML 文件（因为每次自动更新订阅都会把它全部覆盖冲掉）。应当在 OpenClash 「覆写设置 -> 规则附加（Custom Rules）」中置顶添加需要强制直连（`DIRECT`）的规则：包括家庭 NAS 内网服务域名、公司内网后缀、Steam/Epic 大型游戏安装包 CDN 域名（例如 `steamcontent.com`）以及百度/阿里云盘大文件传输域名，确保几十 GB 的游戏更新或网盘同步绝对不消耗机场按月计费流量。
2. <strong>为小闪存设备开启精简版（Lite）Geo 数据库</strong>：如果路由器总闪存处于 128MB 临界线附近，在「插件设置 -> GeoLite/GeoSite 数据库」中切忌勾选体积庞大的全量扩展数据库，优先选用精简版（Lite）规则库或关闭高频自动刷新，避免每次更新在写入临时文件时耗尽 `/overlay` 分区。
3. <strong>放缓自动测速间隔，防止出口 IP 跳变触发 AI 与流媒体风控</strong>：很多玩家喜欢把自动测速间隔设为 60 秒且开启最激进的自动切换。在路由器端这样做不仅会让低主频 ARM 芯片持续处于高负载测速状态，还会导致家里的电脑在访问 ChatGPT / Claude 或电视播放流媒体时每隔几分钟就更换一次出口 IP，极易被平台判定为异常分享账号或触发风控踢下线（对应 `diag-ai-block`）。建议将策略组测速间隔拉长至 300–600 秒并设置较大的延迟容差，或者直接为 AI 与流媒体分组使用手动固定地区节点。
4. <strong>定时错峰更新订阅与节点健康兜底</strong>：将订阅自动更新周期设为每周或每天凌晨四点低峰期一次即可（无需每小时拉取），并在策略组里搭配一条不限时的备用一次性套餐作为故障转移（`Fallback`），主线波动时自动接管、平时不耗流量。

---

## 六、物理拓扑抉择与客厅设备（Apple TV / Switch / PS5）实战

在家庭网络部署 OpenClash，除了选插件，物理接法也直接决定了「出事时全家断不断网」和「游戏机联机顺不顺畅」。

### 6.1 主路由模式 vs 单臂旁路由（旁路网关）对比

| 对比维度 | 主路由模式（光猫桥接 -> OpenWrt 拨号并跑 OpenClash） | 单臂旁路由模式（硬路由主拨号 + OpenWrt 旁路接 LAN 口） |
|---|---|---|
| <strong>网络转发路径</strong> | 单层最短路径，局域网设备直达主路由出口 | 需代理的设备流量绕行一次旁路由，对单网口吞吐有要求 |
| <strong>故障容错能力</strong> | <strong>低</strong>：OpenClash 或 `dnsmasq` 崩了，全屋立即断网 | <strong>极高</strong>：主路由丝毫未动；旁路由出问题时拔掉网线或把电脑网关改回主路由 IP，10 秒恢复全屋正常上网 |
| <strong>设备分级隔离</strong> | 需在 OpenClash 访问控制里仔细设置绕过 IP/MAC | 主路由保持正常默认网关供家人手机与办公电脑使用，仅在 Apple TV 或特定电脑上手动把网关和 DNS 指向旁路由 IP |

<strong>单臂旁路由部署 OpenClash 三大隐藏陷阱</strong>：
1. <strong>忘记关掉旁路由 DHCP 服务</strong>：同一个局域网绝不能有两个 DHCP 服务器抢着分配地址！务必在旁路由「网络 -> 接口 -> LAN -> DHCP 服务器」里勾选<strong>「忽略此接口」</strong>。
2. <strong>单网口非对称路由与动态伪装</strong>：在单臂拓扑下若出现「微信能发消息但网页打不开」，多半是请求发给了旁路由而回程包直接走主路由导致的非对称路由异常。应在旁路由 LAN 防火墙区域按需开启 IP 动态伪装（Masquerade），并关闭可能干扰转发的 `SYN-flood` 误判保护与不兼容的硬件流卸载。
3. <strong>IPv6 RA/DHCPv6 抢占与半双栈泄漏</strong>：如果主路由下发了运营商公网 IPv6 地址而旁路由没接管好 IPv6 代理，终端会顺着 IPv6 通道直接绕过 OpenClash 导致规则失效或访问异常。调试初期建议先在旁路由暂关多余 IPv6 通告，确保 IPv4 全链路可控后再按需精调双栈规则。

### 6.2 客厅流媒体（Apple TV）与游戏主机（Switch / PS5）分流策略

- <strong>Apple TV / Android TV 盒子</strong>：非常适合接入 OpenClash。建议在路由器给电视绑定静态 DHCP IP 固定内网地址；在 Clash 策略组中针对 Netflix、Disney+、YouTube 等流媒体分组<strong>固定选定一个稳定的地区节点（而非频繁自动跳变的 URL-Test 组）</strong>，防止播放中途 IP 切换触发流媒体风控断播。
- <strong>Switch / PS5 / Xbox 游戏主机</strong>：<strong>千万不要把游戏主机全流量无脑塞进常规代理节点！</strong>联机游戏极度依赖直连低抖动 UDP 与宽松 NAT（NAT Type A/B）。经过普通代理隧道往往让联机掉线甚至 NAT 退化为 D 类。正确做法是在 OpenClash 的<strong>「访问控制 -> 绕过区域 / 不走代理的局域网设备」</strong>或精细游戏分流规则中，放行游戏主机的联机 UDP 直连，仅对商店加载与账号验证域名按需分流。

---

## 七、OpenClash 机场订阅兼容性与家庭全屋流量预算

并不是买了任何机场的套餐就能写进 OpenClash 的「配置订阅」里跑。必须经过严格的两步核验：

### 7.1 订阅开放与品牌兼容性实查（基于 [K-Bridge](/compatibility/)）

OpenClash 只支持标准开放订阅格式（主要为 <strong>Clash YAML</strong>，部分版本配合本地转换组件支持通用节点 URI，但切忌使用不明外部网页转换）。结合资料库 34 家品牌档案：
- <strong>支持 Clash 第三方订阅的代表品牌</strong>：<strong>[光速云](/brands/guangsuyun/)</strong> 在 `compat-5` 兼容性条目中明确标注若 Clash 订阅为标准 Mihomo YAML，则在核对 OpenWrt 固件内核与路由器性能后可接入 OpenClash（原资料记录其具备 VLESS 协议与 IEPL/企业级内网专线架构，香港 20、台湾 5、日本 10、新加坡 10、美国 10、马来西亚 2 等多地区节点）；<strong>[小明 Cloud](/brands/xiaoming-cloud/)</strong> 资料亦明确记录支持 Clash 第三方订阅。
- <strong>路由器用户务必绕行的封闭套餐</strong>：<strong>[快狸](/brands/kuaili/)</strong> 常规月付明确强制使用自研客户端，不支持 Clash 第三方订阅（仅一次性套餐有条件支持）；<strong>[隐形人](/brands/invisible/)、[灵猫网络](/brands/civetnet/)、[闪跃](/brands/flashleap/)、[全球云](/brands/globalcloud/)、[SOGO云](/brands/sogoyun/)</strong> 均在资料中记录为专属自研端登录且无通用订阅链接；<strong>[暮光加速](/brands/twilight/)、[飞猫云](/brands/flycat/)、[微风网络](/brands/breezenet/)、[Firefly](/brands/firefly/)</strong> 等存在字段缺失或口径冲突的品牌，下单前务必先向官方客服核实面板是否提供标准的 Mihomo/Clash YAML 链接。

### 7.2 家庭全屋网关的真实流量核算（基于 `plans.json` 实录）

很多个人用户觉得「我平时手机每月才用 30GB」，但把 OpenClash 挂上路由器后不到两周就收到机场流量耗尽停机提醒——因为家中多台手机后台系统更新、电视 4K 视频与电脑同步盘会持续产生远超单机的消耗。参照资料库价格梯度务实估算：
1. <strong>1–2 人小家庭先月付验证</strong>：推荐先从 <strong>168GB–268GB 月付档</strong> 起步摸底真实消耗（如光速云极速版 25 元/月 168GB 或流光版 34 元/月 268GB），切忌一上来就为了单价便宜买入光速云轻量版 99 元/年（仅 69GB/月），在全屋网关场景下 69GB 极易月初告罄。
2. <strong>全屋客厅 4K 流媒体与多终端家庭</strong>：首月测算完毕后按需评估 <strong>500GB 以上月付档</strong>（例如光速云量子版 68 元/月 568GB、无界版 138 元/月 900GB，或暮光加速旗舰版 100 元/月 700GB），并在 OpenClash 规则覆写里务必确保国内网盘、Steam/Epic 游戏大包下载 CDN、系统更新镜像走 `DIRECT` 直连。
3. <strong>配置主备线路的容灾不限时备胎</strong>：在 OpenClash 中设置主备策略组（Fallback）时，备用线路非常适合搭配不按月清零的一次性流量包（如光速云 147 元 247GB 一次性档，或暮光加速 219 元 150GB 档），平时主线稳定时不扣备用额度，主线波动时无缝顶上。

---

## 八、OpenClash 配置备份、安全上线与三级断网回滚 SOP

在路由器上操作网络代理插件，<strong>「没有把备份下载到本地电脑，就绝不点保存与重启」</strong>。以下是一套经过实战验证、完全可逆的标准化上线与紧急恢复流程。

### 8.1 变更前强制双备份

1. <strong>LuCI 网页后台完整导出（新手必做）</strong>：进入 OpenWrt 后台「系统 -> 备份与升级 -> 生成备份」，将生成的 `backup-OpenWrt-YYYY-MM-DD.tar.gz` 压缩包保存到个人电脑桌面。只要这个文件在手，哪怕路由器完全上不了外网，网线直连依然能打开后台上传还原。
2. <strong>SSH 命令行关键目录快照（进阶快捷）</strong>：

```sh
mkdir -p /root/jk_openclash_bak
cp /etc/config/network /etc/config/dhcp /etc/config/firewall /root/jk_openclash_bak/
cp /etc/config/openclash /root/jk_openclash_bak/ 2>/dev/null || true
sysupgrade -b /root/jk_openclash_bak/pre-openclash.tar.gz
df -h /overlay && free -m
```

### 8.2 安全调试上线四步法（先关自启！）

1. <strong>核对空间与核心</strong>：确认 `/overlay` 剩余空间充足（建议留有数十 MB 缓冲），核实 `/etc/openclash/core/clash_meta` 已就位且 `chmod +x` 权限正常、架构与 `uname -m` 一致。
2. <strong>导入订阅并暂关「开机自启」</strong>：在「配置订阅」填入经过 [K-Bridge](/compatibility/) 确认的标准 Clash 订阅地址（绝不把含 Token 链接喂给陌生在线转换站），在「插件设置」<strong>先取消勾选开机启动</strong>再点保存并启动，防止问题配置在重启时死锁路由器。
3. <strong>检查运行日志与直连/代理双通验证</strong>：打开 OpenClash 「运行日志」，确认无 `nft` 报错、无 `No space left`、无 YAML 语法错误；先在电脑验证国内网站与局域网 NAS 是否秒开，再测试海外目标站点。
4. <strong>稳定观察 24 小时后再勾选开机自启</strong>：确认跨夜与电视长时间播放无 OOM 断连后，再正式开启开机自启与定时低峰期订阅更新。

### 8.3 三级断网紧急回滚 SOP（从轻到重）

一旦出现保存配置后电脑手机全屋打不开网页，按下面三个层级冷静操作，99% 无需拆机重刷：

1. <strong>一级恢复（能进 LuCI 网页或 SSH）</strong>：登录后台立即关闭 OpenClash 总开关并取消开机自启；若后台插件页面报错，直接进入「系统 -> 备份与升级 -> 恢复备份」上传第一步保存在电脑桌面的 `backup-*.tar.gz`。若通过 SSH 连接，执行以下可逆停止与网络复位命令：

```sh
/etc/init.d/openclash stop
uci set openclash.config.enable='0'
uci commit openclash
/etc/init.d/firewall restart
/etc/init.d/dnsmasq restart
```

2. <strong>二级恢复（网页打不开但局域网网线能通）</strong>：拔掉电脑 Wi-Fi，用网线直连路由器 LAN 口，在电脑网卡设置里手动填入路由器同网段静态 IP（如路由器是 `192.168.1.1`，电脑设 `192.168.1.100`，子网掩码 `255.255.255.0`，默认网关 `192.168.1.1`），随后浏览器打开路由器后台恢复本地备份，或 SSH 登录后执行 `sysupgrade -r /root/jk_openclash_bak/pre-openclash.tar.gz && reboot`。
3. <strong>三级兜底（OpenWrt Failsafe 安全模式）</strong>：若错误配置在开机瞬间就把内存耗光或锁死全部网口，在路由器通电启动指示灯规律闪烁的窗口期按住物理 Reset 键进入 OpenWrt Failsafe 安全模式，固定电脑 IP 为 `192.168.1.2` 后通过 `192.168.1.1` SSH 登录挂载 `/overlay` 分区手动删除异常配置文件或执行 `firstboot` 重置并恢复备份。

### 8.4 局域网多设备并发、IPv6 双栈控制与固件 `sysupgrade` 升级纪律

很多家庭部署 OpenClash 后会长期稳定运行数月，但往往在「家里来客人手机变多」「运营商突然开通 IPv6」或「手痒点击固件系统升级」这三个时间点突然翻车。提前理清下面三条路由器工程纪律，能省去大量半夜修网的折腾：

1. <strong>网关转发下的机场设备数与高并发风控真相</strong>：把 OpenClash 装在主路由或旁路由上，局域网内十几台手机、电视和平板对外通常只表现为路由器这一个网关出口，看似「绕过」了单终端分别装客户端的麻烦。但必须清醒认识两点边界：第一，部分机场的服务条款明确禁止超大规模局域网共享、商用代理转发或对异常高并发连接数（如同时在路由器挂着 P2P 下载和爬虫）进行风控限制，下单前仍须在 [对应品牌档案](/brands/) 仔细阅读并发条款；第二，单人平时用 50GB/月足够，全屋路由器下如果未做好视频缓存与系统更新分流，69GB/月 甚至 168GB/月 档位往往会在十几天内被智能电视 4K 码流与多台手机后台静默更新消耗殆尽。
2. <strong>IPv6 双栈、QUIC UDP 传输与低配硬件 CPU 过载治理</strong>：在现代家庭宽带中，当视频应用与浏览器默认优先尝试 QUIC（HTTP/3，基于 UDP 443 端口）以及原生 IPv6 通道时，低主频的嵌入式硬路由 CPU 在处理高频 UDP 加密包拆装包时负载会成倍飙升。如果发现软路由或 ARM 路由器在看高清视频时 CPU 占用长期顶满 100% 导致网页卡顿：一是在 OpenClash 「全局设置 -> 模式设置」中结合机场节点实际能力核对是否需要开启 IPv6 代理转发（若机场落地本就无 IPv6 出口，盲目转发或泄漏 AAAA 解析只会平白增加延迟回退，建议在客户端/路由 DNS 层面做好 IPv4 优先或合规拦截）；二是保持合理精简的规则数量，避免给低性能 CPU 叠加数百条复杂正则域名规则匹配。
3. <strong>OpenWrt `sysupgrade` 跨版本升级时的保留配置陷阱</strong>：OpenWrt 后台执行系统固件升级时，界面会默认勾选「保留当前配置（Keep settings）」。对于普通网络接口与 Wi-Fi 密码来说这很方便，但如果你是从 OpenWrt 22.03/23.05 跨大版本升级到 24.10，或者固件更换了 Linux 内核版本，<strong>系统只会保留 `/etc/config/openclash` 和旧文件，而原先通过 `opkg` 安装的 `kmod-nft-tproxy`、Ruby 依赖甚至部分 `/etc/openclash/core/` 环境可能因新内核 ABI 变化或重置而残缺失效</strong>。最稳妥的跨大版本升级作业流程是：升级前先按 8.1 节生成本地备份压缩包并额外把机场订阅链接记在本地电脑；刷入新固件后优先确认基础拨号与 Wi-Fi 完全恢复正常，随后再根据新固件的防火墙代际（`fw4`）与包管理器（`opkg` 或 `apk`）重新安装适配新版内核的 OpenClash（或趁机平滑切换为 Nikki / HomeProxy）并重新导入订阅，切勿盲目把跨大版本的旧系统包硬覆盖进去。

---

## 九、OpenClash 常见故障排查速查表

| 报错特征或异常现象 | 对应诊断档案 | 核心根因 | 可逆修复动作 |
|---|---|---|---|
| 插件报错 `nft` 规则加载失败或 `Table inet` 缺失 | `diag-openwrt-fw` | `fw3` 与 `fw4` 依赖混装，或缺少 `kmod-nft-tproxy` / `kmod-nft-socket` | 核对 `ubus call system board`，按当前固件分支补齐对应 `fw4` 模块并移除旧版冲突规则 |
| 报错 `No space left on device` 或配置重启消失 | `diag-openwrt-fw` | `/overlay` 闪存被 Mihomo 核心、规则库或调试日志写满变只读 | 暂停插件清理冗余核心与大型日志；确认路由器 Flash 是否满足 >= 128MB 建议或改用轻量插件 |
| 核心日志报 `Illegal instruction` 闪退 | `diag-openwrt-fw` | 核心二进制指令集选错（如 `mipsel` 错下硬浮点、老 `x86` 错下 `v3`） | 用 `uname -m` 复核并重新匹配正确的 `softfloat` 或标准 `amd64` / `arm64` 核心 |
| 重启路由器后全节点 TLS/VMess 绿不起来（全红超时） | `diag-timeout` | 无电池硬路由断电重启后时间回退到出厂年份，NTP 尚未同步 | 确保路由器「系统 -> 时间同步」NTP 正常且放行 NTP 123 端口直连后再拉起核心 |
| 节点全部测速绿灯，但全屋网页打不开 | `diag-dns` | `dnsmasq` 与 Mihomo 53 端口冲突或转发死循环；硬件流卸载绕过钩子 | 检查 `netstat -tulnp | grep :53` 确保唯一监听；暂关硬件 Flow Offloading；刷新终端 DNS 缓存 |
| 更新订阅提示 `Connection timed out` | `diag-sub-update` | 开启代理时用失效节点死循环拉取订阅，或订阅域名本地受阻 | 先停用 OpenClash 代理尝试直连更新，或确认机场套餐有效期与最新订阅 URL |

---

## 十、OpenClash 上线前核对清单（Checklist）

- [ ] <strong>官方源码与包渠道安全</strong>：插件只认准 [vernesong/OpenClash](https://github.com/vernesong/OpenClash) 或官方固件内置可信源，绝不执行来历不明的 `curl | sh` 一键安装脚本。
- [ ] <strong>架构、防火墙与内核对齐</strong>：已用 `uname -m` 与 `ubus call system board` 确认 `x86_64`/`aarch64`/`mipsel`（含软浮点需求）及 `fw3`/`fw4` 依赖完整无冲突。
- [ ] <strong>Flash 与 RAM 硬门槛过关</strong>：已用 `df -h` 与 `free -m` 确认满足 128MB+ Flash（或可靠外置扩展）与 256MB+ RAM（推荐 512MB+），不强塞进 16MB/32MB 小闪存旧路由。
- [ ] <strong>机场订阅与预算匹配</strong>：已在 [K-Bridge](/compatibility/) 确认所购机场开放标准 Clash YAML 第三方订阅，且流量包额度覆盖全家设备与客厅流媒体消耗。
- [ ] <strong>备份压缩包已保存在本地电脑</strong>：已下载 `backup-*.tar.gz` 至个人电脑并熟悉一级/二级回滚步骤，首次调试阶段先关闭「开机自启」观察 24 小时。
