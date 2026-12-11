---
title: Linux 机场与代理客户端指南：v2rayA、sing-box 与 TUN 权限配置｜机场跨 JichangK
shortTitle: Linux 指南
description: Linux 桌面与无头服务器完整网络代理手册：对比 Clash Verge Rev、v2rayA、sing-box for Desktop/CLI、FlClash 与 Hiddify，详解 AppImage/deb/rpm 打包差异、Wayland 与 X11 环境变量传递、/dev/net/tun 与 CAP_NET_ADMIN 权限、systemd-resolved DNS 恢复及购前订阅验证。
schemaType: TechArticle
sectionTag: 跨端指南 · Linux
dataStatusLabel: 资料整理 · 2026-12-10
sourceNote: 平台档案、28 份客户端数据库、K-Bridge 兼容性矩阵与 Linux TUN 诊断档案
datePublished: '2026-12-10'
dateModified: '2026-12-10'
faqs:
  - q: "Linux 桌面环境为什么在软件里开启了系统代理，终端 curl、git 或 Ollama 仍然直连？"
    a: "GNOME 或 KDE 图形设置中的系统代理仅写入桌面会话配置，不会自动注入所有 bash/zsh 进程、systemd 后台服务或部分原生 Wayland/CLI 工具。要让终端走代理，必须按需在当前 shell 显式导出 HTTP_PROXY、HTTPS_PROXY 与 NO_PROXY 环境变量，或为客户端内核正确配置 TUN 虚拟网卡模式。"
  - q: "没有图形界面的 Ubuntu / Debian 服务器或家用 NAS 适合使用哪个客户端？"
    a: "根据本站客户端资料库，无桌面环境首选通过浏览器 Web UI 管理的 v2rayA，或直接以 systemd 后台服务运行结构化 JSON 配置的 sing-box 命令行核心。部署前务必核对 ufw/nftables 防火墙与本地 SSH 22 端口白名单，防止误开全局透明代理导致远程连接断开。"
  - q: "Linux 下开启 TUN 模式时提示权限不足或无法创建虚拟网卡怎么办？"
    a: "非 root 普通用户直接启动代理内核开启 TUN 模式会因缺少网络管理特权而报错。合规做法是检查宿主机是否存在 /dev/net/tun 设备节点与 tun 内核模块，并按官方仓库文档启用配套的提权守护服务（如 Clash Verge Service），或对系统路径下的稳定内核二进制授予 CAP_NET_ADMIN 能力。"
  - q: "为什么用 AppImage 运行 Clash 客户端时配置了 setcap 还是无法持久生效？"
    a: "AppImage 每次启动都会将压缩镜像挂载到随机的临时 /tmp/.mount_ 目录并动态解压内部二进制文件，对临时挂载点里的可执行文件执行 setcap 在重启软件后会立即失效。需要稳定使用 TUN 模式的用户，建议优先选用 .deb / .rpm 系统安装包配合官方服务模式，或提取服务守护程序安装至系统目录。"
  - q: "关闭 Linux 代理客户端后，本机突然无法解析任何域名（DNS 全部超时）如何恢复？"
    a: "这通常是客户端接管 DNS 时修改或覆盖了 /etc/resolv.conf，而异常退出时未能还原所致。若系统采用 systemd-resolved，切勿盲目删除配置文件；应先对照修改前备份检查 /etc/resolv.conf 是否仍软链接至 /run/systemd/resolve/stub-resolv.conf，并重启 systemd-resolved 服务恢复本地存根解析。"
  - q: "Wayland 会话与 X11 会话下的代理环境变量读取有什么差异？"
    a: "在现代 GNOME/KDE Wayland 桌面中，通过桌面图标启动的 GUI 应用由 systemd --user 用户级守护进程拉起，未必读取 ~/.bashrc 中的 export 变量；而部分 Electron 应用在 Wayland 原生模式与 XWayland 模式下对系统代理与命令行参数的继承表现也不同。必要时需通过 systemd 用户环境变量或启动参数显式传入。"
  - q: "Linux 用户购买机场前最容易踩的坑是什么？"
    a: "绝大多数机场只针对 Windows、macOS、Android 与 iOS 开发闭源专属客户端，根本没有 Linux 客户端，或者即使有也长期缺乏维护。因此 Linux 用户下单前必须先在 K-Bridge 兼容性中心确认该机场开放了标准 Clash YAML、sing-box JSON 或通用节点 URI 第三方订阅。"
  - q: "v2rayA 和 v2rayN（Linux 版）或 Clash Verge Rev 有什么核心定位差异？"
    a: "Clash Verge Rev 基于 Mihomo 内核，主打桌面图形操作与 Clash YAML 规则管理；v2rayA 属于浏览器 Web UI 管理端，无需安装桌面环境即可在本地或局域网端口管理 Xray 核心及透明代理；v2rayN 则侧重多核心（Xray / sing-box）与单节点 URI 管理。"
  - q: "在 Linux 上运行 Docker 拉取镜像或本地 AI 模型下载时，如何避免配置代理后内网容器互相连不通？"
    a: "无论是给 shell 导出环境变量，还是给 Docker daemon 配置 systemd override，都必须严谨设置 NO_PROXY=localhost,127.0.0.1,::1,172.17.0.0/16,192.168.0.0/16,.local。否则本地回环请求与容器内部通信会被错误发往代理端口，引发大面积本地服务超时。"
---

# Linux 桌面与终端网络代理使用指南

<strong>先看结论</strong>：Linux 平台（涵盖 Ubuntu、Debian、Arch Linux、Fedora 桌面工作站以及无图形界面的云服务器/家用 NAS）并没有像 Windows 或 iOS 那样统一的「全局系统开关」。要在 Linux 上稳定使用代理，必须同时解决三层技术对接：<strong>第一，选对打包形态与运行模式（桌面图形包 `.AppImage`/`.deb`/`.rpm`、Web UI `v2rayA` 或 `systemd` 服务化的 `sing-box`）；第二，理清桌面系统代理、Wayland/X11 环境变量与 `/dev/net/tun` 内核权限（`CAP_NET_ADMIN`）的边界；第三，买机场前先验证其是否开放第三方通用订阅，避免买到仅限自研客户端的封闭套餐</strong>。

<div class="jk-grid jk-grid-3" style="margin: 18px 0;">
  <div class="jk-card">
    <h3>购前必查第三方订阅权限</h3>
    <p>Linux 几乎无法依赖机场专属客户端，下单前务必核对品牌是否开放 Clash/sing-box 订阅。</p>
    <p><a href="/compatibility/">打开 K-Bridge 兼容性查询 →</a></p>
  </div>
  <div class="jk-card">
    <h3>Linux 核心客户端档案</h3>
    <p>对照 Clash Verge Rev、v2rayA、sing-box for Desktop/CLI 与 FlClash 官方仓库。</p>
    <p><a href="/clients/clash-verge-rev/">Clash Verge Rev 专页 →</a></p>
  </div>
  <div class="jk-card">
    <h3>TUN 与 DNS 故障诊断</h3>
    <p>遇到终端不走代理、TUN 报错或 resolv.conf 异常，参考可逆排查与恢复清单。</p>
    <p><a href="/diagnostics/">查看故障诊断中心 →</a></p>
  </div>
