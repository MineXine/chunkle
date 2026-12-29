import fs from 'node:fs'

// 抓原站多个页面的 stylesheet link 与内联 style 块，建立页面 -> CSS 映射
const pages = ['/', '/about/', '/archives/', '/tags/', '/categories/', '/essay/', '/link/', '/404.html', '/equipment/']

const report = {}
const inlineBundles = {}

for (const p of pages) {
	try {
		const res = await fetch(`http://localhost:4000${p}`)
		const html = await res.text()
		const links = [...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*>/g)].map(m => {
			const href = m[0].match(/href="([^"]+)"/)?.[1] ?? m[0].match(/href='([^']+)'/)?.[1] ?? '?'
			return href
		})
		const styles = [...html.matchAll(/<style[\s\S]*?<\/style>/g)].map(m => m[0])
		report[p] = { status: res.status, links, inlineCount: styles.length, inlineSizes: styles.map(s => s.length) }
		// 记录每个页面内联块开头指纹，用于跨页比对
		inlineBundles[p] = styles.map(s => s.replace(/<style[^>]*>/, '').replace(/<\/style>/, '').trim().slice(0, 120).replace(/\s+/g, ' '))
	} catch (err) {
		report[p] = { error: String(err) }
	}
}

fs.writeFileSync('d:/sxiaohe/sxiaohe/hexo-qcqx/_chunkle_staging/_page-css-map.json', JSON.stringify({ report, inlineBundles }, null, 2))
for (const [p, r] of Object.entries(report)) {
	console.log(`== ${p} status=${r.status}`)
	if (r.links) {
		for (const l of r.links) console.log('   link:', l)
		console.log('   inline blocks:', r.inlineCount, JSON.stringify(r.inlineSizes))
	}
}
