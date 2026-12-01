/**
 * IndexNow Notifier
 *
 * Notifies Bing about updated URLs.
 * Designed for Cloudflare Pages automatic deployment.
 *
 * Usage:
 *   npm run indexnow:sitemap   # Notify all URLs from sitemap
 *   npm run indexnow -- https://danarnoux.com/blog/new-post/  # Notify single URL
 *
 * Required env vars (set in Cloudflare Pages):
 *   INDEXNOW_KEY    - Your IndexNow key
 *   INDEXNOW_HOST   - Your domain (optional, defaults to danarnoux.com)
 * IndexNow 通知器：向 Bing 通知已更新的 URL，为 Cloudflare Pages 自动部署设计。用法：npm run indexnow:sitemap 通知 sitemap 中的全部 URL；npm run indexnow -- <url> 通知单个 URL。所需环境变量（在 Cloudflare Pages 中设置）：INDEXNOW_KEY 为你的 IndexNow 密钥；INDEXNOW_HOST 为你的域名（可选，默认 danarnoux.com）。
 */


// IndexNow config from environment variables 从环境变量读取 IndexNow 配置
const KEY = process.env.INDEXNOW_KEY;
const HOST = process.env.INDEXNOW_HOST || 'danarnoux.com';

// Bing IndexNow endpoint Bing IndexNow 接口地址
const BING_URL = 'https://www.bing.com/indexnow';

/**
 * Get key from environment variable
 * 从环境变量获取密钥
 */
function getKey() {
	if (!KEY) {
		console.error('❌ INDEXNOW_KEY environment variable is not set');
		console.error('');
		console.error('To run locally:');
		console.error('  INDEXNOW_KEY=your-key node scripts/indexnow.mjs sitemap');
		console.error('');
		console.error('In Cloudflare Pages, add this in Settings > Variables and Secrets:');
		console.error('  INDEXNOW_KEY = your-indexnow-key');
		process.exit(1);
	}
	return KEY;
}

/**
 * Fetch URLs from sitemap - handles both sitemapindex and urlset formats
 * 从 sitemap 抓取 URL，兼容 sitemapindex 与 urlset 两种格式
 */
async function fetchUrlsFromSitemap(sitemapUrl) {
	const urls = [];

	async function fetchSitemap(url) {
		try {
			const response = await fetch(url);
			if (!response.ok) {
				console.log(`⚠️  Failed to fetch ${url}: ${response.status}`);
				return;
			}
			const xml = await response.text();

			// Check if it's a sitemapindex (contains <sitemapindex>) 判断是否为 sitemapindex（包含 <sitemapindex>）
			if (xml.includes('<sitemapindex')) {
				// It's an index file - recursively fetch each sitemap 是索引文件，递归抓取其中的每个 sitemap
				const sitemapMatches = xml.match(/<loc>([^<]+)<\/loc>/g);
				if (sitemapMatches) {
					for (const match of sitemapMatches) {
						const subUrl = match.replace(/<\/?loc>/g, '');
						await fetchSitemap(subUrl);
					}
				}
			} else {
				// It's a urlset - extract URLs 是 urlset，直接提取其中的 URL
				const urlMatches = xml.match(/<loc>([^<]+)<\/loc>/g);
				if (urlMatches) {
					for (const match of urlMatches) {
						const url = match.replace(/<\/?loc>/g, '');
						urls.push(url);
					}
				}
			}
		} catch (error) {
			console.log(`⚠️  Error fetching ${url}: ${error.message}`);
		}
	}

	await fetchSitemap(sitemapUrl);
	return urls;
}

/**
 * Send IndexNow notification
 * 发送 IndexNow 通知
 */
async function notifyIndexNow(urls, key) {
	const payload = {
		host: HOST,
		key: key,
		urlList: urls,
	};

	const payloadStr = JSON.stringify(payload);

	console.log(`📤 Notifying Bing about ${urls.length} URL(s)...`);

	try {
		const response = await fetch(BING_URL, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: payloadStr,
		});

		if (response.ok || response.status === 202) {
			console.log('✅ Bing notified successfully!');
			console.log(`   Status: ${response.status}`);
		} else {
			const errorText = await response.text();
			console.log(`⚠️  Bing response: ${response.status}`);
			console.log(`   ${errorText}`);
		}
	} catch (error) {
		console.error(`❌ Failed to notify Bing: ${error.message}`);
	}
}

/**
 * Main
 * 主流程
 */
async function main() {
	// Get key - from env or file 获取密钥（来自环境变量或文件）
	const key = getKey();
	const source = KEY ? 'environment' : 'file';
	console.log(`✅ Key loaded from ${source}`);

	const args = process.argv.slice(2);

	if (args.length === 0) {
		console.log('Usage: node scripts/indexnow.mjs <url1> <url2> ...');
		console.log('   or: node scripts/indexnow.mjs sitemap');
		console.log('   or: node scripts/indexnow.mjs https://danarnoux.com/blog/new-post/');
		process.exit(0);
	}

	let urls = [];

	if (args[0] === 'sitemap') {
		// Fetch from sitemap 从 sitemap 获取
		console.log('📥 Fetching URLs from sitemap...');
		urls = await fetchUrlsFromSitemap(`https://danarnoux.com/sitemap.xml`);
		console.log(`   Found ${urls.length} URLs`);
	} else {
		// Use provided URLs 使用传入的 URL
		urls = args.map((url) => {
			// Ensure URL has protocol 确保 URL 带有协议头
			return url.startsWith('http') ? url : `https://danarnoux.com${url.startsWith('/') ? '' : '/'}${url}`;
		});
	}

	if (urls.length === 0) {
		console.log('❌ No URLs to notify');
		process.exit(1);
	}

	await notifyIndexNow(urls, key);
}

main();
