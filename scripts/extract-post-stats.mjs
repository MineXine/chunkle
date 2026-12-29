// 从 Hexo 产物 public/posts/*.html 中提取文章头部展示的「字数总计 / 阅读时长」，
// 生成 app/data/post-stats.json（key = abbrlink）。
// 原站这两个数值由 hexo-wordcount 作用于 page.content 得出，与最终渲染正文并不严格自洽，
// 因此只能按原站产物快照，无法由 Nuxt 侧正文重算复现。
// 用法：node scripts/extract-post-stats.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SRC_DIR = 'D:/sxiaohe/sxiaohe/hexo-qcqx/public/posts'
const OUT_FILE = path.join(ROOT, 'app/data/post-stats.json')

const stats = {}
let missing = 0
let total = 0

for (const file of fs.readdirSync(SRC_DIR).filter(f => f.endsWith('.html')).sort()) {
	total++
	const html = fs.readFileSync(path.join(SRC_DIR, file), 'utf8')
	const words = html.match(/word-count">([^<]*)</)?.[1]?.trim()
	const minutes = html.match(/阅读时长:<\/span><span>([^<]*)</)?.[1]?.trim()
	const key = file.replace(/\.html$/, '')
	if (!words && !minutes) {
		missing++
		continue
	}
	stats[key] = {
		// 万字以上原站展示为「1.5w」这类缩写，保留原始字符串
		words: words ? (/^\d+$/.test(words) ? Number(words) : words) : undefined,
		minutes: minutes ? Number(minutes.replace(/[^\d]/g, '')) || minutes : undefined,
	}
}

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true })
fs.writeFileSync(OUT_FILE, `${JSON.stringify(stats, null, '\t')}\n`, 'utf8')

console.log(`扫描 ${total} 篇，写入 ${Object.keys(stats).length} 条，无字数信息 ${missing} 篇`)
console.log(`输出：${OUT_FILE}`)
