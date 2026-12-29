import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const OUT = 'd:/sxiaohe/sxiaohe/hexo-qcqx/_chunkle_ref'
mkdirSync(OUT, { recursive: true })

const src = readFileSync(join(import.meta.dirname, '_ref', 'main.html'), 'utf8')

const save = (name, s) => { writeFileSync(join(OUT, name), s); console.log(`${name}  ${s.length}`) }

const recentStart = src.search(/<div[^>]*id="recent-posts"/)
const pagStart = src.search(/<nav[^>]*id="pagination"/)
const asideStart = src.search(/<div[^>]*(?:id="aside-content"|class="[^"]*aside-content)/)
console.log('offsets: recent', recentStart, '| pag', pagStart, '| aside', asideStart)

const recentEnd = [pagStart, asideStart].filter(i => i > recentStart)
const recent = src.slice(recentStart, recentEnd.length ? Math.min(...recentEnd) : undefined)
save('recent-posts.html', recent)

const cards = [...src.matchAll(/<(?:div|article)\b[^>]*class="[^"]*recent-post-item[^"]*"[^>]*>[\s\S]*?(?=<[^>]*class="[^"]*recent-post-item|<nav[^>]*id="pagination")/g)]
console.log('card count:', cards.length)
if (cards.length) save('one-card.html', cards[0][0])

if (pagStart > 0) save('pagination.html', src.slice(pagStart, src.indexOf('</nav>', pagStart) + 6))

if (asideStart > 0) {
  const asideEnd = src.indexOf('</main>', asideStart)
  save('aside.html', src.slice(asideStart, asideEnd > 0 ? asideEnd : undefined))
}
