import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const OUT = 'd:/sxiaohe/sxiaohe/hexo-qcqx/_chunkle_ref'
mkdirSync(OUT, { recursive: true })

const full = readFileSync('D:/sxiaohe/sxiaohe/chunkle/test/e2e/_ref/index.full.html', 'utf8')

// 1. 全部内联 <style> 块
const styles = [...full.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m, i) => `/* ===== inline style #${i} (${m[1].length}b) ===== */\n${m[1]}`)
writeFileSync(join(OUT, 'inline-styles.css'), styles.join('\n\n'))
console.log('inline styles:', styles.length, 'blocks, total', styles.reduce((a, m) => a + m[1].length, 0))

// 2. 全部内联 <script> 块（无 src）
const scripts = [...full.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/g)].map((m, i) => `/* ===== inline script #${i} (${m[1].length}b) ===== */\n${m[1]}`)
writeFileSync(join(OUT, 'inline-scripts.js'), scripts.join('\n\n'))
console.log('inline scripts:', scripts.length, 'blocks, total', scripts.reduce((a, m) => a + m[1].length, 0))

// 3. recent-posts 的直接子元素清单
const rp = readFileSync('d:/sxiaohe/sxiaohe/hexo-qcqx/_chunkle_ref/recent-posts.html', 'utf8')
const inner = rp.replace(/^<div[^>]*>/, '').replace(/<\/div>\s*$/, '')
let depth = 0; const children = []; let buf = ''
for (let i = 0; i < inner.length; i++) {
  const c = inner[i]
  buf += c
  if (c === '<') {
    if (inner[i + 1] === '/') depth--
    else if (!['!', 'i', 'b'].includes(inner[i + 1])) depth++
  }
  if (depth === 0 && c === '>') {
    children.push(buf.trim())
    buf = ''
  }
}
console.log('\n#recent-posts 直接子元素:')
for (const ch of children) {
  const m = ch.match(/^<(\w+)[^>]*?(?:id="([^"]*)")?[^>]*?(?:class="([^"]*)")?/)
  console.log(' ', `<${m[1]}> id=${m[2] ?? '-'} class=${(m[3] ?? '-').slice(0, 50)}`, `(${ch.length}b)`)
  if (/swiper|bbtalk/i.test(ch)) writeFileSync(join(OUT, 'bbtimelist.html'), ch)
}

// 4. swiper 相关脚本初始化
for (const m of scripts) {
  if (/swiper|bber/i.test(m[1])) console.log('\n--- swiper 相关 inline script:\n', m[1].slice(0, 800))
}