</div>

---

## 一、Linux 代理生态特征与购前订阅铁律

与普通消费级操作系统不同，Linux 用户的核心场景高度集中于软件工程开发（`git`、`cargo`、`pip`、`npm`、`docker`）、本地大模型研究（Ollama、LM Studio、vLLM 权重拉取）以及家庭实验室（Homelab / NAS / Headless Server）维护。

### 1.1 为什么 Linux 用户买机场前必须先核对订阅开放度

在机场行业中，许多面向大众新手的服务商主推「下载自研客户端、账号密码登录即用」，这些自研软件绝大多数只编译了 Windows、macOS、Android 与 iOS 安装包。对照机场跨 [34 家品牌数据库](/brands/) 与 [K-Bridge 兼容性矩阵](/compatibility/)，Linux 用户面临的真实分化格局非常明确：

- <strong>资料已列明支持 Clash 等第三方订阅的路线</strong>：例如 <strong>[光速云](/brands/guangsuyun/)</strong> 原资料明确列出除自研客户端外，支持 Clash 与 Shadowrocket 第三方订阅（VLESS 协议，极速版 25 元/月 168GB、轻量版 99 元/年 69GB/月、147 元一次性 247GB 等七档套餐）；<strong>[小明 Cloud](/brands/xiaoming-cloud/)</strong> 原资料同样列明提供 Clash 与 Shadowrocket 第三方订阅（月付 5 元 600GB 起，需结合实际节点与稳定需求审慎核对）。这类开放标准订阅的服务才能直接导入 Linux 上的 Clash Verge Rev、FlClash、v2rayA 或 sing-box。
- <strong>按套餐档位限制第三方订阅的路线</strong>：例如 <strong>[快狸](/brands/kuaili/)</strong> 原始资料明确记录，常规月付及周期套餐仅限使用自研客户端，<strong>不支持 Clash 等第三方订阅</strong>，只有一次性套餐才开放 Clash/Shadowrocket 订阅（且当前清单缺失一次性套餐价格表）。如果你用 Ubuntu 或 Arch Linux 却买了快狸常规月付，就会陷入没有可用客户端的困境。
- <strong>明确标注专属客户端无订阅或待核实路线</strong>：例如 <strong>[隐形人](/brands/invisible/)</strong>、<strong>[灵猫网络](/brands/civetnet/)</strong>、<strong>[闪跃](/brands/flashleap/)</strong>、<strong>[全球云](/brands/globalcloud/)</strong>、<strong>[SOGO云](/brands/sogoyun/)</strong> 在原文或正文记录中标注专属客户端登录、不提供订阅链接；而 <strong>[暮光加速](/brands/twilight/)</strong>、<strong>[飞猫云](/brands/flycat/)</strong>、<strong>[微风网络](/brands/breezenet/)</strong>、<strong>[大佬云](/brands/dalaoyun/)</strong>、<strong>[一翻云](/brands/yifanyun/)</strong> 等品牌，则需在购买前向客服核实其 Linux 支持形态或实际开放的第三方订阅格式（Clash YAML / sing-box JSON / 节点 URI）。

因此，Linux 用户的铁律只有一条：<strong>看不到明确开放 `Clash YAML`、`sing-box JSON` 或标准节点 URI 订阅的确认说明，绝不盲目购买长周期年付套餐</strong>。

### 1.2 Linux 端协议选择与典型套餐成本测算（基于资料库实录）

由于 Linux 用户常涉及大量海外依赖包拉取、Docker 容器镜像同步、代码仓库克隆以及本地 AI 模型权重下载，其月均流量消耗特征与仅浏览网页的手机用户截然不同。在对照机场协议与预算时，建议从两个维度入手：

1. <strong>传输协议与客户端内核同步性</strong>：
   - 若机场主要提供 <strong>VLESS</strong>（如光速云、大佬云、微风网络、快狸、小明 Cloud）或 <strong>Trojan / Shadowsocks</strong>（如唯兔云、全球云），在 Linux 上使用搭载 Mihomo 内核的 Clash Verge Rev、FlClash 或搭载 Xray / sing-box 内核的 v2rayA、sing-box CLI 均具备良好的生态支持前提；
   - 若机场部分节点采用 <strong>Hysteria 2</strong>（如一翻云资料所列）或 <strong>AnyTLS</strong>（如 2026-08 实测记录出现），购买前需确认客户端是否采用足够新的 `sing-box` 或 `mihomo` 核心版本，并在国内运营商宽带环境下验证 UDP 传输是否遭遇晚高峰限速。
2. <strong>结合工作站流量的分档预算思路（依据 `plans.json`）</strong>：
   - <strong>轻量代码与文档查阅（月消耗 50GB–120GB）</strong>：可先通过月付入门档测试本地宽带连通性（例如光速云极速版 25 元/月 168GB/月，或暮光加速基础版 20 元/月 120GB），确认本地客户端与订阅规则稳定运转满一个月后，再决定是否评估年付轻量档（如光速云轻量版 99 元/年 69GB/月）。
   - <strong>频繁拉取镜像、Git 大仓库或模型权重（月消耗 250GB–900GB）</strong>：69GB/月的轻量年付完全不够用，更稳妥的选择是直接核对月付中大容量档位（如光速云流光版 34 元/月 268GB、量子版 68 元/月 568GB、无界版 138 元/月 900GB），或者在主力月付之外叠加一笔不限时一次性应急包（如光速云 147 元 247GB 一次性、暮光加速 219 元 150GB 或 529 元 400GB 一次性），把大文件拉取和日常轻量工作分开走不同配置组。

### 1.3 Linux 跨平台购前机场兼容性实查矩阵

为了避免下单后才发现所买机场只有 Windows/Android 专属端而无法在 Ubuntu/Debian/Arch 上运行，下面依据本站 [K-Bridge 兼容性矩阵](/compatibility/) 与 [品牌数据库](/brands/) 整理常见品牌在 Linux 下的准入排查结果：

