# HBB BLOG

基于 **Cloudflare Workers** 的单文件、零成本、免维护个人博客系统。  
无需服务器、无需数据库运维，文章数据存放于 Cloudflare KV，媒体资源存放于 Cloudflare R2。

> 🌐 **演示网站**：[https://blog.hbb.cloudns.org](https://blog.hbb.cloudns.org)  
> 📦 **当前版本**：v1.1.0（现代化视觉排版 + Cloudflare Workers 免费版极致优化）

---

## 一、项目特点

- **单文件部署**：路由、服务端渲染（SSR）、主题样式、JWT 鉴权、文章管理控制台全部集成在单文件 `源码.js` 中，复制粘贴即可部署。
- **终身零主机费**：全功能运行在 Cloudflare Workers、KV 与 R2 的免费额度内，无需自备服务器与数据库。
- **现代化阅读体验**：
  - 杂志风格排版、双色调柔和网格背景与微质感光晕；
  - 自动适配系统的深色 / 浅色模式，切换无白屏闪烁；
  - 桌面端智能目录（随阅读进度自动跟随高亮与视口滚动），移动端自适应折叠目录；
  - 预估阅读时间、文章字数统计、平滑阅读进度条、一键复制文章链接与纯净阅读模式；
  - 代码块语言标签、一键复制代码到剪贴板。
- **全文检索与本地即时匹配**：
  - 文章少于 300 篇时首页内嵌轻量数据，输入即时匹配标题与摘要；
  - 超过 2 个字符自动触发服务端分词与相关度评分检索；
  - 完整支持中文输入法（拼音阶段不频繁请求），支持快捷键 `/` 快速聚焦搜索框、`Esc` 或 `✕` 一键清空；
  - 搜索正文支持自动定位关键词并在前后提取上下文高亮摘要。
- **为 Workers 免费版深度优化**：
  - 文章保存与删除采用**增量索引更新**，日常写作不浪费全站重构开销；
  - 索引构建严格按 40 篇分批推进，单次请求子请求数控制在 Cloudflare Workers 免费版 50 次限额之内，解决多文章构建超限的痛点；
  - 媒体代理内置 `If-None-Match` 缓存验证，命中浏览器缓存直接响应 `304 Not Modified`，节省 R2 操作额度。
- **后台控制台（/admin）**：
  - 双栏 Markdown 写作与即时预览；
  - 本地草稿自动保存（LocalStorage 防止内容意外丢失）；
  - 支持本地图片**拖拽上传**与剪贴板截图**直接粘贴上传（Ctrl+V）**；
  - 输入标题自动提取合法 URL 别名（Slug），支持自定义与编辑态防误改；
  - 评论审核与删除（支持级联删除子回复）；
  - 支持一键刷新 Cloudflare CDN 缓存与重建索引。
- **安全防护**：
  - PBKDF2 10 万次加盐密码哈希，登录失败频控锁定（连续输错 5 次锁定 10 分钟）；
  - HMAC-SHA256 签名 JWT，采用 `HttpOnly; Secure; SameSite=Strict` Cookie；
  - 动态 UUID Nonce 强内容安全策略（CSP）；
  - DOMPurify HTML 安全清洗，防 XSS 与 CSRF。

---

## 二、功能路由一览

| 路径 | 说明 |
| --- | --- |
| `/` | 博客首页（文章列表、分页、搜索框、分类与标签筛选、作者简介） |
| `/posts/:slug` | 文章详情页（SSR 直出、多级目录、代码高亮、复制链接、互动评论区） |
| `/archive` | 文章归档（按年月分组的时间轴列表） |
| `/tags` | 标签云（根据文章数量动态呈现字号大小，点击可直接筛选） |
| `/admin/login` | 管理员登录页面 |
| `/admin` | 管理后台控制台（文章写作、编辑、图床管理、评论审核） |
| `/feed` / `/rss.xml` | 聚合 RSS 2.0 订阅源 |
| `/sitemap.xml` | 搜索引擎 Sitemap 地图 |
| `/robots.txt` | 爬虫抓取规则与站点地图索引 |

---

## 三、快速搭建教程（5 分钟）

### 前置准备
1. 一个 [Cloudflare 账号](https://dash.cloudflare.com/)（免费账户即可）。
2. 一个已添加到 Cloudflare 的域名（推荐绑定自定义域名；若暂无域名，也可先使用 Cloudflare 提供的免费 `*.workers.dev` 域名测试）。

---

### 第一步：创建 KV 命名空间与 R2 存储桶

1. 登录 Cloudflare 控制台。
2. **创建 KV 命名空间**：
   - 依次点击左侧菜单：**存储和数据库** → **Workers KV**；
   - 点击 **创建命名空间**，名称输入 `blog-kv`，点击添加。
3. **创建 R2 存储桶**：
   - 依次点击左侧菜单：**对象存储** → **R2**；
   - 点击 **创建存储桶**，名称输入 `blog-media`，点击创建存储桶。

---

### 第二步：生成管理员密码哈希

博客管理后台的登录密码采用加盐 PBKDF2 算法生成哈希保存，盐值复用稍后配置的 `JWT_SECRET`。

在电脑上打开任意现代浏览器（Chrome、Edge、Firefox 等），按键盘 **F12**（或右键点击页面选“检查”）切换到 **Console（控制台）**，粘贴运行以下代码：

```javascript
async function genHash(password, jwtSecret) {
  const e = new TextEncoder();
  const k = await crypto.subtle.importKey("raw", e.encode(password), "PBKDF2", false, ["deriveBits"]);
  const b = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: e.encode(jwtSecret), iterations: 100000, hash: "SHA-256" }, k, 256);
  return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, "0")).join("");
}

// 请将下面两处替换为你自己的密码与密钥（JWT 密钥建议不少于 16 位随机字符）
genHash("你的管理密码", "你的JWT密钥").then(console.log);
```

运行后控制台会输出一串 **64 位的十六进制字符串**，将其复制保存下来（这就是对应的 `ADMIN_PASSWORD_HASH`）。

> ⚠️ **重要提示**：算哈希时输入的 `你的JWT密钥` 必须与后续在 Worker 环境变量中填写的 `JWT_SECRET` **完全一致**，否则登录时会提示密码错误。

---

### 第三步：创建 Worker 并粘贴源码

1. 在 Cloudflare 控制台左侧点击 **计算 (Workers 和 Pages)**。
2. 点击 **创建应用程序** → 标签页选择 **Workers** → 点击 **创建 Worker**。
3. 给 Worker 起一个名称（例如 `my-blog`），点击 **部署**。
4. 部署完成后，点击右侧的 **编辑代码** 进入在线 Web IDE。
5. 清空编辑器内的默认代码，打开本仓库根目录的 **`源码.js`**，将其中的**全部代码复制并粘贴进去**。
6. 点击右上角的 **部署** 按钮。

---

### 第四步：配置变量与存储绑定

在 Worker 页面进入 **设置 (Settings)** 选项卡：

#### 1. 配置变量与机密（Variables and Secrets）
点击 **添加**，依次配置以下键值：

| 变量名称 | 类型 | 说明 |
| --- | --- | --- |
| `JWT_SECRET` | **机密 (Secret)** | 第二步中用于计算哈希的 JWT 密钥（建议 ≥ 16 位字符） |
| `ADMIN_PASSWORD_HASH` | **机密 (Secret)** | 第二步控制台输出的 64 位哈希值 |
| `CF_ZONE_ID` | 纯文本 *(可选)* | 域名的 Zone ID（用于后台一键清除 Cloudflare CDN 缓存） |
| `CF_PURGE_TOKEN` | **机密 (Secret)** *(可选)* | 拥有该域名清除缓存权限的 Cloudflare API 令牌 |

#### 2. 配置资源绑定（Bindings）
向下滚动到 **绑定 (Bindings)** 区域，点击 **添加**：
- **KV 命名空间**：
  - 变量名称填写：`BLOG_KV`（注意必须为大写）
  - 命名空间选择第一步创建的：`blog-kv`
- **R2 存储桶**：
  - 变量名称填写：`BLOG_R2`（注意必须为大写）
  - 存储桶选择第一步创建的：`blog-media`

配置完成后，点击 **保存并部署**。

---

### 第五步：绑定域名与初始化使用

1. **绑定自定义域名**：
   - 在 Worker 设置页面中点击 **触发器 (Triggers)** 选项卡；
   - 在 **自定义域** 区域点击 **添加自定义域**；
   - 输入你准备好的二级域名（例如 `blog.yourdomain.com`），点击继续，Cloudflare 会自动完成 DNS 解析与免费 SSL 证书签发。
2. **首次登录与索引构建**：
   - 在浏览器访问：`https://你的域名/admin/login`；
   - 输入在第二步中设置的**明文管理密码**完成登录；
   - 进入后台后，在左侧侧边栏点击 **「🔄 索引」** 按钮，建立博客的基础列表与检索索引；
   - 点击 **「📝 写新文章」** 即可开始撰写并发布你的第一篇博客！

---

## 四、自定义站点配置（可选）

如果想修改博客名称、副标题、作者名字、每页文章数量等，可以直接在 `源码.js` 顶部的 `CONFIG` 对象中进行个性化修改：

```javascript
const CONFIG = {
  siteName: "HBB BLOG",                           // 网站名称
  siteSubtitle: "Powered by Cloudflare Workers",  // 网站副标题
  authorName: "HBB",                              // 作者昵称
  authorAvatar: "",                               // 作者头像图片链接（留空显示默认图标）
  authorBio: "免维护Blog系统",                    // 作者简介
  footerText: "© 2026 HBB · Powered by Cloudflare Workers",
  heroTitle: "记录思考，分享所见",                // 首页大标题
  heroSubtitle: "关于技术、生活与那些值得慢下来的事。",
  social: {
    github: "https://github.com/your-username",  // 社交主页链接
    twitter: "",
    email: "your-email@example.com"
  },
  postsPerPage: 8,                                // 首页每页文章展示篇数
  readingSpeed: 300,                              // 阅读速度估算（字/分钟）
  // ...
};
```

修改后保存并重新部署 Worker 即可立即生效。

---

## 五、开源许可证

本项目采用 [Apache-2.0 许可证](LICENSE) 开源发布。
