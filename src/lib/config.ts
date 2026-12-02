// One value for generated links, browser modules, and the legacy window API. 为生成的链接、浏览器模块与遗留 window API 提供同一个值。
/*
 * Base URL of the backend that serves comments, view counts and accounts.
 * Empty by default: this deployment has no backend of its own. Set
 * PUBLIC_API_BASE (e.g. https://api.example.com) to point at your own service.
 * 评论、浏览量、账号所依赖的后端地址。默认为空，表示本部署没有自己的后端；
 * 需要时通过 PUBLIC_API_BASE 环境变量指向自己的服务即可。
 */
export const API_BASE = (import.meta.env.PUBLIC_API_BASE ?? '').replace(/\/+$/, '');
export const TOKEN_KEY = 'blog_token';
