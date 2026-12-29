/**
 * 主题 styl/css → SCSS 转换器
 *
 * 目标：把 themes/sxiaohe/source/css 的样式源码转成 Nuxt 可用的 SCSS，
 * 并按「共享层 / 组件层」重组。
 *
 * 关键点：
 * 1. 主题大量使用 @extend 共享工具类，逐文件编译会失败 —— 这里把
 *    `@extend .cardHover` 预处理成 `+cardHover()`，用 mixin 内联等价声明，
 *    视觉结果一致且每个文件可独立编译。
 * 2. 主题用 stylus 的 hexo-config() 取主题配置，这里通过 define 注入。
 * 3. 输出为 CSS（CSS 是 SCSS 的子集），因此产物可直接作为 .scss 使用。
 */
import fs from 'node:fs'
import path from 'node:path'
import nib from 'nib'
import stylus from 'stylus'
import { hexoConfig, stylusFilterDefines } from './theme-config.mjs'

const THEME = 'd:/sxiaohe/sxiaohe/hexo-qcqx/themes/sxiaohe/source/css'
const APP = 'd:/sxiaohe/sxiaohe/chunkle/app'
const SCSS_DIR = path.join(APP, 'assets/scss')
// 沙箱下 node 直写 app/assets/scss 会被拦截，可通过 SCSS_OUT 先落到临时目录再拷贝
const OUT_DIR = process.env.SCSS_OUT || SCSS_DIR
const GEN_DIR = path.join(SCSS_DIR, '_gen')

/** 媒体查询 mixin（来自 _global/function.styl） */
const MEDIA_MIXINS = `
maxWidth600()
  @media screen and (max-width: 600px)
    {block}

maxWidth768()
  @media screen and (max-width: 768px)
    {block}

minWidth768()
  @media screen and (min-width: 768px)
    {block}

maxWidth900()
  @media screen and (max-width: 900px)
    {block}

maxWidth1024()
  @media screen and (max-width: 1024px)
    {block}

minWidth900()
  @media screen and (min-width: 900px)
    {block}

minWidth901()
  @media screen and (min-width: 901px)
    {block}

minWidth2000()
  @media screen and (min-width: 2000px)
    {block}
`

/** 工具类 mixin（来自 _global/function.styl，供 @extend 内联使用） */
const UTIL_MIXINS = `
limit-one-line()
  overflow: hidden
  text-overflow: ellipsis
  white-space: nowrap

limit-more-line()
  display: -webkit-box
  overflow: hidden
  -webkit-box-orient: vertical

fontawesomeIcon()
  display: inline-block
  font-weight: 600
  font-family: 'Font Awesome 6 Free'
  text-rendering: auto
  -webkit-font-smoothing: antialiased

cardHover()
  border-radius: 8px
  background: var(--card-bg)
  box-shadow: var(--card-box-shadow)
  transition: all .3s

  &:hover
    box-shadow: var(--card-hover-box-shadow)

imgHover()
  width: 100%
  height: 100%
  transition: filter 375ms ease-in .2s, transform .6s
  object-fit: cover

  &:hover
    transform: scale(1.1)

postImgHover()
  &:hover
    img
      opacity: .8
      transform: scale(1.1)

  img
    position: absolute
    width: 100%
    height: 100%
    opacity: .4
    transition: all .6s, filter 375ms ease-in .2s
    object-fit: cover

list-beauty()
  list-style: none

  li
    position: relative
    padding: .12em .4em .12em 1.4em

    &:hover
      &:before
        border-color: var(--pseudo-hover)

    &:before
      position: absolute
      top: .67em
      left: 0
      width: w = .43em
      height: h = w
      border: .5 * w solid $light-blue
      border-radius: w
      background: transparent
      content: ''
      cursor: pointer
      transition: all .3s ease-out
`

/** 需要从 @extend 改写为 mixin 的工具类 */
const EXTENDABLE = [
	'limit-one-line',
	'limit-more-line',
	'fontawesomeIcon',
	'cardHover',
	'imgHover',
	'postImgHover',
	'list-beauty',
]

