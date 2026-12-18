// @ts-check

/*
 * Astro runtime configuration:
 * Cloudflare Pages serves the canonical site from the root path in every build.
 * Astro 运行时配置：Cloudflare Pages 每次构建都从根路径提供正式站点。
 */
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

/*
 * Minimal GitHub-style alert parser for markdown blockquotes.
 * Supports:
 * > [!NOTE]
 * > [!TIP]
 * > [!IMPORTANT]
 * > [!WARNING]
 * > [!CAUTION]
 * 极简的 GitHub 风格提示框解析器，用于 markdown 引用块；支持 NOTE / TIP / IMPORTANT / WARNING / CAUTION 五种类型。
 */
function remarkGitHubAlertFallback() {
	const ALERT_TYPES = new Set(['note', 'tip', 'important', 'warning', 'caution']);

	/** @param {import('mdast').Root} tree */
	return (tree) => {
		/** @param {import('mdast').Nodes} node */
		const visit = (node) => {
			if (!node || typeof node !== 'object') return;

			if (node.type === 'blockquote' && Array.isArray(node.children) && node.children.length > 0) {
				const first = node.children[0];
				if (first?.type === 'paragraph' && Array.isArray(first.children) && first.children.length > 0) {
					const firstChild = first.children[0];
					if (firstChild?.type === 'text') {
						const match = firstChild.value.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i);
						if (match) {
							const rawType = match[1].toLowerCase();
							if (ALERT_TYPES.has(rawType)) {
								firstChild.value = firstChild.value.replace(match[0], '');
								if (!firstChild.value.length) {
									first.children.shift();
								}

								node.data = Object.assign(node.data ?? {}, {
									hName: 'blockquote',
									hProperties: { className: ['markdown-alert', `markdown-alert-${rawType}`] },
								});

								/** @type {import('mdast').Paragraph} */
								const titleNode = {
									type: 'paragraph',
									data: {
										hName: 'p',
										hProperties: { className: ['markdown-alert-title'] },
									},
									children: [{ type: 'text', value: rawType }],
								};

								if (first.children.length === 0) {
									node.children.shift();
								}

								node.children.unshift(titleNode);
							}
						}
					}
				}
			}

			if ('children' in node && Array.isArray(node.children)) {
				for (const child of node.children) visit(child);
			}
		};

		visit(tree);
	};
}

/*
 * Deployment base path. Cloudflare serves from the root, while GitHub Pages
 * project sites live at /<repo>/. Accept "/", "/repo", "repo" and normalize to a
 * leading and trailing slash. 部署基础路径：默认根路径，GitHub Pages 项目站可传 /仓库名/。
 */
const rawBase = (process.env.BASE_PATH?.trim() || '/').replace(/^\/+|\/+$/g, '');
// Astro appends the trailing slash to BASE_URL itself; keep config base without one.
const runtimeBase = rawBase ? `/${rawBase}` : '/';

/*
 * Canonical origin for the whole site. Every absolute URL depends on it:
 * <link rel="canonical">, og:url, hreflang pairs, JSON-LD, sitemap.xml and the
 * RSS feeds. Pointing it at the wrong host makes search engines treat this
 * deployment as a duplicate of that host, so it must follow the real domain.
 * 全站绝对地址的来源：canonical、og:url、hreflang、JSON-LD、sitemap 与 RSS 都依赖它。
 * 指错域名会让搜索引擎把本站当成那个域名的重复内容，因此必须跟随真实域名。
 *
 * Resolution order / 取值优先级：
 *   1. SITE_URL  — explicit override, set it in Netlify env vars to pin a domain
 *   2. URL       — injected automatically by Netlify as the site's primary URL
 *   3. fallback  — local development / any other host
 * 切换域名：优先改 Netlify 环境变量 SITE_URL；不设则自动用 Netlify 的 URL。
 */
const runtimeSite = (
	process.env.SITE_URL?.trim() ||
	process.env.URL?.trim() ||
	'http://localhost:4321'
).replace(/\/+$/, '');

/*
 * Rewrites markdown `<img src="/image/...">` to include the active base path.
 * This prevents broken images when the same markdown is built for different hosts.
 * 把 markdown 中的 <img src="/image/..."> 改写为带上当前 base 路径，避免同一份 markdown 在不同主机上构建时图片失效。
 */
/** @param {string} basePath */
function rehypePrefixPublicImageBase(basePath) {
	return () => {
		/** @param {import('hast').Root} tree */
		return (tree) => {
			/** @param {import('hast').Nodes} node */
			const walk = (node) => {
				if (!node || typeof node !== 'object') return;

				if (
					node.type === 'element' &&
					node.tagName === 'img' &&
					node.properties &&
					typeof node.properties.src === 'string'
				) {
					const src = node.properties.src;
					if (src.startsWith('/image/')) {
						node.properties.src = `${basePath}${src.slice(1)}`;
					}
				}

				if ('children' in node && Array.isArray(node.children)) {
					for (const child of node.children) walk(child);
				}
			};

			walk(tree);
		};
	};
}

// https://astro.build/config
export default defineConfig({
	site: runtimeSite,
	base: runtimeBase,
	trailingSlash: 'always',
	output: 'static',
	compressHTML: true,
	integrations: [
		mdx(),
		sitemap({
			filter: (page) => {
				const siteBase = `${runtimeSite}${runtimeBase === '/' ? '/' : `${runtimeBase}/`}`;
				const relative = page.startsWith(siteBase) ? page.slice(siteBase.length) : page;
				if (relative === 'admin/' || relative === 'important/') return false;
				return !/^blog\/page\/\d+\/$/.test(relative);
			},
		}),
	],
	markdown: {
		processor: unified({
			remarkPlugins: [remarkGitHubAlertFallback],
			rehypePlugins: [rehypePrefixPublicImageBase(runtimeBase)],
		}),
		syntaxHighlight: 'shiki',
		shikiConfig: {
			themes: {
				light: 'github-light',
				dark: 'github-dark',
			},
			wrap: false,
		},
	},
	vite: {
		plugins: [tailwindcss()],
	},
});
