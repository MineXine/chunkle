import blogConfig from '~~/blog.config'

export interface NavItem {
	/** 路由或外部链接；有 children 时为组标题，可不填 */
	to?: string
	label: string
	/** 原站图标 class（FontAwesome / anzhiyu iconfont） */
	icon?: string
	/** 外部链接（新窗口 + nofollow） */
	external?: boolean
	children?: NavItem[]
}

/** 运行期可变配置：导航、页脚、组件开关、分页条数 */
export default defineAppConfig({
	title: blogConfig.title,
	description: blogConfig.description,

	/** 顶部导航：与原站 #nav menus_items 完全一致的三组结构 */
	nav: [
		{
			label: ' 文章',
			children: [
				{ to: '/archives/', label: ' 归档', icon: 'fa-fw anzhiyufont anzhiyu-icon-book' },
				{ to: '/categories', label: ' 分类', icon: 'fa-fw anzhiyufont anzhiyu-icon-shapes' },
				{ to: '/tags', label: ' 标签', icon: 'fa-fw anzhiyufont anzhiyu-icon-tags' },
			],
		},
		{
			label: ' 社交',
			children: [
				{ to: '/moment/', label: ' 朋友圈', icon: 'fa-fw anzhiyufont anzhiyu-icon-artstation' },
				{ to: '/link/', label: ' 友人帐', icon: 'fa-fw anzhiyufont anzhiyu-icon-link' },
				{ to: '/essay/', label: ' 即刻短文', icon: 'fa-fw anzhiyufont anzhiyu-icon-lightbulb' },
			],
		},
		{
			label: ' 关于',
			children: [
				{ to: '/about/', label: ' 关于本站', icon: 'fa-fw anzhiyufont anzhiyu-icon-paper-plane' },
				{ to: '/equipment/', label: ' 我的装备', icon: 'fa-fw anzhiyufont anzhiyu-icon-dice-d20' },
				{ to: 'https://www.travellings.cn/go.html', label: ' 开往', icon: 'fa-fw fa-fw fa-solid fa-subway', external: true },
			],
		},
	] as NavItem[],

	/** 左上角 back-home-button 悬浮菜单 */
	backMenu: [
		{
			title: '网页',
			items: [
				{ to: '/', label: '博客', icon: '/img/avatar.avif' },
			],
		},
		{
			title: '项目',
			items: [
				{ to: 'https://cloud.sxiaohe.top/', label: '晓河云盘', icon: '/img/avatar.avif', external: true },
				{ to: 'https://jsd.sxiaohe.top/', label: 'jsd镜像网站', icon: '/img/avatar.avif', external: true },
			],
		},
	] as { title: string, items: NavItem[] }[],

	footer: {
		startYear: 2022,
		/** 建站计时起始（页脚 timeDate/times 文案） */
		established: blogConfig.timeEstablished,
		/** 头像两侧图标组（原站 #footer_icon） */
		iconGroups: [
			[
				{ to: 'http://foreverblog.cn/go.html', label: '虫洞-随机访问十年之约成员博客', icon: 'fa-circle-notch fa-fw fa-solid', external: true },
				{ to: 'https://www.travellings.cn/go.html', label: '开往-随机跳转到另一个加入开往的网页', icon: 'fa-fw fa-solid fa-subway', external: true },
				{ to: '/link/', label: '友链', icon: 'fa-fw fa-link fa-solid' },
				{ to: '/messageboard/', label: '留言', icon: 'fa-comment fa-fw fa-regular' },
			],
			[
				{ to: '/', label: '我的主页', icon: 'fa-compass fa-fw fa-solid', external: true },
				{ to: 'https://res.abeim.cn/api/qq/?qq=3227988255', label: '联系QQ', icon: 'fa-brands fa-fw fa-qq', external: true },
				{ to: 'https://github.com/661111', label: '我的Github主页', icon: 'fa-brands fa-fw fa-github', external: true },
				{ to: `mailto:${blogConfig.author.email}`, label: '邮件联系', icon: 'fa-envelope fa-fw fa-solid', external: true },
			],
		] as NavItem[][],
		/** 自定义文案行，逐行渲染 */
		lines: [
			'『Another branch will grow and flourish in the future』',
		],
	},

	/** 文章流每页条数 */
	perPage: 10,

	/** 右栏 widget 装配顺序，按名引用 Widget* 组件 */
	aside: ['author', 'recent', 'archives', 'tags', 'webinfo'] as Array<
		'author' | 'recent' | 'archives' | 'tags' | 'webinfo'
	>,
})
