import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const blog = defineCollection({
	// Load Markdown and MDX files in the `src/content/blog/` directory. 加载 src/content/blog/ 目录下的 Markdown 与 MDX 文件。
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
	// Type-check frontmatter using a schema 用 schema 对 frontmatter 做类型校验
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			// Transform string to Date object 把字符串转换为 Date 对象
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			tags: z.array(z.string()).optional(),
			important: z.boolean().default(false),
			importantOrder: z.number().int().default(0),
			heroImage: image().optional(),
			// Language and grouping for bilingual posts 双语文章的语言与分组字段
			lang: z.enum(['cn', 'en']).optional(),
			group: z.string().optional(),
			author: z.string().optional(),
			category: z.string().optional(),
			slug: z.string().optional(),
			draft: z.boolean().default(false),
			// For Typora image path compatibility 兼容 Typora 的图片路径写法
			'typora-root-url': z.string().optional(),
		}),
});

export const collections = { blog };
