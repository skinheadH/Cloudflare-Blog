# HBB BLOG

基于 **Cloudflare Workers** 的单文件、零成本、免维护博客系统。
无需服务器、无需数据库运维，数据源自 Cloudflare KV，媒体资源存于 Cloudflare R2。

> 版本：v1.0.0

---

## 一、项目说明

**HBB BLOG 的目标**：既有数据库 / 后台管理体验，又完全不维护服务器、零主机费用，可承载 **1000 篇文章**。

---

## 二、核心特性

### 架构与基础设施
- **单文件 Worker 架构**：路由、SSR 渲染、CSS 主题、JWT 鉴权、控制台全部集成于根目录的 `源码.js`
- **Serverless 零成本**：运行于 Cloudflare Workers 免费额度
- **边缘计算 SSR**：全球边缘节点直出 HTML，首屏数十毫秒
- **KV 键值存储**：文章 Markdown、元数据、评论、访问量均存于 KV
- **Schema 版本迁移**：KV 内维护 `schema_version`，为后续迁移预留入口

### 前台展示
- 现代响应式 UI（桌面 / 平板 / 手机三档断点）
- 深浅主题自动切换，无闪烁
- 实时全局搜索（标题 + 摘要高亮）
- 分类 / 标签过滤
- 侧边栏目录 TOC、阅读进度条、返回顶部
- 阅读进度记忆、阅读模式、移动端左右滑切换文章
- 字数 / 阅读时长统计、代码高亮 + 一键复制
- 归档页 `/archive`、标签云 `/tags`、RSS 2.0 `/rss.xml`、Sitemap、JSON-LD 结构化数据

### 后台控制台 `/admin`
- SPA 控制台：文章管理、Markdown 编辑、评论审核、CDN 刷新、索引重建
- 分栏 Markdown 编辑器，支持 Ctrl+S / Ctrl+B 等快捷键
- 本地草稿自动保存（localStorage）
- 图片拖拽 / 剪贴板上传至 R2
- Slug 安全校验，编辑时锁定防止误删

### 评论与防垃圾
- 免登录评论、嵌套回复（最多 3 层）
- 蜜罐 Honeypot 拦截、IP 级 KV 限流
- 关键词黑名单、评论数据防损坏强校验

### 媒体与存储
- Cloudflare R2 集成，动态缩放 `/media/*?w=宽度`（cf.image 输出 WebP）
- 客户端 WebP 智能压制（GIF 跳过压缩）
- R2 安全代理：文件名正则 + MIME 白名单，防路径穿越

### 安全与加固
- PBKDF2 SHA-256 密码哈希（10 万次迭代加盐）
- 登录失败锁定（5 次锁 10 分钟）
- HMAC 签名 JWT，HttpOnly + Secure + SameSite=Strict Cookie
- 动态 CSP（UUID Nonce）
- DOMPurify HTML 清洗 + 外链 `rel="noopener noreferrer"`
- CSRF Origin / Referer 校验、操作审计日志、异常日志收集

---

## 首页使用说明

### 浏览文章

- 打开站点根路径 `/` 即可浏览文章列表。文章按日期排序，每页显示 8 篇；点击文章标题或「阅读全文」进入正文。
- 首页侧边栏中的分类和标签可以筛选文章；点击筛选提示旁的「✕」返回全部文章。筛选结果较多时，可用列表底部的页码或左右箭头翻页。
- 页脚提供「归档」「标签」和 RSS 入口：`/archive` 按年月浏览文章，`/tags` 浏览标签云，`/rss.xml` 可添加到 RSS 阅读器。

### 搜索文章

- 在首页搜索框输入关键词。文章数不超过 300 篇时，页面会先快速匹配标题和摘要；输入至少 2 个字符后，会在约 300 毫秒后请求服务端全文检索。
- 服务端搜索会匹配标题、分类、标签、摘要和正文。正文先转换为纯文本，每篇最多索引约 3000 字节；代码块、图片和链接地址不会参与正文检索。因此，文章后半部分或代码内容可能搜不到。
- 搜索结果默认最多显示 20 篇，并暂时隐藏分页。清空搜索框可恢复当前页面的文章列表；按 `/` 可聚焦搜索框，按 `Esc` 可清空并退出搜索框。
- 当文章超过 300 篇时，首页不再内嵌标题和摘要供本地即时匹配；全文检索仍可使用，关键词至少输入 2 个字符。

