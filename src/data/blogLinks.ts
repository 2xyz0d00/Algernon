export type BlogArticleLink = {
	title: string;
	url: string;
	source: string;
	avatar?: string;
	description?: string;
	tags?: string[];
};

export const blogLinks: BlogArticleLink[] = [
	{
		title: '如何上手编程：工具、Git 与工程思维',
		url: 'https://danarnoux.com/blog/how-to-get-started-with-programming-cn/',
		source: "Dan's Blog",
		avatar: 'https://img.danarnoux.com/misc/DanArnoux.webp',
		description: '从开发环境搭建到版本控制，再到语言选择与工程思维，本指南为初学者提供一条完整而清晰的入门路径。',
		tags: ['编程入门', 'Git', '工程思维'],
	},
	{
		title: '编程术语',
		url: 'https://novafliex.github.io/programming-terms/',
		source: 'Fliex',
		avatar: '/image/fliex.jpg',
		description:
			'编程术语知识总览：按网络、HTTP、身份认证、数据库与并发组织 8 个 Day、40 个术语，提供独立短篇、学习路径与复习入口。',
		tags: ['编程术语', '网络', '数据库'],
	},
	{
		title: 'Markdown 教程',
		url: 'https://www.runoob.com/markdown/md-tutorial.html',
		source: '菜鸟教程',
		avatar: '/image/runoob.png',
		description: 'Markdown 轻量级标记语言入门教程：标题、列表、引用、代码、表格、数学公式与图表绘制等常用语法。',
		tags: ['Markdown', '教程', '文档写作'],
	},
	{
		title: '大模型入门 · 从看懂 SPOTLITE 的视频开始',
		url: 'https://llm-learning.pages.dev/#/',
		source: 'SPOTLITE',
		description: '把 SPOTLITE 本地大模型推理视频里的概念从零讲懂：Transformer、KV 缓存、量化、推理引擎与显卡选型。',
		tags: ['大模型', '推理', '入门'],
	},
	{
		title: 'CS自学指南',
		url: 'https://csdiy.wiki/#cs61a',
		source: 'PKUFlyingPig',
		avatar: '/image/csdiy.png',
		description: '一本开源的计算机自学指南：必学工具、经典书籍推荐、数学与编程基础，以及国内外高质量 CS 课程汇总。',
		tags: ['计算机科学', '自学', '课程'],
	},
];
