// HBB BLOG v1.0.0
const CONFIG = {
  siteName: "HBB BLOG",
  siteSubtitle: "Powered by Cloudflare Workers",
  authorName: "HBB",
  authorAvatar: "",
  authorBio: "1000篇免维护Blog系统",
  footerText: "© 2026 HBB · Powered by Cloudflare Workers",
  social: { github: "", twitter: "", email: "" },
  postsPerPage: 8,
  readingSpeed: 300,
  excerptLength: 200,
  comments: {
    maxPerPost: 200, rateLimitPerIP: 3, rateLimitTTL: 60,
    maxNameLength: 30, maxContentLength: 1000,
    // 评论关键词黑名单（命中即拒绝发布，可自行增删）
    blacklist: ["赌博", "博彩", "代开发票", "办证", "加微信", "加V：", "casino", "viagra"]
  },
  upload: { maxSize: 8 * 1024 * 1024 },
  views: { sampleRate: 0.1 },
  // 登录安全：连续失败 maxFails 次后锁定 lockTTL 秒
  loginGuard: { maxFails: 5, lockTTL: 600 },

  // 全文检索：单一索引键 search:index，保存/删除时失效，下次搜索惰性重建
  search: {
    indexTextBytes: 3000,     // 每篇正文参与索引的纯文本字节上限（约 1000 汉字）
    minKeywordLength: 2,      // 触发服务端全文检索的最小关键词长度
    maxResults: 20,
    snippetRadius: 40,        // 命中片段前后各取多少字符
    debounceMs: 300,
    inlineSummaryChars: 100,  // 首页内联检索数据的摘要截断长度
    inlineMaxPosts: 300,      // 内联上限，超过则完全依赖服务端检索
    rateLimitPerIP: 30,       // 每 IP 每窗口检索次数（防止刷爆 KV 读额度）
    rateLimitTTL: 60,
    // 相关度权重：命中位置越重要分越高
    weightTitle: 3, weightTag: 2, weightCategory: 2, weightSummary: 1, weightBody: 1
  },

  // 各处长度/数量上限集中配置，避免魔法数字散落在 handler 里
  limits: {
    markdownMaxChars: 1000000,
    titleMaxBytes: 120,
    categoryMaxBytes: 60,
    tagMaxBytes: 40,
    tagsMaxCount: 5,
    summaryMaxBytes: 200,
    summaryAutoChars: 90,     // 摘要留空时自动从正文开头截取的字符数
    loginPayloadMaxBytes: 10000,
    commentPayloadMaxBytes: 20000
  },

  theme: {
    bgPage: "#fafafa", bgCard: "#ffffff", bgElevated: "#f4f4f5", subtleBg: "#fafafa",
    textPrimary: "#09090b", textSecondary: "#52525b", textMuted: "#686873",
    border: "#e4e4e7", borderHover: "rgba(8,145,178,0.45)",
    shadow: "0 12px 32px rgba(9,9,11,0.06)", radius: "14px",
    contentWidth: "780px", sidebarWidth: "290px",
    accent: "#0891b2", accentSoft: "#0e7490",
    accentContrast: "#ffffff",
    gradient: "linear-gradient(135deg,#0891b2 0%,#06b6d4 48%,#18181b 100%)",
    gridLine: "rgba(9,9,11,0.05)", bgGlow1: "rgba(8,145,178,0.07)", bgGlow2: "rgba(9,9,11,0.03)",
    navBg: "rgba(250,250,250,0.78)", toastBg: "rgba(255,255,255,0.88)",
    glow: "0 0 0 1px rgba(8,145,178,0.14),0 8px 30px rgba(8,145,178,0.12)",
    codeBg: "#0b0d12", codeBorder: "rgba(255,255,255,0.08)"
  },

  darkTheme: {
    bgPage: "#08080a", bgCard: "rgba(255,255,255,0.03)", bgElevated: "rgba(255,255,255,0.05)",
    subtleBg: "rgba(255,255,255,0.02)", textPrimary: "#e5e7eb", textSecondary: "#9ca3af",
    textMuted: "#8b93a1", border: "rgba(255,255,255,0.08)", borderHover: "rgba(103,232,249,0.35)",
    shadow: "0 20px 60px rgba(0,0,0,0.45)", radius: "14px",
    contentWidth: "780px", sidebarWidth: "290px",
    accent: "#22d3ee", accentSoft: "#a5f3fc",
    accentContrast: "#071016",
    gradient: "linear-gradient(135deg,#22d3ee 0%,#67e8f9 45%,#f8fafc 100%)",
    gridLine: "rgba(255,255,255,0.028)", bgGlow1: "rgba(34,211,238,0.08)", bgGlow2: "rgba(248,250,252,0.05)",
    navBg: "rgba(8,8,10,0.72)", toastBg: "rgba(10,12,16,0.82)",
    glow: "0 0 0 1px rgba(103,232,249,0.18),0 0 24px rgba(34,211,238,0.16)",
    codeBg: "#0b0d12", codeBorder: "rgba(255,255,255,0.08)"
  },

  cdn: {
    mirrors: {
      marked: [
        "https://cdn.jsdelivr.net/npm/marked@4.3.0/marked.min.js",
        "https://cdnjs.cloudflare.com/ajax/libs/marked/4.3.0/marked.min.js"
      ],
      dompurify: [
        "https://cdn.jsdelivr.net/npm/dompurify@3.2.6/dist/purify.min.js",
        "https://cdnjs.cloudflare.com/ajax/libs/dompurify/3.2.6/purify.min.js"
      ],
      prism: [
        "https://cdn.jsdelivr.net/npm/prismjs@1.29.0/prism.min.js",
        "https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/prism.min.js"
      ],
      prismTheme: [
        "https://cdn.jsdelivr.net/npm/prismjs@1.29.0/themes/prism-tomorrow.min.css",
        "https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/themes/prism-tomorrow.min.css"
      ]
    }
  }
};

function themeVars(t) {
  return `
  --bg-page:${t.bgPage};--bg-card:${t.bgCard};--bg-elevated:${t.bgElevated};
  --subtle-bg:${t.subtleBg};--text-primary:${t.textPrimary};--text-secondary:${t.textSecondary};
  --text-muted:${t.textMuted};--border:${t.border};--border-hover:${t.borderHover};
  --shadow:${t.shadow};--radius:${t.radius};--content-width:${t.contentWidth};
  --sidebar-width:${t.sidebarWidth};--accent:${t.accent};--accent-soft:${t.accentSoft};--accent-contrast:${t.accentContrast};
  --accent-gradient:${t.gradient};--grid-line:${t.gridLine};--bg-glow1:${t.bgGlow1};
  --bg-glow2:${t.bgGlow2};--nav-bg:${t.navBg};--toast-bg:${t.toastBg};--glow:${t.glow};
  --code-bg:${t.codeBg};--code-border:${t.codeBorder};
`;
}

function cssVars() { return `:root{${themeVars(CONFIG.theme)}}`; }

function cssDarkVars() {
  return `
[data-theme="dark"]{${themeVars(CONFIG.darkTheme)}}
@media (prefers-color-scheme: dark){
  :root:not([data-theme="light"]){${themeVars(CONFIG.darkTheme)}}
}
`;
}

function gridBackgroundCSS() {
  return `
body::before{
  content:"";position:fixed;inset:0;z-index:-2;pointer-events:none;
  background:
    radial-gradient(circle at 15% 0%, var(--bg-glow1), transparent 32%),
    radial-gradient(circle at 85% 10%, var(--bg-glow2), transparent 28%),
    linear-gradient(var(--grid-line) 1px, transparent 1px),
    linear-gradient(90deg, var(--grid-line) 1px, transparent 1px);
  background-size:auto,auto,24px 24px,24px 24px;
  -webkit-mask-image:radial-gradient(ellipse 120% 90% at 50% 0%, black 55%, transparent 100%);
  mask-image:radial-gradient(ellipse 120% 90% at 50% 0%, black 55%, transparent 100%);
}
body::after{
  content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;
  background:radial-gradient(circle at 50% 120%, var(--bg-glow1), transparent 40%);
  opacity:.35;
}
`;
}

function toastCSS() {
  return `
.toast{
  position:fixed;bottom:24px;left:50%;transform:translateX(-50%) translateY(80px);
  padding:12px 20px;border-radius:12px;font-size:.88rem;font-weight:600;z-index:9999;
  background:var(--toast-bg);color:var(--text-primary);border:1px solid var(--border);
  box-shadow:var(--shadow);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);opacity:0;
  transition:all .35s cubic-bezier(.4,0,.2,1);pointer-events:none;
}
.toast.show{opacity:1;transform:translateX(-50%) translateY(0)}
.toast.ok{border-color:var(--border-hover);box-shadow:var(--glow)}
.toast.err{border-color:rgba(248,113,113,0.4)}
`;
}

function toastJS() {
  return `
function toast(msg,type){
  var el=document.createElement("div");
  el.className="toast "+(type||"ok");
  el.setAttribute("role",type==="err"?"alert":"status");
  el.setAttribute("aria-live",type==="err"?"assertive":"polite");
  el.setAttribute("aria-atomic","true");
  el.textContent=msg;
  document.body.appendChild(el);
  requestAnimationFrame(function(){el.classList.add("show");});
  setTimeout(function(){
    el.classList.remove("show");
    setTimeout(function(){el.remove();},400);
  },2500);
}
`;
}

function sanitizeJS() {
  return `
function safeHtml(dirty){
  if (window.DOMPurify) {
    if (!window.__dpHooked) {
      window.__dpHooked = true;
      DOMPurify.addHook("afterSanitizeAttributes", function(node) {
        if (node.tagName === "A" && node.getAttribute("target")) {
          node.setAttribute("rel", "noopener noreferrer");
        }
      });
    }
    return DOMPurify.sanitize(dirty, {
      USE_PROFILES: { html: true },
      ADD_ATTR: ["target", "rel"],
      FORBID_TAGS: ["style","iframe","frame","frameset","object","embed","base","meta","link","form","input","button","script","svg","audio","video","source","track","picture"],
      FORBID_ATTR: ["style","onerror","onload","onclick","onmouseover","onfocus","onblur"]
    });
  }
  var div=document.createElement("div");
  div.textContent=dirty;
  return div.innerHTML;
}
`;
}

function codeBlockJS() {
  return `
function normalizeLangClasses(root){
  var map = {
    cmd:"batch", dos:"batch", bat:"batch",
    sh:"bash", shell:"bash", zsh:"bash",
    js:"javascript", ts:"typescript", py:"python",
    "c++":"cpp", ps:"powershell", ps1:"powershell",
    yml:"yaml", md:"markdown", rb:"ruby", rs:"rust"
  };
  root.querySelectorAll('code[class*="language-"]').forEach(function(code){
    var m = (code.className || "").match(/language-([\\w+#-]+)/);
    if (!m) return;
    var orig = m[1];
    code.setAttribute("data-lang", orig);
    var target = map[orig.toLowerCase()];
    if (target) {
      code.className = code.className.replace("language-" + orig, "language-" + target);
    }
  });
}
function enhanceCodeBlocks(root){
  root.querySelectorAll("pre").forEach(function(pre){
    if(pre.querySelector(".copy-code-btn")) return;
    pre.style.position="relative";
    var code=pre.querySelector("code");
    var lang="";
    if(code){
      lang = code.getAttribute("data-lang") || "";
      if(!lang){
        var m=(code.className||"").match(/language-([\\w+#-]+)/);
        if(m) lang=m[1];
      }
    }
    if(lang && !pre.querySelector(".code-lang")){
      var tag=document.createElement("span");
      tag.className="code-lang";
      tag.textContent=lang.toUpperCase();
      pre.appendChild(tag);
    }
    var b=document.createElement("button");
    b.className="copy-code-btn";
    b.type="button";
    b.textContent="Copy";
    var copyLabel=lang ? "Copy "+lang+" code" : "Copy code";
    b.setAttribute("aria-label",copyLabel);
    function resetCopyLabel(){b.textContent="Copy";b.setAttribute("aria-label",copyLabel);}
    b.addEventListener("click",function(){
      var c=pre.querySelector("code") ? pre.querySelector("code").innerText : pre.innerText;
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        b.textContent = "Unsupported";
        b.setAttribute("aria-label","Clipboard unsupported");
        setTimeout(resetCopyLabel, 1800);
        return;
      }
      navigator.clipboard.writeText(c).then(function(){
        b.textContent="Copied";
        b.setAttribute("aria-label","Copied code");
        setTimeout(resetCopyLabel,1800);
      }).catch(function(){
        b.textContent="Failed";
        b.setAttribute("aria-label","Copy failed");
        setTimeout(resetCopyLabel,1800);
      });
    });
    pre.appendChild(b);
  });
}
`;
}

function postBodyCSS() {
  return `
.post-body{font-size:1rem;line-height:1.8;color:var(--text-secondary);word-break:break-word;overflow-wrap:anywhere;}
.post-body h1,.post-body h2,.post-body h3,.post-body h4,.post-body h5,.post-body h6{color:var(--text-primary);scroll-margin-top:96px;line-height:1.4;}
.post-body h1{font-size:1.8rem;font-weight:800;margin:2.6rem 0 1rem;padding-bottom:.55rem;border-bottom:1px solid var(--border);}
.post-body h2{font-size:1.42rem;font-weight:800;margin:2.2rem 0 .9rem;padding-left:10px;border-left:3px solid var(--accent);}
.post-body h3{font-size:1.16rem;font-weight:750;margin:1.7rem 0 .7rem;}
.post-body h4{font-size:1.05rem;font-weight:700;margin:1.5rem 0 .6rem;}
.post-body h5{font-size:.95rem;font-weight:700;margin:1.3rem 0 .5rem;}
.post-body h6{font-size:.88rem;font-weight:650;margin:1.2rem 0 .5rem;color:var(--text-muted);}
.post-body p{margin-bottom:1.25rem}
.post-body a{color:var(--accent-soft);text-decoration:none;background:linear-gradient(var(--accent),var(--accent)) no-repeat 0 100%/0 1px;transition:background-size .25s ease,color .2s ease;}
.post-body a:hover{color:var(--accent);background-size:100% 1px;}
.post-body ul,.post-body ol{margin:0 0 1.25rem 1.4rem}
.post-body li{margin-bottom:.45rem}
.post-body blockquote{margin:1.6rem 0;padding:14px 18px;border:1px solid var(--border);border-left:3px solid var(--accent);background:var(--bg-elevated);border-radius:12px;color:var(--text-secondary);}
.post-body code{font-family:"JetBrains Mono","Fira Code",ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:.86em;}
.post-body p code,.post-body li code,.post-body td code{background:var(--bg-elevated);border:1px solid var(--border);padding:2px 6px;border-radius:6px;color:var(--text-primary);}
.post-body pre{position:relative;border-radius:14px;padding:34px 16px 18px;margin:1.6rem 0;overflow-x:auto;background:var(--code-bg)!important;border:1px solid var(--code-border)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,0.03);}
.post-body pre code{background:none!important;border:none!important;padding:0!important;font-size:.86rem;line-height:1.7;color:#e5e7eb;}
.code-lang{position:absolute;top:10px;left:12px;z-index:2;font-size:.62rem;font-weight:800;letter-spacing:.08em;color:#cbd5e1;background:linear-gradient(135deg, rgba(34,211,238,0.16), rgba(248,250,252,0.12));border:1px solid rgba(255,255,255,0.1);padding:3px 7px;border-radius:999px;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);text-transform:uppercase;opacity:0;transform:translateY(-2px);pointer-events:none;transition:opacity .18s ease, transform .18s ease;}
.post-body pre:hover .code-lang,.post-body pre:focus-within .code-lang{opacity:1;transform:translateY(0);}
.copy-code-btn{position:absolute;top:8px;right:8px;z-index:2;min-width:24px;min-height:24px;padding:5px 10px;font-size:.7rem;font-weight:700;color:#e5e7eb;background:rgba(20,24,32,0.9);border:1px solid rgba(255,255,255,0.18);border-radius:8px;cursor:pointer;opacity:0;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);transition:opacity .2s ease,background-color .2s ease,border-color .2s ease,box-shadow .2s ease;}
.post-body pre:hover .copy-code-btn,.post-body pre:focus-within .copy-code-btn,.copy-code-btn:focus-visible{opacity:1}
.copy-code-btn:hover{background:rgba(255,255,255,0.14);border-color:rgba(103,232,249,0.35);box-shadow:0 0 0 1px rgba(103,232,249,0.18),0 0 24px rgba(34,211,238,0.16);}
@media(hover:none){.copy-code-btn{opacity:1}}
.post-body img{max-width:100%;height:auto;border-radius:14px;border:1px solid var(--border);margin:1.6rem auto;display:block;box-shadow:var(--shadow);}
.post-body table{width:100%;border-collapse:collapse;margin:1.6rem 0;overflow:hidden;border-radius:12px;border:1px solid var(--border);display:block;overflow-x:auto;}
.post-body th,.post-body td{border:1px solid var(--border);padding:10px 14px;text-align:left;font-size:.92rem;}
.post-body th{background:var(--bg-elevated);color:var(--text-primary);font-weight:750;}
.post-body hr{border:none;height:1px;background:linear-gradient(90deg,transparent,var(--border),transparent);margin:2.4rem 0;}
@media(max-width:640px){
  .post-body{font-size:.95rem;line-height:1.75}
  .post-body h1{font-size:1.5rem}
  .post-body h2{font-size:1.24rem}
  .post-body pre{padding:30px 12px 14px;font-size:.9em}
}
`;
}

function accessibilityCSS() {
  return `
:root{color-scheme:light dark}
:root[data-theme="light"]{color-scheme:light}
:root[data-theme="dark"]{color-scheme:dark}
.visually-hidden{position:absolute;clip-path:inset(50%);overflow:hidden;width:1px;height:1px;margin:-1px;padding:0;border:0;white-space:nowrap}
.skip-link{position:fixed;top:10px;left:10px;z-index:10000;padding:10px 14px;border-radius:10px;background:var(--text-primary);color:var(--bg-page);font-weight:800;transform:translateY(-160%);transition:transform .2s ease}
.skip-link:focus-visible{transform:translateY(0)}
:where(a,button,input,textarea,select,summary,[tabindex]):focus-visible{outline:3px solid var(--accent)!important;outline-offset:3px}
`;
}

// 公共样式段：主题变量 + 暗色覆盖 + 背景层 + 正文排版 + toast，前台/后台共用
function commonCSS() {
  return cssVars() + cssDarkVars() + gridBackgroundCSS() + postBodyCSS() + toastCSS() + accessibilityCSS();
}

