// 从原站 index.html 提取 body 顶层结构清单与 #console 完整标记
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const HEXO = 'd:/sxiaohe/sxiaohe/hexo-qcqx/public/index.html'
const REF = 'd:/sxiaohe/sxiaohe/hexo-qcqx/_chunkle_ref'

const html = readFileSync(HEXO, 'utf8')

// body 顶层子元素：逐个匹配开标签并跳过配对的闭标签
const bodyStart = html.indexOf('<body')
const bodyEnd = html.lastIndexOf('</body>')
const body = html.slice(html.indexOf('>', bodyStart) + 1, bodyEnd)

const stack = []
const topLevel = []
const tagRe = /<\/?([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>/g
let m
let lastEnd = 0
while ((m = tagRe.exec(body))) {
  const [full, tag, attrs] = m
  const isClose = full.startsWith('</')
  const selfClose = /\/>$/.test(full) || ['br', 'img', 'input', 'hr', 'meta', 'link', 'use'].includes(tag)
  if (!isClose && !selfClose) {
    if (stack.length === 0) {
      const id = (attrs.match(/id="([^"]*)"/) || [])[1] || ''
      const cls = (attrs.match(/class="([^"]*)"/) || [])[1] || ''
      topLevel.push({ tag, id, cls, start: m.index, attrsStart: m.index + full.length })
    }
    stack.push(tag)
  } else if (isClose) {
    for (let i = stack.length - 1; i >= 0; i--) {
      if (stack[i] === tag) { stack.length = i; break }
    }
    if (stack.length === 0) {
      const t = topLevel[topLevel.length - 1]
      if (t && t.start >= lastEnd) { t.end = m.index + full.length; lastEnd = t.end }
    }
  }
}
console.log('=== body 顶层子元素（顺序） ===')
for (const t of topLevel) {
  console.log(`<${t.tag}${t.id ? ` #${t.id}` : ''}${t.cls ? ` .${t.cls.split(' ').join('.')}` : ''}>  len=${(t.end || 0) - t.start}`)
}

// 提取指定顶层块
const extractBlock = (label, pattern) => {
  const mm = body.match(pattern)
  if (!mm) { console.log(label, '未找到'); return }
  const start = mm.index
  let depth = 0, end = -1
  const re2 = /<\/?div[^>]*>/g
  re2.lastIndex = start
  while ((m = re2.exec(body))) {
    if (m[0].startsWith('</')) depth--
    else depth++
    if (depth === 0) { end = m.index + m[0].length; break }
  }
  if (end > 0) {
    writeFileSync(join(REF, label), body.slice(start, end))
    console.log(label, '已提取:', end - start, 'bytes')
  }
}

extractBlock('console.html', /<div class="c-c eject" id="console">/)
extractBlock('sidebar.html', /<div id="sidebar">/)
extractBlock('contact-info.html', /<div class="contact-info">/)
extractBlock('catalog-bar.html', /<div class="home-catalog-bar" id="catalog-bar">/)

// #aplayer 位置
const ap = body.indexOf('id="aplayer"')
if (ap > 0) console.log('\n#aplayer 在 body 内偏移:', ap, '/', body.length)
const wrapStart = body.indexOf('<div id="body-wrap"')
console.log('#body-wrap 偏移:', wrapStart)
