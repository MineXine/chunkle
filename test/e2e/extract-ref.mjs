import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const OUT = join(import.meta.dirname, '_ref')
mkdirSync(OUT, { recursive: true })

const html = await (await fetch('http://localhost:4000/')).text()
writeFileSync(join(OUT, 'index.full.html'), html)

function section(startRe, endRe, name) {
  const s = html.search(startRe)
  if (s < 0) return console.log(`MISS ${name}`)
  const rest = html.slice(s)
  const e = rest.search(endRe)
  const chunk = e < 0 ? rest : rest.slice(0, e)
  writeFileSync(join(OUT, name), chunk)
  console.log(`OK   ${name}  ${chunk.length} bytes`)
}

// header 区（含 nav + site-info），到 </header> 为止
section(/<header\b[^>]*id="page-header"[^>]*>/, /<\/header>\s*/, 'header.html')
// main 容器（含 recent-posts 与 aside）
section(/<main\b[^>]*id="content-inner"[^>]*>/, /<\/main>\s*/, 'main.html')
// 第一个 recent-post-item 卡片
section(/<(?:div|article)\b[^>]*class="[^"]*recent-post-item[^"]*"/, /recent-post-item[\s\S]{0,4000}?(?=<\w[^>]*class="[^"]*recent-post-item"|<nav[^>]*id="pagination")/, 'recent-post-item.html')
// aside
section(/<aside\b[^>]*id="aside-content"/, /<\/aside>\s*/, 'aside.html')
// footer
section(/<footer\b[^>]*id="footer"/, /<\/footer>\s*/, 'footer.html')
// rightside
section(/<(?:div|div)\b[^>]*id="rightside"/, /<\/div>\s*<script/, 'rightside.html')

// CSS 链接清单
const css = [...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*>/g)].map(m => m[0])
writeFileSync(join(OUT, 'css-links.txt'), css.join('\n'))
console.log(`OK   css-links.txt  ${css.length} links`)