// CSS 只依赖静态 CONFIG，与请求无关；缓存后避免每个请求重复拼接约 30KB 模板字符串
let _baseCSSCache = null;
function baseCSS() {
  if (_baseCSSCache) return _baseCSSCache;
  _baseCSSCache = commonCSS() + `
*{margin:0;padding:0;box-sizing:border-box}
html{scroll-behavior:smooth}
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans SC","PingFang SC","Helvetica Neue",sans-serif;background:var(--bg-page);color:var(--text-primary);line-height:1.8;font-size:1rem;display:flex;flex-direction:column;min-height:100vh;transition:background-color .25s ease,color .25s ease;}
a{color:var(--accent-soft);text-decoration:none;transition:color .2s ease}
a:hover{color:var(--accent)}
img{max-width:100%;border-radius:10px}
::selection{background:rgba(34,211,238,0.25)}
body,.nav,.side-card,.post-card,.post-nav-item,.comment-form,.comment-item,.footer,.toast,input,textarea,button,.page-btn,.side-tag,.post-tag{transition:background-color .25s ease,color .25s ease,border-color .25s ease,box-shadow .25s ease;}
.nav{position:sticky;top:0;z-index:100;background:var(--nav-bg);-webkit-backdrop-filter:blur(18px) saturate(160%);backdrop-filter:blur(18px) saturate(160%);border-bottom:1px solid var(--border);}
.nav-inner{max-width:1150px;margin:0 auto;padding:8px 24px;min-height:64px;display:flex;align-items:center;justify-content:space-between;gap:12px;}
.nav-logo{font-size:1.2rem;font-weight:900;letter-spacing:-.04em;white-space:nowrap;background:var(--accent-gradient);-webkit-background-clip:text;background-clip:text;color:transparent;}
.nav-links{display:flex;gap:18px;align-items:center;justify-content:flex-end;flex-wrap:wrap;min-width:0}
.nav-links a{color:var(--text-secondary);font-size:.9rem;font-weight:600;padding:7px 10px;border-radius:8px;}
.nav-links a:hover{color:var(--text-primary);background:var(--bg-elevated)}
.nav-toggle{background:var(--bg-elevated);border:1px solid var(--border);color:var(--text-secondary);padding:6px 10px;border-radius:9px;cursor:pointer;}
.nav-toggle:hover{border-color:var(--border-hover);box-shadow:var(--glow)}
.layout{max-width:1150px;margin:0 auto;padding:34px 24px 56px;display:flex;gap:34px;flex:1;width:100%;}
.content{flex:1;min-width:0;max-width:var(--content-width)}
.sidebar{width:var(--sidebar-width);flex-shrink:0}
@media(max-width:1200px){.layout{padding:28px 18px 48px;gap:24px}}
@media(max-width:960px){.layout{flex-direction:column-reverse}.sidebar{width:100%}.content{max-width:100%}}
@media(max-width:640px){
  .layout{padding:22px 14px 44px;gap:18px}
  .nav-inner{padding:6px 14px;min-height:56px}
  .nav-links{gap:6px}
  .nav-links a{padding:6px 7px;font-size:.84rem}
  .post-title{font-size:1.6rem}
  .post-card-body{padding:20px}
  .post-card-cover{height:170px}
  .side-card{padding:18px}
  .footer{padding:28px 14px}
}
/* 超窄屏（≤380px）：压缩导航间距，避免 logo 与链接换行错位 */
@media(max-width:380px){
  .nav-inner{padding:6px 10px}
  .nav-logo{font-size:1.05rem}
  .nav-links{gap:3px}
  .nav-links a{padding:5px 5px;font-size:.78rem}
  .nav-toggle{padding:5px 7px;font-size:.8rem}
}
/* 阅读模式：隐藏侧栏/TOC/背景动效，正文居中加宽 */
body.reading-mode .sidebar,body.reading-mode .toc-wrap,body.reading-mode .back-top,body.reading-mode .reading-progress{display:none!important}
body.reading-mode::before{display:none}
body.reading-mode .layout{justify-content:center}
body.reading-mode .content{max-width:820px;margin:0 auto}
.read-toggle{position:fixed;bottom:30px;right:88px;z-index:90;height:46px;padding:0 16px;border-radius:14px;background:var(--bg-elevated);border:1px solid var(--border);color:var(--text-secondary);font-size:.82rem;font-weight:800;cursor:pointer;opacity:.9;-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);transition:all .25s ease;}
.read-toggle:hover{border-color:var(--border-hover);color:var(--accent);box-shadow:var(--glow)}
body.reading-mode .read-toggle{background:var(--accent-gradient);color:var(--accent-contrast);border-color:transparent}
@media(max-width:640px){.read-toggle{right:76px;height:40px;bottom:24px;padding:0 12px}}
.side-card{background:var(--bg-card);border:1px solid var(--border);border-radius:var(--radius);box-shadow:var(--shadow);padding:22px;margin-bottom:20px;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);}
.side-avatar{width:82px;height:82px;border-radius:24px;margin:0 auto 14px;display:flex;align-items:center;justify-content:center;font-size:2.4rem;background:var(--bg-elevated);border:1px solid var(--border);overflow:hidden;}
.side-avatar img{width:100%;height:100%;object-fit:cover}
.side-name{text-align:center;font-weight:850;font-size:1.12rem;margin-bottom:6px}
.side-bio{text-align:center;font-size:.86rem;color:var(--text-muted);margin-bottom:16px}
.side-stats{display:flex;justify-content:center;gap:22px;padding:12px 0;border-top:1px solid var(--border);border-bottom:1px solid var(--border);margin-bottom:16px;}
.side-stat{text-align:center}
.side-stat b{display:block;font-size:1.1rem;color:var(--text-primary)}
.side-stat span{font-size:.72rem;color:var(--text-muted)}
.side-section-title{font-size:.72rem;font-weight:850;color:var(--text-muted);text-transform:uppercase;letter-spacing:.14em;margin-bottom:12px;}
.side-cat{display:flex;justify-content:space-between;padding:8px 10px;margin-bottom:6px;font-size:.9rem;color:var(--text-secondary);border-radius:10px;border:1px solid transparent;}
.side-cat:hover{color:var(--text-primary);background:var(--bg-elevated);border-color:var(--border)}
.side-tags{display:flex;flex-wrap:wrap;gap:8px}
.side-tag{display:inline-flex;align-items:center;min-height:24px;font-size:.76rem;padding:5px 10px;border-radius:999px;background:var(--bg-elevated);border:1px solid var(--border);color:var(--text-secondary);}
.side-tag:hover{color:var(--accent-contrast);background:var(--accent-gradient);border-color:transparent;box-shadow:var(--glow);}
.side-social{display:flex;justify-content:center;gap:14px;margin-top:14px}
.side-social a{font-size:.84rem;color:var(--text-muted);font-weight:700}
.side-social a:hover{color:var(--accent)}
.search-box{position:relative;margin-bottom:22px}
.search-box input{width:100%;padding:13px 16px 13px 42px;border:1px solid var(--border);border-radius:14px;background:var(--bg-elevated);color:var(--text-primary);font-size:.95rem;}
.search-box input:focus{outline:none;border-color:var(--border-hover);box-shadow:var(--glow);}
.search-box::before{content:"⌕";position:absolute;left:15px;top:50%;transform:translateY(-50%);font-size:1rem;color:var(--text-muted);}
.search-info{font-size:.82rem;color:var(--text-muted);margin:-10px 0 16px}
.post-card{background:var(--bg-card);border:1px solid var(--border);border-radius:18px;box-shadow:var(--shadow);margin-bottom:22px;overflow:hidden;-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);transition:transform .28s cubic-bezier(.4,0,.2,1),border-color .28s ease,box-shadow .28s ease,opacity .28s ease,background-color .25s ease;opacity:1;transform:none;}
.post-card:hover{transform:translateY(-4px);border-color:var(--border-hover);box-shadow:var(--glow),var(--shadow);}
.post-card-cover{width:100%;height:220px;object-fit:cover;display:block;border-bottom:1px solid var(--border);transition:transform .5s ease;}
.post-card:hover .post-card-cover{transform:scale(1.03)}
.post-card-body{padding:26px 28px}
.post-card-title{font-size:1.46rem;font-weight:850;margin-bottom:10px;line-height:1.42}
.post-card-title a{color:var(--text-primary)}
.post-card-title a:hover{color:var(--accent)}
.post-card-meta{display:flex;flex-wrap:wrap;gap:12px;font-size:.8rem;color:var(--text-muted);margin-bottom:12px;}
.post-card-excerpt{color:var(--text-secondary);font-size:.95rem;line-height:1.85;margin-bottom:16px}
.post-card-more{font-size:.88rem;font-weight:800;background:var(--accent-gradient);-webkit-background-clip:text;background-clip:text;color:transparent;}
.pagination{display:flex;justify-content:center;gap:8px;margin-top:30px}
.page-btn{padding:8px 13px;border-radius:10px;font-size:.86rem;font-weight:700;color:var(--text-secondary);background:var(--bg-elevated);border:1px solid var(--border);}
.page-btn:hover{border-color:var(--border-hover);color:var(--text-primary);box-shadow:var(--glow)}
.page-btn.active{background:var(--accent-gradient);color:var(--accent-contrast);border-color:transparent;}
.post-header{margin-bottom:30px;padding-bottom:24px;border-bottom:1px solid var(--border)}
.post-title{font-size:2.15rem;font-weight:950;line-height:1.25;margin-bottom:14px;letter-spacing:-.04em;}
.post-meta{display:flex;flex-wrap:wrap;gap:14px;font-size:.84rem;color:var(--text-muted)}
.post-tags{display:flex;flex-wrap:wrap;gap:8px;margin-top:30px;padding-top:20px;border-top:1px solid var(--border)}
.post-tag{display:inline-flex;align-items:center;min-height:24px;font-size:.78rem;padding:5px 11px;border-radius:999px;background:var(--bg-elevated);border:1px solid var(--border);color:var(--text-secondary);}
.post-tag:hover{color:var(--accent-contrast);background:var(--accent-gradient);border-color:transparent}
.post-nav{display:flex;justify-content:space-between;gap:16px;margin-top:30px}
.post-nav-item{flex:1;padding:16px;background:var(--bg-card);border:1px solid var(--border);border-radius:16px;box-shadow:var(--shadow);}
.post-nav-item:hover{transform:translateY(-2px);border-color:var(--border-hover);box-shadow:var(--glow)}
.post-nav-label{font-size:.72rem;color:var(--text-muted);margin-bottom:5px}
.post-nav-title{font-size:.9rem;font-weight:750;color:var(--text-primary)}
.toc{position:sticky;top:88px}
.toc-title{font-size:.72rem;font-weight:850;color:var(--text-muted);text-transform:uppercase;letter-spacing:.14em;margin-bottom:12px;}
.toc-list{list-style:none;font-size:.85rem}
.toc-list li{margin-bottom:6px}
.toc-list a{color:var(--text-secondary);display:block;padding:4px 0 4px 12px;border-left:2px solid transparent;}
.toc-list a:hover,.toc-list a.active{color:var(--accent);border-left-color:var(--accent)}
.toc-list .toc-h3{padding-left:24px}
.reading-progress{position:fixed;top:0;left:0;height:2px;width:100%;z-index:9999;background:var(--accent-gradient);transform:scaleX(0);transform-origin:left;}
.back-top{position:fixed;bottom:30px;right:30px;width:46px;height:46px;border-radius:14px;background:var(--bg-elevated);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--text-secondary);font-size:1.1rem;opacity:0;visibility:hidden;pointer-events:none;transform:translateY(14px);transition:opacity .3s ease,transform .3s ease,visibility 0s linear .3s;z-index:90;-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);}
.back-top.show{opacity:1;visibility:visible;pointer-events:auto;transform:translateY(0);transition-delay:0s}
.back-top:hover{border-color:var(--border-hover);color:var(--accent);box-shadow:var(--glow)}
.footer{text-align:center;padding:38px 24px;color:var(--text-muted);font-size:.8rem;border-top:1px solid var(--border);margin-top:auto;}
.comment-section{margin-top:48px;padding-top:30px;border-top:1px solid var(--border)}
.comment-section-title{font-size:1.2rem;font-weight:850;margin-bottom:20px}
.comment-form{background:var(--bg-card);border:1px solid var(--border);border-radius:18px;box-shadow:var(--shadow);padding:22px;margin-bottom:22px;-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);}
.comment-form-row{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:12px}
.comment-form-row input{flex:1 1 180px;min-width:0;padding:11px 13px;border:1px solid var(--border);border-radius:12px;background:var(--bg-elevated);color:var(--text-primary);font-size:.9rem;}
.comment-form-row input:focus,.comment-form textarea:focus{outline:none;border-color:var(--border-hover);box-shadow:var(--glow);}
.comment-form textarea{width:100%;padding:12px 13px;border:1px solid var(--border);border-radius:12px;background:var(--bg-elevated);color:var(--text-primary);font-size:.9rem;min-height:110px;resize:vertical;font-family:inherit;}
.comment-count{text-align:right;font-size:.72rem;color:var(--text-muted);margin-top:5px}
.comment-form button{max-width:max-content;margin-top:12px;padding:10px 22px;border:none;border-radius:12px;background:var(--accent-gradient);color:var(--accent-contrast);font-size:.9rem;font-weight:900;cursor:pointer;}
.comment-form button:hover{box-shadow:var(--glow);transform:translateY(-1px)}
.comment-form button:disabled{opacity:.55;cursor:not-allowed;transform:none}
.comment-item{padding:16px 0;border-bottom:1px solid var(--border)}
.comment-item:last-child{border-bottom:none}
.comment-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:7px}
.comment-author{font-weight:800;font-size:.9rem;color:var(--text-primary)}
.comment-date{font-size:.74rem;color:var(--text-muted)}
.comment-content{font-size:.92rem;color:var(--text-secondary);line-height:1.75;white-space:pre-wrap;word-break:break-word;}
.comment-empty{text-align:center;padding:30px 0;color:var(--text-muted);font-size:.9rem}
.cmt-reply,.reply-cancel{min-height:24px;padding:3px 0;border:0;background:none;color:var(--text-muted);font:inherit;font-size:.76rem;cursor:pointer}
.cmt-reply:hover,.reply-cancel:hover{color:var(--accent-soft)}
.hp-field{position:absolute;left:-9999px;opacity:0;height:0;overflow:hidden}
.skeleton{background:linear-gradient(90deg,var(--bg-elevated) 25%,var(--bg-card) 50%,var(--bg-elevated) 75%);background-size:200% 100%;animation:shimmer 1.5s infinite;border-radius:8px;}
@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
.sk-title{height:34px;width:70%;margin-bottom:16px}
.sk-line{height:16px;width:100%;margin-bottom:10px}
.sk-short{width:40%}
@media (prefers-reduced-motion: reduce){
  html{scroll-behavior:auto}
  .post-card,.post-card-cover,.post-nav-item,.side-tag,.post-tag,.page-btn,.nav-toggle,.toast,.back-top,.read-toggle,.modal,.modal-box,.card{animation:none!important;transition:none!important}
  .skeleton{animation:none;background:var(--bg-elevated)}
}
`;
  return _baseCSSCache;
}

let _adminCSSCache = null;
function adminCSS() {
  if (_adminCSSCache) return _adminCSSCache;
  _adminCSSCache = commonCSS() + `
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans SC","PingFang SC",sans-serif;background:var(--bg-page);color:var(--text-primary);height:100vh;overflow:hidden;display:flex;padding:16px;gap:16px;transition:background-color .25s ease,color .25s ease;}
a{color:var(--accent-soft);text-decoration:none}
.adm-side{width:280px;background:var(--bg-card);border:1px solid var(--border);border-radius:18px;box-shadow:var(--shadow);display:flex;flex-direction:column;height:calc(100vh - 32px);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);overflow:hidden;}
.adm-side-hd{padding:16px 18px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;gap:10px;}
.adm-side-hd h1{font-size:1rem;font-weight:950;letter-spacing:-.03em;background:var(--accent-gradient);-webkit-background-clip:text;background-clip:text;color:transparent;}
.adm-side-hd .adm-acts{display:flex;gap:8px;align-items:center}
.adm-side-hd .adm-acts button:not(.theme-btn){background:none;border:none;cursor:pointer;font-size:.72rem;color:#f87171;font-weight:800;}
.theme-btn,.btn{border-radius:10px;font-weight:800;cursor:pointer;transition:all .2s ease;}
.theme-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;background:var(--bg-elevated);border:1px solid var(--border);padding:6px 10px;font-size:.74rem;color:var(--text-secondary);text-decoration:none;}
.theme-btn:hover{border-color:var(--border-hover);box-shadow:var(--glow);color:var(--text-primary)}
.adm-side-btns{padding:14px 14px;border-bottom:1px solid var(--border);display:flex;flex-direction:column;gap:8px}
.btn{padding:9px 13px;border:none;font-size:.8rem;display:inline-flex;align-items:center;justify-content:center;gap:6px;}
.btn-p{background:var(--accent-gradient);color:var(--accent-contrast)}
.btn-p:hover{box-shadow:var(--glow);transform:translateY(-1px)}
.btn-p:disabled{opacity:.6;cursor:not-allowed;transform:none}
.btn-g{background:var(--bg-elevated);color:var(--text-secondary);border:1px solid var(--border)}
.btn-g:hover{border-color:var(--border-hover);color:var(--text-primary);box-shadow:var(--glow)}
.btn-d{background:rgba(248,113,113,0.08);color:#f87171;border:1px solid rgba(248,113,113,0.18)}
.btn-d:hover{background:rgba(248,113,113,0.14);box-shadow:0 0 0 1px rgba(248,113,113,0.18)}
.btn-row{display:flex;gap:8px}.btn-row .btn{flex:1}
.adm-filter{width:calc(100% - 28px);margin:12px 14px 0;padding:9px 12px;border:1px solid var(--border);border-radius:10px;font-size:.8rem;background:var(--bg-elevated);color:var(--text-primary);}
.adm-filter:focus{outline:none;border-color:var(--border-hover);box-shadow:var(--glow)}
.adm-list{flex:1;overflow-y:auto;padding:12px 12px}
.adm-item{position:relative;width:100%;padding:12px 12px 12px 16px;border-radius:12px;cursor:pointer;margin-bottom:8px;border:1px solid transparent;transition:all .2s ease;background:var(--subtle-bg);color:inherit;font:inherit;text-align:left;}
.adm-item:hover{border-color:var(--border);transform:translateX(2px)}
.adm-item.on{background:var(--bg-elevated);border-color:var(--border-hover);box-shadow:var(--glow);}
.adm-item.on::before{content:"";position:absolute;left:0;top:12px;bottom:12px;width:3px;border-radius:999px;background:var(--accent-gradient);box-shadow:0 0 14px rgba(34,211,238,0.65);}
.adm-item-title{display:block;font-size:.82rem;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--text-primary);}
.adm-item-meta{display:flex;align-items:center;gap:6px;margin-top:4px;flex-wrap:wrap}
.adm-item-date{font-size:.68rem;color:var(--text-muted)}
.adm-item-words{font-size:.68rem;color:var(--text-muted)}
.adm-chip{font-size:.62rem;font-weight:800;padding:1px 7px;border-radius:999px;color:var(--accent-soft);background:var(--bg-card);border:1px solid var(--border-hover);white-space:nowrap}
.adm-main{flex:1;display:flex;flex-direction:column;height:calc(100vh - 32px);background:var(--bg-card);border:1px solid var(--border);border-radius:18px;box-shadow:var(--shadow);overflow:hidden;-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);}
.adm-toolbar{padding:8px 16px;border-bottom:1px solid var(--border);display:flex;gap:5px;flex-wrap:nowrap;align-items:center;background:var(--subtle-bg);overflow-x:auto;scrollbar-width:thin}
.adm-toolbar button{min-width:32px;min-height:32px;padding:6px 10px;border:1px solid var(--border);border-radius:9px;background:var(--bg-elevated);color:var(--text-secondary);font-size:.76rem;font-weight:800;cursor:pointer;transition:all .15s ease;text-align:center;}
.adm-toolbar button:hover{border-color:var(--border-hover);color:var(--text-primary);box-shadow:var(--glow)}
.adm-toolbar .adm-sep{width:1px;height:18px;background:var(--border);margin:0 6px}
.adm-toolbar .adm-vm.on{background:var(--accent-gradient);color:var(--accent-contrast);border-color:transparent}
.adm-meta{padding:12px 16px;border-bottom:1px solid var(--border);display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:12px;background:var(--subtle-bg);}
.adm-meta label,.adm-field label{display:block;font-size:.68rem;color:var(--text-muted);margin-bottom:4px;font-weight:900;letter-spacing:.06em;text-transform:uppercase}
.adm-meta input,.adm-field input,.adm-field textarea{width:100%;padding:9px 12px;border:1px solid var(--border);border-radius:10px;font-size:.84rem;background:var(--bg-elevated);color:var(--text-primary);transition:all .2s ease;}
.adm-meta input:focus,.adm-field input:focus,.adm-field textarea:focus{outline:none;border-color:var(--border-hover);box-shadow:var(--glow);}
.adm-field{padding:9px 16px;border-bottom:1px solid var(--border);background:var(--subtle-bg)}
.adm-field textarea{resize:vertical;min-height:46px}
.adm-row{display:flex;gap:8px;align-items:center}.adm-row input{flex:1}
.adm-cover{max-height:72px;border-radius:10px;margin-top:8px;display:none;border:1px solid var(--border)}
.adm-panes{flex:1;display:flex;overflow:hidden}
.adm-pane{flex:1;display:flex;flex-direction:column;overflow:hidden;min-width:0}
.adm-pane:first-child{border-right:1px solid var(--border)}
.adm-pane-hd{padding:9px 16px;font-size:.68rem;font-weight:950;color:var(--text-muted);text-transform:uppercase;letter-spacing:.14em;border-bottom:1px solid var(--border);background:var(--subtle-bg);}
#md{flex:1;width:100%;padding:20px;border:none;resize:none;font-family:"JetBrains Mono","Fira Code",ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:.88rem;line-height:1.8;background:transparent;color:var(--text-primary);}
#md:focus{outline:none}
#pv{flex:1;overflow-y:auto;padding:22px;background:var(--bg-page)}
.adm-status{padding:8px 16px;border-top:1px solid var(--border);background:var(--subtle-bg);display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:.7rem;color:var(--text-muted);}
.adm-save-state{flex-shrink:0;padding:2px 9px;border-radius:999px;font-size:.66rem;font-weight:800;color:var(--text-muted);background:var(--bg-elevated);border:1px solid var(--border);transition:all .2s ease;}
.adm-save-state.is-dirty{color:var(--accent);border-color:var(--border-hover);box-shadow:var(--glow)}
.adm-kbd{flex:1;text-align:center;font-size:.66rem;color:var(--text-muted);opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media(max-width:860px){.adm-kbd{display:none}}
.adm-bar{padding:12px 16px;border-top:1px solid var(--border);background:var(--subtle-bg);display:flex;justify-content:space-between;align-items:center;}
.modal{width:100%;max-width:none;height:100%;max-height:none;margin:0;padding:0;border:0;background:transparent;color:inherit;overflow:hidden;}
.modal[open]{display:flex;align-items:center;justify-content:center;overscroll-behavior:contain;}
.modal::backdrop{overflow:hidden;overscroll-behavior:contain;background:rgba(0,0,0,0.6);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);}
.modal-box{background:var(--bg-card);border:1px solid var(--border);border-radius:18px;padding:24px;width:90%;max-width:600px;max-height:80vh;display:flex;flex-direction:column;box-shadow:var(--shadow);margin:auto;}
.modal-hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;border-bottom:1px solid var(--border);padding-bottom:12px}
.modal-hd h2{font-size:1.1rem;font-weight:800}
.modal-close{background:none;border:none;color:var(--text-muted);font-size:1.2rem;cursor:pointer}
.modal-bd{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:12px}
.admin-cmt-item{background:var(--bg-elevated);border:1px solid var(--border);border-radius:12px;padding:12px;display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.admin-cmt-info{flex:1;font-size:.85rem}
.admin-cmt-author{font-weight:700;color:var(--text-primary);margin-bottom:4px}
.admin-cmt-text{color:var(--text-secondary);white-space:pre-wrap;word-break:break-word;margin-top:4px}
.admin-cmt-date{font-size:.72rem;color:var(--text-muted)}
body.mode-edit .adm-pane:last-child{display:none}
body.mode-edit .adm-pane:first-child{border-right:none}
body.mode-preview .adm-pane:first-child{display:none}
@media(max-width:860px){
  body{height:auto;min-height:100vh;overflow:auto;flex-direction:column}
  .adm-side{width:100%;height:auto;max-height:42vh}
  .adm-main{height:auto;min-height:820px}
  .adm-panes{flex-direction:column}
  .adm-pane{min-height:320px}
  .adm-pane:first-child{border-right:none;border-bottom:1px solid var(--border)}
  .adm-meta{grid-template-columns:1fr 1fr}
  .adm-bar{flex-wrap:wrap;gap:8px}
  .adm-bar a,.adm-bar button{margin-left:0!important}
  .adm-item{padding:13px 12px 13px 16px}
}
@media(max-width:560px){
  .adm-meta{grid-template-columns:1fr}
  .adm-side{max-height:38vh}
}
`;
  return _adminCSSCache;
}

