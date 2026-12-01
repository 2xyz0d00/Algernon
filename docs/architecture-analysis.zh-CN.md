# DansBlog 项目架构分析（开发者维护文档）

> 本文整理自 2026-11 对整个项目的源码级分析，作为后续修改与维护的技术底册。
> 日常"怎么改"类操作请看 [customization-guide.zh-CN.md](./customization-guide.zh-CN.md)；本文回答"为什么是这样设计的"和"每一块在哪里"。
> 注意：文中行号为分析时快照，代码迭代后请以全局搜索定位为准。

---

## 1. 项目概览

| 维度 | 结论 |
|---|---|
| 定位 | Dan 的个人技术博客（研究笔记 / 工程流程 / 长文写作） |
| 形态 | **纯静态站点**（`output: 'static'`），无服务器端渲染 |
| 前端框架 | **Astro 7** + **Tailwind CSS 4**（Vite 插件方式，无 tailwind.config） |
| 部署 | Cloudflare Pages，根路径 `https://danarnoux.com`（GitHub Pages 已弃用） |
| 后端 | **完全解耦**，独立仓库 [DansBlogs_worker](https://github.com/Dancncn/DansBlogs_worker)，域名 `api.danarnoux.com` |
| Node 要求 | ≥ 24（`.node-version`） |
| 双语机制 | 文章按 `-cn`/`-en` 后缀 + `lang`/`group` frontmatter 配对 |

### 1.1 系统架构图（文字版）

```
访客浏览器
 ├── 页面请求 ──→ Astro 静态站（Cloudflare Pages · danarnoux.com）
 └── API 请求 ──→ Cloudflare Worker（api.danarnoux.com）
                     ├── D1            用户 / 会话 / 评论
                     ├── R2            图床 img.danarnoux.com
                     ├── KV            限流 / AI 审核缓存
                     ├── Durable Objects 限流
                     ├── Workers AI    Qwen3 评论审核
                     ├── GitHub OAuth  PKCE 登录
                     ├── Resend        邮箱登录链接
                     └── Turnstile     验证码
```

### 1.2 后端 API 清单（前端调用方）

| 端点 | 用途 | 鉴权 |
|---|---|---|
| `POST /api/auth/email/send` | 发送邮箱登录链接（需 Turnstile） | 公开 |
| `GET /api/auth/email/verify` | 验证令牌建立会话 | 公开 |
| GitHub OAuth 流程 | 登录 | 公开 |
| `GET /api/comments?slug=` | 拉取文章评论 | 公开 |
| `POST /api/comments` | 发表评论 | 需登录 |
| `POST /api/upload` | 上传图片到 R2 | 需登录 + 限流 |
| `GET /api/images` | 列出已上传图片 | 需登录 |

---

## 2. 目录结构与职责

```
DansBlog-2.0.0/
├─ public/                     原样复制的静态资源
│  ├─ image/                   favicon 套件、og-default、apple-touch-icon、杂图
│  ├─ fonts/                   阿里普惠体 woff2（自托管）
│  ├─ _headers / _redirects    Cloudflare Pages 边缘配置
│  └─ robots.txt
├─ scripts/                    构建门禁与运维脚本（Node 原生，无框架依赖）
│  ├─ check-content.mjs        文章 frontmatter / 配对 / 草稿校验
│  ├─ check-links.mjs          全站死链与本地资源检查
│  ├─ ensure-sitemap-xml.mjs   sitemap 产物兜底
│  ├─ generate-brand-assets.mjs 生成 favicon 等品牌资源
│  ├─ indexnow.mjs             IndexNow 搜索引擎推送
│  └─ lib/site-checks.mjs      校验核心逻辑（配对规则见 §5）
├─ e2e/                        Playwright 桌面/移动双规格
├─ tests/                      node --test 单元测试
├─ docs/                       英文 README、中文 README、quality、SEO、本系列文档
├─ .github/workflows/quality.yml  CI：只跑质量检查，不部署
├─ astro.config.mjs            Astro 运行时配置（重点，见 §3）
├─ package.json                构建脚本即质量门禁（见 §6）
└─ src/
   ├─ consts.ts                站点标题/描述/社交链接常量
   ├─ content.config.ts        文章集合 Zod schema
   ├─ content/blog/            全部文章（md/mdx，中英配对）
   ├─ data/
   │  ├─ navLinks.ts           导航菜单数据源（Header 与 MobileDrawer 共用）
   │  ├─ links.ts              友链数据（FriendLink 类型）
   │  └─ quotes.json           终端语录库
   ├─ lib/
   │  ├─ config.ts             API_BASE / TOKEN_KEY 常量
   │  ├─ auth.ts / auth-bootstrap.ts  前端会话与登录引导
   │  ├─ admin.ts              管理后台辅助
   │  └─ blog-post.ts          文章辅助函数
   ├─ utils/postAnalytics.ts   阅读量等统计辅助
   ├─ styles/global.css        全站样式（~2400 行）：排版/动画/光标/进度条/暗色适配
   ├─ layouts/
   │  └─ BlogPost.astro        文章页与通用页布局（全站实质上的页面骨架）
   ├─ components/              25 个组件（清单见 §4）
   └─ pages/                   文件路由（见 §3.2）
```

**残留物**：根目录 `astro-blog/package-lock.json` 是历史遗留的嵌套空目录，可安全删除。

---

## 3. 关键配置与管线

### 3.1 `astro.config.mjs` 要点

- `site: https://danarnoux.com`，`base: '/'`，`trailingSlash: 'always'`（所有 URL 以 `/` 结尾）
- **自写 remark 插件** `remarkGitHubAlertFallback`：解析 GitHub 风格 `> [!NOTE]` 等 5 种告警块，转成 `markdown-alert-*` 类
- **自写 rehype 插件** `rehypePrefixPublicImageBase`：给 markdown 里 `/image/...` 图片自动加 base 路径，保证换域名部署不裂图
- Shiki 代码高亮：`github-light` / `github-dark` 双主题，`wrap: false`
- Sitemap 过滤：排除 `/admin/`、`/important/`、所有 `/blog/page/n/` 分页
- Markdown 图片处理链路：remark 告警块 → rehype 图片 base 前缀

### 3.2 路由地图（`src/pages/`）

| 路径 | 文件 | 说明 |
|---|---|---|
| `/` | `index.astro` | 首页：壁纸横幅 + 大标题 + 语录卡 + 波点动画 + 最近 6 篇 |
| `/blog/` | `blog/index.astro` | 文章列表 |
| `/blog/page/n/` | `blog/page/[...page].astro` | 分页 |
| `/blog/<slug>/` | `blog/[...slug].astro` | 文章详情（`render(post)` 产出正文 + headings） |
| `/blog/archive/` | `blog/archive.astro` | 按年月归档 |
| `/blog/important/` | `blog/important.astro` | 精选（`important` + `importantOrder` 排序） |
| `/tags/`、`/tags/<tag>/` | `tags/index.astro`、`tags/[tag].astro` | 标签索引与标签页 |
| `/important/` | `important/index.astro` | 精选入口页 |
| `/links/` | `links/index.astro` | 友链 |
| `/about/` | `about.astro` | 关于（复用 BlogPost 布局 + `background` slot 放装饰） |
| `/admin/` | `admin/index.astro` | 后台占位（Cloudflare Access 保护，开发中） |
| `/404` | `404.astro` | 带无索引标记 |
| `/rss.xml` 等 3 个 | `rss*.xml.ts` | RSS 全量/中文/英文，`@astrojs/rss` 动态生成 |

### 3.3 内容管线（一篇文章的完整路径）

```
src/content/blog/*.md
  → content.config.ts Zod 校验 frontmatter
  → pages/blog/[...slug].astro  render(post) → Content + headings
  → layouts/BlogPost.astro      组装 BaseHead / Header / TOC 栈 / 评论 / Footer
  → 构建产物 HTML + rss*.xml + sitemap
  → Cloudflare Pages 根路径部署
```

frontmatter schema 关键字段：`title`、`description`、`pubDate`（必填）；`updatedDate`、`tags`、`heroImage`、`important`、`importantOrder`、`lang`（cn/en）、`group`、`author`、`category`、`draft`、`typora-root-url`（Typora 兼容）。

---

## 4. 组件清单与职责

### 外壳与全局

| 组件 | 职责 | 备注 |
|---|---|---|
| `BaseHead.astro` | 全站 `<head>`：元信息、字体、主题防闪白脚本、自定义光标脚本、渐入动画脚本、路由方向判断、Cloudflare Analytics | 全站行为的"总开关"，改动影响全站 |
| `Header.astro` | 桌面导航、RSS 下拉菜单、主题切换、TOC 触发 | |
| `Footer.astro` | 页脚版权 + Contact 按钮 + 挂载 `ContactModal` | 全站组件挂载点（音乐播放器等也可挂这） |
| `MobileDrawer.astro` | 移动端抽屉导航（`md:hidden`），`--i` 变量实现逐条错峰入场 | 菜单数据来自 `navLinks.ts` |
| `BaseHead` 系字体 | Inter/思源宋 `display=swap`；JetBrains Mono `display=optional`；Instrument Serif 仅子集化加载品牌字 | 防重排的刻意设计 |

### 列表与内容

| 组件 | 职责 |
|---|---|
| `PostCard.astro` | 文章卡片（`reloadOnNavigate={true}` → `data-astro-reload`，见 §7） |
| `TagBadges.astro` | 响应式标签徽章 |
| `Pagination.astro` | 分页（带省略号逻辑） |
| `PageHeading.astro` / `FormattedDate.astro` / `HeaderLink.astro` / `BrandMark.astro` | 页面标题、日期、导航链接、品牌字标 |

### TOC 栈

`Toc.astro`（列表）→ `TocSidebar.astro`（桌面 sticky 列）→ `TocDrawer.astro`（移动抽屉）。脚本在 `astro:page-load` / `astro:after-swap` 重绑定；无标题时用占位符保持几何稳定。

### 用户系统

`Comment.astro`（调后端评论 API）、`LoginModal.astro`（GitHub/邮箱登录）、`SettingsModal.astro`（用户设置）、`ContactModal.astro`（联系表单，挂 Footer，脚本里把 `openModal` 暴露为 `window.openContactModal`——Footer 的 `#contact-button` 直接调用该函数打开，不走自定义事件）。

### 装饰效果

| 组件 | 效果 | 参数 |
|---|---|---|
| `MeteorShower.astro` | canvas 流星雨 | `density`（密度）、`heightVh`（区域高度） |
| `GoldenSpiral.astro` | 金色螺旋（`.phi-layer`） | 仅 About 页使用 |
| `ParthenonColumns.astro` | 帕特农柱背景层 | 仅首页 |
| `TerminalQuote.astro` / `TerminalCard.astro` | 终端风格语录卡（打字机效果） | 数据源 `quotes.json`；可传 `text`/`once`/`fixedHeight` |
| 首页波点动画带 | `index.astro` 内联 canvas 脚本（`dots-band`） | 非组件，代码在首页文件底部 |

---

## 5. 内容规则与构建门禁

### 5.1 文章校验规则（`scripts/lib/site-checks.mjs`）

| 规则 | 失败报错 |
|---|---|
| `title`/`description` 非空 | `missing title/description` |
| `pubDate` 合法日期 | `invalid pubDate` |
| 语言必须有：`lang` 字段或文件名 `-cn`/`-en` 后缀 | `language must be cn or en` |
| 后缀与 `lang` 一致 | `filename and language disagree` |
| `group`（默认取文件名去后缀）+ `lang` 组合唯一 | `duplicate group/language` |
| `draft` 只能为 boolean | `draft must be boolean` |
| 草稿不得出现在构建产物 | `draft leaked into production` |
| `html lang` 必须匹配文章语言 | `incorrect HTML language` |
| **仅当** group 内有多篇文章时：检查 hreflang alternate 互链 | `missing alternate ...` |
| 引用的本地图片/锚点必须存在 | `missing local resource` |

**结论：单语文章完全合法**，只需保证 `lang` 可推导（写 `lang: cn` 或文件名带 `-cn`）。

### 6. 构建流水线（`package.json`）

```
npm run build =
  astro check            类型检查
  → check:content        文章校验
  → npm test             单元测试（node --test）
  → astro build          静态构建
  → ensure-sitemap-xml   sitemap 兜底
  → check:links          全站死链检查

npm run ci = build + Playwright e2e + npm audit
```

发布流程：`git push` → GitHub Actions 跑质量检查 → Cloudflare Pages 自动构建上线（Node 24）。

---

## 7. 关键工程决策（改动前必读）

1. **文章入口硬导航**：`PostCard` 设置 `reloadOnNavigate={true}`（渲染为 `data-astro-reload`），列表→文章走整页加载而非 View Transition。原因：代码密集页面对过渡动画与字体时序敏感，硬导航保证确定性入口；CSS `page-fade-in` 弥补视觉连续性。**不要移除该标记**。
2. **View Transitions 全局保留**：`BaseHead` 的 `<ClientRouter/>` 为总开关，其余路由仍享过渡；路由方向滑动（前进/后退）依赖 `BaseHead` 内 `NAV_ORDER` 表（`{ '': 0, blog: 1, tags: 2, links: 3, about: 4 }`），**新增顶级页面需登记**。
3. **代码块防重排**：禁 `max-content`、`line-height: 1.6`、禁连字、容器级横向溢出。
4. **字体按角色分流**：正文 `swap`（可接受替换闪烁）、代码 `optional`（宁可不用也不闪）、品牌字子集化到 "Dan's Blog" 数个字形（约几 KB）。
5. **TOC 重绑定**：客户端路由切换后脚本在 `astro:page-load` / `astro:after-swap` 重新挂载。**本项目所有新增全局交互脚本都应遵循此模式**（参考 MusicPlayer、ContactModal 的实现）。
6. **全局事件解耦**：跨组件交互（如 About 页按钮 → Footer 弹窗）用 `CustomEvent` 广播，不直接 import。
7. **主题防闪白**：`BaseHead` 主题脚本 `is:inline` 且必须先于首帧执行，勿挪动/异步化。

---

## 8. 与 README 的已知偏差

- `package.json` 的 `name` 是 `astro-blog`（非 DansBlog）
- README 结构图中未列出 `Footer.astro`、`Comment.astro`、`LoginModal` 等实际存在的组件，以 `src/components/` 实际文件为准
- `f:\project\Blog\image-store\` 是作者本机路径，他人环境需自行替换上传脚本对应路径
- 残留目录 `astro-blog/` 可删除

---

## 9. 修改速查（详细步骤见 customization-guide）

| 需求 | 文件 |
|---|---|
| 站点名/社交链接 | `src/consts.ts` |
| 导航菜单 | `src/data/navLinks.ts` |
| 友链 | `src/data/links.ts` |
| 语录库 | `src/data/quotes.json` |
| 首页各区块 | `src/pages/index.astro` |
| 文章页骨架/阅读进度条 | `src/layouts/BlogPost.astro` |
| 全局样式/光标/动画 | `src/styles/global.css` |
| SEO 元信息/字体/全局脚本 | `src/components/BaseHead.astro` |
| 移动端抽屉 | `src/components/MobileDrawer.astro` |
| 文章 | `src/content/blog/*.md`（规则见 §5） |

**验证铁律**：任何改动 → `npm run dev` 目检 → 发布前 `npm run build` 过全部门禁 → push 自动上线。