| 品牌路线与典型代表 | 原始资料记录状态 | Linux 端能否直接使用 | 购买前核对重点 |
|---|---|---|---|
| [光速云](/brands/guangsuyun/)、[小明 Cloud](/brands/xiaoming-cloud/) | 资料明确列明 Clash / 第三方订阅（光速云含 VLESS、IEPL/IPLC 资料） | 具备开放第三方订阅基础 | 下单前在面板核对当前所选套餐是否直接下发标准 Clash YAML 或节点链接 |
| [快狸](/brands/kuaili/) | 常规月付需用自研客户端；仅一次性套餐支持 Clash 与 Shadowrocket | 常规月付不可用第三方端；一次性套餐有条件可用 | 切勿为省钱直接购买快狸常规月付打算导进 Clash Verge Rev；且当前清单缺失其一次性套餐价表 |
| [隐形人](/brands/invisible/)、[灵猫网络](/brands/civetnet/)、[闪跃](/brands/flashleap/)、[全球云](/brands/globalcloud/)、[SOGO云](/brands/sogoyun/) | 资料正文标注专属客户端登录、不提供订阅链接 | 不适用于开源第三方客户端 | 若工作站为纯 Linux 或无桌面服务器，此类仅限专属端品牌应先核实是否提供维护良好的原生 Linux 包 |
| [暮光加速](/brands/twilight/)、[飞猫云](/brands/flycat/)、[微风网络](/brands/breezenet/)、[一翻云](/brands/yifanyun/)、[大佬云](/brands/dalaoyun/) | 部分宣传覆盖全平台或列第三方订阅，但具体兼容软件名单未统一确认 | 待核实状态（切忌直接年付） | 务必先通过月付入门档实测或向官方确认后台确有 Clash YAML / sing-box / 节点 URI 订阅入口 |

---

## 二、Linux 主流客户端矩阵与打包格式深度对比

根据本站 `platforms.json` 与 `clients.json` 收录的官方项目资料，Linux（覆盖 `amd64` / `x86_64` 与 `arm64` 架构）常见客户端及对应管理模式如下表所示：

