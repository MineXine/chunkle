// 列出指定 html 片段的顶层子元素结构
import { readFileSync } from 'node:fs'

const file = process.argv[2]
const html = readFileSync(file, 'utf8')

const walk = (body, depth) => {
  const tagRe = /<\/?([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>/g
  let m
  const stack = []
  while ((m = tagRe.exec(body))) {
    const [full, tag, attrs] = m
    const isClose = full.startsWith('</')
    const selfClose = /\/>$/.test(full) || ['br', 'img', 'input', 'hr', 'meta', 'link', 'use'].includes(tag)
    if (!isClose && !selfClose) {
      const id = (attrs.match(/id="([^"]*)"/) || [])[1] || ''
      const cls = (attrs.match(/class="([^"]*)"/) || [])[1] || ''
      if (stack.length < depth) {
        console.log(`${'  '.repeat(stack.length)}<${tag}${id ? ` #${id}` : ''}${cls ? ` .${cls.split(' ').slice(0, 3).join('.')}` : ''}>`)
      }
      stack.push(tag)
    } else if (isClose) {
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i] === tag) { stack.length = i; break }
      }
    }
  }
}

walk(html, Number(process.argv[3] || 2))
