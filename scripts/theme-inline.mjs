import fs from 'node:fs'
import path from 'node:path'

// 抓原站页面的内联 style 块全文，与编译产物做指纹归属，生成 injected css 文件
const OUT = 'd:/sxiaohe/sxiaohe/chunkle/app/assets/css'
const STAGING = 'd:/sxiaohe/sxiaohe/hexo-qcqx/_chunkle_staging'
const PAGES = ['/', '/about/', '/archives/', '/essay/', '/link/']

const minify = css => css
	.replace(/\/\*[\s\S]*?\*\//g, '')
	.replace(/\s+/g, ' ')
	.replace(/\s*([{}:;,>])\s*/g, '$1')
	.trim()

const strip = s => s.replace(/<style[^>]*>/, '').replace(/<\/style>/, '').trim()

const pageBlocks = {}
for (const p of PAGES) {
	const res = await fetch(`http://localhost:4000${p}`)
	const html = await res.text()
	pageBlocks[p] = [...html.matchAll(/<style[\s\S]*?<\/style>/g)].map(m => strip(m[0]))
}

// 公共块 = 首页的 7 块（其它页面均以其为前缀）
const common = pageBlocks['/']
console.log('common blocks:', common.map(b => b.length))

// 产物指纹库
const refs = {}
for (const name of ['diy_css', 'page_css', 'index', 'home', 'diy_color']) {
	const f = `${STAGING}/_compiled/${name}.css`
	if (fs.existsSync(f)) refs[name] = minify(fs.readFileSync(f, 'utf8'))
}

function locate(block) {
	const m = minify(block)
	const head = m.slice(0, 60)
	for (const [name, css] of Object.entries(refs)) {
		const idx = css.indexOf(head)
		if (idx >= 0) {
			return { name, start: idx, end: idx + m.length, contained: css.slice(idx, idx + m.length) === m }
		}
	}
	return null
}

for (const [i, b] of common.entries()) {
	console.log(`common[${i}] len=${b.length} head="${b.slice(0, 50).replace(/\s+/g, ' ')}" ->`, locate(b))
}

// 页面增量块
const commonSet = new Set(common.map(b => b.slice(0, 80)))
for (const p of PAGES.slice(1)) {
	const extra = pageBlocks[p].filter(b => !commonSet.has(b.slice(0, 80)))
	console.log(`== ${p} extra blocks: ${extra.length}`)
	for (const b of extra) {
		console.log(`  len=${b.length} head="${b.slice(0, 50).replace(/\s+/g, ' ')}" ->`, locate(b))
	}
}

// 生成 injected.css：公共 7 块按原站顺序合并
const merged = common.map(b => `/* inline block len=${b.length} */\n${b}`).join('\n')
fs.mkdirSync(OUT, { recursive: true })
fs.writeFileSync(`${OUT}/injected.css`, merged)
console.log('written:', `${OUT}/injected.css`, `${(merged.length / 1024).toFixed(1)}KB`)

// 保存页面增量块原始文本供页面组件引用
for (const p of PAGES.slice(1)) {
	const extra = pageBlocks[p].filter(b => !commonSet.has(b.slice(0, 80)))
	if (extra.length) {
		const name = p === '/' ? 'index' : p.replaceAll('/', '')
		fs.writeFileSync(`${OUT}/injected-${name}.css`, extra.map(b => `/* page ${p} inline block len=${b.length} */\n${b}`).join('\n'))
		console.log(`written: injected-${name}.css (${extra.length} blocks)`)
	}
}
