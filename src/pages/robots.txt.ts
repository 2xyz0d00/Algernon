import type { APIRoute } from 'astro';

/*
 * robots.txt is generated instead of served from /public so that the sitemap
 * URL always matches the domain this build is deployed to. A hardcoded host in
 * a static robots.txt silently points crawlers at whatever domain was written
 * there, which is exactly how a fork ends up advertising someone else's site.
 * 这里用动态生成代替 /public 下的静态文件，让 sitemap 地址永远跟随本次构建的域名。
 * 静态 robots.txt 里写死域名，会让爬虫被引到那个写死的站点——复刻模板时最容易踩的坑。
 *
 * /admin only exists to host the upstream author's dashboard and returns 403
 * on every API call here, so keep it out of the index.
 * /admin 只是原作者后台的空壳，本站所有接口都是 403，不让它进索引。
 */
export const GET: APIRoute = ({ site }) => {
	const siteBase = site ?? new URL('http://localhost:4321');
	const base = new URL(import.meta.env.BASE_URL, siteBase);
	const body = [
		'User-agent: *',
		'Allow: /',
		`Disallow: ${import.meta.env.BASE_URL}admin`,
		'',
		`Sitemap: ${new URL('sitemap-index.xml', base).href}`,
		'',
	].join('\n');

	return new Response(body, {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' },
	});
};