const VAR_SOURCE = fs.readFileSync(path.join(THEME, 'var.styl'), 'utf8')
// 原站 index.styl: if hexo-config('css_prefix') -> @import 'nib'，nib 的 styl 层才会补 -webkit-/-moz-/-ms-/-o- 前缀
const NIB_IMPORT = hexoConfig('css_prefix') ? '@import \'nib\'\n' : ''
const PRELUDE = `${NIB_IMPORT}${MEDIA_MIXINS}\n${UTIL_MIXINS}\n${VAR_SOURCE}\n`

const DEFINES = { 'hexo-config': hexoConfig, ...stylusFilterDefines() }

function rewriteExtends(source) {
	let out = source
	for (const name of EXTENDABLE) {
		out = out.replace(new RegExp(`@extend\\s+\\.${name}\\b`, 'g'), `${name}()`)
	}
	return out
}

function renderStyl(rel) {
	const abs = path.join(THEME, rel)
	const body = rewriteExtends(fs.readFileSync(abs, 'utf8'))
	let style = stylus(`${PRELUDE}${body}`, {
		paths: [THEME, path.dirname(abs)],
		'include css': true,
		filename: abs,
		compress: false,
	})
	for (const [k, v] of Object.entries(DEFINES)) style = style.define(k, v)
	// 原站 index.styl: if hexo-config('css_prefix') -> @import 'nib'（自动补 -webkit-/-moz-/-ms-/-o- 前缀）
	if (hexoConfig('css_prefix')) style = style.use(nib())
	return new Promise((resolve, reject) => {
		style.render((err, css) => (err ? reject(new Error(`${rel}: ${err.message}`)) : resolve(css)))
	})
}

/** 清掉主题里未定义 mixin 留下的裸调用（如 flink.styl 的 maxWidth1200()） */
function sanitize(css) {
	return `${css
		.replace(/^[A-Za-z_][\w-]*\(\)\s*$/gm, '')
		.replace(/[ \t]+$/gm, '')
		.replace(/\n{3,}/g, '\n\n')
		.trim()}\n`
}

/** 写文件：目标被外部句柄占用时 Windows 会抛 EPERM/EBUSY，重试并尝试先删后写 */
function writeWithRetry(file, content, tries = 12) {
	for (let i = 0; i < tries; i++) {
		try {
			fs.writeFileSync(file, content, 'utf8')
			return
		}
		catch (err) {
			if (i === tries - 1 || !['EPERM', 'EBUSY', 'EACCES'].includes(err.code))
				throw err
			try {
				fs.rmSync(file, { force: true })
			}
			catch {}
			const wait = Date.now() + 250
			while (Date.now() < wait) { /* 短暂自旋，避免引入异步 */ }
		}
	}
}

const cache = new Map()
async function chunk(rel) {
	if (cache.has(rel)) return cache.get(rel)
	const abs = path.join(THEME, rel)
	const raw = rel.endsWith('.css') ? fs.readFileSync(abs, 'utf8') : await renderStyl(rel)
	const out = sanitize(raw)
	cache.set(rel, out)
	return out
}

async function concat(sources, title) {
	const parts = []
	for (const rel of sources) parts.push(`/* ── ${rel} ── */\n${await chunk(rel)}`)
	return `// ${title}\n// 由 scripts/theme-to-scss.mjs 从主题源生成，请勿手改\n\n${parts.join('\n')}`
}

/** 供组件注入脚本复用：按源文件列表编译出 CSS 文本 */
export async function compileSources(sources) {
	const parts = []
	for (const rel of sources) parts.push(`/* ── ${rel} ── */\n${await chunk(rel)}`)
	return parts.join('\n')
}

