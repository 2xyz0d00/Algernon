// One value for generated links, browser modules, and the legacy window API. 为生成的链接、浏览器模块与遗留 window API 提供同一个值。
export const API_BASE = (import.meta.env.PUBLIC_API_BASE || (import.meta.env.DEV ? 'http://localhost:8787' : 'https://api.danarnoux.com')).replace(/\/+$/, '');
export const TOKEN_KEY = 'blog_token';
