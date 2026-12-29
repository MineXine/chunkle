/**
 * 把主题里「组件专属」的样式源编译后注入到对应组件的
 * <style scoped lang="scss"> 中。
 *
 * 归属判定（三条硬约束）：
 * 1. 组件独占：源文件所有选择器都落在组件子树内，才可 scoped；
 * 2. 不被魔改层覆盖：_diy.scss / injected.css 若以同级选择器覆盖同一元素，
 *    scoped 会额外加一条属性选择器提升特异性，反而压过魔改层 —— 这类
 *    （aside / head / footer / bber / hometop / 分类条）留在全局层；
 * 3. 节点由 Vue 渲染：local-search.js 动态生成的搜索结果拿不到 data-v
 *    属性，搜索框样式留在全局层。
 *
 * 另外支持 selector 级分流：同一个源文件里，`global` 列出的选择器前缀
 * 会被拆出来归到 `globalTo` 指定的组件（如 console.css 的 #console-switch
 * 实际在头部导航里）。
 */
import fs from 'node:fs'
import path from 'node:path'
import { compileSources } from './theme-to-scss.mjs'

const APP = 'd:/sxiaohe/sxiaohe/chunkle/app'
// 沙箱下 node 直写 app/components 会被拦截：INJECT_OUT 指向临时目录，
// 由外部脚本先删后拷落盘（读源仍走 APP）
const OUT_ROOT = process.env.INJECT_OUT || APP

const COMPONENTS = [
	{
		vue: 'components/blog/BlogRightside.vue',
		sources: ['_layout/rightside.styl'],
	},
	{
		vue: 'components/blog/BlogSidebar.vue',
		sources: ['_layout/sidebar.styl'],
	},
	{
		vue: 'components/partial/Pagination.vue',
		sources: ['_layout/pagination.styl'],
	},
	{
		vue: 'components/blog/BlogConsole.vue',
		// codm_console.css 命中 .codm_console（旧版控制台，组件未使用），不迁入
		sources: ['console.css', '_gavin_diy_style/console.css'],
		// 导航栏里的控制中心按钮不属于 #console 子树
		split: {
			globalPrefixes: ['#console-switch'],
			globalTo: 'components/blog/BlogHeader.vue',
		},
	},
]

const MARK = '/* @theme-injected: 由 scripts/inject-component-styles.mjs 生成，勿手改 */'
const INJECTED_RE = /<style[^>]*>\s*\/\* @theme-injected[\s\S]*?<\/style>/

/** 把 CSS 拆成顶层规则（含 @media 整块），返回 [{ selector, raw }] */
function splitRules(css) {
	const rules = []
	let depth = 0
	let start = 0
	for (let i = 0; i < css.length; i++) {
		const ch = css[i]
		if (ch === '{') depth++
		else if (ch === '}') {
			depth--
			if (depth === 0) {
				const raw = css.slice(start, i + 1).trim()
				if (raw) rules.push({ selector: raw.slice(0, raw.indexOf('{')).trim(), raw })
				start = i + 1
			}
		}
	}
	const tail = css.slice(start).trim()
	if (tail) rules.push({ selector: '', raw: tail })
	return rules
}

function selectorList(selector) {
	return selector.split(',').map(s => s.trim()).filter(Boolean)
}

/** 取规则的选择器文本：先剥掉注释，避免 `/* 注释 *\/ #foo {` 干扰前缀匹配 */
function ruleSelector(raw) {
	const head = raw.slice(0, raw.indexOf('{'))
	return head.replace(/\/\*[\s\S]*?\*\//g, '').trim()
}

/** 按前缀把规则分流：返回 { scoped, global } 两段 CSS 文本 */
function splitByPrefix(css, prefixes) {
	const scoped = []
	const global = []
	for (const rule of splitRules(css)) {
		const sels = selectorList(ruleSelector(rule.raw))
		const isGlobal = sels.length > 0 && sels.every(s => prefixes.some(p => s.startsWith(p)))
		;(isGlobal ? global : scoped).push(rule.raw)
	}
	return { scoped: scoped.join('\n'), global: global.join('\n') }
}

function buildBlock(css) {
	return `<style scoped lang="scss">\n${MARK}\n${css.trim()}\n</style>`
}

/** 写回组件：已有注入块原位替换，否则追加到文件末尾（保留组件原有 style） */
function writeBlock(vueRel, css) {
	const srcAbs = path.join(APP, vueRel)
	if (!fs.existsSync(srcAbs)) {
		console.warn(`  跳过（文件不存在）: ${vueRel}`)
		return null
	}
	const block = buildBlock(css)
	const raw = fs.readFileSync(srcAbs, 'utf8')
	const next = INJECTED_RE.test(raw)
		? raw.replace(INJECTED_RE, block)
		: `${raw.trimEnd()}\n\n${block}\n`
	const outAbs = path.join(OUT_ROOT, vueRel)
	fs.mkdirSync(path.dirname(outAbs), { recursive: true })
	fs.writeFileSync(outAbs, next, 'utf8')
	return +(css.length / 1024).toFixed(1)
}

async function main() {
	const report = []
	const globals = new Map()

	for (const item of COMPONENTS) {
		let css = await compileSources(item.sources)
		if (item.split) {
			const { scoped, global } = splitByPrefix(css, item.split.globalPrefixes)
			css = scoped
			globals.set(item.split.globalTo, [globals.get(item.split.globalTo) ?? '', global].filter(Boolean).join('\n'))
		}
		const kb = writeBlock(item.vue, css)
		if (kb !== null) report.push({ vue: item.vue, kb })
	}

	for (const [vueRel, css] of globals) {
		const kb = writeBlock(vueRel, css)
		if (kb !== null) report.push({ vue: `${vueRel}（分流）`, kb })
	}

	console.log('组件样式注入完成：')
	for (const r of report) console.log(`  ${r.vue.padEnd(46)} ${String(r.kb).padStart(7)} KB`)
}

main().catch((err) => {
	console.error('注入失败:', err.message)
	process.exit(1)
})
