/** 构建期 + 启动期读取的站点身份配置，被 nuxt.config 与 app.config 共同引用。 */
const basicConfig = {
	title: '莫言小筑',
	subtitle: '博客',
	description: '探索设计前沿，深度解析从 UI 设计的视觉美学，到交互设计的用户体验塑造，涵盖开发全流程。这份文档为您全方位呈现设计驱动开发的奥秘，助您掌握打造卓越产品的关键，解锁创新设计与高效开发的融合密码。',
	author: {
		name: '天秀莫海',
		avatar: '/image/avatar.avif',
		email: '3227988255@qq.com',
		homepage: 'https://www.myxz.top',
	},
	copyright: {
		abbr: 'CC BY-NC-SA 4.0',
		name: '署名-非商业性使用-相同方式共享 4.0 国际',
		url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans',
	},
	language: 'zh-CN',
	timeZone: 'Asia/Shanghai',
	/** 建站起始日（页脚计时用，原站 03/10/2022） */
	timeEstablished: '2022-03-10',
	url: 'https://www.myxz.top',
	defaultCategory: '未分类',
}

/** nuxt.config 与 app.config 共用的配置；启动后可变配置位于 app/app.config.ts */
const blogConfig = {
	...basicConfig,

	aside: {
		/** 作者卡描述（原站 theme.aside.card_author.description） */
		authorDescription: '随风飘起 如同浮云',
		/** 公告卡内容，允许 <br> 换行（构建期常量，与原站 card_announcement 等价） */
		announcement: '欢迎来到『苏晓河DawnRiver』的小站<br>(￣▽￣)～■干杯□～(￣▽￣)<br>如果有什么加载不出来或者其它滴小bug,「刷新网页/Ctrl+F5」应该、也许能解决',
		/** Follow Me 按钮 */
		button: { text: 'Follow Me', icon: 'tabler:brand-github', link: 'https://github.com/661111' },
		/** 社交图标行 */
		socials: [
			{ name: 'Github', icon: 'tabler:brand-github', link: 'https://github.com/612901' },
			{ name: 'Email', icon: 'tabler:mail', link: `mailto:${basicConfig.author.email}` },
		],
		/** 最新文章卡片条数 */
		recentPostLimit: 5,
		/** 标签云上限 */
		tagLimit: 40,
	},

	/** 首页即刻短文轮播（原站 bbtalk 数据，静态展示，原站 swiper 初始化脚本为 CDN 已失效） */
	bber: {
		href: '/essay',
		slides: [
			'买到 myxz.top 域名，而且还是个白金域名，太棒了。',
			'最近长牙包了，没办法完善一些东西',
			'目前基本上已经完成了仿照轻笑的博客样式 [图片]',
			'有新电脑，基本上已经不太想用动态博客，所以最近准备从动态博客迁移到静态博客',
		],
	},

	/** 首页顶部卡组：分类快捷按钮 + 随机文章（原站 #homeTopGroup） */
	homeTop: {
		randomUrl: '/random.json',
		randomCount: 6,
		categories: [
			{ text: '归档', href: '/archives/', icon: 'anzhiyufont anzhiyu-icon-book', gradient: 'linear-gradient(to right,#00868Bdb,#3fc1c9db)' },
			{ text: '2025', href: '/archives/2025/', icon: 'anzhiyufont anzhiyu-icon-dove', gradient: 'linear-gradient(to right, #0A5ABEdb, #2fcbffdb)' },
		],
	},

	article: {
		/** 分类元信息，键为分类名；未登记的分类回退到 defaultCategory 的样式 */
		categories: {
			[basicConfig.defaultCategory]: { icon: 'tabler:folder' },
			网页: { icon: 'tabler:world', color: '#49B1F5' },
			前端: { icon: 'tabler:brand-javascript', color: '#FF7242' },
			工具: { icon: 'tabler:tool', color: '#00c4b6' },
			折腾: { icon: 'tabler:flask', color: '#F47466' },
		},
	},
}

export default blogConfig

export type BlogConfig = typeof blogConfig
