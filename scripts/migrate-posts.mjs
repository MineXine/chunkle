// Hexo _posts → Nuxt Content 3 posts 集合迁移脚本
// 用法：node scripts/migrate-posts.mjs [--out <dir>]
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HEXO_POSTS = 'D:/sxiaohe/sxiaohe/hexo-qcqx/source/_posts'
const argOut = process.argv.indexOf('--out')
const OUT_DIR = argOut > -1
	? path.resolve(process.argv[argOut + 1])
	: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../content/posts')

// abbrlink 冲突裁决：对照 Hexo 产物 /posts/{abbrlink}.html 的实际归属
const abbrlinkWinners = {
	'2900kf': '即刻短文三种部署方案（整合版）.md',
}

// ---------- 极简 YAML 子集解析（仅覆盖本站 front-matter 形态：扁平键 + 一层数组） ----------
function parseFrontMatter(text) {
	const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
	if (!m)
		return { data: {}, body: text }
	const data = {}
	let currentKey = null
	for (const rawLine of m[1].split(/\r?\n/)) {
		const line = rawLine.replace(/\t/g, '  ')
		const listItem = line.match(/^\s*-\s*(.*)$/)
		if (listItem && currentKey) {
			if (!Array.isArray(data[currentKey]))
				data[currentKey] = []
			data[currentKey].push(stripQuotes(listItem[1].trim()))
			continue
		}
		const kv = line.match(/^([A-Za-z_][\w-]*)\s*:(.*)$/)
		if (!kv)
			continue
		currentKey = kv[1]
		const value = kv[2].trim()
		data[currentKey] = value === '' ? null : stripQuotes(value)
	}
	return { data, body: m[2] }
}

function stripQuotes(v) {
	if (v.length >= 2 && ((v.startsWith('\'') && v.endsWith('\'')) || (v.startsWith('"') && v.endsWith('"'))))
		return v.slice(1, -1)
	return v
}

// ---------- 日期归一化：补零补秒，统一 ISO +08:00 ----------
function normalizeDate(raw) {
	const s = String(raw ?? '').trim()
	const m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/)
	if (!m)
		return s
	const pad = n => n.padStart(2, '0')
	const [, y, mo, d, h, mi, se] = m
	return `${y}-${pad(mo)}-${pad(d)}T${pad(h)}:${pad(mi)}:${pad(se ?? '00')}+08:00`
}

// ---------- front-matter 序列化 ----------
const q = v => `"${String(v).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`

function serializeFrontMatter(post) {
	const lines = ['---']
	if (post.title !== undefined)
		lines.push(`title: ${q(post.title)}`)
	if (post.description)
		lines.push(`description: ${q(post.description)}`)
	lines.push(`date: ${q(post.date)}`)
	if (post.updated)
		lines.push(`updated: ${q(post.updated)}`)
	if (post.cover)
		lines.push(`cover: ${q(post.cover)}`)
	if (post.sticky !== undefined)
		lines.push(`sticky: ${post.sticky}`)
	if (post.categories.length) {
		lines.push('categories:')
		for (const c of post.categories)
			lines.push(`  - ${q(c)}`)
	}
	if (post.tags.length) {
		lines.push('tags:')
		for (const t of post.tags)
			lines.push(`  - ${q(t)}`)
	}
	const abbrlink = typeof post.abbrlink === 'number' ? post.abbrlink : q(post.abbrlink)
	lines.push(`abbrlink: ${abbrlink}`)
	lines.push(`path: ${q(`/posts/${post.abbrlink}.html`)}`)
	lines.push('draft: false')
	lines.push('---')
	return lines.join('\n')
}

// ---------- 外挂标签统计 ----------
function countPlugins(body) {
	const counts = {}
	for (const m of body.matchAll(/\{%\s*([a-zA-Z]+)/g))
		counts[m[1]] = (counts[m[1]] ?? 0) + 1
	return counts
}

// ---------- 主流程 ----------
fs.mkdirSync(OUT_DIR, { recursive: true })

const files = fs.readdirSync(HEXO_POSTS).filter(f => f.endsWith('.md')).sort()
const skipped = []
const pluginTotals = {}
let written = 0

for (const file of files) {
	const source = fs.readFileSync(path.join(HEXO_POSTS, file), 'utf8')
	const { data, body } = parseFrontMatter(source)

	const abbrlink = data.abbrlink
	if (abbrlink === undefined || abbrlink === null) {
		skipped.push({ file, reason: '缺少 abbrlink' })
		continue
	}
	const key = String(abbrlink)
	const winner = abbrlinkWinners[key]
	if (winner && winner !== file) {
		skipped.push({ file, reason: `abbrlink ${key} 已归属 ${winner}（与 Hexo 产物一致，本篇在原站同样不可达）` })
		continue
	}

	const updateRaw = data.updated ?? data.update ?? data.ipdate
	const post = {
		title: data.title,
		description: data.description,
		date: normalizeDate(data.date),
		updated: updateRaw ? normalizeDate(updateRaw) : undefined,
		cover: data.cover,
		sticky: data.sticky !== undefined && data.sticky !== null ? Number(data.sticky) : undefined,
		categories: Array.isArray(data.categories) ? data.categories : Array.isArray(data.category) ? data.category : [],
		tags: Array.isArray(data.tags) ? data.tags : [],
		abbrlink: /^\d+$/.test(key) ? Number(key) : key,
	}

	const out = `${serializeFrontMatter(post)}\n${body.replace(/^\r?\n/, '')}`
	fs.writeFileSync(path.join(OUT_DIR, `${key}.md`), out, 'utf8')
	written++

	const dropped = ['top_img', 'mathjax'].filter(k => data[k] !== undefined)
	console.log(`✓ ${file} → ${key}.md${dropped.length ? `（丢弃字段：${dropped.join(', ')}）` : ''}`)

	for (const [tag, n] of Object.entries(countPlugins(body)))
		pluginTotals[tag] = (pluginTotals[tag] ?? 0) + n
}

console.log('\n========== 迁移报告 ==========')
console.log(`源文件：${files.length} 篇；写入：${written} 篇；跳过：${skipped.length} 篇`)
for (const s of skipped)
	console.log(`  跳过 ${s.file}：${s.reason}`)

const pluginKeys = Object.keys(pluginTotals)
if (pluginKeys.length) {
	console.log('外挂标签统计（正文 {% tag %} 形态，后续需渲染适配）：')
	for (const tag of pluginKeys.sort((a, b) => pluginTotals[b] - pluginTotals[a]))
		console.log(`  {% ${tag} %} × ${pluginTotals[tag]}`)
}
else {
	console.log('外挂标签：未检测到 {% tag %} 形态')
}