| 客户端 / 工具 | 底层核心 | 资料库支持格式 | 交付与安装形态 | 核心适用场景与局限 |
|---|---|---|---|---|
| [Clash Verge Rev](/clients/clash-verge-rev/) | Mihomo | Clash YAML | `.AppImage`、`.deb`、`.rpm` | Ubuntu / Fedora / Arch 桌面主力，图形界面管理规则与 TUN 服务模式 |
| [v2rayA](/clients/#v2raya) | Xray 系核心 | Clash YAML、节点 URI | `.deb` / `.rpm` / AUR / 二进制 + systemd 服务 | 无桌面环境的 Linux 服务器、NAS 与远程主机，通过浏览器 Web UI 管理 |
| [sing-box for Desktop / CLI](/clients/sing-box/) | sing-box（官方亦列 Xray 目录） | sing-box JSON、节点 URI | 桌面 GUI（SFL）或发行版原生包 + `systemd` | 资源占用极低，适合偏好结构化 JSON 与后台服务长期稳定运行的用户 |
| [FlClash](/clients/#flclash) | Mihomo (ClashMeta) | Clash YAML | `.AppImage`、`.deb` / 压缩包 | 跨 Windows/macOS/Android/Linux 统一界面；注意原仓库已跳转至 `concord-net/FlClash` |
| [Hiddify](/clients/#hiddify) | sing-box、Xray | sing-box JSON、节点 URI | `.AppImage`、`.deb`、`.rpm` | 多协议极简导入，适合不想深究 YAML 规则与复杂策略组的新手 |
| [Clash Nyanpasu](/clients/#clash-nyanpasu) / [Clash Party](/clients/#clash-party) | Mihomo / 多内核 | Clash YAML | 按发行版核对 `.deb`/`.AppImage`/tar 包 | 侧重桌面配置覆写与多内核管理；注意 Mihomo Party 已更名为 Clash Party |
| [Karing](/clients/#karing) / [Clash Mi](/clients/#clash-mi) / [v2rayN](/clients/v2rayn/) | sing-box / Mihomo / Xray | Clash YAML / sing-box JSON / 节点 URI | 桌面安装包（按发行版官方 Release 核对） | 适合希望在手机与 Linux 工作站沿用相同软件操作习惯的跨平台用户 |

### 2.1 安装包格式选择实务：`.deb` / `.rpm` vs `.AppImage` vs 原生二进制

在 Linux 上安装代理软件时，打包格式的选择直接决定了后续升级维护和 TUN 提权的顺畅度：

1. <strong>`.deb`（Debian / Ubuntu / Linux Mint）与 `.rpm`（Fedora / RHEL / openSUSE）</strong>：<strong>桌面用户最推荐的形态</strong>。通过 `apt` 或 `dnf` 安装后，二进制文件直接落盘在 `/usr/bin/` 或 `/opt/` 等固定系统路径中，桌面快捷方式（`.desktop`）自动注册，配合客户端自带的 Systemd Service（如 Clash Verge Service），可以干净、稳定地完成 TUN 网卡提权，升级版本也不会破坏权限。
2. <strong>`.AppImage`（全发行版通用便携单文件）</strong>：优点是不挑发行版、无需解决依赖即可双击运行；缺点是<strong>极易在现代发行版与 TUN 模式下踩两个坑</strong>：
   - 第一，Ubuntu 22.04 / 24.04 等新系统默认不再预装 `libfuse2`（或 `libfuse2t64`），直接运行 AppImage 会报错 `dlopen(): error loading libfuse.so.2`；
   - 第二，AppImage 运行时通过 FUSE 挂载到 `/tmp/.mount_XXXX` 临时只读目录，你无法直接对内部的内核文件执行持久化的 `setcap` 权限绑定。若使用 AppImage 版且需要 TUN 模式，必须依赖客户端在用户目录或系统目录安装独立的提权服务单元。
3. <strong>发行版仓库 / 二进制压缩包 + `systemd`（Headless Server 首选）</strong>：对于运行在树莓派（`arm64`）、家用软路由旁路虚拟机或云服务器上的无桌面 Linux，绝对不要为了跑代理去硬装图形桌面环境。直接部署 `v2rayA` 或原生 `sing-box` 二进制并交由 `systemd` 托管，内存占用往往仅二三十 MB，且支持开机自启、崩溃自动拉起与 `journalctl` 标准化日志审计。

### 2.2 四大主流发行版安装与安全边界实务

即便使用同一款开源客户端（如 Clash Verge Rev 或 sing-box），不同 Linux 发行版在运行时库、安全子系统及包管理器机制上也存在各自独特的注意事项：

1. <strong>Ubuntu 22.04 / 24.04 LTS 与 Debian 12/13</strong>：
   - 运行 `.AppImage` 前若遇到缺少 `libfuse.so.2` 报错，Ubuntu 24.04 起需注意软件包名已过渡为 `libfuse2t64`，切忌从第三方野站手动下载 `.so` 动态库硬塞进 `/usr/lib`，应直接优先选用官方 `.deb` 安装包，省去 FUSE 挂载与提权冲突。
   - Debian 与 Ubuntu 的默认桌面防火墙通常为 `ufw`（底层逐步过渡至 `nftables`）。若使用 v2rayA 透明代理或在局域网共享工作站代理端口，需核实是否误拦截了转发数据包或回环接口。
2. <strong>Arch Linux / Manjaro / EndeavourOS</strong>：
   - 社区习惯通过 AUR 获取客户端，但务必记住 <strong>AUR 属于用户提交构建脚本仓库，并非全部由官方开发者维护</strong>。安装任何 `-bin` 或源码构建包之前，必须先阅读 `PKGBUILD` 文件，确认其 `source` 下载地址确实指向客户端官方 GitHub Releases 仓库（例如 FlClash 要核对已跳转后的 `concord-net/FlClash`，Clash Party 要核对 `mihomo-party-org/clash-party`），防范恶意替换构建源。
3. <strong>Fedora Workstation / RHEL 系</strong>：
   - Fedora 默认强制启用 <strong>SELinux（Enforcing 模式）</strong> 与 `firewalld`，且原生全面运行在 Wayland 桌面会话之上。如果你手动将第三方下载的 `sing-box` 二进制拷贝到 `/usr/local/bin/` 并编写自定义 `systemd` 服务，有时会因为文件缺少正确的 SELinux 安全上下文标签（`bin_t`）而被 `systemd` 拒绝执行（报 `Permission denied` 即使权限已经是 `755`）。排查时可通过 `ls -Z` 检查上下文，或使用 `sudo restorecon -v /usr/local/bin/sing-box` 恢复标准执行标签，切勿为图省事直接永久关闭 SELinux。

---

## 三、系统代理、Wayland/X11 与环境变量传递机制

为什么在 Linux 桌面上打开 Clash Verge Rev 的「系统代理」开关后，Chrome/Firefox 能正常访问海外网页，但切回终端执行 `curl`、`git clone` 或运行 Ollama 拉取模型时却依然报错超时？理解下面的原理图与层级差异，就能彻底消除这类困惑。

<img src="/diagrams/proxy-vs-tun.svg" alt="Linux 系统代理环境变量与 TUN 虚拟网卡流量接管对比示意图" width="960" height="360" loading="lazy" />

### 3.1 桌面设置、Shell 与后台服务的四层隔离

在 Linux 桌面体系中，并没有一个强制所有进程遵守的统一代理注册表，流量出口实际分散在四个彼此隔离的层级：

1. <strong>桌面环境配置层（GNOME GSettings / KDE KConfig）</strong>：当客户端开启「系统代理」时，本质上是向 GNOME（`org.gnome.system.proxy`）或 KDE 写入了本地 HTTP（如 `127.0.0.1:7897` 或 `7890`）与 SOCKS5 监听地址。读取这一层的只有遵循桌面规范的浏览器（Firefox、Chromium/Chrome 系）及少数桌面程序。
2. <strong>交互式 Shell 环境变量层（`HTTP_PROXY` / `HTTPS_PROXY` / `ALL_PROXY`）</strong>：`curl`、`wget`、`git`、`pip`、`npm`、`go`、`cargo` 等命令行工具根本不去查询 GNOME/KDE 桌面数据库，它们只认当前进程环境中的标准代理变量。
3. <strong>Wayland vs X11 会话启动环境差异</strong>：在传统 X11 架构下，许多用户习惯把 `export http_proxy=...` 写死在 `~/.xprofile` 或 `~/.bashrc` 中；但在现代 Ubuntu/Fedora 默认启用的 <strong>Wayland 会话</strong>下，通过桌面快捷方式或应用启动器打开的 GUI 应用，是由 `systemd --user` 用户会话守护进程拉起的，它们往往<strong>不会继承 `~/.bashrc` 里的变量</strong>。此外，部分 Electron/Chromium 应用在原生 Wayland 模式与 XWayland 兼容模式下，对桌面代理标志（如 `--proxy-server`）和环境变量的读取顺序也存在细微差异。
4. <strong>系统级守护进程层（`systemd` Daemon，如 `dockerd`、`ollama.service`、`apt`）</strong>：系统服务以独立用户（如 `root` 或 `ollama`）在后台运行，与你的桌面登录会话完全隔离。你在自己的终端窗口里 `export https_proxy=...`，对正在后台运行的 `dockerd` 或 `ollama` 服务毫无作用。

### 3.2 终端按需代理的可逆配置方案（Shell 函数法）

强烈不建议把 `export http_proxy=http://127.0.0.1:7890` 永久写死在 `~/.bashrc` 或 `~/.zshrc` 中——一旦你哪天忘记启动代理客户端，所有终端命令都会因为连接 `127.0.0.1` 失败而全部瘫痪。

最优雅、可逆的做法是在 `~/.bashrc` 或 `~/.zshrc` 末尾添加两个极简开关函数（注意将端口号 `7897` 替换为你客户端实际监听的混合端口；部分老工具区分大小写，因此同时导出大小写变量是行业惯例）：

```bash
proxy_on() {
  export http_proxy="http://127.0.0.1:7897"
  export https_proxy="http://127.0.0.1:7897"
  export all_proxy="socks5h://127.0.0.1:7897"
  export HTTP_PROXY="$http_proxy"
  export HTTPS_PROXY="$https_proxy"
  export ALL_PROXY="$all_proxy"
  export no_proxy="localhost,127.0.0.1,::1,.local,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16"
  export NO_PROXY="$no_proxy"
  echo "Proxy enabled on 127.0.0.1:7897"
}

proxy_off() {
  unset http_proxy https_proxy all_proxy HTTP_PROXY HTTPS_PROXY ALL_PROXY no_proxy NO_PROXY
  echo "Proxy disabled"
}
```

<strong>关键细节说明</strong>：

- 使用 `socks5h://`（末尾带 `h`）而非 `socks5://`：`socks5h` 表示将域名 DNS 解析也一并交给代理服务端远端处理，避免本地 DNS 污染导致 `curl` 解析出错误 IP 后再去连代理。
- 必须配置 `NO_PROXY`：把 `localhost`、`127.0.0.1`、`::1` 以及内网私网段（`192.168.0.0/16`、`172.16.0.0/12`、`10.0.0.0/8`）加入直连白名单。否则本机调用 Ollama 本地 API（`http://127.0.0.1:11434`）或访问局域网 NAS 时会被误送进代理通道。
- `sudo` 权限陷阱：执行 `sudo apt update` 时，`sudo` 出于安全策略默认会清空当前用户的环境变量。若需要临时让 `apt` 走代理，应通过 `sudo -E` 谨慎保留或使用 `apt -o Acquire::http::Proxy="http://127.0.0.1:7897" update` 单次指定，用完即消，不留任何系统级残留配置。

### 3.3 Docker / Ollama 等 `systemd` 后台服务独立配置代理

对于 Docker 拉取镜像或 Ollama 下载大模型文件，最标准且可逆的做法是为对应服务创建 `systemd` 局部覆盖文件（Drop-in Override），而不是直接修改包管理器维护的主单元文件：

```bash
sudo mkdir -p /etc/systemd/system/docker.service.d
sudo tee /etc/systemd/system/docker.service.d/http-proxy.conf >/dev/null <<'EOF'
[Service]
Environment="HTTP_PROXY=http://127.0.0.1:7897"
Environment="HTTPS_PROXY=http://127.0.0.1:7897"
Environment="NO_PROXY=localhost,127.0.0.1,::1,172.17.0.0/16,192.168.0.0/16"
EOF
sudo systemctl daemon-reload
sudo systemctl restart docker
```

若需要撤销该配置恢复直连，只需执行 `sudo rm /etc/systemd/system/docker.service.d/http-proxy.conf && sudo systemctl daemon-reload && sudo systemctl restart docker` 即可干净还原。

### 3.4 Wayland / Electron 桌面应用与开发 IDE（VS Code / Git / SSH）代理实操

在日常开发环境中，很多人开启 GNOME 系统代理后，浏览器工作正常，但点击桌面图标启动的 Electron 应用（例如 VS Code、Cursor、Discord 或 Slack）或者通过 SSH 协议推送 Git 仓库时依然卡死。这通常源于桌面启动器在 Wayland 下的环境变量隔离与 SSH 协议不走 HTTP 代理两个原因：

1. <strong>Electron 与 Chromium 系在 Wayland 下的代理识别</strong>：部分基于 Chromium/Electron 的桌面端软件在 Wayland 原生模式下，并不会像在 X11 下那样稳定读取全部环境变量，有时甚至忽略桌面系统代理。如果需要为某个图形软件临时指定代理，可以在桌面启动命令中显式追加 `--proxy-server="http://127.0.0.1:7897"`，或者在仅作用于当前用户的 `~/.config/environment.d/90-proxy.conf` 中配置用户级环境变量（同样注意设置 `NO_PROXY`，不用时删除该文件并执行 `systemctl --user daemon-reload` 即可完全撤销）。不过对 VS Code / Cursor 而言，最稳妥的可逆做法是在编辑器自身的 `settings.json` 中填写 `"http.proxy": "http://127.0.0.1:7897"` 与 `"http.proxySupport": "on"`，这样既不影响其他系统软件，又可随时一键注释恢复。
2. <strong>Git HTTPS 与 Git SSH 协议分道扬镳</strong>：配置了 `HTTPS_PROXY` 之后，仅对 `https://github.com/...` 形式的克隆与推送生效；如果你习惯使用 `git@github.com:user/repo.git`（SSH 22 端口），它根本不会读取 `HTTP_PROXY`。此时要么改用 GitHub 443 端口 SSH 配置，要么在 `~/.ssh/config` 中仅为特定域名按需配置 `ProxyCommand` 经由本地代理端口转发（例如配合 `nc -X connect -x 127.0.0.1:7897 %h %p` 或 `socat`）。切记只在对应代码托管域名 `Host github.com` 下配置，千万不要写成全局 `Host *`，否则连公司内网服务器或局域网 NAS 时 SSH 会全部报错断开。

### 3.5 本地 AI 研究（Ollama / Hugging Face / pip / uv / conda）配置避坑

对于在 Linux 工作站本地折腾开源大模型的研究人员而言，最常见的痛点是：「终端开了 `proxy_on`，结果调用本地 Ollama 服务报错，或者用 `pip`/`uv` 安装国内镜像包反而变慢甚至报错 TLS 校验异常」。

- <strong>本地推理服务端与客户端分离</strong>：Ollama、vLLM 或 llama.cpp 的 WebUI（如 Open WebUI）通常通过 `http://127.0.0.1:11434` 或 `http://localhost:8000` 进行进程间通信。Python 的 `requests` / `httpx` 库默认会自动读取进程环境中的 `HTTP_PROXY`！如果你的 `NO_PROXY` 漏掉了 `localhost` 或 `127.0.0.1`，Python 脚本调用本地大模型时请求会被绕道送去香港或美国代理节点再尝试回连 `127.0.0.1`，直接引发 `502 Bad Gateway`。因此务必养成先检查 `echo $NO_PROXY` 的习惯。
- <strong>拉取 Hugging Face 权重与容器镜像的分流思维</strong>：不要盲目用全局代理去拉取几十 GB 的基础镜像或国内镜像源已经同步的 Python 轮子（Wheel），那样会迅速耗尽机场每月 168GB 甚至 568GB 的流量额度。建议仅在下载海外独占资源或拉取海外基础环境时在终端按需启用 `proxy_on`，同时在 Clash/sing-box 分流规则中把国内常见 PyPI/APT/镜像站域名设置为直连（`DIRECT`），实现流量利用最大化。

---

## 四、`/dev/net/tun` 与 `CAP_NET_ADMIN` 内核权限实战

当终端工具不支持环境变量（例如某些 Go/Rust 静态编译程序、自定义 UDP 应用、游戏客户端或全局开发容器网络）时，开启客户端的 <strong>TUN 虚拟网卡模式</strong> 几乎是唯一的通用解法。对应本站诊断档案 `diag-linux-tun`，Linux 下 TUN 模式开启失败 90% 以上卡在内核模块与权限配置。

### 4.1 检查内核 `tun` 设备节点与模块状态

在折腾任何客户端开关之前，先用两条只读命令确认当前 Linux 内核是否已经就绪 `/dev/net/tun`（部分极简容器或 VPS 宿主机可能未映射该设备）：

```bash
ls -l /dev/net/tun
lsmod | grep tun
```

正常物理机或标准虚拟机应输出类似 `crw-rw-rw- 1 root root 10, 200 ... /dev/net/tun` 的字符设备文件。若提示 `No such file or directory`，则需加载内核模块（`sudo modprobe tun`）；若处于 LXC/Docker 容器内，需从宿主机放行 `/dev/net/tun` 设备映射。

### 4.2 为什么普通桌面用户需要 `CAP_NET_ADMIN`

Linux 内核规定，创建虚拟网络接口（`tun0` / `utun`）、修改系统路由表（`ip route`）以及配置策略路由规则，属于高权限网络管理操作。为了避免让整个图形界面（GUI / WebView）以危险的 `root` 身份运行，现代 Linux 客户端普遍采用「特权分离」策略：

- <strong>方案 A（官方系统服务模式，推荐）</strong>：如 Clash Verge Rev 提供的服务管理模式，将一个极小的后台守护进程注册为 `systemd` 服务，图形界面仅通过本地 IPC/Socket 与其通信并启停 TUN 核心。这种方案在版本升级后依然保持稳定，无需手动重复提权。
- <strong>方案 B（为独立内核二进制授予 POSIX Capabilities 能力）</strong>：如果你运行的是独立编译的 `sing-box` 或 `mihomo` 核心二进制文件，不需要用 `sudo` 启动整个程序，只需使用 `setcap` 精确授予该二进制「网络管理」与「绑定特权端口（如 DNS 53 端口）」两项最小权限能力：

```bash
sudo setcap 'cap_net_admin,cap_net_bind_service=+ep' /usr/local/bin/sing-box
getcap /usr/local/bin/sing-box
```

<strong>安全边界与回滚说明</strong>：切勿对整个桌面大包或临时挂载路径使用粗暴的 `chmod 4755`（SUID root）提权；使用 `setcap` 时也应确认二进制文件位于不可被任意低权限用户篡改的系统路径（如 `/usr/local/bin/`），且来源经过官方 SHA256 校验。若想收回权限，执行 `sudo setcap -r /usr/local/bin/sing-box` 即可立即撤销。

### 4.3 Systemd 最小特权服务封装（推荐替代手动全局 root）

对于服务器长期挂机或熟悉 `systemd` 管理的桌面工程师，最规范的内核提权方式不是以 `root` 身份跑整个进程，而是在 `/etc/systemd/system/sing-box.service` 中使用专用低权限系统账号（例如创建无登录权限的 `sing-box` 用户），并通过 `CapabilityBoundingSet` 与 `AmbientCapabilities` 精准赋予 `CAP_NET_ADMIN` 和 `CAP_NET_BIND_SERVICE` 能力：

```ini
[Service]
User=sing-box
Group=sing-box
CapabilityBoundingSet=CAP_NET_ADMIN CAP_NET_BIND_SERVICE
AmbientCapabilities=CAP_NET_ADMIN CAP_NET_BIND_SERVICE
NoNewPrivileges=true
ExecStart=/usr/local/bin/sing-box run -c /etc/sing-box/config.json
```

这种封装遵循操作系统最小特权原则：即使代理内核解析外部配置或网络数据包时发生意外缺陷，进程也无法读取你的个人主目录私钥或修改 `/etc/` 下的系统认证文件。若需要停用并移除，只需执行 `sudo systemctl disable --now sing-box` 并删除对应单元文件即可彻底还原。

### 4.4 `tun` 虚拟网卡与桌面防火墙（`ufw` / `firewalld` / `nftables`）共存原则

很多用户在 Ubuntu 桌面开启了 `ufw` 或在 Fedora 开启了 `firewalld` 后，一旦启动客户端的 TUN 虚拟网卡模式，就会出现「内核明明显示连接成功，但所有流量一进入 `tun0` 就被本机防火墙静默丢弃」的情况。排查时请牢记两点：

1. <strong>勿对 `tun` 接口施加错误的入站或转发拦截</strong>：在使用基于 `nftables` 的新版客户端 TUN 模式（尤其是 `sing-box` `auto_route` 或 `mihomo` `auto-route`）时，客户端会自动注入高优先级策略路由与特定路由标记（`fwmark`）。若系统同时运行了强约束的个人防火墙脚本，应放行关联的本地回环与虚拟接口转发（例如在 `ufw` 中允许对应接口或确认未启用与 `auto-route` 冲突的 `rpfilter` 严格反向路径过滤）。
2. <strong>检查 `rp_filter` 严格模式对非对称路由的影响</strong>：部分服务器或企业安全基线开启了严格的 `net.ipv4.conf.all.rp_filter=1`，这可能导致某些透明代理或分流标记包被内核误判为地址欺骗而丢弃。如果仅在做透明网关时遇到此问题，可临时在测试环境记录原值后对比 `loose`（宽松模式 `2`）验证，问题排除后保留安全记录，避免盲目修改未知内核参数。

---

## 五、`systemd-resolved` 与 `/etc/resolv.conf` DNS 接管及恢复 SOP

对应诊断档案 `diag-linux-tun` 与 `diag-dns`，Linux 代理折腾中最让人崩溃的故障莫过于：「代理软件关掉之后，整个系统彻底断网，Ping 公网 IP（如 `223.5.5.5`）能通，但 `ping` 任何域名全部提示 `Temporary failure in name resolution`」。

### 5.1 冲突根源：三方抢夺 `/etc/resolv.conf`

在现代 Ubuntu（18.04+）、Fedora 与部分 Arch/Debian 桌面配置中，`/etc/resolv.conf` 通常不是一个普通静态文本文件，而是一个由 `systemd-resolved` 管理的符号链接，指向 `/run/systemd/resolve/stub-resolv.conf`（内部写入 `nameserver 127.0.0.53`，由本地 53 端口的 `systemd-resolved` 负责统筹 Wi-Fi、有线网、VPN 的分段 DNS 解析）。

当某些代理软件开启 TUN 模式或内置 DNS 劫持时，可能会直接强行覆盖 `/etc/resolv.conf` 为 `127.0.0.1` 或 `198.18.0.1`（Fake-IP）。一旦客户端崩溃、被 `kill -9` 强杀或系统意外断电，退出清理脚本未能执行，`/etc/resolv.conf` 就会永远卡在指向一个无人监听的本地端口，导致全系统 DNS 瘫痪。

### 5.2 修改前强制备份与断网恢复 SOP

<strong>第一步：在测试任何 TUN 或透明代理模式前，先记录原始状态（只读查看与备份）</strong>：

```bash
ls -la /etc/resolv.conf
cat /etc/resolv.conf
sudo cp -P /etc/resolv.conf /etc/resolv.conf.bak.jk
```

注意参数 `-P`（不解引用符号链接），这样可以完整保留它原本指向 `/run/systemd/resolve/stub-resolv.conf` 的软链接属性。

<strong>第二步：如果代理退出后发生 DNS 失灵，按以下可逆步骤逐级恢复</strong>：

1. 检查当前 `/etc/resolv.conf` 是否已被替换成普通文件或指向错误地址：执行 `ls -la /etc/resolv.conf` 与 `resolvectl status`。
2. 确认 `systemd-resolved` 服务本身运行正常并重启：

```bash
sudo systemctl status systemd-resolved
sudo systemctl restart systemd-resolved
```

3. 如果 `/etc/resolv.conf` 已经被覆写成无效的静态文件（不再是软链接），且确认系统原本由 `systemd-resolved` 接管，则先备份异常文件再重建标准软链接并重载 NetworkManager：

```bash
sudo mv /etc/resolv.conf /etc/resolv.conf.broken
sudo ln -sf /run/systemd/resolve/stub-resolv.conf /etc/resolv.conf
sudo systemctl restart systemd-resolved
sudo systemctl restart NetworkManager
```

4. 验证恢复效果：执行 `resolvectl query example.com` 或 `getent hosts example.com`，确认能够立刻正常返回真实 IP 地址。

此外，在客户端配置层面，使用 `sing-box` 或 `Mihomo` 时，若本地不需要全局拦截 53 端口，可优先借助现代 `systemd-resolved` 的接口 DNS 分派，或确保客户端在 `systemd` 停止信号（`SIGTERM`）下拥有足够清理时间正常恢复配置。

### 5.3 辨别当前发行版真正的网络与 DNS 接管组件（NetworkManager / netplan / resolvconf）

许多用户照着网上的 Linux 故障恢复教程操作却越修越乱，根本原因是没先搞清自己的发行版到底是谁在管网络与 DNS：

1. <strong>桌面版 Ubuntu / Fedora / Arch（默认 `NetworkManager` + `systemd-resolved`）</strong>：Wi-Fi 与有线网由 `NetworkManager` 调度，拿到上游 DHCP DNS 后交给 `systemd-resolved` 统一汇流至 `127.0.0.53`。千万不要在此类系统里额外安装古老的 `resolvconf` 或 `openresolv` 包，否则两个 DNS 管理守护进程会互相覆盖 `/etc/resolv.conf`，造成间歇性解析失败。
2. <strong>服务器版 Ubuntu（默认 `netplan` + `systemd-networkd` + `systemd-resolved`）</strong>：无头云主机或家庭服务器通常压根没有安装 `NetworkManager`。此时遇到断网不要盲目输入 `systemctl restart NetworkManager`（会报单元不存在），而应检查 `/etc/netplan/` 下的 YAML 配置状态，并使用 `sudo systemctl restart systemd-networkd` 配合 `resolvectl status` 核查网卡与 DNS 链路。
3. <strong>精简版 Debian 服务器或容器镜像（纯静态 `/etc/resolv.conf` 或 `ifupdown`）</strong>：部分极简 Debian 宿主并未启用 `systemd-resolved`，`/etc/resolv.conf` 本身就是一个普通文本文件。如果它被代理软件覆盖损坏，只需在停掉代理服务后，将其恢复为此前备份的合法上游 DNS 文件即可（如恢复原备份 `/etc/resolv.conf.bak.jk`）。

---

## 六、无头服务器（Headless Server）与家用 NAS 部署：`v2rayA` vs `sing-box`

对于没有显示器、没有桌面环境的 Ubuntu Server、Debian NAS 或远程局域网计算节点，CLI 与 Web UI 是唯二优雅的管理路线。

### 6.1 `v2rayA` Web UI 路线与 SSH 防锁死守则

根据资料库记录，[v2rayA](/clients/#v2raya)（官方仓库 `https://github.com/v2rayA/v2rayA`）是专为 Linux 主机与部分网关设计的 Web 管理客户端，底层配合 Xray 系核心，支持导入节点 URI 与 Clash YAML 订阅。启动服务后，局域网管理员只需在另一台电脑的浏览器访问服务器 IP 的 Web 端口即可图形化切换节点与配置透明代理。

<strong>无头主机启用透明代理必须遵守的三条防失联守则</strong>：

1. <strong>先放行本地回环与局域网 SSH 管理端口</strong>：在开启透明代理前，务必在 `ufw`、`iptables` 或 `nftables` 中确认局域网网段与 SSH 端口（默认 22）处于直连放行状态。切勿在远程 SSH 连着一台云主机或异地 NAS 时直接盲目启用「全局所有流量劫持」，一旦节点配置有误或转发环路，SSH 会瞬间卡死断开。
2. <strong>Web 管理面板访问控制</strong>：v2rayA 默认监听管理端口（常见为 `2017`）。如果部署在有公网 IP 的主机上，<strong>绝对不要把管理端口直接暴露在公网防火墙外</strong>，应限制仅绑定 `127.0.0.1` 并通过 SSH 端口转发（`ssh -L 2017:127.0.0.1:2017 user@host`）在本地浏览器安全访问。
3. <strong>设置自动回退兜底测试</strong>：调试透明代理规则时，尽量先采用「端口代理模式（仅开放本地 HTTP/SOCKS 端口供测试）」验证机场节点本身完全连通后，再按需切入「大陆白名单 / GFWList 透明分流模式」。

### 6.2 `sing-box` + `systemd` 极简服务器路线

如果你熟悉结构化配置，且需要极致的内存控制与长期无人值守稳定性，直接使用官方 [sing-box](/clients/sing-box/) 核心配合 `systemd` 是最干净的方案：

- 所有配置集中在一个 `/etc/sing-box/config.json` 中，明确划分 `inbounds`（本地混合端口 `mixed` 或受控 `tun`）、`outbounds`（机场节点出站、直连 `direct`、拦截 `block`）、`route`（分流规则集）与 `dns` 模块。
- 每次修改配置后，必须先执行静态语法检查 `sing-box check -c /etc/sing-box/config.json`，确认返回零错误后再执行 `sudo systemctl restart sing-box`，避免错误配置导致服务反复重启。
- 通过 `journalctl -u sing-box -f` 实时观察连接日志与 DNS 命中情况，排障透明度远高于黑盒图形软件。

### 6.3 开发语言工具链与国内镜像源协同（pip / uv / npm / cargo / Go）

在 Linux 研发环境中，把所有包管理器全部塞进海外代理往往既慢又费流量。更高效的做法是区分「国内加速镜像直连」与「仅海外独占源走代理」：

- <strong>Python（`pip` / `uv` / `conda`）与前端（`npm` / `pnpm`）</strong>：日常常规开源依赖优先配置国内高校或云厂商镜像源，并在客户端分流规则中确保主流国内镜像域名走 `DIRECT`（直连）。仅在安装某些尚未同步的海外 Git 仓库依赖或下载特定开源数据集时，在当前终端临时执行一次 `proxy_on` 拉取，完成后立即 `proxy_off` 切回。
- <strong>Go（`GOPROXY`）与 Rust（`cargo`）</strong>：Go 模块代理可按项目环境在直连镜像与官方 `proxy.golang.org` 之间切换；注意如果公司内部存在私有 GitLab 或内网制品库（如 `git.internal.corp`、`nexus.local`），务必将其域名加入 `GOPRIVATE`、`NO_PROXY` 与客户端规则直连白名单，避免代码构建时把内部私有包域名发往公共海外节点引发构建超时或安全审计告警。

### 6.4 WSL2 与虚拟机旁挂网络代理注意要点

不少跨平台开发者在 Windows 11 宿主机开启了 Clash Verge Rev 或 v2rayN，同时在内部运行 Ubuntu WSL2（Windows Subsystem for Linux）开展 Linux 开发。在这类混合环境中，原生虚拟网卡隔离会带来两个常见误区：

1. <strong>WSL2 默认 NAT 模式与 Mirrored 镜像网络模式区别</strong>：在旧版默认 NAT 模式下，WSL2 内的 `127.0.0.1` 指向的是 Linux 子系统自身，而不是外部 Windows 宿主机；因此不能把环境变量写成 `http://127.0.0.1:7897`，必须读取 `/etc/resolv.conf` 中的宿主机网关 IP 并开启宿主机客户端的「允许局域网连接（Allow LAN）」，或者在 Windows 11 较新版本启用 `.wslconfig` 的 `networkingMode=mirrored` 镜像网络并配合宿主机 TUN 模式实现共享。
2. <strong>宿主机 Windows 防火墙拦截子系统回连</strong>：若在允许局域网连接后 WSL2 内 `curl` 仍提示超时，通常是 Windows Defender 防火墙把来自 `vEthernet (WSL)` 虚拟交换机的入站端口请求挡在了外部。应优先通过镜像网络或放行特定专用虚拟接口端口解决，切勿粗暴关闭整个操作系统防火墙。

---

## 七、Linux 高频网络故障诊断与可逆恢复树

当 Linux 桌面或服务器出现代理异常时，切忌在网上盲目复制修改 `/etc/sysctl.conf` 或彻底关闭防火墙的危险命令。请严格按照下表中的诊断思路（对应本站 [故障诊断中心](/diagnostics/)）由浅入深定位根因，所有诊断步骤均保证可逆安全：

### 7.1 故障一：关闭客户端后网络彻底失联（路由或 DNS 残留）

1. <strong>先判断是「路由断了」还是「DNS 挂了」</strong>：在终端执行 `ping -c 3 223.5.5.5`（直连 IP 测试）。
   - 如果 IP 能通、域名 `ping baidu.com` 报错，属于 <strong>DNS 残留</strong>，直接执行本文第五节的 `systemd-resolved` 与 `/etc/resolv.conf` 软链接恢复 SOP 即可秒级解决。
   - 如果连公网 IP 都提示 `Network is unreachable` 或数据包发往了一个已消失的虚拟网卡，说明客户端退出前在系统路由表中留下了残留默认路由或策略路由。
2. <strong>无损清理路由残留</strong>：执行只读命令 `ip route show` 与 `ip rule show` 查看是否还存在 `utun` / `Meta` / `singbox_tun` 等虚拟网卡残留条目。通常重启网络管理器（`sudo systemctl restart NetworkManager` 或 `sudo netplan apply`）即可由系统重新下发干净的物理网卡默认路由，无需重启整台主机。

### 7.2 故障二：TUN 模式已开启但特定应用或 Docker 容器仍直连/失联

- <strong>排查多网卡与默认路由跃点数（Metric）</strong>：当设备同时插着网线（`eth0`）又连着 Wi-Fi（`wlan0`）或企业 VPN 时，TUN 虚拟网卡创建的路由优先级可能被其他接口压制。可通过 `ip route get 1.1.1.1` 精确查看系统内核当前到底把数据包交给了哪张网卡。
- <strong>排查 Docker 网桥与 TUN Fake-IP 冲突</strong>：部分机场 Clash 配置开启了 Fake-IP（`198.18.0.0/16`）与增强 TUN 模式，而容器默认 DNS 若从宿主机 `/etc/resolv.conf` 继承了 `127.0.0.53` 或被改写后的地址，容器内部会无法访问宿主机回环端口。解决方法是在 `/etc/docker/daemon.json` 中为容器网桥提供明确的可达 DNS，或让 Docker 走前述 `systemd` Drop-in HTTP 代理而不强依赖宿主机 TUN 接管。

### 7.3 故障三：节点延迟正常但无法访问海外网站或 AI 工具

对应诊断项 `diag-timeout`、`diag-format-err` 与 `diag-ai-block`：

1. <strong>核对 Linux 主机系统时间与 NTP 同步</strong>：尤其是无头服务器或双系统（Windows + Linux 切换时硬件时钟 RTC 常差 8 小时），若系统时间与国际标准时间误差超过 90 秒，VMess 节点与 TLS 证书会全部握手失败。先执行 `timedatectl status` 检查 `System clock synchronized` 是否为 `yes`，必要时启用 `sudo timedatectl set-ntp true`。
2. <strong>排查 IPv6 漏出与半双栈干扰</strong>：许多国内家庭宽带与校园网已分配原生 IPv6 地址，但不少机场节点仅承载 IPv4 出口，或客户端配置未正确处理 IPv6 DNS 查询（AAAA 记录）。结果就是浏览器优先尝试通过直连 IPv6 访问被干扰站点导致长时间转圈超时。排查时可在客户端配置中核对 IPv6 开关（如 Clash YAML 的 `ipv6: false` 测试对比）或观察内核日志是否大量出现 IPv6 超时。
3. <strong>AI 工具访问资格与地区核对</strong>：在 Linux 终端通过 `curl` 或 Python SDK 调用 OpenAI / Claude / Gemini 接口时，除了确保代理环境变量已正确注入当前进程外，还必须确认所选节点不在平台限制地区（例如香港节点常见无法直接访问网页版及部分官方 API 接口），并遵守官方账号合规与地区政策。

### 7.4 故障四：订阅拉取失败、格式报错与转换安全

对应诊断项 `diag-sub-update` 与 `diag-format-err`，Linux 客户端导入机场订阅时最常遇到两类非网络本身的问题：

1. <strong>配置格式与客户端生态错配</strong>：例如机场后台只返回了 Base64 编码的节点列表或纯节点 URI，但用户强行导入只吃结构化 JSON 的原版 `sing-box` CLI；或者机场返回的是标准 `Clash YAML`，而用户导入仅期望 `sing-box-json` 的配置路径却未启用自动兼容转换。遇此情况先前往 [K-Format 配置格式中心](/formats/) 确认格式映射，再检查机场后台是否区分「Clash 订阅」与「通用 / sing-box 订阅」入口。
2. <strong>严禁把私人订阅贴到未知在线 Subconverter 转换站</strong>：许多 Linux 用户在终端用 `sing-box` 找不到对应 JSON 订阅链接时，习惯随手搜一个网页版订阅转换网站去转格式。这等同于把包含你个人账号令牌（Token）与全部节点凭证的链接拱手交给第三方后端服务器，存在极高的盗用和流量泄密风险。确有跨格式转换需求时，应在本地 Docker 容器内运行完全开源可审计的转换工具，或直接改用内置多格式本地解析能力的 [Hiddify](/clients/#hiddify) / [Clash Verge Rev](/clients/clash-verge-rev/) 等原生客户端处理。

---

## 八、Linux 购前核对与系统安全 Checklist

在 Linux 上安装代理客户端并购买机场套餐前，建议对照下方清单逐项确认：

- [ ] <strong>机场订阅兼容性核实</strong>：已在 [K-Bridge 兼容性查询](/compatibility/) 确认目标机场开放标准 `Clash YAML`、`sing-box JSON` 或通用节点 URI（例如光速云支持 Clash 第三方订阅；避开仅限 Windows/macOS 自研端的封闭套餐如快狸常规月付、隐形人、灵猫网络、全球云、闪跃等）。
- [ ] <strong>官方来源与哈希校验</strong>：所有 `.deb` / `.rpm` / `.AppImage` / `.tar.gz` 均直接下载自客户端官方 GitHub Releases 或发行版官方可信源（如 FlClash 注意确认迁移后的 `concord-net/FlClash` 仓库），核对 SHA256 校验值，绝不使用第三方网盘打包版。
- [ ] <strong>CPU 架构匹配确认</strong>：通过 `uname -m` 确认设备架构——`x86_64` 对应 `amd64` 包，树莓派/ARM 服务器 `aarch64` 对应 `arm64` 包。
- [ ] <strong>权限最小化原则</strong>：日常浏览器与终端开发优先采用「本地混合端口 + 按需 `proxy_on`/`proxy_off` 环境变量」；仅在确需全系统接管时开启 TUN 模式，优先使用安装包自带的受控服务或最小化 `setcap`。
- [ ] <strong>原始网络配置备份</strong>：调整 `systemd-resolved`、`/etc/resolv.conf` 或 `ufw`/`nftables` 前，已完成原文件备份（保留软链接属性）并知晓无网状态下如何一键回滚。
- [ ] <strong>局域网与容器隔离</strong>：环境变量及路由配置中已明确将 `localhost`、`127.0.0.1`、`::1` 及内网 Docker/K8s 网段加入 `NO_PROXY` 排除列表，避免影响本地 AI 模型服务（如 Ollama）与内网通信。