function preconnectTags() {
  return `
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="dns-prefetch" href="https://cdn.jsdelivr.net">
<link rel="dns-prefetch" href="https://cdnjs.cloudflare.com">
`;
}

function documentMetaTags() {
  return `
<meta name="color-scheme" content="light dark">
<meta name="text-scale" content="scale">
<link rel="icon" href="data:,">
`;
}

function skipLink(targetId = "main-content") {
  return `<a class="skip-link" href="#${targetId}">跳到主要内容</a>`;
}

function markdownLoaderJS() {
  return `
(function(){
  if (window.__mdLoaderStarted) return;
  window.__mdLoaderStarted = true;
  window.__mdReady = false;
  var M = ${safeJsonForScript(CONFIG.cdn.mirrors)};
  function loadChain(urls, done){
    var i = 0;
    (function next(){
      if (i >= urls.length) return done(false, "");
      var u = urls[i++];
      var s = document.createElement("script");
      s.src = u;
      s.referrerPolicy = "no-referrer";
      s.onload = function(){ done(true, u); };
      s.onerror = function(){ if(s.parentNode) s.parentNode.removeChild(s); next(); };
      document.head.appendChild(s);
    })();
  }
  function loadCss(urls){
    var i = 0;
    (function next(){
      if (i >= urls.length) return;
      var l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = urls[i++];
      l.referrerPolicy = "no-referrer";
      l.onerror = function(){ if(l.parentNode) l.parentNode.removeChild(l); next(); };
      document.head.appendChild(l);
    })();
  }
  function finish(){
    if (window.__mdReady) return;
    window.__mdReady = true;
    if (typeof window.__mdInit === "function"){
      try { window.__mdInit(); } catch(e){}
    }
  }
  var coreReady = 0;
  function finishCore(){
    coreReady++;
    if (coreReady >= 2) finish();
  }
  loadCss(M.prismTheme);
  loadChain(M.marked, function(ok){
    if (!ok) window.marked = undefined;
    finishCore();
  });
  loadChain(M.dompurify, function(ok){
    if (!ok) window.DOMPurify = undefined;
    finishCore();
  });
  loadChain(M.prism, function(ok, prismUrl){
    if (!ok || !prismUrl) return;
    var base = prismUrl.slice(0, prismUrl.lastIndexOf('/') + 1);
    var autoloaderUrl = base + "plugins/autoloader/prism-autoloader.min.js";
    var componentsPath = base + "components/";
    loadChain([autoloaderUrl], function(ok2){
      if (ok2 && window.Prism && Prism.plugins && Prism.plugins.autoloader) {
        Prism.plugins.autoloader.languages_path = componentsPath;
        Prism.plugins.autoloader.use_minified = true;
      }
      if (typeof window.__prismReady === "function") {
        try { window.__prismReady(); } catch(e){}
      }
    });
  });
})();
`;
}

function instantPageJS() {
  return `
(function(){
  if (navigator.connection && navigator.connection.saveData) return;
  if (!window.WeakMap || !document.addEventListener) return;
  var prefetched = new Set();
  var timers = new WeakMap();
  function prefetch(href){
    if (!href || prefetched.has(href)) return;
    var u;
    try { u = new URL(href, location.href); } catch(e) { return; }
    if (u.origin !== location.origin) return;
    if (!u.pathname.startsWith("/posts/")) return;
    if (u.pathname === "/posts/" || u.pathname === "/posts") return;
    if (u.pathname === location.pathname) return;
    prefetched.add(u.href);
    var link = document.createElement("link");
    link.rel = "prefetch";
    link.href = u.href;
    document.head.appendChild(link);
  }
  function linkFromEvent(e){
    return (e.target && e.target.closest) ? e.target.closest("a[href]") : null;
  }
  function schedule(a){
    if (!a || timers.has(a)) return;
    timers.set(a, setTimeout(function(){
      timers.delete(a);
      prefetch(a.href);
    }, 60));
  }
  function cancel(a){
    if (!a) return;
    var t = timers.get(a);
    if (t) { clearTimeout(t); timers.delete(a); }
  }
  document.addEventListener("mouseover", function(e){ schedule(linkFromEvent(e)); }, { passive: true, capture: true });
  document.addEventListener("mouseout", function(e){ cancel(linkFromEvent(e)); }, { passive: true, capture: true });
  document.addEventListener("mousedown", function(e){ var a = linkFromEvent(e); cancel(a); prefetch(a && a.href); }, { passive: true, capture: true });
  document.addEventListener("touchstart", function(e){ var a = linkFromEvent(e); cancel(a); prefetch(a && a.href); }, { passive: true, capture: true });
})();
`;
}

function renderNav() {
  return `
<nav class="nav" aria-label="主导航">
  <div class="nav-inner">
    <a href="/" class="nav-logo">${escapeHtml(CONFIG.siteName)}</a>
    <div class="nav-links">
      <a href="/">首页</a>
      <a href="/archive">归档</a>
      <a href="/tags">标签</a>
      <a href="/admin/login">登录</a>
      <button type="button" class="nav-toggle" id="themeToggle" aria-label="切换到深色模式">🌙</button>
    </div>
  </div>
</nav>
`;
}

function renderFooter() {
  return `<footer class="footer"><div style="margin-bottom:6px"><a href="/rss.xml" target="_blank" rel="noopener" style="color:var(--text-muted)">RSS</a> · <a href="/archive" style="color:var(--text-muted)">归档</a> · <a href="/tags" style="color:var(--text-muted)">标签</a> · <a href="/sitemap.xml" target="_blank" rel="noopener" style="color:var(--text-muted)">Sitemap</a></div>${escapeHtml(CONFIG.footerText)}</footer>`;
}

function renderSidebar(posts) {
  const cats = {};
  const tags = new Set();
  posts.forEach(p => {
    if (p.category) cats[p.category] = (cats[p.category] || 0) + 1;
    if (Array.isArray(p.tags)) p.tags.forEach(t => tags.add(t));
  });
  const ce = Object.entries(cats).sort((a, b) => b[1] - a[1]);
  const ta = [...tags].slice(0, 30);
  const av = CONFIG.authorAvatar ? `<img src="${escapeHtml(CONFIG.authorAvatar)}" alt="${escapeHtml(CONFIG.authorName)}">` : "👤";
  const sl = [];
  if (CONFIG.social.github) sl.push(`<a href="${escapeHtml(CONFIG.social.github)}" target="_blank" rel="noopener">GitHub</a>`);
  if (CONFIG.social.twitter) sl.push(`<a href="${escapeHtml(CONFIG.social.twitter)}" target="_blank" rel="noopener">Twitter</a>`);
  if (CONFIG.social.email) sl.push(`<a href="mailto:${escapeHtml(CONFIG.social.email)}">Email</a>`);
  return `
<aside class="sidebar">
  <div class="side-card">
    <div class="side-avatar">${av}</div>
    <div class="side-name">${escapeHtml(CONFIG.authorName)}</div>
    <div class="side-bio">${escapeHtml(CONFIG.authorBio)}</div>
    <div class="side-stats">
      <div class="side-stat"><b>${posts.length}</b><span>文章</span></div>
      <div class="side-stat"><b>${ce.length}</b><span>分类</span></div>
      <div class="side-stat"><b>${tags.size}</b><span>标签</span></div>
    </div>
    ${sl.length ? `<div class="side-social">${sl.join("")}</div>` : ""}
  </div>
  ${ce.length ? `
  <div class="side-card">
    <div class="side-section-title">分类</div>
    ${ce.map(e => `<a href="/?category=${encodeURIComponent(e[0])}" class="side-cat"><span>${escapeHtml(e[0])}</span><span>${e[1]}</span></a>`).join("")}
  </div>` : ""}
  ${ta.length ? `
  <div class="side-card">
    <div class="side-section-title">标签</div>
    <div class="side-tags">
      ${ta.map(t => `<a href="/?tag=${encodeURIComponent(t)}" class="side-tag">${escapeHtml(t)}</a>`).join("")}
    </div>
  </div>` : ""}
</aside>
`;
}

function escapeHtml(s) {
  if (typeof s !== "string") return "";
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

// 浏览器端同一套转义逻辑（esc），注入到各页面 <script> 中，避免逐页重复定义
function escapeClientJS() {
  return `function esc(s){if(typeof s!=="string")return"";return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;");}`;
}

function safeJsonForScript(obj) {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function isValidSlug(s) {
  return typeof s === "string" && s.length <= 120 && /^[\p{L}\p{N}-]+$/u.test(s);
}

function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (a.length !== b.length) return false;
  const A = new TextEncoder().encode(a);
  const B = new TextEncoder().encode(b);
  let r = 0;
  for (let i = 0; i < A.length; i++) r |= A[i] ^ B[i];
  return r === 0;
}

function isValidOrigin(req, url) {
  const o = req.headers.get("Origin") || req.headers.get("Referer");
  if (!o) return false;
  try { return new URL(o).origin === url.origin; } catch { return false; }
}

// CSP 允许的 CDN 来源：静态常量提到模块级，避免每个 HTML 请求重建字符串
const CDN_HOSTS = "https://cdn.jsdelivr.net https://cdnjs.cloudflare.com";

function addSecurityHeaders(response, nonce) {
  const h = new Headers(response.headers);
  h.set("X-Content-Type-Options", "nosniff");
  h.set("X-Frame-Options", "DENY");
  h.set("Referrer-Policy", "strict-origin-when-cross-origin");
  h.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  // 关掉用不到的浏览器能力，降低被第三方脚本/嵌入利用的面
  h.set("Permissions-Policy", "geolocation=(), microphone=(), camera=(), payment=(), usb=()");
  h.set("Cross-Origin-Opener-Policy", "same-origin");
  if ((h.get("Content-Type") || "").includes("text/html")) {
    const csp = [
      "default-src 'self'",
      `script-src 'self' 'nonce-${nonce}' ${CDN_HOSTS}`,
      `style-src 'self' 'unsafe-inline' ${CDN_HOSTS}`,
      "img-src 'self' data: https:",
      `connect-src 'self' ${CDN_HOSTS}`,
      "frame-src 'none'",
      "object-src 'none'",
      "base-uri 'none'",
      "form-action 'self'",
      "frame-ancestors 'none'",
      "upgrade-insecure-requests"
    ].join("; ");
    h.set("Content-Security-Policy", csp);
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers: h });
}

function truncateToBytes(str, max) {
  if (typeof str !== "string") return "";
  const e = new TextEncoder();
  if (e.encode(str).length <= max) return str;
  let lo = 0, hi = str.length;
  while (lo < hi) {
    const m = (lo + hi + 1) >> 1;
    if (e.encode(str.slice(0, m)).length <= max) lo = m;
    else hi = m - 1;
  }
  return str.slice(0, lo);
}

async function safeKVGet(kv, key) {
  try { return await kv.get(key); } catch (e) { console.error("KV:", key, e.message); return null; }
}

function safeJsonParse(text, fallback) {
  try { const data = JSON.parse(text); return data ?? fallback; } catch { return fallback; }
}

// 审计日志：记录管理员重要操作，key 为 audit:时间戳:随机串，TTL 30 天
// 读取方式：KV 控制台 list prefix "audit:"，或后续扩展后台查看页
async function auditLog(env, action, detail) {
  try {
    const key = "audit:" + Date.now() + ":" + Math.random().toString(36).slice(2, 8);
    await env.BLOG_KV.put(key, JSON.stringify({ action, detail: String(detail || "").slice(0, 200), ts: new Date().toISOString() }), { expirationTtl: 30 * 86400 });
  } catch (e) { console.error("audit_log_error:", e.message); }
}

// 未捕获错误日志：TTL 7 天，便于事后排查
async function errLog(env, err) {
  try {
    const key = "errlog:" + Date.now() + ":" + Math.random().toString(36).slice(2, 8);
    await env.BLOG_KV.put(key, JSON.stringify({ message: String(err && err.message || err).slice(0, 300), stack: String(err && err.stack || "").slice(0, 1000), ts: new Date().toISOString() }), { expirationTtl: 7 * 86400 });
  } catch (e) { /* 日志失败不再级联 */ }
}

// schema 版本标记：每个 isolate 冷启动检查一次，便于后续迁移扩展
const SCHEMA_VERSION = "1.0.0";
let _schemaChecked = false;
async function ensureSchema(env) {
  if (_schemaChecked) return;
  _schemaChecked = true;
  try {
    const v = await safeKVGet(env.BLOG_KV, "schema_version");
    if (v !== SCHEMA_VERSION) await env.BLOG_KV.put("schema_version", SCHEMA_VERSION);
    // 未来迁移示例：if (v === "1.5.0") { ...迁移逻辑... }
  } catch (e) { console.error("schema_check_error:", e.message); }
}

function jsonResponse(d, s, headers = {}) {
  return new Response(JSON.stringify(d), {
    status: s || 200,
    headers: { "Content-Type": "application/json", "X-Content-Type-Options": "nosniff", ...headers }
  });
}

function adminJsonResponse(d, s) {
  return jsonResponse(d, s, { "Cache-Control": "no-store" });
}

function htmlCacheHeaders(extra = {}) {
  return { "Cache-Control": "private, max-age=10, stale-while-revalidate=600", ...extra };
}

function publicCacheHeaders(extra = {}) {
  return { "Cache-Control": "public, max-age=0, s-maxage=600", ...extra };
}

function privateNoCacheHeaders(extra = {}) {
  return { "Cache-Control": "private, no-cache", ...extra };
}

function noStoreHeaders(extra = {}) {
  return { "Cache-Control": "no-store", ...extra };
}

// JWT 签名密钥派生：从 JWT_SECRET 用 HKDF 派生独立的 hmacKey（仅用于 token 签名）
// 注意：密码校验盐不使用派生值，保持与历史版本一致（见 requireAuthConfig）
// 通过 module-level cache 避免每个请求重复派生（同一 isolate 内复用）
let _keysCache = null, _keysMaster = null;
async function deriveKeys(env) {
  const master = (env.JWT_SECRET || "").trim();
  if (master.length < 8) throw new Error("JWT_SECRET not configured");
  // 缓存比对直接用密钥原文即可，省掉每个 admin 请求一次的 SHA-256 digest
  if (_keysCache && _keysMaster === master) return _keysCache;
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey("raw", enc.encode(master), "HKDF", false, ["deriveBits"]);
  const hmacBits = await crypto.subtle.deriveBits(
    { name: "HKDF", hash: "SHA-256", salt: enc.encode("hbb-salt-v1"), info: enc.encode("token-hmac") },
    baseKey, 256
  );
  _keysCache = { hmacKey: Array.from(new Uint8Array(hmacBits)).map(b => b.toString(16).padStart(2, "0")).join("") };
  _keysMaster = master;
  return _keysCache;
}

async function hashPassword(pw, salt) {
  const e = new TextEncoder();
  const k = await crypto.subtle.importKey("raw", e.encode(pw), "PBKDF2", false, ["deriveBits"]);
  const b = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: e.encode(salt), iterations: 100000, hash: "SHA-256" }, k, 256);
  return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, "0")).join("");
}

async function hmacSha256(msg, sec) {
  const e = new TextEncoder();
  const k = await crypto.subtle.importKey("raw", e.encode(sec), { name: "HMAC", hash: { name: "SHA-256" } }, false, ["sign"]);
  const s = await crypto.subtle.sign("HMAC", k, e.encode(msg));
  return Array.from(new Uint8Array(s)).map(x => x.toString(16).padStart(2, "0")).join("");
}

async function generateToken(u, sec) {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  const p = JSON.stringify({ username: u, exp: Date.now() + 86400000, nonce: a[0] });
  const enc = btoa(p);
  return enc + "." + await hmacSha256(enc, sec);
}

async function verifyToken(tok, sec) {
  try {
    const d = tok.indexOf(".");
    if (d === -1) return null;
    const enc = tok.slice(0, d);
    const sig = tok.slice(d + 1);
    if (!enc || !sig) return null;
    if (!timingSafeEqual(sig, await hmacSha256(enc, sec))) return null;
    const p = JSON.parse(atob(enc));
    return Date.now() > p.exp ? null : p;
  } catch { return null; }
}

async function requireAuthConfig(env) {
  // 密码盐保持历史方案：直接使用 JWT_SECRET 作为 PBKDF2 盐。
  // 线上 ADMIN_PASSWORD_HASH 均按 PBKDF2(密码, JWT_SECRET, 100000, SHA-256) 生成，
  // 改用任何派生盐都会导致存量 hash 全部失效（无法登录）。
  const salt = (env.JWT_SECRET || "").trim();
  if (salt.length < 8) throw new Error("JWT_SECRET not configured");
  const { hmacKey } = await deriveKeys(env);
  const expectedHash = (env.ADMIN_PASSWORD_HASH || "").trim();
  if (!/^[a-f0-9]{64}$/i.test(expectedHash)) throw new Error("ADMIN_PASSWORD_HASH invalid");
  return { salt, hmacKey, expectedHash };
}

function normalizeIndex(idx) {
  if (!Array.isArray(idx)) return [];
  return idx
    .filter(p => p && typeof p === "object" && p.slug && isValidSlug(p.slug))
    .map(p => ({
      slug: String(p.slug),
      title: typeof p.title === "string" && p.title.trim() ? p.title.trim() : String(p.slug),
      date: typeof p.date === "string" ? p.date : "",
      category: typeof p.category === "string" ? p.category : "",
      summary: typeof p.summary === "string" ? p.summary : "",
      cover: typeof p.cover === "string" ? p.cover : "",
      tags: Array.isArray(p.tags) ? p.tags.slice(0, CONFIG.limits.tagsMaxCount).map(t => String(t)) : [],
      // 正文总字数，保存时计算，用于首页阅读时长；0 表示存量文章尚未补齐
      words: Number.isFinite(p.words) && p.words > 0 ? Math.floor(p.words) : 0,
      publishedAt: typeof p.publishedAt === "string" && p.publishedAt ? p.publishedAt : "",
      updatedAt: typeof p.updatedAt === "string" && p.updatedAt ? p.updatedAt : ""
    }));
}

function sortIndex(idx) {
  return idx.sort((a, b) => {
    const da = String(a.date || "");
    const db = String(b.date || "");
    if (da !== db) return db.localeCompare(da);
    const pa = String(a.publishedAt || a.updatedAt || "");
    const pb = String(b.publishedAt || b.updatedAt || "");
    if (pa !== pb) return pb.localeCompare(pa);
    return String(a.slug || "").localeCompare(String(b.slug || ""));
  });
}

function normalizeComments(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter(x => x && typeof x === "object" && x.id)
    .map(x => ({
      id: String(x.id),
      name: typeof x.name === "string" ? x.name : "",
      content: typeof x.content === "string" ? x.content : "",
      date: typeof x.date === "string" ? x.date : "",
      // 父评论 id（回复功能），顶层评论为空字符串
      parentId: typeof x.parentId === "string" ? x.parentId : ""
    }));
}

