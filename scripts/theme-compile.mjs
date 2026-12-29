import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import stylus from 'stylus'
import { THEME_DIR, hexoConfig, stylusFilterDefines } from './theme-config.mjs'

const require = createRequire(import.meta.url)
const nibDir = path.join(path.dirname(require.resolve('nib/package.json')), 'lib')

const entry = process.argv[2] ?? `${THEME_DIR}/index.styl`
const outDir = 'd:/sxiaohe/sxiaohe/hexo-qcqx/_chunkle_staging/_compiled'
fs.mkdirSync(outDir, { recursive: true })

function render(source, options) {
	let style = stylus(source, options)
		.define('hexo-config', hexoConfig)
	for (const [key, val] of Object.entries(stylusFilterDefines())) {
		style = style.define(key, val)
	}
	return new Promise((resolve, reject) => {
		style.render((err, css) => (err ? reject(err) : resolve(css)))
	})
}

const name = path.basename(entry, path.extname(entry))
const css = await render(fs.readFileSync(entry, 'utf8'), {
	paths: [THEME_DIR, path.dirname(entry), nibDir],
	'include css': true,
	filename: entry,
	compress: false,
})

const out = `${outDir}/${name}.css`
fs.writeFileSync(out, css)
console.log('compiled:', entry, '->', out, `${(css.length / 1024).toFixed(1)}KB`)

// 与原站编译产物 diff（EOL 归一化后逐字节比较）
const ref = `${'d:/sxiaohe/sxiaohe/hexo-qcqx/public/css'}/${name}.css`
if (fs.existsSync(ref)) {
	const norm = s => s.replace(/\r\n/g, '\n').replace(/\s+$/, '\n')
	const a = norm(css)
	const b = norm(fs.readFileSync(ref, 'utf8'))
	if (a === b) {
		console.log('MATCH: byte-identical to', ref)
	} else {
		const la = a.split('\n')
		const lb = b.split('\n')
		let i = 0
		while (i < Math.max(la.length, lb.length) && la[i] === lb[i]) i++
		console.log(`DIFF vs ${ref}: ours ${la.length} lines vs ref ${lb.length} lines, first diff at line ${i + 1}`)
		console.log('  ours:', JSON.stringify(la[i]?.slice(0, 160)))
		console.log('  ref :', JSON.stringify(lb[i]?.slice(0, 160)))
	}
} else {
	console.log('no ref product for', name, '(ok for new entries)')
}
