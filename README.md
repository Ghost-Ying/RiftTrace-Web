# 我要验牌 · 产品官网

「我要验牌」（内部代号 RiftTrace）的官方网站，纯静态站点，托管在 GitHub Pages。

- 线上地址：`https://rifttrace.tuumest.cn`（CNAME 已固定在 `CNAME` 文件）
- Pages 默认地址：`https://ghost-ying.github.io/RiftTrace-Web/`
- 不引入构建工具、框架、CDN、外部字体与统计脚本

## 本地预览

页面通过 `fetch` 读取 `data/releases.json`，因此**不要直接双击 `index.html`**（`file://` 下会走脚本内置的兜底数据）。任选一种方式起静态服务：

```powershell
# 有 Python
python -m http.server 8080

# 只有 Node
npx --yes serve . -l 8080
```

然后访问 `http://localhost:8080/`。

## 目录结构

```text
.
├── index.html              单页官网（首屏 / 边界 / 功能 / 界面 / 下载 / 快速开始 / FAQ / 隐私）
├── CNAME                   rifttrace.tuumest.cn
├── .nojekyll               关闭 Jekyll， Pages 原样发布静态文件
├── .gitignore              安装包与构建产物不入库
├── assets/
│   ├── css/site.css        唯一样式文件（明暗双色，配色与《更新日志》一致）
│   └── js/site.js          版本信息渲染 + 下载按钮状态 + 复制 SHA-256
├── data/releases.json      版本信息唯一数据源
├── screenshots/            产品截图（当前为占位图）
└── README.md
```

## 版本信息维护

`data/releases.json` 是版本号、更新时间、体积、SHA-256 与下载链接的唯一来源，页面所有相关文字都由它渲染，**不要直接在 HTML 里改版本号**。

| 字段 | 说明 |
|---|---|
| `version` | 版本号，页面显示为 `v{version}` |
| `publishedAt` | 发布日期，`YYYY-MM-DD` |
| `platform` | 支持平台说明 |
| `fileName` | 安装包文件名 |
| `sizeBytes` | 安装包字节数，页面自动换算 MB |
| `sha256` | 安装包 SHA-256（大写十六进制） |
| `downloadUrl` | 指向本仓库 Release 资产的直链 |
| `releaseUrl` | Release 页面地址，「更新日志」按钮指向这里 |
| `downloadPending` | `true` 时下载按钮显示为「下载入口待开放」，用于安装包尚未上传的阶段 |
| `downloadPendingNote` | 待开放时显示在按钮下方的提示语，**面向访客**，不要写成给维护者看的说明 |

### 发布新版本的步骤

1. 在核心软件（私有仓库 `Ghost-Ying/RiftTrace`）中构建安装包。
2. 计算校验值并记录大小：

   ```powershell
   Get-FileHash .\RiftTrace-Setup-X.Y.Z.exe -Algorithm SHA256
   (Get-Item .\RiftTrace-Setup-X.Y.Z.exe).Length
   ```

3. 在本仓库创建 Release，标签 `vX.Y.Z`，**把安装包作为 Release 资产上传**（不要 `git add` 安装包）。
4. Release 说明写本次更新内容，作为更新日志的唯一来源。
5. 更新 `data/releases.json`：`version`、`publishedAt`、`fileName`、`sizeBytes`、`sha256`、`downloadUrl`、`releaseUrl`，并把 `downloadPending` 改为 `false`。
6. 提交并推送 `main`，等待 Pages 重新部署后，下载按钮与校验值同步生效。

## 安装包与 git 的边界

- 安装包约 108 MB，超过 GitHub 普通仓库单文件 100 MB 的上限，**只能作为 Release 资产上传**；`.gitignore` 已忽略 `*.exe`。
- Release 资产单文件上限远高于此，匿名访问即可下载，无需登录。
- 安装包目前未做代码签名，用户在 Windows 上会看到「未知发布者」，页面的「快速开始」已说明这一点。

## 待补内容

- [ ] 替换 `screenshots/` 占位图：`player-profile`、`match-list`、`match-score`、`performance`、`live-game` 五张（建议 WebP，1x/2x，单张 ≤ 180 KB），并把 `index.html` 中对应的 `src` 与 `alt` 改正。
- [ ] 上传 v1.1.0 安装包到本仓库 Release，然后把 `releases.json` 的 `downloadPending` 置为 `false`。
- [ ] `404.html`、分享用 OG 封面图、`robots.txt` 与 `sitemap.xml`（可选）。
- [ ] 文档页 `docs/install.html`、`docs/faq.html`、`docs/privacy.html`（当前内容已并入单页，后续拆分时页面必须是 HTML）。

## 需要人工在 GitHub 后台完成的步骤

1. 创建公开仓库 `Ghost-Ying/RiftTrace-Web`（Pages 免费方案要求仓库公开）。
2. 推送本目录到 `main`。
3. Settings → Pages：Source 选 `Deploy from a branch`，Branch 选 `main`，Folder 选 `/ (root)`，保存。
4. Settings → Pages → Custom domain 填 `rifttrace.tuumest.cn` 并保存；DNS 校验通过后勾选 Enforce HTTPS。
5. 若账号级域名验证尚未完成，按后台提示在阿里云 DNS 添加 TXT 记录并保留。
6. 在阿里云云解析添加 `rifttrace` 的 CNAME 记录，值为 `ghost-ying.github.io`；**不要改动 `tuumest.cn` 根域现有的 A 记录**。
7. 创建 `v1.1.0` Release 并上传安装包（资产名保持 `RiftTrace-Setup-1.1.0.exe`，与 `releases.json` 一致）。

## 内容约定

- 对外统一使用「我要验牌」作为产品名，RiftTrace 仅作为代号出现在标识与域名中。
- 文案面向普通玩家：不写「本地运行」「数据留在本机」「客户端本地服务」这类技术说法，也不在页面上解释实现原理；功能描述用玩家看得懂的话写。
- 不宣传任何涉及游戏内自动操作、自动化或影响对局公平性的能力。
- 不出现「官方」「授权」「提升胜率」等表述；`index.html` 底部已包含与 Riot Games 无关的声明。
- 截图与文案中的玩家昵称、尾标等隐私信息必须打码或替换。