async function rebuildPostIndex(env) {
  let cur;
  const ks = [];
  do {
    const l = await env.BLOG_KV.list({ prefix: "post:", cursor: cur });
    ks.push(...l.keys);
    cur = l.cursor;
  } while (cur);
  const idx = [];
  for (const k of ks.filter(k => k.name !== "post:list_index")) {
    const s = k.name.slice("post:".length);
    const m = k.metadata || { title: s, date: new Date().toISOString().split("T")[0], category: "未分类", summary: "", cover: "", tags: [] };
    idx.push({ ...m, slug: s });
  }
  const cleanIndex = sortIndex(normalizeIndex(idx));
  await env.BLOG_KV.put("post:list_index", JSON.stringify(cleanIndex));
  return cleanIndex;
}

async function getPostIndex(env) {
  const raw = await safeKVGet(env.BLOG_KV, "post:list_index");
  if (raw === null) {
    try { return await rebuildPostIndex(env); }
    catch (e) { console.error("auto_rebuild_index_error:", e.message); return null; }
  }
  let idx = safeJsonParse(raw, null);
  if (!Array.isArray(idx)) {
    try { return await rebuildPostIndex(env); }
    catch (e) { console.error("auto_rebuild_index_error:", e.message); return null; }
  }
  return sortIndex(normalizeIndex(idx));
}

// ---------- 全文检索索引 ----------
// 索引以单个 KV 键存放（[{slug,title,tags,text}]），检索时只需 1 次 KV 读。
// 不做倒排表/分词：中文子串匹配已够用，倒排属于过度工程。
const SEARCH_INDEX_KEY = "search:index";

// Markdown -> 检索用纯文本：剥离代码块、行内代码、图片、链接地址与标记符号。
// 不剥离代码块的话，搜 "const" / "function" 会命中一片噪音。
function markdownToPlainText(md) {
  if (typeof md !== "string") return "";
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/~~~[\s\S]*?~~~/g, " ")
    .replace(/`[^`\n]*`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s{0,3}#{1,6}\s*/gm, "")
    .replace(/^\s{0,3}>\s?/gm, "")
    .replace(/^\s{0,3}[-*+]\s+/gm, "")
    .replace(/^\s{0,3}\d+\.\s+/gm, "")
    .replace(/^\s{0,3}\|.*\|\s*$/gm, m => m.replace(/\|/g, " "))
    .replace(/^\s*[-=:| ]{3,}$/gm, " ")
    .replace(/[*_~]{1,3}/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// 命中片段：取关键词前后各 snippetRadius 个字符，两端加省略号
function makeSnippet(text, pos, kwLen) {
  const r = CONFIG.search.snippetRadius;
  const start = Math.max(0, pos - r);
  const end = Math.min(text.length, pos + kwLen + r);
  return (start > 0 ? "…" : "") + text.slice(start, end) + (end < text.length ? "…" : "");
}

// 文章新增/编辑/删除后让索引失效，下次检索时惰性重建
function invalidateSearchIndex(env) {
  try { return Promise.resolve(env.BLOG_KV.delete(SEARCH_INDEX_KEY)).catch(() => null); }
  catch (e) { return Promise.resolve(null); }
}

async function buildSearchIndex(env) {
  const idx = (await getPostIndex(env)) || [];
  const out = [];
  const backfill = new Map();
  for (const p of idx) {
    const md = await safeKVGet(env.BLOG_KV, "post:" + p.slug);
    if (md === null) continue;
    out.push({
      slug: p.slug,
      title: p.title || "",
      tags: Array.isArray(p.tags) ? p.tags : [],
      text: truncateToBytes(markdownToPlainText(md), CONFIG.search.indexTextBytes)
    });
    // 顺带补齐存量文章字数（首页阅读时长用），只补缺失的
    if (!p.words) backfill.set(p.slug, getWordCount(md));
  }
  try { await env.BLOG_KV.put(SEARCH_INDEX_KEY, JSON.stringify(out)); }
  catch (e) { console.error("search_index_put_error:", e.message); }
  if (backfill.size) {
    try {
      // 写完前重读一次索引，尽量缩小与并发保存之间的竞态窗口
      const fresh = (await getPostIndex(env)) || [];
      let changed = false;
      for (const p of fresh) {
        if (!p.words && backfill.has(p.slug)) { p.words = backfill.get(p.slug); changed = true; }
      }
      if (changed) await env.BLOG_KV.put("post:list_index", JSON.stringify(fresh));
    } catch (e) { console.error("backfill_words_error:", e.message); }
  }
  return out;
}

async function getSearchIndex(env) {
  const raw = await safeKVGet(env.BLOG_KV, SEARCH_INDEX_KEY);
  if (raw === null) return buildSearchIndex(env);
  const arr = safeJsonParse(raw, null);
  if (!Array.isArray(arr)) return buildSearchIndex(env);
  return arr;
}

export default {
  async fetch(request, env, ctx) {
    try {
      ctx.waitUntil(ensureSchema(env));
      return await handleRequest(request, env, ctx);
    } catch (err) {
      console.error("Unhandled:", err.message, err.stack);
      ctx.waitUntil(errLog(env, err));
      return new Response(JSON.stringify({ error: "Internal Server Error" }), {
        status: 500,
        headers: { "Content-Type": "application/json", "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store" }
      });
    }
  }
};

async function handleRequest(request, env, ctx) {
  const url = new URL(request.url);
  const method = request.method;
  const nonce = crypto.randomUUID();

  if (url.pathname.startsWith("/media/")) {
    return addSecurityHeaders(await handleMediaProxy(request, env), nonce);
  }
  if (url.pathname === "/sitemap.xml") {
    return addSecurityHeaders(await handleSitemap(env, url.origin), nonce);
  }
  if (url.pathname === "/rss.xml") {
    return addSecurityHeaders(await handleRSS(env, url.origin), nonce);
  }
  if (url.pathname === "/archive") {
    return addSecurityHeaders(await handleArchive(env, nonce), nonce);
  }
  if (url.pathname === "/tags") {
    return addSecurityHeaders(await handleTagsPage(env, nonce), nonce);
  }
  if (url.pathname.startsWith("/posts/")) {
    let slug = url.pathname.slice("/posts/".length);
    if (slug.endsWith("/")) slug = slug.slice(0, -1);
    try { slug = decodeURIComponent(slug); }
    catch { return addSecurityHeaders(new Response("Not Found", { status: 404, headers: noStoreHeaders({ "Content-Type": "text/plain; charset=utf-8" }) }), nonce); }
    if (!slug || !isValidSlug(slug)) {
      return addSecurityHeaders(new Response("Not Found", { status: 404, headers: noStoreHeaders({ "Content-Type": "text/plain; charset=utf-8" }) }), nonce);
    }
    return addSecurityHeaders(await handlePostDetail(slug, env, ctx, nonce, url), nonce);
  }
  if (url.pathname === "/api/search") {
    return addSecurityHeaders(await handleSearch(request, env, url), nonce);
  }
  if (url.pathname === "/api/comments" && method === "GET") {
    return addSecurityHeaders(await handleGetComments(env, url), nonce);
  }
  if (url.pathname === "/api/comments" && method === "POST") {
    return addSecurityHeaders(await handlePostComment(request, env), nonce);
  }
  if (url.pathname === "/admin/login" && method === "POST") {
    return addSecurityHeaders(await handleAdminLogin(request, env, ctx), nonce);
  }
  if (url.pathname === "/admin" || url.pathname.startsWith("/admin/")) {
    return await handleAdminRouter(request, env, url, method, nonce, ctx);
  }
  if (url.pathname === "/") {
    return addSecurityHeaders(await handleHome(env, url.searchParams, nonce), nonce);
  }
  return addSecurityHeaders(new Response("Not Found", { status: 404, headers: noStoreHeaders({ "Content-Type": "text/plain; charset=utf-8" }) }), nonce);
}

async function handleMediaProxy(request, env) {
  if (!env.BLOG_R2) return new Response("R2 missing", { status: 500 });
  const url = new URL(request.url);
  const fn = url.pathname.replace("/media/", "");
  let d;
  try { d = decodeURIComponent(fn); } catch { return new Response("Bad Request", { status: 400 }); }
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(d)) return new Response("Forbidden", { status: 400 });

  // 动态缩放：?w=宽度，利用 Cloudflare Image Resizing 输出 WebP。
  // 通过自引用子请求实现，x-hbb-resize 头防止循环；功能不可用时回退原图。
  const w = parseInt(url.searchParams.get("w") || "", 10);
  if (Number.isFinite(w) && w >= 16 && w <= 2000 && !request.headers.get("x-hbb-resize")) {
    try {
      const resizeUrl = url.origin + "/media/" + fn;
      const r = await fetch(resizeUrl, {
        headers: { "x-hbb-resize": "1" },
        cf: { image: { width: w, format: "webp", quality: 85, fit: "scale-down" } }
      });
      const ct = (r.headers.get("Content-Type") || "").toLowerCase();
      if (r.ok && ct.startsWith("image/")) {
        const h = new Headers();
        h.set("Content-Type", ct);
        h.set("Cache-Control", "public, max-age=31536000, immutable");
        h.set("X-Content-Type-Options", "nosniff");
        if (r.headers.get("etag")) h.set("etag", r.headers.get("etag"));
        return new Response(r.body, { headers: h });
      }
    } catch (e) { /* 回退原图 */ }
  }

  const o = await env.BLOG_R2.get(d);
  if (!o) return new Response("Not Found", { status: 404 });
  const rawContentType = o.httpMetadata?.contentType || "";
  const ext = d.includes(".") ? d.split(".").pop().toLowerCase() : "";
  const extMime = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif" };
  const mime = rawContentType.split(";")[0].trim().toLowerCase() || extMime[ext] || "";
  const allowedMediaTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  if (!allowedMediaTypes.includes(mime)) return new Response("Forbidden", { status: 403 });
  const h = new Headers();
  o.writeHttpMetadata(h);
  if (mime) h.set("Content-Type", mime);
  h.set("etag", o.httpEtag);
  h.set("Cache-Control", "public, max-age=31536000, immutable");
  h.set("X-Content-Type-Options", "nosniff");
  h.set("Content-Security-Policy", "default-src 'none'; img-src 'self'; frame-ancestors 'none'");
  return new Response(o.body, { headers: h });
}

async function handleSitemap(env, origin) {
  const ps = (await getPostIndex(env)) || [];
  let x = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  x += `  <url><loc>${escapeHtml(origin)}/</loc><changefreq>daily</changefreq><priority>1.0</priority></url>`;
  x += `\n  <url><loc>${escapeHtml(origin)}/archive</loc><changefreq>weekly</changefreq><priority>0.5</priority></url>`;
  x += `\n  <url><loc>${escapeHtml(origin)}/tags</loc><changefreq>weekly</changefreq><priority>0.5</priority></url>`;
  for (const p of ps) {
    x += `\n  <url><loc>${escapeHtml(origin)}/posts/${escapeHtml(encodeURIComponent(p.slug))}</loc><lastmod>${escapeHtml(p.date || "")}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>`;
  }
  x += "\n</urlset>";
  return new Response(x, { headers: publicCacheHeaders({ "Content-Type": "application/xml; charset=utf-8" }) });
}

// RSS 2.0 订阅源：取最新 50 篇，摘要做 description
async function handleRSS(env, origin) {
  const ps = ((await getPostIndex(env)) || []).slice(0, 50);
  const escXml = escapeHtml;
  let x = '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0">\n<channel>\n';
  x += `<title>${escXml(CONFIG.siteName)}</title>\n<link>${escXml(origin)}/</link>\n`;
  x += `<description>${escXml(CONFIG.authorBio || CONFIG.siteSubtitle)}</description>\n`;
  x += `<language>zh-CN</language>\n<lastBuildDate>${new Date().toUTCString()}</lastBuildDate>\n`;
  for (const p of ps) {
    const link = `${origin}/posts/${encodeURIComponent(p.slug)}`;
    const pub = p.date ? new Date(p.date + "T00:00:00Z").toUTCString() : "";
    x += `<item>\n<title>${escXml(p.title)}</title>\n<link>${escXml(link)}</link>\n`;
    x += `<guid isPermaLink="true">${escXml(link)}</guid>\n`;
    if (pub) x += `<pubDate>${pub}</pubDate>\n`;
    if (p.category) x += `<category>${escXml(p.category)}</category>\n`;
    x += `<description>${escXml(p.summary || "")}</description>\n</item>\n`;
  }
  x += "</channel>\n</rss>";
  return new Response(x, { headers: publicCacheHeaders({ "Content-Type": "application/rss+xml; charset=utf-8" }) });
}

// 归档页：按 年-月 分组展示全部文章
async function handleArchive(env, nonce) {
  const posts = (await getPostIndex(env)) || [];
  const groups = Object.groupBy(
    posts,
    p => (p.date || "").slice(0, 7) || "未注明日期"
  );
  const yms = Object.keys(groups).sort().reverse();
  const body = yms.length ? yms.map(ym => `
<div class="side-card" style="margin-bottom:18px">
  <div class="side-section-title">${escapeHtml(ym)} · ${groups[ym].length} 篇</div>
  ${groups[ym].map(p => `
  <div style="display:flex;justify-content:space-between;gap:14px;padding:7px 2px;border-bottom:1px dashed var(--border);font-size:.9rem">
    <a href="/posts/${encodeURIComponent(p.slug)}" style="color:var(--text-primary);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(p.title)}</a>
    <span style="color:var(--text-muted);font-size:.78rem;flex-shrink:0">${escapeHtml(p.date || "")}</span>
  </div>`).join("")}
</div>`).join("") : `<div style="text-align:center;padding:60px 0;color:var(--text-muted)">暂无文章</div>`;

  const html = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1.0">
  ${documentMetaTags()}
  <title>归档 - ${escapeHtml(CONFIG.siteName)}</title>
  <meta name="description" content="全部文章归档">
  <script nonce="${nonce}">${themeInitScript()}</script>
  <style>${baseCSS()}</style>
</head>
<body>
  ${skipLink()}
  ${renderNav()}
  <div class="layout">
    <main class="content" id="main-content" tabindex="-1">
      <header class="post-header"><h1 class="post-title" style="font-size:1.7rem">📚 文章归档</h1>
        <div class="post-meta"><span>共 ${posts.length} 篇</span></div>
      </header>
      ${body}
    </main>
    ${renderSidebar(posts)}
  </div>
  ${renderFooter()}
  <script nonce="${nonce}">${darkModeScript()}${instantPageJS()}</script>
</body>
</html>
`;
  return new Response(html, { headers: htmlCacheHeaders({ "Content-Type": "text/html; charset=utf-8" }) });
}

