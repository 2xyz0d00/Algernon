import type { CollectionEntry } from 'astro:content';
import { getPostLang } from './postAnalytics';

export function getRelatedPosts(
	currentPost: CollectionEntry<'blog'>,
	allPosts: CollectionEntry<'blog'>[],
	limit: number = 4
): CollectionEntry<'blog'>[] {
	const currentTags = new Set(currentPost.data.tags ?? []);
	const currentLang = getPostLang(currentPost);

	// Filter: same language, not current post, has at least 1 shared tag 过滤条件：同语言、非当前文章、至少共享 1 个标签
	const candidates = allPosts
		.filter((post) => {
			// Exclude current post 排除当前文章
			if (post.id === currentPost.id) return false;

			// Same language check 同语言校验
			const postLang = getPostLang(post);
			if (postLang !== currentLang) return false;

			// Must have at least 1 shared tag 至少要命中 1 个共享标签
			const postTags = new Set(post.data.tags ?? []);
			const sharedTags = [...currentTags].filter((tag) => postTags.has(tag));
			return sharedTags.length > 0;
		})
		.map((post) => {
			const postTags = new Set(post.data.tags ?? []);
			const sharedTags = [...currentTags].filter((tag) => postTags.has(tag));
			return {
				post,
				score: sharedTags.length,
			};
		})
		.sort((a, b) => b.score - a.score);

	// If we have related posts, return top N 有相关文章时返回前 N 篇
	if (candidates.length > 0) {
		return candidates.slice(0, limit).map((c) => c.post);
	}

	// Fallback: latest posts (same language, excluding current) 兜底：返回最新文章（同语言，排除当前文章）
	const sorted = allPosts
		.filter((post) => {
			if (post.id === currentPost.id) return false;
			return getPostLang(post) === currentLang;
		})
		.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());

	return sorted.slice(0, limit);
}
