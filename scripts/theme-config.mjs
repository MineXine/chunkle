import fs from 'node:fs'
import { load as yamlLoad } from 'js-yaml'

/** Hexo 根目录（原站，只读） */
export const HEXO_ROOT = 'd:/sxiaohe/sxiaohe/hexo-qcqx'
/** 主题 styl/css 源码目录（已迁移到 chunkle） */
export const THEME_DIR = 'd:/sxiaohe/sxiaohe/chunkle/app/assets/theme'

function isPlainObject(v) {
	return v !== null && typeof v === 'object' && !Array.isArray(v)
}

/** 与 Hexo deepMerge 语义一致：对象递归合并，数组/标量直接覆盖 */
function deepMerge(target, src) {
	if (!isPlainObject(src)) return src === undefined ? target : src
	const out = isPlainObject(target) ? { ...target } : {}
	for (const [k, v] of Object.entries(src)) {
		out[k] = isPlainObject(target?.[k]) ? deepMerge(target[k], v) : v
	}
	return out
}

/**
 * 复刻 hexo-renderer-stylus 的 getProperty：
 * 取不到返回 ''（空字符串），stylus 侧保持原站语义
 */
export function getProperty(obj, name) {
	name = name.replace(/\[(\w+)\]/g, '.$1').replace(/^\./, '')
	const split = name.split('.')
	let key = split.shift()
	if (!Object.prototype.hasOwnProperty.call(obj, key)) return ''
	let result = obj[key]
	const len = split.length
	if (!len) {
		if (result === 0) return result
		return result || ''
	}
	if (typeof result !== 'object') return ''
	for (let i = 0; i < len; i++) {
		key = split[i]
		if (!Object.prototype.hasOwnProperty.call(result, key)) return ''
		result = result[split[i]]
		if (typeof result !== 'object') return result
	}
	return result
}

let cached = null

/** 主题配置树 = themes/sxiaohe/_config.yml 被 _config.sxiaohe.yml 深合并覆盖（hexo-config() 的取值源） */
export function loadThemeConfig() {
	if (cached) return cached
	const themeDefault = yamlLoad(fs.readFileSync(`${HEXO_ROOT}/themes/sxiaohe/_config.yml`, 'utf8'))
	const alternate = yamlLoad(fs.readFileSync(`${HEXO_ROOT}/_config.sxiaohe.yml`, 'utf8'))
	cached = deepMerge(themeDefault, alternate)
	return cached
}

/** 站点配置树 = Hexo 默认配置(highlight/prismjs) 被根 _config.yml 覆盖（themes/sxiaohe/scripts/events/stylus.js 的取值源） */
let siteCached = null
export function loadSiteConfig() {
	if (siteCached) return siteCached
	const user = yamlLoad(fs.readFileSync(`${HEXO_ROOT}/_config.yml`, 'utf8'))
	siteCached = deepMerge({
		highlight: {
			enable: true,
			auto_detect: false,
			line_number: true,
			tab_replace: '',
			wrap: true,
			exclude_languages: [],
			language_attr: false,
			hljs: false,
		},
		prismjs: {
			enable: false,
			preprocess: true,
			line_number: true,
			tab_replace: '',
		},
	}, user)
	return siteCached
}

/**
 * 复刻 themes/sxiaohe/scripts/events/stylus.js 的 stylus:renderer filter 注入变量
 */
export function stylusFilterDefines() {
	const { highlight, prismjs } = loadSiteConfig()
	return {
		$highlight_enable: highlight && highlight.enable,
		$highlight_line_number: highlight && highlight.line_number,
		$prismjs_enable: prismjs && prismjs.enable,
		$prismjs_line_number: prismjs && prismjs.line_number,
	}
}

/** hexo-config('a.b.c') 的 JS 实现（stylus define 用） */
export function hexoConfig(node) {
	const path = typeof node === 'string' ? node : node?.string ?? String(node?.val ?? '')
	return getProperty(loadThemeConfig(), path)
}
