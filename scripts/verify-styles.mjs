/**
 * 样式覆盖校验：原站 CSS（hexo server :4000） vs Nuxt 侧（SCSS 全局层 + 组件 scoped 层）
 *
 * 对比维度：
 * 1. 规则键（@media 上下文 + 选择器）是否齐全
 * 2. 共有规则的声明（prop:value）是否一致
 * 3. @keyframes / @font-face 名称是否齐全
 *
 * 用法：node scripts/verify-styles.mjs [--json]
 */
import fs from 'node:fs'
import path from 'node:path'
import * as sass from 'sass-embedded'

const ROOT = 'd:/sxiaohe/sxiaohe/chunkle'
const SCSS_ENTRY = path.join(ROOT, 'app/assets/scss/index.scss')
const SCSS_DIR = path.join(ROOT, 'app/assets/scss')
const INJECTED = path.join(ROOT, 'app/assets/css/injected.css')
const COMPONENTS = path.join(ROOT, 'app/components')
const ORIGIN = 'http://localhost:4000'
const ORIGIN_CSS = ['/css/index.css', '/css/diy_color.css', '/css/home.css']

// ── CSS 解析 ──────────────────────────────────────────────────
function normSelector(sel) {
	return sel
		.replace(/\s+/g, ' ')
		.replace(/\s*([>+~])\s*/g, ' $1 ')
		.replace(/\s*([~^$*|]?=)\s*/g, '$1')
		.replace(/\(\s+/g, '(')
		.replace(/\s+\)/g, ')')
		.replace(/['"]/g, '')
		.trim()
}

/** 声明值归一化：抹平 sass 输出与手写 CSS 的等价书写差异（空格/前导零/引号/大小写） */
function normValue(value) {
	return value
		.replace(/\s+/g, ' ')
		.replace(/\(\s+/g, '(')
		.replace(/\s+\)/g, ')')
		.replace(/\s*,\s*/g, ',')
		.replace(/\s*!\s*important/i, '!important')
		.replace(/['"]/g, '')
		.replace(/(^|[\s,(])0\.(\d)/g, '$1.$2')
		.replace(/(^|[\s,(])-0\.(\d)/g, '$1-.$2')
		.replace(/#[0-9a-f]{3,8}\b/gi, m => m.toLowerCase())
		.trim()
}

/** 宽松比较键：去掉空白/括号/引号，用于识别 calc 嵌套括号等纯书写差异 */
const loose = v => v.replace(/[\s()"']/g, '')

const UNIT = '(?:px|rem|em|ex|ch|%|vw|vh|vmin|vmax|deg|rad|turn|s|ms|fr)'
const fmtNum = n => String(Number(n.toFixed(6)))

/** calc 化简：sass 会把 calc(100% / 5) 折成 calc(20%)，此处对两侧做同样的局部折叠以便比较 */
function foldCalc(value) {
	const v = value.trim()
	const m = /^calc\(([\s\S]*)\)$/.exec(v)
	if (!m) {
		const plain = new RegExp(`^(-?\\d*\\.?\\d+)(${UNIT})?$`).exec(v)
		return plain ? `${fmtNum(Number(plain[1]))}${plain[2] || ''}` : null
	}
	let inner = m[1].trim()
	for (let guard = 0; guard < 20; guard++) {
		const prev = inner
		const outer = /^\(([\s\S]*)\)$/.exec(inner)
		if (outer) inner = outer[1].trim()
		inner = inner.replace(
			new RegExp(`(-?\\d*\\.?\\d+)(${UNIT})?\\s*([*/])\\s*(-?\\d*\\.?\\d+)(${UNIT})?`, 'g'),
			(all, n1, u1, op, n2, u2) => {
				const a = Number(n1)
				const b = Number(n2)
				if (op === '*') return u1 && u2 ? all : `${fmtNum(a * b)}${u1 || u2 || ''}`
				if (u2) return all
				return `${fmtNum(a / b)}${u1 || ''}`
			},
		)
		inner = inner.replace(
			new RegExp(`(-?\\d*\\.?\\d+)(${UNIT})\\s*([+-])\\s*(-?\\d*\\.?\\d+)(${UNIT})`, 'g'),
			(all, n1, u1, op, n2, u2) => (u1 === u2 ? `${fmtNum(op === '+' ? Number(n1) + Number(n2) : Number(n1) - Number(n2))}${u1}` : all),
		)
		inner = inner.replace(/-?\d*\.?\d+/g, n => fmtNum(Number(n))).replace(/\s+/g, ' ').trim()
		if (inner === prev) break
	}
	return inner
}

function looseEqual(a, b) {
	if (loose(a) === loose(b)) return true
	const fa = foldCalc(a)
	const fb = foldCalc(b)
	return fa != null && fb != null && loose(fa) === loose(fb)
}

/** 按分隔符切分，跳过字符串与括号内的分隔符 */
function splitTop(text, sep) {
	const out = []
	let depth = 0
	let quote = null
	let buf = ''
	for (let i = 0; i < text.length; i++) {
		const ch = text[i]
		if (quote) {
			buf += ch
			if (ch === '\\') { buf += text[++i] ?? ''; continue }
			if (ch === quote) quote = null
			continue
		}
		if (ch === '"' || ch === '\'') { quote = ch; buf += ch; continue }
		if (ch === '(' || ch === '[') depth++
		else if (ch === ')' || ch === ']') depth--
		if (ch === sep && depth === 0) { out.push(buf); buf = ''; continue }
		buf += ch
	}
	out.push(buf)
	return out
}

function normDecls(body) {
	return splitTop(body, ';')
		.map((d) => {
			const idx = d.indexOf(':')
			if (idx === -1) return ''
			const prop = d.slice(0, idx).trim().toLowerCase()
			const value = normValue(d.slice(idx + 1))
			return prop ? `${prop}:${value}` : ''
		})
		.filter(Boolean)
}

/** 字符串感知的块级扫描：避免 data URI / content 里的 {} 打乱结构 */
function parseRules(css, ctx, out) {
	const n = css.length
	let i = 0
	while (i < n) {
		while (i < n && /\s/.test(css[i])) i++
		if (i >= n) break
		if (css[i] === '}') { i++; continue }
		const start = i
		let quote = null
		while (i < n) {
			const c = css[i]
			if (quote) {
				if (c === '\\') { i += 2; continue }
				if (c === quote) quote = null
				i++
				continue
			}
			if (c === '"' || c === '\'') { quote = c; i++; continue }
			if (c === '{' || c === ';') break
			i++
		}
		if (i >= n) break
		if (css[i] === ';') { i++; continue }
		const prelude = css.slice(start, i).trim()
		i++
		const bodyStart = i
		let depth = 1
		quote = null
		while (i < n && depth > 0) {
			const c = css[i]
			if (quote) {
				if (c === '\\') { i += 2; continue }
				if (c === quote) quote = null
				i++
				continue
			}
			if (c === '"' || c === '\'') { quote = c; i++; continue }
			if (c === '{') depth++
			else if (c === '}') depth--
			i++
		}
		const body = css.slice(bodyStart, i - 1)
		if (!prelude) continue
		if (prelude.startsWith('@')) {
			const at = prelude.split(/[\s(]/)[0].toLowerCase()
			if (['@media', '@supports', '@container', '@layer', '@scope'].includes(at)) {
				parseRules(body, `${ctx}${prelude}|`, out)
			}
			else if (at === '@keyframes' || at === '@-webkit-keyframes') {
				out.push({ kind: 'keyframes', key: `${ctx}${prelude}`, decls: [] })
			}
			else if (at === '@font-face' || at === '@page' || at === '@property' || at === '@counter-style') {
				out.push({ kind: 'atblock', key: `${ctx}${prelude}`, decls: normDecls(body) })
			}
			else {
				out.push({ kind: 'other', key: `${ctx}${prelude}`, decls: [] })
			}
		}
		else {
			const decls = normDecls(body)
			for (const sel of splitTop(prelude, ','))
				out.push({ kind: 'rule', key: `${ctx}${normSelector(sel)}`, decls })
		}
	}
}

function collect(css) {
	const raw = []
	parseRules(css.replace(/\/\*[\s\S]*?\*\//g, ''), '', raw)
	const map = new Map()
	const ats = new Map()
	for (const r of raw) {
		if (r.kind === 'rule' || r.kind === 'atblock') {
			if (!map.has(r.key)) map.set(r.key, { kind: r.kind, decls: new Set() })
			const entry = map.get(r.key)
			for (const d of r.decls) entry.decls.add(d)
		}
		else if (r.kind === 'keyframes') {
			ats.set(r.key, true)
		}
	}
	return { rules: map, ats }
}

// ── Nuxt 侧 CSS 生成 ──────────────────────────────────────────
function compileScssEntry() {
	return sass.compile(SCSS_ENTRY, {
		loadPaths: [SCSS_DIR],
		style: 'expanded',
		silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'legacy-js-api'],
	}).css
}

function compileComponentStyles() {
	const files = []
	const walk = (dir) => {
		for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
			const p = path.join(dir, e.name)
			if (e.isDirectory()) walk(p)
			else if (e.name.endsWith('.vue')) files.push(p)
		}
	}
	walk(COMPONENTS)
	const parts = []
	const perFile = []
	for (const f of files) {
		const src = fs.readFileSync(f, 'utf8')
		const blocks = [...src.matchAll(/<style([^>]*)>([\s\S]*?)<\/style>/g)]
		if (!blocks.length) continue
		for (const [, attrs, body] of blocks) {
			const lang = /lang="(scss|sass|css)"/.exec(attrs)?.[1] || 'css'
			let css
			if (lang === 'css') {
				css = body
			}
			else {
				css = sass.compileString(body.replace(/(['"])~\//g, '$1'), {
					syntax: lang === 'sass' ? 'indented' : 'scss',
					style: 'expanded',
					loadPaths: [path.join(ROOT, 'app'), path.join(ROOT, 'app/assets/css')],
					silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'legacy-js-api'],
				}).css
			}
			parts.push(css)
			perFile.push({ file: path.relative(ROOT, f).replace(/\\/g, '/'), bytes: css.length })
		}
	}
	return { css: parts.join('\n'), perFile }
}

// ── 主流程 ────────────────────────────────────────────────────
async function fetchCss(url) {
	const res = await fetch(ORIGIN + url)
	if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`)
	return res.text()
}

const originCss = []
for (const u of ORIGIN_CSS) originCss.push(await fetchCss(u))
const origin = collect(originCss.join('\n'))

const nuxtCss = [
	compileScssEntry(),
	fs.readFileSync(INJECTED, 'utf8'),
]
const comp = compileComponentStyles()
nuxtCss.push(comp.css)
const nuxt = collect(nuxtCss.join('\n'))

const missing = []
const declDiff = []
for (const [key, o] of origin.rules) {
	const n = nuxt.rules.get(key)
	if (!n) { missing.push(key); continue }
	const missDecls = [...o.decls].filter(d => !n.decls.has(d))
	if (!missDecls.length) continue
	const real = []
	const cosmetic = []
	for (const d of missDecls) {
		const idx = d.indexOf(':')
		const prop = d.slice(0, idx)
		const val = d.slice(idx + 1)
		const hit = [...n.decls].some(x => x.startsWith(`${prop}:`) && looseEqual(x.slice(prop.length + 1), val))
		;(hit ? cosmetic : real).push(d)
	}
	declDiff.push({ key, real, cosmetic })
}
const realDiffs = declDiff.filter(d => d.real.length)
const extraCount = [...nuxt.rules.keys()].filter(k => !origin.rules.has(k)).length
const missingAts = [...origin.ats.keys()].filter(k => !nuxt.ats.has(k))

const json = process.argv.includes('--json')
const dumpIdx = process.argv.indexOf('--dump')
if (dumpIdx !== -1) {
	const needle = process.argv[dumpIdx + 1] || ''
	const show = (label, map) => {
		const hits = [...map.keys()].filter(k => k.includes(needle))
		console.log(`\n[${label}] ${hits.length} keys matching "${needle}"`)
		for (const k of hits.slice(0, 8)) {
			console.log(`  KEY ${k}`)
			for (const d of [...map.get(k).decls].slice(0, 8)) console.log(`      ${d}`)
		}
	}
	show('origin', origin.rules)
	show('nuxt', nuxt.rules)
	process.exit(0)
}
const report = {
	origin: { rules: origin.rules.size, keyframes: origin.ats.size },
	nuxt: { rules: nuxt.rules.size, keyframes: nuxt.ats.size, componentFiles: comp.perFile },
	missingRules: missing,
	declDiff,
	extraRules: extraCount,
	missingKeyframes: missingAts,
}
if (json) {
	console.log(JSON.stringify(report, null, 2))
}
else {
	console.log(`原站规则 ${origin.rules.size}（keyframes ${origin.ats.size}）`)
	console.log(`Nuxt 规则 ${nuxt.rules.size}（keyframes ${nuxt.ats.size}），组件样式块 ${comp.perFile.length} 个，多余规则 ${extraCount}`)
	console.log(`\n缺失规则 ${missing.length} 个`)
	for (const k of missing.slice(0, 60)) console.log(`  MISS  ${k}`)
	if (missing.length > 60) console.log(`  ... 其余 ${missing.length - 60} 条`)
	console.log(`\n实质声明差异 ${realDiffs.length} 组（等价书写差异 ${declDiff.length - realDiffs.length} 组已忽略）`)
	for (const d of realDiffs.slice(0, 60)) {
		console.log(`  DIFF  ${d.key}`)
		for (const m of d.real.slice(0, 8)) console.log(`        - ${m}`)
	}
	console.log(`\n缺失 keyframes ${missingAts.length}`)
	for (const k of missingAts.slice(0, 20)) console.log(`  MISS  ${k}`)
}
process.exitCode = missing.length || realDiffs.length || missingAts.length ? 2 : 0
