import blogConfig from './blog.config'
import packageJson from './package.json'
import { rewriteSafeLinksInBody } from './shared/utils/safe-link'

const pascalName = packageJson.name.replace(/(^|-)(\w)/g, (_, __, c: string) => c.toUpperCase())

export default defineNuxtConfig({
	app: {
		head: {
			htmlAttrs: { lang: blogConfig.language, 'data-theme': 'light' },
			bodyAttrs: { style: 'overflow: auto;' },
			meta: [
				{ name: 'author', content: blogConfig.author.name },
				{ name: 'color-scheme', content: 'light dark' },
				{ 'name': 'generator', 'content': `${pascalName} ${packageJson.version}` },
			],
			link: [
				{ rel: 'shortcut icon', href: '/img/avatar.avif' },
				// 第三方编译产物（主题源码目录没有对应源）：FA 字体库、swiper、APlayer
				{ rel: 'stylesheet', href: '/css/all.min.css', tagPriority: 2 },
				{ rel: 'stylesheet', href: '/css/swiper.min.css', tagPriority: 6 },
				{ rel: 'stylesheet', href: '/css/APlayer.min.css', tagPriority: 7 },
				// 原站注入的独立页面样式（staging 桥接，页面级加载）
				{ rel: 'stylesheet', href: '/link/css/klink.css', tagPriority: 9 },
			],
			// 原站兼容层脚本：主题启动脚本须在首帧绘制前同步执行（head），
			// 其余为原站行为脚本，等价于原站 body 末尾的 defer 加载顺序。
			script: [
				{ src: '/js/compat-head.js' },
				{ src: '/js/lib/zeptojs.min.js', tagPosition: 'bodyClose', defer: true },
				{ src: '/js/fonts/font_3612150_gkavascgf3n.js', tagPosition: 'bodyClose', defer: true },
				{ src: '/js/echarts.min.js', tagPosition: 'bodyClose', defer: true },
				{ src: '/js/utils.js', tagPosition: 'bodyClose', defer: true },
				{ src: '/js/main.js', tagPosition: 'bodyClose', defer: true },
				{ src: '/js/tw_cn.js', tagPosition: 'bodyClose' },
				{ src: '/js/search/local-search.js', tagPosition: 'bodyClose', defer: true },
				{ src: '/js/swiper-bundle.min.js', tagPosition: 'bodyClose', defer: true },
				{ src: '/js/fixed_card_widget.js', tagPosition: 'bodyClose', defer: true },
				{ src: '/js/lib/calendar.min.js', tagPosition: 'bodyClose', defer: true },
				{ src: '/js/lib/random.js', tagPosition: 'bodyClose', defer: true },
				{ src: '/js/waterfall.js', tagPosition: 'bodyClose', defer: true },
				{ src: '/js/lib/console.min.js', tagPosition: 'bodyClose', defer: true },
			],
			templateParams: { separator: '|' },
			titleTemplate: `%s %separator ${blogConfig.title}`,
		},
	},

	compatibilityDate: '2026-12-01',

	modules: ['@nuxt/content', '@nuxt/icon', '@vueuse/nuxt'],

	nitro: {
		publicAssets: [
			// 原站静态资源桥接（沙箱内不能写 chunkle/public，暂存于 hexo-qcqx 工作区）
			{ dir: 'd:/sxiaohe/sxiaohe/hexo-qcqx/_chunkle_staging', baseURL: '/' },
		],
	},

	components: [
		{ path: '~/components/partial', prefix: 'Z' },
		'~/components',
	],

	css: [
		// 主题样式：由 scripts/theme-to-scss.mjs 从 themes/sxiaohe/source/css 转换而来，
		// 内部按 base/highlight/layout/page/content/mode/post/... 分组，顺序与原站 head 注入一致
		'~/assets/scss/index.scss',
		// 原站 head 内联 style 块（diy_css 主体 + 字体 + 小补丁），必须最后加载
		'~/assets/css/injected.css',
	],

	content: {
		// Node 22.13+ 内置 node:sqlite，免装 better-sqlite3 原生模块
		experimental: { sqliteConnector: 'native' },
		highlight: {
			theme: {
				default: 'github-light',
				dark: 'github-dark',
			},
		},
	},

	typescript: {
		strict: true,
		typeCheck: false,
	},

	devtools: { enabled: true },

	// 原站 hexo-safego：文章正文外链统一改写为 /go.html 安全跳转页
	hooks: {
		'content:file:afterParse'(ctx: { content?: { body?: unknown } }) {
			rewriteSafeLinksInBody(ctx?.content?.body)
		},
	} as Record<string, (...args: any[]) => void>,
})