// 标签云：字体大小按文章数加权
async function handleTagsPage(env, nonce) {
  const posts = (await getPostIndex(env)) || [];
  const counts = {};
  posts.forEach(p => { if (Array.isArray(p.tags)) p.tags.forEach(t => { counts[t] = (counts[t] || 0) + 1; }); });
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const max = entries.length ? entries[0][1] : 1;
  const min = entries.length ? entries[entries.length - 1][1] : 1;
  const body = entries.length ? `
<div class="side-card" style="padding:30px;line-height:2.4;text-align:center">
  ${entries.map(([t, c]) => {
    // 权重映射到 0.8rem ~ 1.8rem
    const ratio = max === min ? 0.5 : (c - min) / (max - min);
    const size = (0.8 + ratio * 1.0).toFixed(2);
    return `<a href="/?tag=${encodeURIComponent(t)}" class="side-tag" style="font-size:${size}rem;padding:6px 14px;margin:4px;display:inline-block" title="${c} 篇">${escapeHtml(t)} <span style="opacity:.6;font-size:.72em">${c}</span></a>`;
  }).join("")}
</div>` : `<div style="text-align:center;padding:60px 0;color:var(--text-muted)">暂无标签</div>`;

  const html = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1.0">
  ${documentMetaTags()}
  <title>标签云 - ${escapeHtml(CONFIG.siteName)}</title>
  <script nonce="${nonce}">${themeInitScript()}</script>
  <style>${baseCSS()}</style>
</head>
<body>
  ${skipLink()}
  ${renderNav()}
  <div class="layout">
    <main class="content" id="main-content" tabindex="-1">
      <header class="post-header"><h1 class="post-title" style="font-size:1.7rem">🏷️ 标签云</h1>
        <div class="post-meta"><span>共 ${entries.length} 个标签</span></div>
      </header>
      ${body}
    </main>
    ${renderSidebar(posts)}
  </div>
  ${renderFooter()}
  <script nonce="${nonce}">${darkModeScript()}${instantPageJS()}</script>
</body>
</html>
`;
  return new Response(html, { headers: htmlCacheHeaders({ "Content-Type": "text/html; charset=utf-8" }) });
}

async function handleSearch(req, env, url) {
  const S = CONFIG.search;
  try {
    // 每次检索都要读一次索引大值，必须限流，否则可被循环请求打穿 KV 日读额度
    const ip = (req && req.headers.get("CF-Connecting-IP")) || "local";
    const rk = "rate:search:" + ip;
    let at = parseInt((await safeKVGet(env.BLOG_KV, rk)) || "0", 10);
    if (!Number.isFinite(at)) at = 0;
    if (at >= S.rateLimitPerIP) {
      return jsonResponse({ error: "检索过于频繁" }, 429, noStoreHeaders());
    }

    const kw = (url.searchParams.get("q") || "").toLowerCase().trim().slice(0, 100);
    let limit = parseInt(url.searchParams.get("limit")) || S.maxResults;
    limit = Math.max(1, Math.min(limit, 50));
    const idx = (await getPostIndex(env)) || [];

    let matched;
    if (!kw) {
      matched = idx.slice(0, limit).map(p => ({ p, score: 0, snippet: "" }));
    } else {
      const sidx = await getSearchIndex(env);
      const meta = new Map(idx.map(p => [p.slug, p]));
      const scored = [];
      for (const e of sidx) {
        const m = meta.get(e.slug);
        if (!m) continue;
        let score = 0, snippet = "";
        const W = CONFIG.search;
        if (e.title && e.title.toLowerCase().includes(kw)) score += W.weightTitle;
        if (Array.isArray(e.tags) && e.tags.some(t => String(t).toLowerCase().includes(kw))) score += W.weightTag;
        if (m.category && m.category.toLowerCase().includes(kw)) score += W.weightCategory;
        if (m.summary && m.summary.toLowerCase().includes(kw)) score += W.weightSummary;
        const pos = e.text ? e.text.toLowerCase().indexOf(kw) : -1;
        if (pos !== -1) {
          score += W.weightBody;
          snippet = makeSnippet(e.text, pos, kw.length);
        }
        if (score > 0) scored.push({ p: m, score, snippet });
      }
      // 同分按日期倒序，保证结果稳定
      scored.sort((a, b) => b.score - a.score || String(b.p.date || "").localeCompare(String(a.p.date || "")));
      matched = scored.slice(0, limit);
    }

    await env.BLOG_KV.put(rk, String(at + 1), { expirationTtl: S.rateLimitTTL });
    const results = matched.map(x => ({
      slug: x.p.slug, title: x.p.title, date: x.p.date, category: x.p.category,
      summary: x.p.summary, cover: x.p.cover, tags: x.p.tags,
      score: x.score, snippet: x.snippet
    }));
    return jsonResponse({ results, count: results.length }, 200, noStoreHeaders());
  } catch (e) {
    console.error("search_error:", e.message);
    return jsonResponse({ error: "Internal Server Error" }, 500, noStoreHeaders());
  }
}

async function handleGetComments(env, url) {
  const s = url.searchParams.get("slug");
  if (!s || !isValidSlug(s)) return jsonResponse({ error: "Invalid slug" }, 400, privateNoCacheHeaders());
  const postExists = await safeKVGet(env.BLOG_KV, "post:" + s);
  if (!postExists) return jsonResponse({ comments: [], count: 0 }, 200, privateNoCacheHeaders());
  const r = await safeKVGet(env.BLOG_KV, "comments:" + s);
  let c = r ? safeJsonParse(r, []) : [];
  const cleanComments = normalizeComments(c);
  return jsonResponse({ comments: cleanComments, count: cleanComments.length }, 200, privateNoCacheHeaders());
}

async function handlePostComment(req, env) {
  try {
    const cl = parseInt(req.headers.get("content-length") || "0", 10);
    if (cl > CONFIG.limits.commentPayloadMaxBytes) return jsonResponse({ error: "Payload too large" }, 413, noStoreHeaders());
    const ip = req.headers.get("CF-Connecting-IP") || "local";
    const rk = "rate:comment:" + ip;
    let at = parseInt((await safeKVGet(env.BLOG_KV, rk)) || "0", 10);
    if (!Number.isFinite(at)) at = 0;
    if (at >= CONFIG.comments.rateLimitPerIP) return jsonResponse({ error: "评论过于频繁" }, 429, noStoreHeaders());
    let body;
    try { body = await req.json(); }
    catch {
      await env.BLOG_KV.put(rk, String(at + 1), { expirationTtl: CONFIG.comments.rateLimitTTL });
      return jsonResponse({ error: "Invalid JSON" }, 400, noStoreHeaders());
    }
    const { slug, name, content, honeypot, parentId } = body || {};
    if (honeypot) return jsonResponse({ success: true }, 200, noStoreHeaders());
    if (!slug || !isValidSlug(slug)) return jsonResponse({ error: "Invalid slug" }, 400, noStoreHeaders());
    const postExists = await safeKVGet(env.BLOG_KV, "post:" + slug);
    if (!postExists) return jsonResponse({ error: "Post not found" }, 404, noStoreHeaders());
    if (!name || typeof name !== "string" || !name.trim()) return jsonResponse({ error: "昵称不能为空" }, 400, noStoreHeaders());
    if (!content || typeof content !== "string" || !content.trim()) return jsonResponse({ error: "内容不能为空" }, 400, noStoreHeaders());
    // 关键词黑名单（昵称+内容）
    const bl = Array.isArray(CONFIG.comments.blacklist) ? CONFIG.comments.blacklist : [];
    const merged = (String(name) + " " + String(content)).toLowerCase();
    if (bl.some(kw => kw && merged.includes(String(kw).toLowerCase()))) {
      return jsonResponse({ error: "评论包含受限词汇" }, 400, noStoreHeaders());
    }
    const sn = truncateToBytes(name.trim(), CONFIG.comments.maxNameLength * 3);
    const sc = truncateToBytes(content.trim(), CONFIG.comments.maxContentLength * 3);
    const raw = await safeKVGet(env.BLOG_KV, "comments:" + slug);
    let cs = [];
    if (raw !== null) {
      try {
        cs = JSON.parse(raw);
        if (!Array.isArray(cs)) throw new Error("comments corrupted");
      } catch (e) {
        console.error("comments_data_corrupted:", slug, e.message);
        return jsonResponse({ error: "评论数据损坏，请联系管理员处理" }, 500, noStoreHeaders());
      }
    }
    cs = normalizeComments(cs);
    if (cs.length >= CONFIG.comments.maxPerPost) return jsonResponse({ error: "评论已达上限" }, 400, noStoreHeaders());
    // 校验并解析父评论：不存在则视为顶层；深度最多 3 层，超出则向上一层压平
    let pid = "";
    if (parentId && typeof parentId === "string") {
      const byId = new Map(cs.map(c => [c.id, c]));
      let parent = byId.get(parentId);
      if (parent) {
        let depth = 1, cur = parent;
        while (cur.parentId && byId.has(cur.parentId) && depth < 10) { cur = byId.get(cur.parentId); depth++; }
        // depth 为父评论所在层级（顶层=1）。父在第 3 层时，挂到父的父级上，保持最多 3 层
        pid = depth >= 3 ? (parent.parentId || "") : parent.id;
      }
    }
    cs.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: sn, content: sc, date: new Date().toISOString(), parentId: pid });
    await env.BLOG_KV.put("comments:" + slug, JSON.stringify(cs));
    await env.BLOG_KV.put(rk, String(at + 1), { expirationTtl: CONFIG.comments.rateLimitTTL });
    return jsonResponse({ success: true }, 200, noStoreHeaders());
  } catch (e) {
    console.error("comment_error:", e.message);
    return jsonResponse({ error: "Internal Server Error" }, 500, noStoreHeaders());
  }
}

async function handleAdminLogin(req, env, ctx) {
  try {
    const cl = parseInt(req.headers.get("content-length") || "0", 10);
    if (cl > CONFIG.limits.loginPayloadMaxBytes) return jsonResponse({ error: "Payload too large" }, 413, { "Cache-Control": "no-store" });
    const ip = req.headers.get("CF-Connecting-IP") || "local";
    const rk = "rate:login:" + ip;
    let at = parseInt((await safeKVGet(env.BLOG_KV, rk)) || "0", 10);
    if (!Number.isFinite(at)) at = 0;
    // 达到失败上限：刷新锁定 TTL，固定锁 10 分钟（防止逐次试探绕过）
    if (at >= CONFIG.loginGuard.maxFails) {
      await env.BLOG_KV.put(rk, String(at), { expirationTtl: CONFIG.loginGuard.lockTTL });
      return jsonResponse({ error: "失败次数过多，已锁定 10 分钟" }, 429, { "Cache-Control": "no-store" });
    }
    let body;
    try { body = await req.json(); }
    catch {
      // 无效 JSON 同样计入失败次数，达到上限即锁 10 分钟
      const nextAt = at + 1;
      const lockTtl = nextAt >= CONFIG.loginGuard.maxFails ? CONFIG.loginGuard.lockTTL : 60;
      await env.BLOG_KV.put(rk, String(nextAt), { expirationTtl: lockTtl });
      return jsonResponse({ error: "Invalid JSON" }, 400, { "Cache-Control": "no-store" });
    }
    const password = typeof body?.password === "string" ? body.password : "";
    let salt, expectedHash, hmacKey;
    try { ({ salt, expectedHash, hmacKey } = await requireAuthConfig(env)); }
    catch { return jsonResponse({ error: "Server misconfigured" }, 500, { "Cache-Control": "no-store" }); }
    const passwordHash = await hashPassword(password, salt);
    if (timingSafeEqual(passwordHash, expectedHash)) {
      await env.BLOG_KV.delete(rk);
      const tok = await generateToken("admin", hmacKey);
      ctx && ctx.waitUntil(auditLog(env, "login", "ip=" + ip));
      const h = new Headers();
      h.set("Content-Type", "application/json");
      h.set("Cache-Control", "no-store");
      h.set("Set-Cookie", "admin_token=" + tok + "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=86400");
      return new Response(JSON.stringify({ success: true }), { headers: h });
    }
    // 失败计数 +1；达到上限时直接写入锁定时长
    const next = at + 1;
    const ttl = next >= CONFIG.loginGuard.maxFails ? CONFIG.loginGuard.lockTTL : 60;
    await env.BLOG_KV.put(rk, String(next), { expirationTtl: ttl });
    return jsonResponse({ error: next >= CONFIG.loginGuard.maxFails ? "失败次数过多，已锁定 10 分钟" : "密码错误" }, 401, { "Cache-Control": "no-store" });
  } catch (e) {
    console.error("login_error:", e.message);
    return jsonResponse({ error: "Internal Server Error" }, 500, { "Cache-Control": "no-store" });
  }
}

async function handleAdminRouter(req, env, url, method, nonce, ctx) {
  const ch = req.headers.get("Cookie") || "";
  const cr = ch.split("; ").find(r => r.startsWith("admin_token="));
  const tok = cr ? cr.substring("admin_token=".length) : null;
  let keys = null;
  try { keys = await deriveKeys(env); } catch (e) {}
  const user = tok && keys ? await verifyToken(tok, keys.hmacKey) : null;

  if (url.pathname === "/admin/login") {
    if (user) return Response.redirect(url.origin + "/admin", 302);
    return addSecurityHeaders(renderLoginView(nonce), nonce);
  }
  if (url.pathname === "/admin/logout" && method === "POST") {
    const h = new Headers();
    h.set("Set-Cookie", "admin_token=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0");
    h.set("Location", "/admin/login");
    h.set("Cache-Control", "no-store");
    return new Response(null, { status: 302, headers: h });
  }
  if (!user) {
    if (url.pathname.startsWith("/admin/") && method !== "GET") return adminJsonResponse({ error: "Unauthorized" }, 401);
    if (url.pathname === "/admin/get-post") return adminJsonResponse({ error: "Unauthorized" }, 401);
    return Response.redirect(url.origin + "/admin/login", 302);
  }
  if (method === "POST" || method === "DELETE") {
    if (!isValidOrigin(req, url)) return adminJsonResponse({ error: "CSRF Blocked" }, 403);
  }
  if (url.pathname === "/admin/save-post" && method === "POST") return await handleSavePost(req, env, ctx);
  if (url.pathname === "/admin/delete-post" && method === "POST") return await handleDeletePost(req, env, ctx);
  if (url.pathname === "/admin/upload" && method === "POST") return await handleUpload(req, env);
  if (url.pathname === "/admin/clean-cache" && method === "POST") return await handleCleanCache(req, env);
  if (url.pathname === "/admin/rebuild-index" && method === "POST") return await handleRebuildIndex(env);
  if (url.pathname === "/admin/get-post" && method === "GET") return await handleGetPost(env, url);
  if (url.pathname === "/admin/delete-comment" && method === "POST") return await handleDeleteComment(req, env);
  return addSecurityHeaders(await renderDashboardView(env, nonce), nonce);
}

async function handleGetPost(env, url) {
  const s = url.searchParams.get("slug");
  if (!s || !isValidSlug(s)) return adminJsonResponse({ error: "Invalid" }, 400);
  const md = await safeKVGet(env.BLOG_KV, "post:" + s);
  if (!md) return adminJsonResponse({ error: "Not found" }, 404);
  return adminJsonResponse({ markdown: md });
}

async function handleSavePost(req, env, ctx) {
  try {
    let body;
    try { body = await req.json(); } catch { return adminJsonResponse({ error: "Invalid JSON" }, 400); }
    const { title, slug, date, category, tags, summary, markdown, cover } = body || {};
    if (!slug || typeof slug !== "string" || !isValidSlug(slug) ||
        !title || typeof title !== "string" || !title.trim() ||
        !markdown || typeof markdown !== "string") {
      return adminJsonResponse({ error: "请填写完整，别名仅支持中文、字母、数字和横线" }, 400);
    }
    if (markdown.length > CONFIG.limits.markdownMaxChars) return adminJsonResponse({ error: "文章内容过长" }, 400);
    const safeTags = Array.isArray(tags) ? tags : [];
    const safeDate = typeof date === "string" && date.trim() ? date.trim().slice(0, 20) : new Date().toISOString().split("T")[0];
    let idx = await getPostIndex(env);
    if (idx === null) return adminJsonResponse({ error: "索引服务暂时不可用，防止数据覆盖，请重试" }, 500);
    const existing = idx.find(p => p.slug === slug);
    const now = new Date().toISOString();
    const sm = {
      title: truncateToBytes(title.trim(), CONFIG.limits.titleMaxBytes),
      date: safeDate,
      category: truncateToBytes(typeof category === "string" ? category : "", CONFIG.limits.categoryMaxBytes),
      tags: safeTags.slice(0, CONFIG.limits.tagsMaxCount).map(t => truncateToBytes(String(t), CONFIG.limits.tagMaxBytes)),
      // 摘要留空时自动从正文开头截取，否则搜索/列表都拿不到任何正文信息
      summary: (typeof summary === "string" && summary.trim())
        ? truncateToBytes(summary, CONFIG.limits.summaryMaxBytes)
        : truncateToBytes(markdownToPlainText(markdown).slice(0, CONFIG.limits.summaryAutoChars), CONFIG.limits.summaryMaxBytes),
      words: getWordCount(markdown),
      cover: cover && typeof cover === "string" && /^\/media\/[a-zA-Z0-9._-]+$/.test(cover) ? cover : "",
      publishedAt: existing && existing.publishedAt ? existing.publishedAt : now,
      updatedAt: now
    };
    await env.BLOG_KV.put("post:" + slug, markdown, { metadata: sm });
    idx = idx.filter(p => p.slug !== slug);
    idx.unshift({ slug, ...sm });
    idx = sortIndex(idx);
    try { await env.BLOG_KV.put("post:list_index", JSON.stringify(idx)); }
    catch (e) {
      console.error("list_index_put_error:", e.message);
      try { await rebuildPostIndex(env); } catch (e2) { console.error("list_index_rebuild_error:", e2.message); }
    }
    ctx.waitUntil(purgeCache(env, req, slug).catch(e => console.error("Purge:", e.message)));
    ctx.waitUntil(invalidateSearchIndex(env).catch(e => console.error("InvalidateIdx:", e.message)));
    ctx.waitUntil(auditLog(env, "save_post", slug));
    return adminJsonResponse({ success: true });
  } catch (e) {
    console.error("save_post_error:", e.message);
    return adminJsonResponse({ error: "Internal Server Error" }, 500);
  }
}

async function handleDeletePost(req, env, ctx) {
  try {
    let body;
    try { body = await req.json(); } catch { return adminJsonResponse({ error: "Invalid JSON" }, 400); }
    const { slug } = body || {};
    if (!slug || !isValidSlug(slug)) return adminJsonResponse({ error: "Invalid" }, 400);
    let idx = await getPostIndex(env);
    if (idx === null) return adminJsonResponse({ error: "索引服务暂时不可用，防止数据误删，请重试" }, 500);
    await env.BLOG_KV.delete("post:" + slug);
    await env.BLOG_KV.delete("comments:" + slug);
    await env.BLOG_KV.delete("stat:views:" + slug);
    idx = idx.filter(p => p.slug !== slug);
    try { await env.BLOG_KV.put("post:list_index", JSON.stringify(idx)); }
    catch (e) {
      console.error("list_index_put_error:", e.message);
      try { await rebuildPostIndex(env); } catch (e2) { console.error("list_index_rebuild_error:", e2.message); }
    }
    ctx.waitUntil(purgeCache(env, req, slug).catch(e => console.error("Purge:", e.message)));
    ctx.waitUntil(invalidateSearchIndex(env).catch(e => console.error("InvalidateIdx:", e.message)));
    ctx.waitUntil(auditLog(env, "delete_post", slug));
    return adminJsonResponse({ success: true });
  } catch (e) {
    console.error("delete_post_error:", e.message);
    return adminJsonResponse({ error: "Internal Server Error" }, 500);
  }
}

async function handleDeleteComment(req, env) {
  try {
    let body;
    try { body = await req.json(); } catch { return adminJsonResponse({ error: "Invalid JSON" }, 400); }
    const { slug, id } = body || {};
    if (!slug || !isValidSlug(slug) || !id) return adminJsonResponse({ error: "Invalid" }, 400);
    const r = await safeKVGet(env.BLOG_KV, "comments:" + slug);
    if (!r) return adminJsonResponse({ error: "None" }, 404);
    let cs = safeJsonParse(r, null);
    if (!Array.isArray(cs)) return adminJsonResponse({ error: "评论数据异常" }, 500);
    cs = normalizeComments(cs).filter(c => c.id !== String(id));
    await env.BLOG_KV.put("comments:" + slug, JSON.stringify(cs));
    return adminJsonResponse({ success: true });
  } catch (e) {
    console.error("delete_comment_error:", e.message);
    return adminJsonResponse({ error: "Internal Server Error" }, 500);
  }
}

// 依据文件头字节判断真实图片类型，不信任客户端声明的 Content-Type。
// 否则可把 <script> 内容声明成 image/png 上传，落到 /media/ 下被当作图片分发。
function sniffImageType(head) {
  if (!head || head.length < 12) return "";
  const b = head;
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47 &&
      b[4] === 0x0D && b[5] === 0x0A && b[6] === 0x1A && b[7] === 0x0A) return "png";
  if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return "jpg";
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38 &&
      (b[4] === 0x37 || b[4] === 0x39) && b[5] === 0x61) return "gif";
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
      b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return "webp";
  return "";
}
const SNIFF_MIME = { png: "image/png", jpg: "image/jpeg", gif: "image/gif", webp: "image/webp" };

async function handleUpload(req, env) {
  try {
    if (!env.BLOG_R2) return adminJsonResponse({ error: "R2 missing" }, 500);
    const fd = await req.formData();
    const f = fd.get("file");
    if (!f) return adminJsonResponse({ error: "No file" }, 400);
    if (typeof f.size === "number" && f.size > CONFIG.upload.maxSize) return adminJsonResponse({ error: "文件过大，最大 8MB" }, 400);
    // 真实类型以文件头为准，扩展名与 Content-Type 都由它推导
    const head = new Uint8Array(await f.slice(0, 12).arrayBuffer());
    const ext = sniffImageType(head);
    const fileType = SNIFF_MIME[ext];
    if (!fileType) return adminJsonResponse({ error: "不是有效的图片文件" }, 400);
    const n = crypto.randomUUID() + "." + ext;
    await env.BLOG_R2.put(n, f.stream(), { httpMetadata: { contentType: fileType } });
    return adminJsonResponse({ success: true, url: "/media/" + n });
  } catch (e) {
    console.error("upload_error:", e.message);
    return adminJsonResponse({ error: "Internal Server Error" }, 500);
  }
}

async function handleCleanCache(req, env) {
  try {
    const r = await purgeCache(env, req, null);
    if (r.success) await auditLog(env, "purge_cache", r.skipped ? "skipped" : "done");
    return r.success
      ? adminJsonResponse({ success: true, message: r.skipped ? "未配置 Token，清理跳过" : "CDN 已清空" })
      : adminJsonResponse({ error: "失败" }, 500);
  } catch (e) {
    console.error("clean_cache_error:", e.message);
    return adminJsonResponse({ error: "Internal Server Error" }, 500);
  }
}

async function handleRebuildIndex(env) {
  try {
    const lock = await safeKVGet(env.BLOG_KV, "lock:rebuild_index");
    if (lock) return adminJsonResponse({ error: "重建太频繁，请 10 分钟后再试" }, 429);
    await env.BLOG_KV.put("lock:rebuild_index", String(Date.now()), { expirationTtl: 600 });
    try {
      await rebuildPostIndex(env);
      // 顺带重建全文检索索引，并补齐存量文章字数（首页阅读时长依赖它）
      await buildSearchIndex(env);
      await auditLog(env, "rebuild_index", "");
      return adminJsonResponse({ success: true });
    } catch (e) {
      await env.BLOG_KV.delete("lock:rebuild_index");
      throw e;
    }
  } catch (e) {
    console.error("rebuild_index_error:", e.message);
    return adminJsonResponse({ error: "Internal Server Error" }, 500);
  }
}

async function purgeCache(env, req, slug) {
  if (!env.CF_ZONE_ID || !env.CF_PURGE_TOKEN) return { success: true, skipped: true };
  const u = new URL(req.url);
  if (u.host.endsWith(".workers.dev")) return { success: true, skipped: true };
  const body = { purge_everything: true };
  try {
    const r = await fetch("https://api.cloudflare.com/client/v4/zones/" + env.CF_ZONE_ID + "/purge_cache", {
      method: "POST",
      headers: { Authorization: "Bearer " + env.CF_PURGE_TOKEN, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(5000)
    });
    return await r.json();
  } catch (e) {
    return { success: false, error: e.message };
  }
}

// 预编译正则：getWordCount 在首页列表里按文章数反复调用，避免每次重新构造
const RE_CJK = /[\u4e00-\u9fa5]/g;
const RE_EN = /[a-zA-Z0-9]+/g;
function getWordCount(t) {
  if (!t) return 0;
  const cn = t.match(RE_CJK) || [];
  const en = t.replace(RE_CJK, "").match(RE_EN) || [];
  return cn.length + en.length;
}

function getReadingTime(t) {
  return Math.ceil(getWordCount(t) / CONFIG.readingSpeed) + " 分钟";
}

// 列表页用保存时算好的全文字数；存量文章缺 words 时退回按摘要估算
function getReadingTimeByWords(words, fallbackText) {
  const w = Number.isFinite(words) && words > 0 ? words : getWordCount(fallbackText || "");
  return Math.ceil(w / CONFIG.readingSpeed) + " 分钟";
}

function themeInitScript() {
  return `
(function(){
  var t="";
  try{ t=localStorage.getItem("theme")||""; }catch(e){}
  if(!t){
    try{ t=window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"; }
    catch(e){ t="light"; }
  }
  document.documentElement.setAttribute("data-theme", t === "dark" ? "dark" : "light");
})();
`;
}

function darkModeScript() {
  return `
var toggle=document.getElementById("themeToggle");
function currentTheme(){ return document.documentElement.getAttribute("data-theme") || "light"; }
function applyTheme(t){
  document.documentElement.setAttribute("data-theme", t);
  if(toggle){
    toggle.textContent = t === "dark" ? "☀️" : "🌙";
    toggle.setAttribute("aria-label", t === "dark" ? "切换到浅色模式" : "切换到深色模式");
  }
}
try{ applyTheme(currentTheme()); }catch(e){}
if(toggle){
  toggle.addEventListener("click",function(){
    var n = currentTheme() === "dark" ? "light" : "dark";
    applyTheme(n);
    try{ localStorage.setItem("theme", n); }catch(e){}
  });
}
var mq=window.matchMedia("(prefers-color-scheme: dark)");
if(mq.addEventListener){
  mq.addEventListener("change",function(e){
    try{ if(!localStorage.getItem("theme")) applyTheme(e.matches ? "dark" : "light"); }
    catch(err){ applyTheme(e.matches ? "dark" : "light"); }
  });
}
`;
}

async function handleHome(env, params, nonce) {
  const posts = (await getPostIndex(env)) || [];
  const fc = params.get("category");
  const ft = params.get("tag");
  let filtered = posts;
  if (fc) filtered = posts.filter(p => p.category === fc);
  else if (ft) filtered = posts.filter(p => Array.isArray(p.tags) && p.tags.includes(ft));
  const tp = Math.max(1, Math.ceil(filtered.length / CONFIG.postsPerPage));
  const rawPage = parseInt(params.get("page")) || 1;
  const page = Math.min(Math.max(1, rawPage), tp);
  const dp = filtered.slice((page - 1) * CONFIG.postsPerPage, page * CONFIG.postsPerPage);

  let fb = "";
  if (fc || ft) {
    const label = fc ? "📁 " + escapeHtml(fc) : "🏷️ " + escapeHtml(ft);
    fb = `<div style="margin-bottom:20px;font-size:.9rem;color:var(--accent);background:var(--bg-card);padding:10px 16px;border-radius:12px;display:inline-block;border:1px solid var(--border)">${label} <a href="/" aria-label="清除筛选" style="margin-left:8px;color:var(--text-muted)">✕</a></div>`;
  }

  const ph = dp.length === 0
    ? `<div style="text-align:center;padding:60px 0;color:var(--text-muted)">暂无文章</div>`
    : dp.map((p, i) => {
        const ex = (p.summary || "").slice(0, CONFIG.excerptLength);
        const postUrl = "/posts/" + encodeURIComponent(p.slug || "");
        const cv = p.cover ? `<img class="post-card-cover" src="${escapeHtml(p.cover)}" alt="${escapeHtml(p.title)}" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}>` : "";
        return `
<article class="post-card">
  ${cv}
  <div class="post-card-body">
    <h2 class="post-card-title"><a href="${postUrl}">${escapeHtml(p.title)}</a></h2>
    <div class="post-card-meta">
      <span>📅 ${escapeHtml(p.date || "")}</span>
      ${p.category ? `<span>📂 ${escapeHtml(p.category)}</span>` : ""}
      <span>📖 ${getReadingTimeByWords(p.words, p.summary)}</span>
    </div>
    <p class="post-card-excerpt">${escapeHtml(ex)}${(p.summary || "").length > CONFIG.excerptLength ? "..." : ""}</p>
    <a href="${postUrl}" class="post-card-more">阅读全文 →</a>
  </div>
</article>
`;
      }).join("");

  let pg = "";
  if (tp > 1) {
    const base = fc ? "/?category=" + encodeURIComponent(fc) + "&" : ft ? "/?tag=" + encodeURIComponent(ft) + "&" : "/?";
    let b = "";
    if (page > 1) b += `<a href="${base}page=${page - 1}" class="page-btn" aria-label="上一页">←</a>`;
    const s = Math.max(1, page - 3);
    const e = Math.min(tp, page + 3);
    if (s > 1) b += `<a href="${base}page=1" class="page-btn">1</a><span class="page-btn" style="border:none;cursor:default">…</span>`;
    for (let i = s; i <= e; i++) {
      b += i === page ? `<span class="page-btn active" aria-current="page">${i}</span>` : `<a href="${base}page=${i}" class="page-btn" aria-label="第 ${i} 页">${i}</a>`;
    }
    if (e < tp) b += `<span class="page-btn" style="border:none;cursor:default">…</span><a href="${base}page=${tp}" class="page-btn">${tp}</a>`;
    if (page < tp) b += `<a href="${base}page=${page + 1}" class="page-btn" aria-label="下一页">→</a>`;
    pg = `<nav class="pagination">${b}</nav>`;
  }

  // 内联检索数据：短键名 + 摘要截断，文章数超过阈值则不内联（完全走 /api/search）
  const inlinePosts = posts.length <= CONFIG.search.inlineMaxPosts
    ? posts.map(p => ({
        s: p.slug,
        t: p.title,
        d: p.date,
        c: p.category,
        x: (p.summary || "").slice(0, CONFIG.search.inlineSummaryChars)
      }))
    : [];

  const homeScript = `
var S=${safeJsonForScript({
  min: CONFIG.search.minKeywordLength,
  debounce: CONFIG.search.debounceMs,
  excerpt: CONFIG.excerptLength,
  inline: inlinePosts.length
})};
var allPosts=${safeJsonForScript(inlinePosts)};
var si=document.getElementById("searchInput"),
    pl=document.getElementById("postsList"),
    sinfo=document.getElementById("searchInfo"),
    pgNav=document.querySelector(".pagination");
var originalHtml = pl.innerHTML;
${escapeClientJS()}
function hl(s,kw){
  if(typeof s!=="string")return"";
  if(!kw)return esc(s);
  var lower=s.toLowerCase();
  var lkw=kw.toLowerCase();
  var i=lower.indexOf(lkw);
  if(i===-1)return esc(s);
  return esc(s.slice(0,i))+'<mark style="background:rgba(34,211,238,.18);color:var(--accent);padding:0 2px;border-radius:3px">'+esc(s.slice(i,i+kw.length))+'</mark>'+esc(s.slice(i+kw.length));
}
// 统一字段读取：本地内联用短键（s/t/d/c/x），服务端返回用全名
function fld(p,a,b){ var v=p[a]; return (v===undefined||v===null)?(p[b]||""):v; }
function cardHtml(p,kw){
  var slug=fld(p,"s","slug"), url='/posts/'+encodeURIComponent(slug);
  var ti=hl(fld(p,"t","title"),kw);
  var snip=fld(p,"","snippet");
  var ex=snip?hl(snip,kw):hl(fld(p,"x","summary").slice(0,S.excerpt),kw);
  var cv=fld(p,"","cover")?'<img class="post-card-cover" src="'+esc(fld(p,"","cover"))+'" alt="" loading="lazy">':"";
  var cat=fld(p,"c","category");
  return '<article class="post-card">'+cv+'<div class="post-card-body"><h2 class="post-card-title"><a href="'+url+'">'+ti+'</a></h2><div class="post-card-meta"><span>📅 '+esc(fld(p,"d","date"))+'</span>'+(cat?'<span>📂 '+esc(cat)+'</span>':"")+'</div><p class="post-card-excerpt">'+ex+'</p><a href="'+url+'" class="post-card-more">阅读全文 →</a></div></article>';
}
function showEmpty(msg){ pl.innerHTML='<div style="text-align:center;padding:60px 0;color:var(--text-muted)">'+esc(msg)+'</div>'; }
function rc(l,kw){
  if(!kw){
    pl.innerHTML = originalHtml;
    sinfo.textContent = "";
    if(pgNav) pgNav.style.display = "";
    return;
  }
  if(pgNav) pgNav.style.display = "none";
  if(!l.length){ showEmpty("未检索到匹配文章"); sinfo.textContent="找到 0 篇文章"; return; }
  sinfo.textContent="找到 "+l.length+" 篇文章";
  pl.innerHTML=l.map(function(p){return cardHtml(p,kw);}).join("");
}
// 本地即时过滤：只覆盖标题+摘要，零延迟，同时作为服务端不可用时的降级
function localMatch(kw){
  return allPosts.filter(function(p){
    return (p.t&&p.t.toLowerCase().includes(kw))||(p.x&&p.x.toLowerCase().includes(kw));
  }).slice(0,50);
}
// 服务端全文检索：带相关度排序与命中片段，结果用 seq 防止乱序覆盖
var tmr=null, seq=0, ctl=null;
function stopRemoteSearch(){
  seq++;
  clearTimeout(tmr);
  if(ctl){ try{ ctl.abort(); }catch(e){} ctl=null; }
}
function remoteSearch(kw){
  var my=++seq;
  if(ctl){ try{ ctl.abort(); }catch(e){} }
  if(window.AbortController) ctl=new AbortController();
  fetch("/api/search?q="+encodeURIComponent(kw),{signal:ctl?ctl.signal:undefined})
    .then(function(r){ if(!r.ok) throw new Error("search status "+r.status); return r.json(); })
    .then(function(d){
      if(my!==seq) return;
      rc((d&&d.results)||[], kw);
    })
    .catch(function(e){
      // 失败（含 abort）时保留已渲染的本地结果，不打断输入
      if(my===seq && e && e.name!=="AbortError") console.warn("search failed", e);
    });
}
si.addEventListener("input",function(e){
  var kw=e.target.value.toLowerCase().trim();
  if(!kw){ stopRemoteSearch(); rc([], ""); return; }
  // 无内联数据（文章数超阈值）时，未达最小长度给提示而不是误报"没找到"
  if(!S.inline && kw.length<S.min){
    stopRemoteSearch();
    if(pgNav) pgNav.style.display = "none";
    sinfo.textContent="";
    showEmpty("请输入至少 "+S.min+" 个字符");
    return;
  }
  rc(localMatch(kw),kw);
  clearTimeout(tmr);
  if(kw.length>=S.min) tmr=setTimeout(function(){ remoteSearch(kw); }, S.debounce);
});
// 快捷键：/ 聚焦搜索，Esc 清空并失焦
document.addEventListener("keydown",function(e){
  var inField=e.target&&(e.target.tagName==="INPUT"||e.target.tagName==="TEXTAREA");
  if(e.key==="/"&&!inField){e.preventDefault();si.focus();return;}
  if(e.key==="Escape"){
    if(inField&&e.target===si){si.value="";stopRemoteSearch();rc([],"");si.blur();}
    else if(!inField){si.value="";stopRemoteSearch();rc([],"");}
  }
});
${instantPageJS()}
${toastJS()}
${darkModeScript()}
`;

  const html = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1.0">
  ${documentMetaTags()}
  <title>${escapeHtml(CONFIG.siteName)} - ${escapeHtml(CONFIG.siteSubtitle)}</title>
  <meta name="description" content="${escapeHtml(CONFIG.authorBio)}">
  <script nonce="${nonce}">${themeInitScript()}</script>
  <style>${baseCSS()}</style>
</head>
<body>
  ${skipLink()}
  ${renderNav()}
  <div class="layout">
    <main class="content" id="main-content" tabindex="-1">
      <label class="visually-hidden" for="searchInput">搜索文章</label>
      <div class="search-box"><input type="search" id="searchInput" placeholder="输入关键词搜索全部文章" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search"></div>
      <div class="search-info" id="searchInfo" role="status" aria-live="polite" aria-atomic="true"></div>
      ${fb}
      <div id="postsList">${ph}</div>
      ${pg}
    </main>
    ${renderSidebar(posts)}
  </div>
  ${renderFooter()}
  <script nonce="${nonce}">${homeScript}</script>
</body>
</html>
`;

  return new Response(html, { headers: htmlCacheHeaders({ "Content-Type": "text/html; charset=utf-8" }) });
}