// ── 共享层分组 ────────────────────────────────────────────────
const GLOBAL_GROUPS = {
	base: {
		title: '基础层：normalize + 全局变量/根节点 + 工具类 + 动画',
		sources: ['_third-party/normalize.min.css', '_global/index.styl', '_global/function.styl'],
	},
	highlight: {
		title: '代码高亮',
		sources: ['_highlight/highlight.styl'],
	},
	layout: {
		title: '布局辅助：第三方组件、加载动画、聊天',
		sources: ['_layout/third-party.styl', '_layout/loading.styl', '_layout/chat.styl'],
	},
	structural: {
		// 头部/侧栏/页脚骨架：被 _diy.scss 以同级选择器覆盖，
		// 必须留在全局层（scoped 会提升特异性，反向压过魔改层）
		title: '页面骨架：头部导航、侧栏、页脚',
		sources: ['_layout/head.styl', '_layout/aside.styl', '_layout/footer.styl'],
	},
	page: {
		title: '页面级：归档/分类/标签/友链/404/首页',
		sources: [
			'_page/common.styl',
			'_page/homepage.styl',
			'_page/archives.styl',
			'_page/categories.styl',
			'_page/tags.styl',
			'_page/flink.styl',
			'_page/404.styl',
			'_page/404_gaib.styl',
		],
	},
	content: {
		title: '文章正文标签插件（note/tabs/timeline/gallery/button/hide/label/hexo）',
		sources: [
			'_tags/note.styl',
			'_tags/tabs.styl',
			'_tags/timeline.styl',
			'_tags/gallery.styl',
			'_tags/button.styl',
			'_tags/hide.styl',
			'_tags/label.styl',
			'_tags/inlineImg.styl',
			'_tags/hexo.styl',
		],
	},
	mode: {
		title: '暗色 / 阅读模式',
		sources: ['_mode/darkmode.styl', '_mode/readmode.styl'],
	},
	post: {
		title: '文章页：正文、版权、打赏、相关推荐、评论',
		sources: [
			'_layout/post.styl',
			'_layout/reward.styl',
			'_layout/relatedposts.styl',
			'_layout/comments.styl',
			'_sxiaohe_page_style/post/cardMainBg.css',
			'_sxiaohe_page_style/post/infoMain.css',
		],
	},
	'page-diy': {
		title: '页面级魔改：随笔/装备/友链卡片/404',
		sources: [
			'_sxiaohe_page_style/404/ew.css',
			'_sxiaohe_page_style/equipment/icatMainEquipment.css',
			'_sxiaohe_page_style/essay/anzhiyuMainEssay.css',
			'_sxiaohe_page_style/essay/icatMainEssay.css',
			'_sxiaohe_page_style/link/linkMain.css',
			'_sxiaohe_page_style/link/linkMainCard.css',
			'_sxiaohe_page_styl/essay.styl',
			'_sxiaohe_page_styl/collect.styl',
		],
	},
	lib: {
		title: '独立组件样式：日历、投币、snackbar、滚动条、通用补丁',
		sources: [
			'calendar.css',
			'coin.css',
			'snackbar.css',
			'_gavin_diy_style/general.css',
			'_gavin_diy_style/scrollbar.css',
		],
	},
	search: {
		// 搜索框外壳与结果列表：结果项由 local-search.js 动态生成，
		// 拿不到 Vue 的 scoped 属性，因此保留在全局层
		title: '本地搜索：对话框外壳与结果列表',
		sources: ['_search/index.styl', '_search/local-search.styl'],
	},
	colors: {
		title: '配色方案（多套主题色变量）',
		sources: [
			'_sxiaohe_diy_color/anzhiyuMainColor.css',
			'_sxiaohe_diy_color/bwindMainColor.css',
			'_sxiaohe_diy_color/chuckleMainColor.css',
			'_sxiaohe_diy_color/heoMainColor.css',
			'_sxiaohe_diy_color/icatMainColor.css',
			'_sxiaohe_diy_color/ichikaMainColor.css',
			'_sxiaohe_diy_color/juneMainColor.css',
			'_sxiaohe_diy_color/moyanMainColor.css',
		],
	},
	diy: {
		// 等价原站 diy_css.styl：@import '_sxiaohe_diy_style/**/*.css' + '_sxiaohe_diy_styl/**/*'
		// 目录 glob 按路径字母序展开，这里保持同一顺序（同一选择器的后者覆盖前者）
		title: '魔改覆盖层（卡片/菜单/首页/分类/加载/页面横幅等全局补丁）',
		sources: [
			'_sxiaohe_diy_style/404_css/index.css',
			'_sxiaohe_diy_style/bber_css/anzhiyuMainBBer.css',
			'_sxiaohe_diy_style/category/list/ui.css',
			'_sxiaohe_diy_style/category/twopage.css',
			'_sxiaohe_diy_style/footer_css/footer.css',
			'_sxiaohe_diy_style/home/home_style.css',
			'_sxiaohe_diy_style/home/hometopMainQcqx.css',
			'_sxiaohe_diy_style/lib/full_pace.css',
			'_sxiaohe_diy_style/lib/iconfont.css',
			'_sxiaohe_diy_style/lib/loading_lib.css',
			'_sxiaohe_diy_style/loading/loading.css',
			'_sxiaohe_diy_style/loading/loading_img.css',
			'_sxiaohe_diy_style/menu/nav_menu.css',
			'_sxiaohe_diy_style/menu/other_menu.css',
			'_sxiaohe_diy_style/music_model/contact-info.css',
			'_sxiaohe_diy_style/page_banner/icatMainBanner.css',
			'_sxiaohe_diy_style/style/comment.css',
			'_sxiaohe_diy_style/style/important.css',
			'_sxiaohe_diy_style/style/index.css',
			'_sxiaohe_diy_style/style/model.css',
			'_sxiaohe_diy_style/style/tool.css',
			'_sxiaohe_diy_style/widget/recommendMainPostCard.css',
			'_sxiaohe_diy_style/widget/tocMainCard.css',
			'_sxiaohe_diy_style/widget/tujianMainCard.css',
			'_sxiaohe_diy_style/widget/weibo.css',
			'_sxiaohe_diy_styl/_layout/category-bar.styl',
			'_sxiaohe_diy_styl/_layout/fixed_card_widget.styl',
			'_sxiaohe_diy_styl/_layout/loading.styl',
			'_sxiaohe_diy_styl/_tags/links.styl',
			'_sxiaohe_diy_styl/_widget/card_friend_link.styl',
		],
	},
	about: {
		title: '关于页',
		sources: [
			'about/about.css',
			'about/careers.css',
			'about/genshinimpact.css',
			'about/hello-about.css',
			'about/site.css',
			'about/skills.css',
		],
	},
}