### 阅读文章与评论

- 正文页提供目录、阅读进度、阅读模式和代码复制等功能；浏览器会在本机记住阅读位置，清除该浏览器的站点数据后，阅读进度也会清除。移动设备可左右滑动切换上一篇或下一篇。
- 评论无需登录，提交后会立即公开显示，管理员可在后台删除。昵称最长 30 字符、评论最长 1000 字符；单篇最多 200 条评论，回复最多 3 层。请勿在评论中填写电话、邮箱等个人信息。

### 使用注意

- 首次部署或迁入已有文章后，建议登录 `/admin` 点击「索引」建立文章列表和全文搜索索引。正常新增、编辑或删除文章会更新文章列表，并让全文搜索索引在下次搜索时重建。
- 搜索正文只覆盖每篇文章前约 3000 字节的纯文本，不等于全文每个位置都可检索；短关键词、代码片段和图片内容不会作为正文命中。
- 页面列表由服务端渲染；搜索、主题切换、阅读进度和评论交互需要浏览器启用 JavaScript。
- KV 是最终一致存储。发布或修改文章后，不同地区短时间内可能仍看到旧列表或搜索结果。

---

## 三、搭建步骤（5 分钟）

### 前置准备
1. 一个 [Cloudflare 账号](https://dash.cloudflare.com/)
2. （可选）绑定在 Cloudflare 上的域名

### 第一步：创建 KV 与 R2
1. **KV 命名空间**：Workers 和 Pages → KV → 创建命名空间，命名 `blog-kv`
2. **R2 存储桶**：R2 → 创建存储桶，命名 `blog-media`

### 第二步：生成管理员密码哈希
密码校验盐复用 `JWT_SECRET`。打开浏览器 F12 → Console，运行：

```javascript
async function genHash(password, jwtSecret) {
  const e = new TextEncoder();
  const k = await crypto.subtle.importKey("raw", e.encode(password), "PBKDF2", false, ["deriveBits"]);
  const b = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: e.encode(jwtSecret), iterations: 100000, hash: "SHA-256" }, k, 256);
  return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, "0")).join("");
}
genHash("你的密码", "你的JWT密钥").then(console.log);
```

复制输出的 64 位哈希值保存。

> ⚠️ `JWT_SECRET` 至少 8 位，且必须与此处**逐字一致**，否则登录提示「密码错误」。

### 第三步：创建并部署 Worker
1. Workers 和 Pages → 创建应用程序 → 创建 Worker，随便起名（如 `hbb-blog`）→ 部署
2. 编辑代码，将根目录 `源码.js` 的完整内容粘贴覆盖 → 部署

### 第四步：配置绑定与环境变量
**Bindings：**
- KV 命名空间绑定：变量名 `BLOG_KV` → 选 `blog-kv`
- R2 存储桶绑定：变量名 `BLOG_R2` → 选 `blog-media`

**Variables（环境变量）：**

| 变量名 | 类型 | 值 |
| --- | --- | --- |
| `JWT_SECRET` | 机密 | 第二步的 JWT 密钥（≥8 位） |
| `ADMIN_PASSWORD_HASH` | 机密 | 第二步算出的 64 位哈希 |
| `CF_ZONE_ID` | 纯文本 | *(可选)* 域名 Zone ID |
| `CF_PURGE_TOKEN` | 机密 | *(可选)* 缓存清理 API Token |

保存并部署。

### 第五步：绑定自定义域名
Worker 设置 → 触发器 → 自定义域名 → 添加（如 `blog.hbb.cloudns.org`），自动配置 DNS 与免费 SSL。

### 第六步：首次登录与初始化
1. 打开 `https://你的域名/admin/login`，用明文密码登录
2. 点击侧边栏 **「🔄 索引」** 触发全站索引构建
3. 点击 **「📝 写新文章」** 发布第一篇博客

---

## 四、注意事项

- **部署源码**：核心 Worker 实现位于仓库根目录的 `源码.js`；部署时将文件完整内容复制到 Worker 编辑器。
- 生成密码哈希时使用的 `JWT_SECRET` 必须与 Worker Secret 完全相同；建议不要在密钥前后加入空格。
- KV 暂时不可用导致索引读取失败时，文章保存和删除会拒绝继续写入；可在后台点击「索引」重建索引。