async function handlePostDetail(slug, env, ctx, nonce, url) {
  const pc = await safeKVGet(env.BLOG_KV, "post:" + slug);
  if (!pc) return new Response("Not Found", { status: 404, headers: noStoreHeaders({ "Content-Type": "text/plain; charset=utf-8" }) });

  const posts = (await getPostIndex(env)) || [];
  const meta = posts.find(p => p.slug === slug) || { title: "文章", summary: "" };
  const idx = posts.findIndex(p => p.slug === slug);
  const prev = idx !== -1 && idx < posts.length - 1 ? posts[idx + 1] : null;
  const next = idx !== -1 && idx > 0 ? posts[idx - 1] : null;

  let views = 1;
  try {
    views = parseInt((await env.BLOG_KV.get("stat:views:" + slug)) || "0", 10) + 1;
    if (!Number.isFinite(views)) views = 1;
  } catch { views = 1; }

  if (CONFIG.views.sampleRate > 0 && Math.random() < CONFIG.views.sampleRate) {
    const increment = Math.max(1, Math.round(1 / CONFIG.views.sampleRate));
    ctx.waitUntil((async () => {
      try {
        const current = parseInt((await env.BLOG_KV.get("stat:views:" + slug)) || "0", 10) || 0;
        await env.BLOG_KV.put("stat:views:" + slug, String(current + increment));
      } catch (e) { console.error("views_error:", e.message); }
    })());
  }

  const wc = getWordCount(pc);
  const rt = getReadingTime(pc);
  const postAbsUrl = url.origin + "/posts/" + encodeURIComponent(slug);
  const safeMetaTags = Array.isArray(meta.tags) ? meta.tags : [];
  const th = safeMetaTags.length
    ? `<div class="post-tags">${safeMetaTags.map(t => `<a href="/?tag=${encodeURIComponent(t)}" class="post-tag"># ${escapeHtml(t)}</a>`).join("")}</div>`
    : "";
  const nh = `
<div class="post-nav">
  ${prev ? `<a href="/posts/${encodeURIComponent(prev.slug)}" class="post-nav-item"><div class="post-nav-label">← 上一篇</div><div class="post-nav-title">${escapeHtml(prev.title)}</div></a>` : `<span></span>`}
  ${next ? `<a href="/posts/${encodeURIComponent(next.slug)}" class="post-nav-item" style="text-align:right"><div class="post-nav-label">下一篇 →</div><div class="post-nav-title">${escapeHtml(next.title)}</div></a>` : `<span></span>`}
</div>
`;
  // 面包屑导航：首页 > 分类 > 文章
  const bc = `<nav aria-label="breadcrumb" style="font-size:.8rem;color:var(--text-muted);margin-bottom:18px">`
    + `<a href="/" style="color:var(--text-muted)">首页</a> <span style="opacity:.5">›</span> `
    + (meta.category ? `<a href="/?category=${encodeURIComponent(meta.category)}" style="color:var(--text-muted)">${escapeHtml(meta.category)}</a> <span style="opacity:.5">›</span> ` : "")
    + `<span style="color:var(--text-secondary)">${escapeHtml(meta.title)}</span></nav>`;
  // 社交分享
  const shareHtml = `
<div style="display:flex;gap:10px;margin-top:24px;align-items:center;font-size:.84rem;color:var(--text-muted);flex-wrap:wrap">
  <span>分享：</span>
  <a class="post-tag" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(meta.title || "")}&url=${encodeURIComponent(postAbsUrl)}" target="_blank" rel="noopener">𝕏 Twitter</a>
  <a class="post-tag" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(postAbsUrl)}" target="_blank" rel="noopener">in LinkedIn</a>
</div>
`;
  // 结构化数据 BlogPosting
  const jsonLd = {
    "@context": "https://schema.org", "@type": "BlogPosting",
    headline: meta.title || "", description: meta.summary || "",
    datePublished: meta.date || "", dateModified: meta.updatedAt || meta.date || "",
    author: { "@type": "Person", name: CONFIG.authorName },
    mainEntityOfPage: postAbsUrl
  };
  const cs = `
<section class="comment-section">
  <h2 class="comment-section-title" id="comment-title">💬 评论</h2>
  <form class="comment-form" id="commentForm" method="post" action="/api/comments" aria-labelledby="comment-title">
    <div class="comment-form-row">
      <label class="visually-hidden" for="cName">昵称</label>
      <input type="text" id="cName" name="name" placeholder="昵称 *" maxlength="${CONFIG.comments.maxNameLength}" autocomplete="nickname" required>
      <input type="text" class="hp-field" id="cHp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    </div>
    <div id="cReplyBar" style="display:none;align-items:center;gap:8px;font-size:.8rem;color:var(--text-muted);margin-bottom:8px">回复 <b id="cReplyName" style="color:var(--accent)"></b> <button type="button" class="reply-cancel" id="cReplyCancel">✕ 取消</button></div>
    <label class="visually-hidden" for="cContent">评论内容</label>
    <textarea id="cContent" name="content" placeholder="写下你的评论..." maxlength="${CONFIG.comments.maxContentLength}" enterkeyhint="send" required></textarea>
    <div class="comment-count"><span id="cCount">0</span>/${CONFIG.comments.maxContentLength}</div>
    <button id="cBtn" type="submit">发表评论</button>
  </form>
  <div id="cStatus" class="visually-hidden" role="status" aria-live="polite" aria-atomic="true"></div>
  <div id="cList"><div class="comment-empty">加载中...</div></div>
</section>
`;
  const skeleton = `
<div class="sk-title skeleton"></div>
<div class="sk-line skeleton"></div>
<div class="sk-line skeleton"></div>
<div class="sk-line skeleton"></div>
<div class="sk-line skeleton sk-short"></div>
`;

  const detailScript = `
(function(){
  var raw=document.getElementById("raw-md").value;
  var body=document.getElementById("postBody");
  ${sanitizeJS()}
  ${codeBlockJS()}

  var mdInited=false;
  function renderMarkdown(){
    if(mdInited) return;
    mdInited=true;
    if(window.marked && window.DOMPurify){
      try{
        if(window.marked.setOptions) window.marked.setOptions({breaks:true,gfm:true});
        body.innerHTML=safeHtml(marked.parse(raw));
        normalizeLangClasses(body);
        if(window.Prism) Prism.highlightAllUnder(body);
        enhanceCodeBlocks(body);
      }catch(e){
        body.textContent=raw;
      }
    } else {
      body.textContent=raw;
    }
    var hs=body.querySelectorAll("h2,h3"),tl=document.getElementById("tocList"),th="";
    hs.forEach(function(h,i){
      var id="h-"+i;
      h.id=id;
      th += '<li' + (h.tagName === 'H3' ? ' class="toc-h3"' : '') + '><a href="#' + id + '">' + esc(h.textContent) + '</a></li>';
    });
    tl.innerHTML=th||'<li style="color:var(--text-muted)">暂无目录</li>';
    window.__tocHeadings=hs;
    window.__tocLinks=tl.querySelectorAll("a");
    // 恢复上次阅读位置（等正文渲染出高度后再跳）
    if(!location.hash){
      try{
        var sy=parseInt(localStorage.getItem("hbb-read-"+${safeJsonForScript(slug)})||"0",10);
        if(sy>100) setTimeout(function(){window.scrollTo({top:sy});},60);
      }catch(e){}
    }
  }
  window.__mdInit=renderMarkdown;
  window.__prismReady=function(){
    if(window.Prism && body) Prism.highlightAllUnder(body);
  };
  if(window.__mdReady) renderMarkdown();

  var rp=document.getElementById("rp"),backTop=document.getElementById("backTop");
  window.addEventListener("scroll",function(){
    var st=window.scrollY,dh=document.documentElement.scrollHeight-window.innerHeight;
    rp.style.transform="scaleX("+(dh>0?st/dh:0)+")";
    backTop.classList.toggle("show",st>400);
    var hs=window.__tocHeadings,tlinks=window.__tocLinks;
    if(hs && tlinks && hs.length){
      var cur=-1;
      hs.forEach(function(h,i){if(h.getBoundingClientRect().top<=100)cur=i;});
      tlinks.forEach(function(a,i){a.classList.toggle("active",i===cur);});
    }
  });
  backTop.addEventListener("click",function(){window.scrollTo({top:0,behavior:"smooth"});});
  // 阅读模式开关（localStorage 持久化）：隐藏侧栏/TOC/背景，突出正文
  var readToggle=document.getElementById("readToggle");
  function applyReadMode(on){
    document.body.classList.toggle("reading-mode",on);
    readToggle.setAttribute("aria-pressed",on?"true":"false");
  }
  try{applyReadMode(localStorage.getItem("hbb-readmode")==="1");}catch(e){}
  readToggle.addEventListener("click",function(){
    var on=!document.body.classList.contains("reading-mode");
    applyReadMode(on);
    try{localStorage.setItem("hbb-readmode",on?"1":"0");}catch(e){}
  });
  // 移动端手势：左右滑动切换上一篇/下一篇
  var prevUrl=${safeJsonForScript(prev ? "/posts/" + encodeURIComponent(prev.slug) : "")};
  var nextUrl=${safeJsonForScript(next ? "/posts/" + encodeURIComponent(next.slug) : "")};
  var tsX=0,tsY=0;
  document.addEventListener("touchstart",function(e){
    if(e.touches.length===1){tsX=e.touches[0].clientX;tsY=e.touches[0].clientY;}
  },{passive:true});
  document.addEventListener("touchend",function(e){
    if(!tsX)return;
    var dx=e.changedTouches[0].clientX-tsX,dy=e.changedTouches[0].clientY-tsY;
    tsX=0;
    // 横向位移足够且明显大于纵向，判定为翻页手势
    if(Math.abs(dx)>80&&Math.abs(dx)>Math.abs(dy)*1.6){
      if(dx<0&&nextUrl){toast("下一篇 →","ok");setTimeout(function(){location.href=nextUrl;},250);}
      else if(dx>0&&prevUrl){toast("← 上一篇","ok");setTimeout(function(){location.href=prevUrl;},250);}
    }
  },{passive:true});

  var slug=${safeJsonForScript(slug)};
  // 阅读进度记忆：滚动节流写入 localStorage
  var saveT=null;
  window.addEventListener("scroll",function(){
    clearTimeout(saveT);
    saveT=setTimeout(function(){
      try{localStorage.setItem("hbb-read-"+slug,String(window.scrollY));}catch(e){}
    },300);
  },{passive:true});
  var cl=document.getElementById("cList");
  ${escapeClientJS()}
  function relTime(iso){
    if (!iso || typeof iso !== "string") return "";
    var time = new Date(iso).getTime();
    if (isNaN(time)) return iso.slice(0, 10);
    var diff = Date.now() - time;
    var m = Math.floor(diff / 60000);
    if (m < 1) return "刚刚";
    if (m < 60) return m + " 分钟前";
    var h = Math.floor(m / 60);
    if (h < 24) return h + " 小时前";
    var d = Math.floor(h / 24);
    if (d < 30) return d + " 天前";
    return iso.slice(0, 10);
  }
  // 嵌套评论：按 parentId 组树，最多渲染 3 层（服务端已压平）
  var replyTo=null;
  function buildTree(list){
    var ids={},byParent={},roots=[];
    list.forEach(function(c){ids[c.id]=true;});
    list.forEach(function(c){
      var p=c.parentId||"";
      if(p&&ids[p]){(byParent[p]=byParent[p]||[]).push(c);}
      else roots.push(c);
    });
    return {byParent:byParent,roots:roots};
  }
  function renderItem(c,byParent,depth){
    var indent=depth>0?' style="margin-left:'+(depth*18)+'px;border-left:2px solid var(--border);padding-left:12px"':'';
    var h='<div class="comment-item"'+indent+'><div class="comment-header"><span class="comment-author">'+esc(c.name)+'</span><span class="comment-date">'+esc(relTime(c.date))+'</span></div><div class="comment-content">'+esc(c.content)+'</div>';
    if(depth<2){
      h+='<div style="margin-top:4px"><button type="button" class="cmt-reply" data-id="'+esc(c.id)+'" data-name="'+esc(c.name)+'">↩ 回复</button></div>';
    }
    h+='</div>';
    (byParent[c.id]||[]).forEach(function(k){h+=renderItem(k,byParent,depth+1);});
    return h;
  }
  function rcs(cs){
    if(!cs.length){cl.innerHTML='<div class="comment-empty">💬 暂无评论，来发表第一条吧！</div>';return;}
    var t=buildTree(cs);
    cl.innerHTML=t.roots.map(function(c){return renderItem(c,t.byParent,0);}).join("");
  }
  cl.addEventListener("click",function(e){
    var a=e.target.closest?e.target.closest(".cmt-reply"):null;
    if(!a)return;
    replyTo=a.getAttribute("data-id");
    document.getElementById("cReplyName").textContent=a.getAttribute("data-name")||"";
    document.getElementById("cReplyBar").style.display="flex";
    document.getElementById("cContent").focus();
  });
  document.getElementById("cReplyCancel").addEventListener("click",function(){
    replyTo=null;
    document.getElementById("cReplyBar").style.display="none";
  });
  var cStatus=document.getElementById("cStatus");
  function lc(){
    cStatus.textContent="正在加载评论";
    fetch("/api/comments?slug="+encodeURIComponent(slug))
      .then(function(r){return r.json();})
      .then(function(d){var list=d.comments||[];rcs(list);cStatus.textContent="已加载 "+list.length+" 条评论";})
      .catch(function(){cl.innerHTML='<div class="comment-empty">加载失败</div>';cStatus.textContent="评论加载失败";});
  }
  lc();
  document.getElementById("cName").addEventListener("input",function(){
    this.removeAttribute("aria-invalid");
  });
  document.getElementById("cContent").addEventListener("input",function(){
    this.removeAttribute("aria-invalid");
    var c=document.getElementById("cCount");
    c.textContent=this.value.length;
    c.style.color=this.value.length>${CONFIG.comments.maxContentLength - 100}?"#f87171":"";
  });
  var sb=document.getElementById("cBtn");
  document.getElementById("commentForm").addEventListener("submit",function(e){
    e.preventDefault();
    var n=document.getElementById("cName").value.trim();
    var c=document.getElementById("cContent").value.trim();
    var hp=document.getElementById("cHp").value;
    if(!n){
      var nameInput=document.getElementById("cName");
      nameInput.setAttribute("aria-invalid","true");nameInput.focus();toast("请输入昵称","err");return;
    }
    if(!c){
      var contentInput=document.getElementById("cContent");
      contentInput.setAttribute("aria-invalid","true");contentInput.focus();toast("请输入评论内容","err");return;
    }
    sb.disabled=true;
    sb.textContent="发送中...";
    fetch("/api/comments",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({slug:slug,name:n,content:c,honeypot:hp,parentId:replyTo||""})
    })
    .then(function(r){return r.json();})
    .then(function(d){
      if(d.success){
        document.getElementById("cContent").value="";
        document.getElementById("cCount").textContent="0";
        replyTo=null;
        document.getElementById("cReplyBar").style.display="none";
        lc();
        cStatus.textContent="评论发表成功";
        toast("评论发表成功","ok");
      } else {
        toast(d.error||"发送失败","err");
      }
    })
    .catch(function(){toast("网络错误","err");})
    .finally(function(){sb.disabled=false;sb.textContent="发表评论";});
  });
  ${instantPageJS()}
  ${toastJS()}
  ${darkModeScript()}
})();
`;

  const html = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1.0">
  ${documentMetaTags()}
  <title>${escapeHtml(meta.title)} - ${escapeHtml(CONFIG.siteName)}</title>
  <meta name="description" content="${escapeHtml(meta.summary || "")}">
  <meta property="og:title" content="${escapeHtml(meta.title)}">
  <meta property="og:type" content="article">
  <meta property="og:url" content="${escapeHtml(postAbsUrl)}">
  <meta property="og:description" content="${escapeHtml(meta.summary || "")}">
  ${meta.cover ? `<meta property="og:image" content="${escapeHtml(url.origin + meta.cover)}">` : ""}
  <meta name="twitter:card" content="summary">
  <script type="application/ld+json" nonce="${nonce}">${safeJsonForScript(jsonLd)}</script>
  ${preconnectTags()}
  <script nonce="${nonce}">${themeInitScript()}</script>
  <script nonce="${nonce}">${markdownLoaderJS()}</script>
  <style>${baseCSS()}
    @media(max-width:960px){.toc-wrap{display:none}}
    /* 正文卡片化：与 .post-card/.side-card/.comment-form 同一套表面 token，
       避免 body::before/::after 的网格与光晕直接透到正文文字下 */
    .content{background:var(--bg-card);border:1px solid var(--border);border-radius:18px;box-shadow:var(--shadow);padding:26px 28px;-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}
    @media(max-width:640px){.content{padding:20px 16px}}
  </style>
</head>
<body>
  ${skipLink()}
  <div class="reading-progress" id="rp"></div>
  ${renderNav()}
  <div class="layout">
    <main class="content" id="main-content" tabindex="-1">
      ${bc}
      <header class="post-header">
        <h1 class="post-title">${escapeHtml(meta.title)}</h1>
        <div class="post-meta">
          <span>📅 ${escapeHtml(meta.date || "")}</span>
          ${meta.category ? `<span>📂 ${escapeHtml(meta.category)}</span>` : ""}
          <span>📝 ${wc} 字</span>
          <span>⏱️ ${rt}</span>
          <span>👁️ ${views}</span>
        </div>
      </header>
      <noscript><div class="post-body">${escapeHtml(pc)}</div></noscript>
      <article id="postBody" class="post-body">${skeleton}</article>
      ${th}
      ${shareHtml}
      ${nh}
      ${cs}
      <textarea id="raw-md" style="display:none">${escapeHtml(pc)}</textarea>
    </main>
    <aside class="sidebar toc-wrap">
      <div class="side-card toc">
        <div class="toc-title">目录</div>
        <ul class="toc-list" id="tocList"></ul>
      </div>
    </aside>
  </div>
  ${renderFooter()}
  <button type="button" class="back-top" id="backTop" aria-label="返回顶部">↑</button>
  <button type="button" class="read-toggle" id="readToggle" aria-label="阅读模式" aria-pressed="false">📖 阅读模式</button>
  <script nonce="${nonce}">${detailScript}</script>
</body>
</html>
`;

  return new Response(html, { headers: htmlCacheHeaders({ "Content-Type": "text/html; charset=utf-8" }) });
}

function renderLoginView(nonce) {
  const loginScript = `
document.getElementById("lf").addEventListener("submit",async function(e){
  e.preventDefault();
  var btn=this.querySelector("button");
  var pw=document.getElementById("pw");
  btn.disabled=true;
  btn.textContent="验证中...";
  try{
    var r=await fetch("/admin/login",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({password:document.getElementById("pw").value})
    });
    var d=await r.json();
    if(r.status===200&&d.success){
      window.location.href="/admin";
    } else {
      var el=document.getElementById("em");
      el.textContent=d.error||"失败";
      el.style.display="block";
      pw.setAttribute("aria-invalid","true");
      pw.focus();
      pw.select();
      btn.disabled=false;
      btn.textContent="确认登录";
    }
  }catch(err){
    var el2=document.getElementById("em");
    el2.textContent="网络错误";
    el2.style.display="block";
    pw.setAttribute("aria-invalid","true");
    pw.focus();
    btn.disabled=false;
    btn.textContent="确认登录";
  }
});
document.getElementById("pw").addEventListener("input",function(){
  this.removeAttribute("aria-invalid");
  document.getElementById("em").style.display="none";
});
`;
  const html = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1.0">
  ${documentMetaTags()}
  <title>登录 - ${escapeHtml(CONFIG.siteName)}</title>
  <script nonce="${nonce}">${themeInitScript()}</script>
  <style>
    ${cssVars()}
    ${cssDarkVars()}
    ${gridBackgroundCSS()}
    ${accessibilityCSS()}
    *{margin:0;padding:0;box-sizing:border-box}
    body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans SC",sans-serif;background:var(--bg-page);display:flex;align-items:center;justify-content:center;min-height:100dvh;padding:1rem;color:var(--text-primary);transition:background-color .35s ease,color .35s ease;}
    .card{position:relative;background:var(--bg-card);padding:2.8rem 2.6rem;border-radius:24px;border:1px solid var(--border);box-shadow:0 1px 0 rgba(255,255,255,0.6) inset,var(--shadow),0 0 0 1px rgba(8,145,178,0.04);width:100%;max-width:400px;-webkit-backdrop-filter:blur(28px) saturate(180%);backdrop-filter:blur(28px) saturate(180%);animation:loginFadeIn .6s cubic-bezier(.16,1,.3,1) both;}
    @keyframes loginFadeIn{from{opacity:0;transform:translateY(16px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}
    .card::before{content:"";position:absolute;inset:0;border-radius:24px;padding:1px;background:linear-gradient(135deg,rgba(8,145,178,0.25),transparent 40%,transparent 60%,rgba(8,145,178,0.15));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none;}
    .logo-wrap{width:56px;height:56px;margin:0 auto 1.2rem;border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:1.6rem;background:var(--accent-gradient);color:var(--accent-contrast);box-shadow:0 8px 24px rgba(8,145,178,0.3),0 0 0 1px rgba(255,255,255,0.1) inset;}
    h1{font-size:1.5rem;font-weight:950;text-align:center;margin-bottom:.4rem;letter-spacing:-.04em;background:var(--accent-gradient);-webkit-background-clip:text;background-clip:text;color:transparent;}
    .subtitle{text-align:center;font-size:.78rem;color:var(--text-muted);margin-bottom:1.8rem;font-weight:500;letter-spacing:.02em;}
    label{display:block;font-size:.74rem;color:var(--text-secondary);margin-bottom:.5rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase;}
    .input-wrap{position:relative;margin-bottom:1.2rem;}
    input{width:100%;padding:.85rem 1rem;border:1px solid var(--border);border-radius:13px;font-size:1rem;background:var(--bg-elevated);color:var(--text-primary);transition:all .25s cubic-bezier(.4,0,.2,1);}
    input::placeholder{color:var(--text-muted);font-weight:400;}
    input:focus{outline:none;border-color:var(--border-hover);box-shadow:var(--glow);background:var(--bg-card);}
    button{width:100%;background:var(--accent-gradient);color:var(--accent-contrast);padding:.85rem;border:none;border-radius:13px;font-size:1rem;font-weight:950;cursor:pointer;transition:all .25s cubic-bezier(.4,0,.2,1);box-shadow:0 4px 14px rgba(8,145,178,0.25);}
    button:hover{box-shadow:var(--glow),0 6px 20px rgba(8,145,178,0.3);transform:translateY(-1px);}
    button:active{transform:translateY(0);}
    button:disabled{opacity:.55;cursor:not-allowed;transform:none;box-shadow:none;}
    .error{color:#f87171;font-size:.84rem;text-align:center;margin-top:1rem;display:none;padding:8px 12px;background:rgba(248,113,113,0.08);border:1px solid rgba(248,113,113,0.18);border-radius:10px;animation:shake .4s ease;}
    @keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
    .footer-hint{text-align:center;margin-top:1.6rem;font-size:.72rem;color:var(--text-muted);letter-spacing:.04em;}
  </style>
</head>
<body>
  ${skipLink("auth-main")}
  <main class="card" id="auth-main" tabindex="-1" aria-labelledby="login-title">
    <div class="logo-wrap">⚡</div>
    <h1 id="login-title">${escapeHtml(CONFIG.siteName)}</h1>
    <p class="subtitle">管理员登录</p>
    <form id="lf" action="/admin/login" method="post" aria-labelledby="login-title">
      <label for="pw">管理员密码</label>
      <div class="input-wrap"><input type="password" id="pw" name="password" placeholder="请输入管理员密码" autocomplete="current-password" aria-describedby="em" required></div>
      <button type="submit">确认登录</button>
    </form>
    <p id="em" class="error" role="alert" aria-live="assertive" aria-atomic="true"></p>
    <div class="footer-hint">${escapeHtml(CONFIG.siteSubtitle)}</div>
  </main>
  <script nonce="${nonce}">${loginScript}</script>
</body>
</html>
`;
  return new Response(html, { headers: noStoreHeaders({ "Content-Type": "text/html; charset=utf-8" }) });
}

