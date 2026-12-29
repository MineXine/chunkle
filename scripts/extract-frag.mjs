import { readFileSync } from 'node:fs'

// 从原站构建产物中按 class 提取元素外框 HTML（含平衡标签）
// 用法: node scripts/extract-frag.mjs 2013454d "note info flat" [count]
const slug = process.argv[2] || '2013454d'
const needle = process.argv[3] || 'note info flat'
const count = Number(process.argv[4] || 1)
const maxLen = Number(process.argv[5] || 0)

const html = readFileSync(`../hexo-qcqx/public/posts/${slug}.html`, 'utf8')
const m = html.match(/<div id="article-container"[^>]*>([\s\S]*)<div id="post-pagination"/)
const body = m ? m[1] : html

function extractAt(start) {
  // start 指向 '<'
  const tagMatch = /^<([a-zA-Z0-9-]+)/.exec(body.slice(start))
  if (!tagMatch) return null
  const tag = tagMatch[1]
  const re = new RegExp(`<${tag}\\b|</${tag}>`, 'g')
  re.lastIndex = start
  let depth = 0
  let mm
  while ((mm = re.exec(body))) {
    if (mm[0].startsWith('</')) depth--
    else depth++
    if (depth === 0) return body.slice(start, mm.index + mm[0].length)
  }
  return body.slice(start, start + 800)
}

let idx = 0
for (let i = 0; i < count; i++) {
  const at = body.indexOf(`class="${needle}`, idx)
  if (at < 0) {
    // 兼容 class 中含额外类名的情况
    const at2 = body.indexOf(needle, idx)
    if (at2 < 0) break
    const open = body.lastIndexOf('<', at2)
    const frag = extractAt(open)
    console.log(`--- #${i + 1} ---`)
    console.log(maxLen?frag.slice(0,maxLen):frag)
    idx = at2 + needle.length
    continue
  }
  const open = body.lastIndexOf('<', at)
  const frag = extractAt(open)
  console.log(`--- #${i + 1} ---`)
  console.log(maxLen?frag.slice(0,maxLen):frag)
  idx = at + needle.length
}
