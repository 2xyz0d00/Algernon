export type FriendLink = {
	name: string;
	url: string;
	kind: 'github' | 'bilibili' | 'project';
	github?: string;
	bilibili?: string;
	type?: 'github' | 'bilibili';
	avatar?: string;
	description?: string;
	tags?: string[];
	status?: 'active' | 'inactive';
};

export const links: FriendLink[] = [
	{
		name: 'DanArnoux',
		kind: 'github',
		github: 'Dancncn',
		url: 'https://github.com/Dancncn',
		bilibili: 'https://space.bilibili.com/435440676',
		description:
			'Intern at a research institute working on firmware reverse engineering, sharing research notes and practical engineering workflows.',
		tags: ['Firmware', 'Reverse Engineering', 'Research'],
		status: 'active',
	},
	{
		name: 'Demiurge',
		kind: 'project',
		url: 'https://github.com/Dancncn/Demiurge',
		description:
			'An open-source desktop agent engine connecting character packs, local projects, tools, memory, and LLMs, with permission controls for actions.',
		tags: ['AI Agents', 'Desktop', 'Open Source'],
		status: 'active',
	},
	{
		name: 'CreatInf',
		kind: 'project',
		url: 'https://creatinf.com/',
		description: 'AI-assisted creative engineering tools and practical workflows.',
		tags: ['Project', 'AI', 'Tools'],
		status: 'active',
	},
	{
		name: 'Lumera',
		kind: 'project',
		url: 'https://lumera.danarnoux.com/',
		avatar: 'image/lumera-logo.svg',
		description: 'An online multiplayer card game built around bluffing and call-the-liar challenge mechanics.',
		tags: ['Game', 'Multiplayer', 'Cards'],
		status: 'active',
	},
	{
		name: 'Babel',
		kind: 'project',
		url: 'https://github.com/Dancncn/babel-window-translator',
		avatar: 'image/babel-icon.png',
		description:
			'A frameless, always-on-top translation sidebar for Windows — translate what you type, copy, or see on screen, without leaving your chat window.',
		tags: ['Windows', 'Translation', 'Desktop'],
		status: 'active',
	},
	{
		name: 'fumigo',
		kind: 'project',
		url: 'https://fumigo.cn/',
		avatar: '/image/bili/fumigo.jpg',
		description: 'A Japanese learning website that applies AI to personalize the learning experience.',
		tags: ['Japanese', 'AI', 'Personalization'],
		status: 'active',
	},
];