/** 加载顺序（等价原站 head 注入顺序） */
const LOAD_ORDER = [
	'base',
	'highlight',
	'layout',
	'structural',
	'page',
	'content',
	'mode',
	'post',
	'page-diy',
	'lib',
	'search',
	'colors',
	'diy',
	'about',
]

async function main() {
	fs.mkdirSync(OUT_DIR, { recursive: true })
	fs.mkdirSync(GEN_DIR, { recursive: true })

	const report = []
	for (const [key, group] of Object.entries(GLOBAL_GROUPS)) {
		const css = await concat(group.sources, group.title)
		const file = path.join(OUT_DIR, `_${key}.scss`)
		writeWithRetry(file, css)
		report.push({ key, file: `_${key}.scss`, kb: +(css.length / 1024).toFixed(1), sources: group.sources.length })
	}

	const index = `// 全站样式入口：由 scripts/theme-to-scss.mjs 生成\n// 顺序与原站 head 注入顺序一致，勿随意调整\n\n${LOAD_ORDER.map(k => `@use './${k}';`).join('\n')}\n`
	writeWithRetry(path.join(OUT_DIR, 'index.scss'), index)

	console.log('SCSS 生成完成：')
	for (const r of report) console.log(`  ${r.file.padEnd(20)} ${String(r.kb).padStart(8)} KB  (${r.sources} 个源文件)`)
	console.log(`  index.scss           ${LOAD_ORDER.length} 个分组`)
}

const isMain = process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('theme-to-scss.mjs')
if (isMain) {
	main().catch((err) => {
		console.error('转换失败:', err.message)
		process.exit(1)
	})
}
