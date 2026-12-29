import { readFileSync } from 'node:fs'

const full = readFileSync('D:/sxiaohe/sxiaohe/chunkle/test/e2e/_ref/index.full.html', 'utf8')

console.log('--- 25700~26300 (iconfont 上下文):')
console.log(full.slice(25700, 26300))

console.log('\n--- icon/font/bb/calendar 相关脚本:')
for (const m of full.matchAll(/<script[^>]*src="([^"]+)"[^>]*>/g)) {
  if (/icon|font|bb|talk|calendar|schedule|swiper|tuijian/i.test(m[1]))
    console.log(m[1])
}

console.log('\n--- 全部 script src 清单:')
for (const m of full.matchAll(/<script[^>]*src="([^"]+)"[^>]*>/g))
  console.log(' ', m[1])
