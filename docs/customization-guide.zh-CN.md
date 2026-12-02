# DansBlog 修改指南（内容 · 个人信息 · 组件自定义）

> 适用项目：DansBlog-2.0.0（Astro 7 + Tailwind CSS 4 静态博客）
> 本指南面向不熟悉 Astro 的使用者，所有步骤均可照抄操作。

---

## 目录

- [0. 准备工作](#0-准备工作)
- [1. 修改个人信息](#1-修改个人信息)
- [2. 修改与新建文章](#2-修改与新建文章)
- [3. 自定义组件与样式](#3-自定义组件与样式)
- [4. 验证与发布](#4-验证与发布)
- [5. 常见问题排查](#5-常见问题排查)

---

## 0. 准备工作

### 0.1 环境要求

- Node.js **24 或更高**（项目根目录有 `.node-version` 标明版本）
- 依赖安装与本地启动：

```bash
npm install     # 第一次使用前执行一次
npm run dev     # 启动本地开发服务器（默认 http://localhost:4321）
```

### 0.2 开发流程（记住这一条就够）

1. 用编辑器（VS Code / Typora 等）打开项目文件夹
2. 修改文件并**保存**
3. 浏览器里 `npm run dev` 的页面会**自动刷新**，所见即所得
4. 满意后按第 4 节流程发布

> `src/` 目录下的文件是"源码"，改动会反映到网站；`public/` 目录存放原样复制的静态资源（图片、字体、图标）。

---

## 1. 修改个人信息

个人信息分散在几个"数据文件"里，**改数据文件比改页面代码更安全**。逐项对照下表：

| 想改什么 | 改哪个文件 | 难度 |
|---|---|---|
| 站点名称、站点描述、社交链接 | `src/consts.ts` | ⭐ |
| 关于页自我介绍 | `src/pages/about.astro` | ⭐⭐ |
| 页脚版权文字（© Dan Arnoux...） | `src/components/Footer.astro` | ⭐ |
| 顶部导航菜单 | `src/data/navLinks.ts` | ⭐ |
| 友链页（Links 页所有卡片） | `src/data/links.ts` | ⭐⭐ |
| 终端风格随机语录 | `src/data/quotes.json` | ⭐ |
| 网站图标、默认分享图 | `public/image/` 目录 | ⭐ |

### 1.1 站点名称与描述 → `src/consts.ts`

文件内容一目了然，直接改等号右边的字符串：

```ts
export const SITE_TITLE = "Dan's Blog";                        // 站点名称
export const SITE_DESCRIPTION = 'Research · Engineering · Notes'; // 站点描述
export const GITHUB_URL = 'https://github.com/Dancncn';        // GitHub 主页
export const BILIBILI_URL = 'https://space.bilibili.com/435440676'; // B站主页
export const CREATINF_URL = 'https://creatinf.com/';           // 其他链接
```

**注意**：字符串两边的引号（`"` 或 `'`）必须保留，中文内容放引号内没有问题。

### 1.2 关于页自我介绍 → `src/pages/about.astro`

这个文件分两段：上面的 `---` 之间是数据，下面是页面内容。

**改文字**：直接编辑 `<div class="mx-auto max-w-3xl">` 之后的段落和列表，像写普通 HTML 一样：

```html
<p>这里是个开头的自我介绍段落。</p>
<h2>Focus</h2>          <!-- 小节标题 -->
<ul>
  <li>一条经历/兴趣</li>
  <li>另一条经历</li>
</ul>
```

**改顶部个人信息**（标题、描述、头像等）：修改 `<Layout ...>` 标签里的属性：

```astro
<Layout
  title="About Me - Dan Arnoux (符笙)"        // 浏览器标签页标题
  description="页面的 SEO 描述文字"
  heroImage="https://img.danarnoux.com/misc/about-image.webp"   // 封面图（R2 图床）
  profileImage="https://img.danarnoux.com/misc/DanArnoux.webp"  // 个人头像
>
```

**增删装饰效果**：`<Fragment slot="background">` 里控制了这个页面打开时的背景动画：

```astro
<Fragment slot="background">
  <GoldenSpiral />                          <!-- 金色螺旋，删掉这一行即关闭 -->
  <MeteorShower density={1.8} heightVh={60} />  <!-- 流星雨：density 越大流星越多 -->
</Fragment>
```

### 1.3 页脚版权 → `src/components/Footer.astro`

第 13 行左右：

```html
<p class="m-0">&copy; {today.getFullYear()} Dan Arnoux. All rights reserved.</p>
```

- `{today.getFullYear()}` 是自动显示当前年份的代码，**保留别删**
- 只需要改 `Dan Arnoux` 为你的名字

### 1.4 导航菜单 → `src/data/navLinks.ts`

```ts
export const getNavLinks = (base: string) => [
  { href: `${base}`, label: 'Home' },
  { href: `${base}blog/`, label: 'Blog' },
  { href: `${base}tags/`, label: 'Tags' },
  { href: `${base}links/`, label: 'Links' },
  { href: `${base}about/`, label: 'About' },
];
```

- `label` 是菜单上显示的文字（可改中文，如 `'首页'`）
- 想加菜单项：复制一行，改 `href`（以 `/` 结尾）和 `label`；想删就删掉整行
- ⚠️ `href` 对应的页面必须真实存在（在 `src/pages/` 下有对应文件），否则会点出 404

### 1.5 友链 → `src/data/links.ts`

每一条友链是一个 `{ ... }` 块。字段说明：

| 字段 | 必填 | 说明 |
|---|---|---|
| `name` | ✅ | 显示的名字 |
| `url` | ✅ | 点击跳转的链接 |
| `kind` | ✅ | 卡片类型：`'github'` / `'bilibili'` / `'project'` |
| `github` | 可选 | GitHub 用户名，填了会自动抓头像 |
| `avatar` | 可选 | 头像图片地址（建议用 R2 图床 URL） |
| `description` | 可选 | 一句话介绍 |
| `tags` | 可选 | 标签数组，如 `['AI', 'Tools']` |
| `status` | 建议填 | `'active'` 显示正常；改为 `'inactive'` 可临时隐藏 |

**新增一个友链**：在数组末尾照抄一个块再改内容，注意前一个块末尾要有逗号。

### 1.6 终端语录 → `src/data/quotes.json`

首页/页面里的终端风格语录卡片从这里随机抽取，每条格式：

```json
{ "text": "语录内容", "author": "出处/作者", "lang": "zh 或 en", "tag": "分类标签" }
```

- 增删语录就是增删 JSON 行，**上一行末尾的逗号不能多也不能少**（JSON 对格式严格，改完可粘贴到 jsonlint.com 校验）

### 1.7 网站图标与分享图 → `public/image/`

| 文件 | 用途 |
|---|---|
| `favicon-32.png` / `favicon-192.png` / `favicon-512.png` | 浏览器标签、PWA 图标 |
| `apple-touch-icon.png` | iOS 添加到主屏幕的图标 |
| `og-default.png` | 未指定封面时，社交平台分享卡片用的默认图 |

替换同名文件即可，**保持文件名和尺寸不变**最省事。

### 1.8 站点域名 → 环境变量 `SITE_URL`（换域名时只改这一处）

`astro.config.mjs` 里的 `site` 决定**全站所有绝对地址**。它不是写死在代码里的，而是从环境变量读，所以换域名时不用改任何代码。

**受它影响的产物：**

| 产物 | 位置 |
|---|---|
| `<link rel="canonical">` | 每个页面的 `<head>` |
| `og:url` 与分享卡片链接 | 每个页面的 `<head>` |
| 中英版本的 `hreflang` 互链 | 文章页 `<head>` |
| `sitemap-index.xml` 里的全部 URL | `dist/sitemap-index.xml` |
| RSS 里的文章链接 | `dist/rss.xml`、`rss-zh.xml`、`rss-en.xml` |
| `robots.txt` 的 `Sitemap:` 行 | `src/pages/robots.txt.ts` 自动生成 |

> **设错的后果**：搜索引擎会把本站判定为那个错误域名的重复内容，你自己的域名将拿不到任何排名。这是复刻模板时危害最大、也最隐蔽的一处。

**取值优先级（`astro.config.mjs`）：**

1. `SITE_URL` —— 手动指定，优先级最高
2. `URL` —— Netlify 自动注入的站点主地址，通常无需干预
3. `http://localhost:4321` —— 本地开发兜底

代码里会自动去掉结尾斜杠，所以填 `https://example.com/` 也不会产生 `//`。

**Netlify 上换域名：**

1. 进入 Netlify → 你的站点 → **Site configuration → Environment variables**
2. 新增一条：Key 填 `SITE_URL`，Value 填 `https://你的新域名`
3. 回到 **Deploys**，点 **Trigger deploy → Deploy site** 重新构建

不设也能自动用 Netlify 的站点地址，但绑定自定义域名后建议显式设一次，避免预览部署与主站混淆。

**本地或其他平台：**

```bash
SITE_URL=https://你的域名 npm run build
```

**验证：** 构建后确认旧域名已消失：

```bash
grep -r "danarnoux.com" dist/sitemap-index.xml dist/rss.xml dist/robots.txt
```

没有输出即为正确。也可以直接看 `dist/index.html` 里的 `<link rel="canonical">`。

---

## 2. 修改与新建文章

### 2.1 文章在哪里

所有文章都是 `src/content/blog/` 目录下的 `.md`（或 `.mdx`）文件。

- **修改已有文章**：直接打开对应 `.md` 文件编辑，保存即生效
- **新建文章**：在该目录下新建一个 `.md` 文件

### 2.2 文章头部信息（frontmatter）

每个 `.md` 文件最顶部必须有一段 `---` 包裹的元信息，格式如下：

```yaml
---
title: "文章标题"              # 必填
description: "一句话摘要，用于 meta description 与社交卡片，建议 60–160 字符，别写成标题的复述"      # 必填，列表页/SEO 使用
pubDate: 2026-11-29           # 必填，发布日期
updatedDate: 2026-11-30       # 可选，更新日期
tags: ["astro", "教程"]        # 可选，标签
important: false              # 可选，是否上"精选"页
importantOrder: 0             # 可选，精选页排序，数字越小越靠前
heroImage: "https://img.danarnoux.com/posts/cover.webp"  # 可选，封面图
lang: cn                      # cn 或 en
group: "my-new-post"          # 中英配对组名（见 2.3）
draft: false                  # true 时文章隐藏，不发布
---
```

写完 frontmatter，下面就是正常 Markdown 正文。

### 2.3 中英配对规则（重要，构建会检查）

项目要求文章**成对发布**（一篇中文 + 一篇英文），命名约定：

```
my-post-topic-cn.md   ← 中文版
my-post-topic-en.md   ← 英文版
```

构建时会自动校验以下规则（`npm run build` 的 `check:content` 步骤）：

| 检查项 | 规则 |
|---|---|
| 标题/摘要 | `title`、`description` 不能为空 |
| 日期 | `pubDate` 必须是合法日期 |
| 语言后缀 | 文件名以 `-cn`/`-en` 结尾时，frontmatter 的 `lang` 必须一致 |
| 配对唯一 | 同一 `group` 下，同一种语言只能有一篇（重复会报错） |
| 草稿 | `draft` 只能是 `true`/`false` |

> 如果暂时只想发单语文章：文件名不带 `-cn`/`-en` 后缀也可以，但要在 frontmatter 写明 `lang: cn`，且 `group` 需要唯一。

### 2.4 文章里怎么用图片

**方式一（推荐）：R2 图床**（线上图片，构建不受影响）：

```markdown
![说明文字](https://img.danarnoux.com/posts/xxx.png)
```

图片先在本地整理好，用 `scripts/upload-images.ps1` 上传到 R2，再引用完整 URL。

**方式二：本地图片**：图片放到 `public/image/` 下，用 `/image/xxx.png` 引用：

```markdown
![说明文字](/image/my-folder/xxx.png)
```

⚠️ 构建的死链检查会验证本地图片真实存在——图片没放进去会直接构建失败，这是防止线上 404 的保护机制。

### 2.5 正文支持的特色语法

- **GitHub 风格提示块**（项目自定义实现，五种全支持）：

```markdown
> [!NOTE]
> 提示内容

> [!WARNING]
> 警告内容
```

- **代码块**：三个反引号包裹，自动语法高亮（亮/暗双主题自适应）

### 2.6 隐藏文章

不想让某篇文章出现在网站上：frontmatter 加 `draft: true`。草稿不会被构建进生产站（同样有检查兜底）。

---

## 3. 自定义组件与样式

### 3.1 先搞懂 .astro 文件的结构

每个 `.astro` 文件大致长这样，看懂这个骨架就会改了：

```astro
---
// ① 顶部脚本区（--- 之间）：import 其他组件、定义变量
import Xxx from './Xxx.astro';
const title = 'hello';
---

<!-- ② 中间是 HTML 模板：页面结构写在这里 -->
<div class="...">
  <p>{title}</p>       <!-- 花括号 {} 里放 ① 中定义的变量 -->
</div>

<style>
  /* ③ 组件私有样式（只影响本组件） */
</style>

<script>
  // ④ 浏览器端交互脚本
</script>
```

**改外观优先找 `class` 和 `<style>`；改文字直接改模板里的文本；改行为找 `<script>`。**

### 3.2 怎么找到"这个元素在哪个文件"

1. 浏览器打开目标页面，按 `F12` 打开开发者工具
2. 点左上角箭头图标（或按 `Ctrl+Shift+C`），点击页面上想改的元素
3. 复制该元素**独有的 class 名或文本内容**
4. 在编辑器里全局搜索（`Ctrl+Shift+F`）这段文本
5. 命中的 `.astro` 文件就是你要改的地方

### 3.3 组件速查表

| 组件文件 | 作用 | 常见修改场景 |
|---|---|---|
| `Header.astro` | 顶部导航栏、主题切换 | 改导航外观、按钮 |
| `Footer.astro` | 页脚版权信息 | 改版权文字 |
| `PostCard.astro` | 文章列表卡片 | 改列表封面/标题样式 |
| `Pagination.astro` | 分页条 | 改分页样式 |
| `TagBadges.astro` | 标签徽章 | 改标签颜色/大小 |
| `Toc.astro` / `TocSidebar.astro` / `TocDrawer.astro` | 文章目录三件套 | 改目录样式 |
| `Comment.astro` | 评论框（调后端 API） | 改评论区样式 |
| `LoginModal.astro` / `SettingsModal.astro` | 登录/设置弹窗 | 改弹窗内容与样式 |
| `MeteorShower.astro` | 流星雨背景动画 | 调流星密度/高度 |
| `GoldenSpiral.astro` | 金色螺旋背景 | 开关/改颜色 |
| `TerminalCard.astro` / `TerminalQuote.astro` | 终端风格语录卡片 | 改终端外观 |
| `BaseHead.astro` | `<head>` 元信息、字体、自定义光标注入 | 改 SEO、光标逻辑 |

### 3.4 常见修改实操

#### ① 改全局配色 / 字体 → `src/styles/global.css`

- 网站主色系用的是 Tailwind 的 `zinc` 灰阶 + 暗色模式（`dark:` 前缀类）
- 文件里有按功能分段的注释（光标 `.app-cursor`、进度条 `.reading-progress` 等），`Ctrl+F` 搜对应类名即可定位
- 想换字体：字体文件在 `public/fonts/`，加载入口在 `BaseHead.astro`

#### ② 调流星雨效果

找到页面里 `<MeteorShower ... />` 的调用处（首页 `index.astro`、About `about.astro` 等），改参数：

```astro
<MeteorShower density={0.5} heightVh={42} />
<!-- density：数值越大流星越密集；heightVh：动画区域高度（占屏幕百分比） -->
```

整行删除即可去掉该页流星雨。

#### ③ 自定义光标（截图里的那个圆点）

- 样式：`src/styles/global.css` 中搜索 `.app-cursor`（约 454 行起，含 `is-text`/`is-clickable` 等状态样式）
- 逻辑：`src/components/BaseHead.astro` 约 238 行附近，JS 动态创建光标元素
- 想彻底关闭：删除/注释 `BaseHead.astro` 中创建 `cursorEl` 的脚本段，同时删掉 `html` 上的 `has-custom-cursor` 类逻辑

#### ④ 阅读进度条

- 结构：`src/layouts/BlogPost.astro` 第 82-83 行
- 样式：`global.css` 搜索 `.reading-progress`

#### ⑤ 代码高亮主题 → `astro.config.mjs`

```js
shikiConfig: {
  themes: {
    light: 'github-light',   // 换成任意 Shiki 主题名，如 'one-dark-theme'
    dark: 'github-dark',
  },
},
```

### 3.5 改组件的安全原则

1. **一次只改一处**，保存后立刻看浏览器效果
2. 改坏了两步回退：`Ctrl+Z` 撤销，或用 Git（`git checkout -- 文件名` 还原单个文件）
3. 组件被多个页面复用（如 `PostCard`），改之前想清楚是不是只想改某一个页面——只想改单页的话，改页面文件本身而不是组件
4. 不要动 `reloadOnNavigate={true}`、`data-astro-reload` 这类标记（它们是刻意的性能/稳定性设计，见 README"工程决策"章节）

---

## 4. 验证与发布

### 4.1 本地验证清单

`npm run dev` 打开 `http://localhost:4321`，逐项检查：

- [ ] 首页、`/blog/`、`/tags/`、`/about/`、`/links/` 都能打开
- [ ] 修改的页面样式正常，明/暗主题各看一遍
- [ ] 新文章能打开，图片无 404（F12 → Network 面板）
- [ ] 手机宽度下也正常（F12 → 设备模拟，`Ctrl+Shift+M`）

### 4.2 发布前跑一次完整构建（门禁）

```bash
npm run build
```

这一条命令会依次执行：类型检查 → 内容校验 → 单元测试 → 静态构建 → sitemap 生成 → **全站死链检查**。任何一步失败都会中止并报错，按报错信息回到对应文件修复。

### 4.3 发布流程

1. `git add . && git commit -m "说明改动"` 
2. `git push` 推送到 GitHub
3. GitHub Actions 自动跑质量检查（`.github/workflows/quality.yml`）
4. Cloudflare Pages 检测到新提交后自动构建并发布到 **danarnoux.com**

即：**push 上去就自动上线**，不需要手动部署。

---

## 5. 常见问题排查

| 症状 | 原因 | 解决 |
|---|---|---|
| 改了文件但页面没变 | 开发服务器没启动 / 保存失败 | 确认 `npm run dev` 在运行、文件已保存（编辑器标题无小圆点） |
| 新文章不显示 | frontmatter 格式错误、或 `draft: true` | 对照 2.2 节检查 YAML 缩进和字段；YAML 对缩进敏感，用空格不用 Tab |
| 构建报 `duplicate group/language` | 两篇文章的 `group`+`lang` 组合重复 | 检查 2.3 节配对规则，给新文章换 `group` 或修正文件名后缀 |
| 构建报 `missing local resource` | Markdown 引用的本地图片不存在 | 把图片放进 `public/image/` 对应路径，或改用 R2 完整 URL |
| 页面样式突然全乱 | `class` 名拼错 / Tailwind 类写错 | `Ctrl+Z` 回退，对照其他页面同类写法 |
| 点击菜单 404 | `navLinks.ts` 里的 `href` 没有对应页面 | 补页面或删除该菜单项 |
| 评论/登录不可用 | 后端 Worker 未运行（前端只是调用方） | 检查配套仓库 DansBlogs_worker 的部署状态 |

---

*文档基于项目源码与 README 整理，文件行号以当前版本为准，后续迭代可能有偏移——找不到时优先使用全局搜索。*