async function renderDashboardView(env, nonce) {
  const posts = (await getPostIndex(env)) || [];
  const si = posts.map(p => `
<button type="button" class="adm-item" data-slug="${escapeHtml(p.slug)}">
  <span class="adm-item-title">${escapeHtml(p.title)}</span>
  <span class="adm-item-meta">
    <span class="adm-item-date">📅 ${escapeHtml(p.date || "")}</span>
    ${p.category ? `<span class="adm-chip">${escapeHtml(p.category)}</span>` : ""}
    ${p.words ? `<span class="adm-item-words">${p.words} 字</span>` : ""}
  </span>
</button>
`).join("");

  const script = `
var posts=${safeJsonForScript(posts)};
var cur="",editor=document.getElementById("md"),preview=document.getElementById("pv"),pt=null;
var bt=String.fromCharCode(96);
${sanitizeJS()}
${codeBlockJS()}

// 封面预览容错：URL 无效时隐藏 broken image
var covPvEl=document.getElementById("covPv");
covPvEl.onerror=function(){this.style.display="none";this.src="";};

${escapeClientJS()}

function up(){
  if(window.marked && window.DOMPurify){
    try{
      if(window.marked.setOptions) window.marked.setOptions({breaks:true,gfm:true});
      preview.innerHTML=safeHtml(marked.parse(editor.value||"*输入 Markdown 开始预览*"));
      normalizeLangClasses(preview);
      if(window.Prism) Prism.highlightAllUnder(preview);
      enhanceCodeBlocks(preview);
    }catch(e){
      preview.textContent=editor.value||"";
    }
  } else {
    preview.textContent=editor.value||"";
  }
  us();
}
window.__mdInit=function(){ up(); };
if(window.__mdReady) up();

editor.addEventListener("input",function(){
  clearTimeout(pt);
  pt=setTimeout(up,120);
  saveDraft();
  setDirty(true);
});
editor.addEventListener("scroll",function(){
  var r=editor.scrollTop/(editor.scrollHeight-editor.clientHeight||1);
  preview.scrollTop=r*(preview.scrollHeight-preview.clientHeight);
});
editor.addEventListener("keyup",uc);
editor.addEventListener("click",uc);

function us(){
  var t=editor.value;
  var cn=(t.match(/[\\u4e00-\\u9fa5]/g)||[]).length;
  var en=(t.replace(/[\\u4e00-\\u9fa5]/g,"").match(/[a-zA-Z0-9]+/g)||[]).length;
  var ln=t.split("\\n").length;
  var rd=Math.ceil((cn+en)/300);
  document.getElementById("sL").textContent="字数: "+(cn+en)+" | 行数: "+ln+" | 约 "+rd+" 分钟";
}
function uc(){
  var p=editor.selectionStart;
  var t=editor.value.slice(0,p);
  var ln=t.split("\\n").length;
  var col=p-t.lastIndexOf("\\n");
  document.getElementById("sR").textContent="Ln "+ln+", Col "+col;
}
function ins(pre,suf,ph){
  var s=editor.selectionStart,e=editor.selectionEnd;
  var sel=editor.value.slice(s,e)||ph;
  editor.value=editor.value.slice(0,s)+pre+sel+suf+editor.value.slice(e);
  editor.focus();
  editor.selectionStart=s+pre.length;
  editor.selectionEnd=s+pre.length+sel.length;
  editor.dispatchEvent(new Event("input"));
}
var acts={
  bold:function(){ins("**","**","粗体");},
  italic:function(){ins("*","*","斜体");},
  strike:function(){ins("~~","~~","删除线");},
  h2:function(){ins("\\n## ","","标题");},
  h3:function(){ins("\\n### ","","标题");},
  link:function(){ins("[","](https://)","文本");},
  img:function(){ins("![","](https://)","描述");},
  code:function(){ins("\\n"+bt+bt+bt+"javascript\\n","\\n"+bt+bt+bt+"\\n","// code");},
  inline:function(){ins(bt,bt,"code");},
  quote:function(){ins("\\n> ","","引用");},
  ul:function(){ins("\\n- ","","列表");},
  ol:function(){ins("\\n1. ","","列表");},
  task:function(){ins("\\n- [ ] ","","待办");},
  hr:function(){ins("\\n---\\n","","");},
  table:function(){ins("\\n| A | B | C |\\n|---|---|---|\\n| 1 | 2 | 3 |\\n","","");}
};
document.getElementById("tb").addEventListener("click",function(e){
  var b=e.target.closest("[data-a]");
  if(b&&acts[b.dataset.a]) acts[b.dataset.a]();
});
editor.addEventListener("keydown",function(e){
  if(e.key==="Tab"){
    e.preventDefault();
    var s=this.selectionStart;
    this.value=this.value.slice(0,s)+"  "+this.value.slice(this.selectionEnd);
    this.selectionStart=this.selectionEnd=s+2;
    this.dispatchEvent(new Event("input"));
    return;
  }
  if(e.ctrlKey||e.metaKey){
    if(e.key==="b"){e.preventDefault();acts.bold();}
    else if(e.key==="i"){e.preventDefault();acts.italic();}
    else if(e.key==="k"&&!e.shiftKey){e.preventDefault();acts.link();}
    else if(e.key==="k"&&e.shiftKey){e.preventDefault();acts.code();}
    else if(e.key==="s"){e.preventDefault();doSave();}
  }
});
function setMode(m){
  document.body.classList.remove("mode-edit","mode-split","mode-preview");
  document.body.classList.add(m);
  document.querySelectorAll(".adm-vm").forEach(function(b){
    var on=b.dataset.m===m;
    b.classList.toggle("on",on);
    b.setAttribute("aria-pressed",on?"true":"false");
  });
}
document.querySelectorAll(".adm-vm").forEach(function(b){
  b.addEventListener("click",function(){setMode(b.dataset.m);});
});
var draftTimer=null;
function saveDraft(){
  clearTimeout(draftTimer);
  draftTimer=setTimeout(function(){
    if(!cur){
      try{
        localStorage.setItem("hbb-draft",JSON.stringify({
          t:document.getElementById("f-title").value,
          s:document.getElementById("f-slug").value,
          c:document.getElementById("f-cat").value,
          d:document.getElementById("f-date").value,
          tg:document.getElementById("f-tags").value,
          sm:document.getElementById("f-summary").value,
          cv:document.getElementById("f-cover").value,
          md:editor.value
        }));
        document.getElementById("sR").textContent="草稿已保存";
      }catch(e){}
    }
  },1500);
}
function loadDraft(){
  // localStorage 在无痕模式/禁用存储时读取会抛异常，必须包起来
  var d="";
  try{ d=localStorage.getItem("hbb-draft")||""; }catch(e){ return; }
  if(!d) return;
  try{
    var o=JSON.parse(d);
    if(o.md&&!cur){
      document.getElementById("f-title").value=o.t||"";
      document.getElementById("f-slug").value=o.s||"";
      document.getElementById("f-cat").value=o.c||"";
      document.getElementById("f-date").value=o.d||"";
      document.getElementById("f-tags").value=o.tg||"";
      document.getElementById("f-summary").value=o.sm||"";
      document.getElementById("f-cover").value=o.cv||"";
      editor.value=o.md;
      up();
      setDirty(true);
    }
  }catch(e){}
}
async function uploadFile(file){
  if(file.size>${CONFIG.upload.maxSize}){
    toast("文件过大，最大 8MB","err");
    throw new Error("file too large");
  }
  var targetFile = file;
  if (file.type !== "image/gif") {
    try{
      var bmp = await createImageBitmap(file);
      var cv = document.createElement("canvas");
      var sc = Math.min(1, 1920 / bmp.width);
      cv.width = bmp.width * sc;
      cv.height = bmp.height * sc;
      cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height);
      var blob = await new Promise(function(r){ cv.toBlob(r, "image/webp", 0.85); });
      if (blob && blob.size > 0) {
        var baseName = file.name.indexOf(".") === -1 ? file.name : file.name.slice(0, file.name.lastIndexOf("."));
        targetFile = new File([blob], baseName + ".webp", { type: "image/webp" });
      }
    }catch(e){
      targetFile = file;
    }
  }
  var fd = new FormData();
  fd.append("file", targetFile);
  var res = await fetch("/admin/upload", { method: "POST", body: fd });
  return await res.json();
}
async function uploadWithFeedback(file){
  var marker="up-"+Date.now();
  ins("![","](/media/"+marker+")","图片");
  // 用正则按 marker 精确摘除占位，不能假定占位文字一定是"图片"（用户可能先选中了文字）
  function dropPlaceholder(){
    editor.value=editor.value.replace(new RegExp("!\\[[^\\]]*\\]\\(/media/"+marker+"\\)"),"");
    editor.dispatchEvent(new Event("input"));
  }
  try{
    var d=await uploadFile(file);
    if(d.success){
      editor.value=editor.value.replace("/media/"+marker,d.url);
      editor.dispatchEvent(new Event("input"));
      toast("图片已上传","ok");
    } else {
      dropPlaceholder();
      toast(d.error||"上传失败","err");
    }
  }catch(err){
    dropPlaceholder();
    toast("上传失败","err");
  }
}
document.getElementById("btnUp").addEventListener("click",function(){
  document.getElementById("fileIn").click();
});
document.getElementById("fileIn").addEventListener("change",async function(e){
  var f=e.target.files[0];
  if(f) await uploadWithFeedback(f);
  e.target.value="";
});
editor.addEventListener("dragover",function(e){
  e.preventDefault();
  editor.style.boxShadow="var(--glow)";
});
editor.addEventListener("dragleave",function(){
  editor.style.boxShadow="";
});
editor.addEventListener("drop",async function(e){
  e.preventDefault();
  editor.style.boxShadow="";
  var f=e.dataTransfer.files[0];
  if(f&&f.type.startsWith("image/")) await uploadWithFeedback(f);
});
document.getElementById("btnCov").addEventListener("click",function(){
  document.getElementById("covIn").click();
});
document.getElementById("covIn").addEventListener("change",async function(e){
  var f=e.target.files[0];
  if(!f) return;
  try{
    var d=await uploadFile(f);
    if(d.success){
      document.getElementById("f-cover").value=d.url;
      var p=document.getElementById("covPv");
      p.src=d.url;
      p.style.display="block";
      toast("封面已上传","ok");
    } else {
      toast(d.error||"上传失败","err");
    }
  }catch(err){
    toast("上传失败","err");
  }
  e.target.value="";
});
document.getElementById("f-cover").addEventListener("input",function(){
  var p=document.getElementById("covPv");
  if(this.value){p.src=this.value;p.style.display="block";}
  else p.style.display="none";
});
document.getElementById("postFilter").addEventListener("input",function(e){
  var kw=e.target.value.toLowerCase();
  document.querySelectorAll(".adm-item").forEach(function(el){
    el.style.display=el.textContent.toLowerCase().indexOf(kw)>-1?"":"none";
  });
});
// 未保存状态：状态栏实时提示，并在离开页面前拦截，避免辛苦写的内容被关掉
var dirty=false;
function setDirty(v){
  dirty=!!v;
  var el=document.getElementById("saveState");
  if(el){
    el.textContent = dirty ? "● 未保存" : "✓ 已保存";
    el.className = "adm-save-state" + (dirty ? " is-dirty" : "");
  }
}
["f-title","f-slug","f-cat","f-tags","f-date","f-summary","f-cover"].forEach(function(id){
  var el=document.getElementById(id);
  if(el) el.addEventListener("input",function(){ setDirty(true); });
});
window.addEventListener("beforeunload",function(e){
  if(!dirty) return;
  e.preventDefault();
  e.returnValue="";
});
function newPost(){
  setDirty(false);
  cur="";
  document.getElementById("f-title").value="";
  document.getElementById("f-slug").value="";
  document.getElementById("f-slug").disabled=false;
  document.getElementById("f-cat").value="";
  document.getElementById("f-tags").value="";
  document.getElementById("f-date").value=new Date().toISOString().split("T")[0];
  document.getElementById("f-summary").value="";
  document.getElementById("f-cover").value="";
  document.getElementById("covPv").style.display="none";
  editor.value="";
  document.getElementById("delBtn").style.display="none";
  document.getElementById("cmtBtn").style.display="none";
  document.getElementById("viewBtn").style.display="none";
  document.querySelectorAll(".adm-item").forEach(function(el){el.classList.remove("on");});
  try{ localStorage.removeItem("hbb-draft"); }catch(e){}
  up();
}
async function editPost(slug){
  try{
    var res=await fetch("/admin/get-post?slug="+encodeURIComponent(slug));
    if(res.status===401){window.location.href="/admin/login";return;}
    if(res.status!==200){toast("获取文章失败","err");return;}
    var meta=posts.find(function(p){return p.slug===slug;});
    var data=await res.json();
    cur=slug;
    document.getElementById("f-title").value=(meta&&meta.title)||"";
    document.getElementById("f-slug").value=slug;
    document.getElementById("f-slug").disabled=true;
    document.getElementById("f-cat").value=(meta&&meta.category)||"";
    var tagsArr = (meta && Array.isArray(meta.tags)) ? meta.tags : [];
    document.getElementById("f-tags").value=tagsArr.join(",");
    document.getElementById("f-date").value=(meta&&meta.date)||"";
    document.getElementById("f-summary").value=(meta&&meta.summary)||"";
    document.getElementById("f-cover").value=(meta&&meta.cover)||"";
    var p=document.getElementById("covPv");
    if(meta&&meta.cover){p.src=meta.cover;p.style.display="block";}
    else p.style.display="none";
    editor.value=data.markdown||"";
    setDirty(false);
    document.getElementById("delBtn").style.display="inline-flex";
    document.getElementById("cmtBtn").style.display="inline-flex";
    var vb=document.getElementById("viewBtn");
    vb.style.display="inline-flex";
    vb.href="/posts/"+encodeURIComponent(slug);
    document.querySelectorAll(".adm-item").forEach(function(el){
      el.classList.toggle("on",el.dataset.slug===slug);
    });
    up();
  }catch(e){
    toast("网络错误","err");
  }
}
async function loadAdminComments(){
  if(!cur) return;
  try{
    var r=await fetch("/api/comments?slug="+encodeURIComponent(cur));
    var d=await r.json();
    var cs=d.comments||[];
    document.getElementById("cmtCnt").textContent=cs.length;
    var bd=document.getElementById("cmtModalBd");
    if(!cs.length){
      bd.innerHTML='<div style="text-align:center;padding:30px;color:var(--text-muted)">暂无评论</div>';
      return;
    }
    bd.innerHTML=cs.map(function(c){
      return '<div class="admin-cmt-item"><div class="admin-cmt-info"><div class="admin-cmt-author">'+esc(c.name)+' <span class="admin-cmt-date">('+esc((c.date||"").slice(0,16))+')</span></div><div class="admin-cmt-text">'+esc(c.content)+'</div></div><button class="btn btn-d btn-del-cmt" data-id="'+esc(c.id)+'" style="padding:4px 8px;font-size:.75rem">删除</button></div>';
    }).join("");
  }catch(e){
    document.getElementById("cmtCnt").textContent="0";
    toast("加载评论失败","err");
  }
}
var cmtModal=document.getElementById("cmtModal");
document.getElementById("cmtBtn").addEventListener("click",function(){
  cmtModal.showModal();
  loadAdminComments();
});
document.getElementById("cmtClose").addEventListener("click",function(){
  cmtModal.close();
});
cmtModal.addEventListener("click",function(e){
  if(e.target === this) this.close();
});
document.getElementById("cmtModalBd").addEventListener("click",async function(e){
  var b=e.target.closest(".btn-del-cmt");
  if(b&&b.dataset.id&&confirm("确定删除该条评论？")){
    try{
      var cid=b.dataset.id;
      var res=await fetch("/admin/delete-comment",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({slug:cur,id:cid})
      });
      if(res.status===401){window.location.href="/admin/login";return;}
      var d=await res.json();
      if(d.success){
        toast("评论已删除","ok");
        loadAdminComments();
      } else {
        toast(d.error||"删除失败","err");
      }
    }catch(err){
      toast("网络错误","err");
    }
  }
});
async function doSave(){
  var sb=document.getElementById("saveBtn");
  var sv=document.getElementById("f-slug").value.trim();
  if(!/^[\\p{L}\\p{N}-]+$/u.test(sv) || sv.length > 120){toast("别名限制 120 字内，支持中文/字母/数字/横线","err");return;}
  var ti=document.getElementById("f-title").value.trim();
  if(!ti){toast("标题必填","err");return;}
  if(!editor.value){toast("正文必填","err");return;}
  sb.disabled=true;
  sb.textContent="⏳ 保存中...";
  var payload={
    title:ti,
    slug:sv,
    category:document.getElementById("f-cat").value.trim(),
    tags:document.getElementById("f-tags").value.split(/[,，]/).map(function(t){return t.trim();}).filter(Boolean),
    date:document.getElementById("f-date").value,
    summary:document.getElementById("f-summary").value.trim(),
    markdown:editor.value,
    cover:document.getElementById("f-cover").value.trim()
  };
  try{
    var res=await fetch("/admin/save-post",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify(payload)
    });
    if(res.status===401){window.location.href="/admin/login";return;}
    var d=await res.json();
    if(d.success){
      try{ localStorage.removeItem("hbb-draft"); }catch(e){}
      setDirty(false);
      sb.textContent="✅ 已保存";
      toast("保存成功","ok");
      // 无刷新更新：新文章插入侧栏，已有文章更新标题/日期，操作按钮就地解锁
      var isNew=!cur;
      cur=sv;
      document.getElementById("f-slug").disabled=true;
      var vb=document.getElementById("viewBtn");
      vb.style.display="inline-flex";
      vb.href="/posts/"+encodeURIComponent(sv);
      document.getElementById("delBtn").style.display="inline-flex";
      document.getElementById("cmtBtn").style.display="inline-flex";
      if(isNew){
        var meta={slug:sv,title:ti,date:payload.date,category:payload.category,tags:payload.tags,summary:payload.summary,cover:payload.cover};
        posts.unshift(meta);
        var div=document.createElement("button");
        div.type="button";
        div.className="adm-item on";
        div.dataset.slug=sv;
        var h3=document.createElement("span");h3.className="adm-item-title";h3.textContent=ti;
        var mdiv=document.createElement("span");mdiv.className="adm-item-meta";
        var sp=document.createElement("span");sp.className="adm-item-date";sp.textContent="📅 "+(payload.date||"");
        mdiv.appendChild(sp);
        div.appendChild(h3);div.appendChild(mdiv);
        document.getElementById("sideList").prepend(div);
      }else{
        var m=posts.find(function(p){return p.slug===cur;});
        if(m){m.title=ti;m.date=payload.date;m.category=payload.category;m.tags=payload.tags;m.summary=payload.summary;m.cover=payload.cover;}
        document.querySelectorAll(".adm-item").forEach(function(el){
          if(el.dataset.slug===cur){
            el.querySelector(".adm-item-title").textContent=ti;
            var dEl=el.querySelector(".adm-item-date");
            if(dEl) dEl.textContent="📅 "+(payload.date||"");
          }
        });
      }
      setTimeout(function(){sb.textContent="💾 保存 (Ctrl+S)";sb.disabled=false;},1200);
    } else {
      sb.textContent="💾 保存 (Ctrl+S)";
      sb.disabled=false;
      toast(d.error||"保存失败","err");
    }
  }catch(e){
    sb.textContent="💾 保存 (Ctrl+S)";
    sb.disabled=false;
    toast("网络错误","err");
  }
}
document.getElementById("btnNew").addEventListener("click",newPost);
document.getElementById("sideList").addEventListener("click",function(e){
  var it=e.target.closest(".adm-item");
  if(it&&it.dataset.slug) editPost(it.dataset.slug);
});
document.getElementById("saveBtn").addEventListener("click",doSave);
document.getElementById("delBtn").addEventListener("click",async function(){
  if(!cur||!confirm("确定删除？不可撤销。")) return;
  try{
    var res=await fetch("/admin/delete-post",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({slug:cur})
    });
    if(res.status===401){window.location.href="/admin/login";return;}
    var d=await res.json();
    if(d.success){
      toast("已删除","ok");
      setTimeout(function(){window.location.reload();},600);
    } else {
      toast(d.error||"删除失败","err");
    }
  }catch(e){
    toast("网络错误","err");
  }
});
document.getElementById("btnCC").addEventListener("click",async function(){
  if(!confirm("清空 CDN 缓存？")) return;
  try{
    var r=await fetch("/admin/clean-cache",{method:"POST"});
    if(r.status===401){window.location.href="/admin/login";return;}
    var d=await r.json();
    toast(d.message||d.error||"完成",d.success?"ok":"err");
  }catch(e){
    toast("网络错误","err");
  }
});
document.getElementById("btnRI").addEventListener("click",async function(){
  if(!confirm("重建索引？")) return;
  try{
    var r=await fetch("/admin/rebuild-index",{method:"POST"});
    if(r.status===401){window.location.href="/admin/login";return;}
    var d=await r.json();
    if(d.success){
      toast("索引重建完成","ok");
      setTimeout(function(){window.location.reload();},600);
    } else {
      toast(d.error||"失败","err");
    }
  }catch(e){
    toast("网络错误","err");
  }
});
document.getElementById("logoutBtn").addEventListener("click",async function(){
  try{
    await fetch("/admin/logout",{method:"POST"});
  }catch(e){}
  window.location.href="/admin/login";
});
${toastJS()}
${darkModeScript()}
loadDraft();
up();
`;

  const html = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1.0">
  ${documentMetaTags()}
  <title>控制台 - ${escapeHtml(CONFIG.siteName)}</title>
  ${preconnectTags()}
  <script nonce="${nonce}">${themeInitScript()}</script>
  <script nonce="${nonce}">${markdownLoaderJS()}</script>
  <style>${adminCSS()}</style>
</head>
<body class="mode-split">
  ${skipLink("admin-main")}
  <aside class="adm-side">
    <div class="adm-side-hd">
      <h1>⚡ 控制台</h1>
      <div class="adm-acts">
        <a class="theme-btn" href="/" target="_blank" rel="noopener">首页</a>
        <button type="button" class="theme-btn" id="themeToggle" aria-label="切换到深色模式">🌙</button>
        <button type="button" id="logoutBtn">登出</button>
      </div>
    </div>
    <div class="adm-side-btns">
      <button type="button" class="btn btn-p" id="btnNew">📝 写新文章</button>
      <div class="btn-row">
        <button type="button" class="btn btn-g" id="btnCC">🧹 CDN</button>
        <button type="button" class="btn btn-g" id="btnRI">🔄 索引</button>
      </div>
    </div>
    <div class="adm-filter-wrap">
      <label class="visually-hidden" for="postFilter">过滤文章</label>
      <input type="search" id="postFilter" class="adm-filter" placeholder="过滤文章..." autocomplete="off">
    </div>
    <div style="padding:8px 18px 0;font-size:.7rem;color:var(--text-muted)">共 ${posts.length} 篇</div>
    <div class="adm-list" id="sideList">${si}</div>
  </aside>

  <main class="adm-main" id="admin-main" tabindex="-1">
    <div class="adm-toolbar" id="tb">
      <button type="button" data-a="bold" title="粗体 (Ctrl+B)" aria-label="粗体">B</button>
      <button type="button" data-a="italic" title="斜体 (Ctrl+I)" aria-label="斜体"><i>I</i></button>
      <button type="button" data-a="strike" title="删除线" aria-label="删除线"><s>S</s></button>
      <span class="adm-sep"></span>
      <button type="button" data-a="h2" aria-label="二级标题">H2</button>
      <button type="button" data-a="h3" aria-label="三级标题">H3</button>
      <span class="adm-sep"></span>
      <button type="button" data-a="link" title="链接 (Ctrl+K)" aria-label="插入链接">🔗</button>
      <button type="button" data-a="img" aria-label="插入图片">🖼️</button>
      <button type="button" data-a="code" title="代码块 (Ctrl+Shift+K)" aria-label="插入代码块">⌨️</button>
      <button type="button" data-a="inline" aria-label="插入行内代码">&#96;</button>
      <button type="button" data-a="quote" aria-label="插入引用">❝</button>
      <button type="button" data-a="ul" aria-label="插入无序列表">•</button>
      <button type="button" data-a="ol" aria-label="插入有序列表">1.</button>
      <button type="button" data-a="task" aria-label="插入任务列表">☑</button>
      <button type="button" data-a="hr" aria-label="插入分隔线">—</button>
      <button type="button" data-a="table" aria-label="插入表格">▦</button>
      <span class="adm-sep"></span>
      <button type="button" id="btnUp" title="上传图片" aria-label="上传图片">📤</button>
      <input type="file" id="fileIn" accept="image/*" style="display:none">
      <span class="adm-sep"></span>
      <button type="button" class="adm-vm" data-m="mode-edit" title="纯编辑" aria-label="纯编辑模式" aria-pressed="false">✏️</button>
      <button type="button" class="adm-vm on" data-m="mode-split" title="分栏" aria-label="分栏模式" aria-pressed="true">📖</button>
      <button type="button" class="adm-vm" data-m="mode-preview" title="纯预览" aria-label="纯预览模式" aria-pressed="false">👁️</button>
    </div>

    <div class="adm-meta">
      <div><label for="f-title">标题 *</label><input id="f-title" name="title" autocomplete="off" required></div>
      <div><label for="f-slug">别名（URL） *</label><input id="f-slug" name="slug" placeholder="支持中文、字母、数字、横线" autocomplete="off" spellcheck="false" required></div>
      <div><label for="f-cat">分类</label><input id="f-cat" name="category" autocomplete="off"></div>
      <div><label for="f-date">日期</label><input type="date" id="f-date" name="date"></div>
    </div>

    <div class="adm-field"><label for="f-tags">标签（逗号分隔）</label><input id="f-tags" name="tags" autocomplete="off"></div>
    <div class="adm-field"><label for="f-summary">摘要</label><textarea id="f-summary" name="summary" rows="2"></textarea></div>
    <div class="adm-field">
      <label for="f-cover">封面图</label>
      <div class="adm-row">
        <input id="f-cover" name="cover" placeholder="/media/xxx.webp" autocomplete="off">
        <button class="btn btn-g" id="btnCov" type="button" aria-label="上传封面图">📷</button>
        <input type="file" id="covIn" accept="image/*" style="display:none">
      </div>
      <img id="covPv" class="adm-cover" alt="">
    </div>

    <div class="adm-panes">
      <div class="adm-pane">
        <div class="adm-pane-hd">✏️ Markdown <span style="float:right;font-weight:500;text-transform:none">拖拽图片可直接上传</span></div>
        <label class="visually-hidden" for="md">文章正文 Markdown</label>
        <textarea id="md" name="markdown" placeholder="输入 Markdown...（Ctrl+S 保存）"></textarea>
      </div>
      <div class="adm-pane">
        <div class="adm-pane-hd">👁️ 预览</div>
        <div id="pv" class="post-body"></div>
      </div>
    </div>

    <div class="adm-status">
      <span id="sL">字数: 0 | 行数: 0</span>
      <span id="saveState" class="adm-save-state" role="status" aria-live="polite" aria-atomic="true">✓ 已保存</span>
      <span class="adm-kbd">Ctrl+S 保存 · Ctrl+B 粗体 · Ctrl+K 链接 · Ctrl+Shift+K 代码块</span>
      <span id="sR">Ln 1, Col 1</span>
    </div>

    <div class="adm-bar">
      <button type="button" class="btn btn-d" id="delBtn" style="display:none">❌ 删除</button>
      <button type="button" class="btn btn-g" id="cmtBtn" style="display:none;margin-left:8px">💬 管理评论 (<span id="cmtCnt">0</span>)</button>
      <a class="btn btn-g" id="viewBtn" style="display:none;margin-left:8px" target="_blank" rel="noopener">👁️ 查看</a>
      <span style="flex:1"></span>
      <button type="button" class="btn btn-p" id="saveBtn" style="padding:10px 28px">💾 保存 (Ctrl+S)</button>
    </div>
  </main>

  <dialog class="modal" id="cmtModal" aria-labelledby="cmtModalTitle">
    <div class="modal-box">
      <div class="modal-hd">
        <h2 id="cmtModalTitle">💬 评论管理</h2>
        <button type="button" class="modal-close" id="cmtClose" aria-label="关闭评论管理">✕</button>
      </div>
      <div class="modal-bd" id="cmtModalBd">
        <div style="text-align:center;padding:30px;color:var(--text-muted)">加载中...</div>
      </div>
    </div>
  </dialog>

  <script nonce="${nonce}">${script}</script>
</body>
</html>
`;

  return new Response(html, { headers: noStoreHeaders({ "Content-Type": "text/html; charset=utf-8" }) });
}
