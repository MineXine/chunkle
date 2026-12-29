import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const OUT = 'd:/sxiaohe/sxiaohe/hexo-qcqx/_chunkle_ref'
const full = readFileSync('D:/sxiaohe/sxiaohe/chunkle/test/e2e/_ref/index.full.html', 'utf8')

// #homeTopGroup 壳
const h = full.search(/<div[^>]*id="homeTopGroup"/)
console.log('#homeTopGroup at', h)
if (h >= 0) {
  // 截到 bbTimeList 开始（homeTopGroup 与 bbTimeList 相邻）
  const end = full.indexOf('bbTimeList', h)
  writeFileSync(join(OUT, 'home-top-group.html'), full.slice(h, end > 0 ? end : h + 3000))
  console.log(full.slice(h, end > 0 ? end : h + 1500))
}

// 卡片 left/right 类统计
const covers = [...full.matchAll(/class="post_cover (left|right)"/g)].map(m => m[1])
console.log('\npost_cover 方向序列:', covers.join(','))

// aplayer 容器
const a = full.search(/<[a-z]+[^>]*id="aplayer"/)
console.log('\naplayer 容器:', a >= 0 ? full.slice(a, a + 200) : '(MISS)')

// body-wrap / config-diff
for (const id of ['body-wrap', 'config-diff']) {
  const i = full.indexOf(`id="${id}"`)
  console.log(`\nid=${id}:`, i >= 0 ? full.slice(Math.max(0, full.lastIndexOf('<', i)), full.lastIndexOf('<', i) + 160) : '(MISS)')
}

// random.json
const rj = await (await fetch('http://localhost:4000/random.json')).text()
writeFileSync(join(OUT, 'random.json'), rj)
console.log('\nrandom.json', rj.length, 'bytes; 首条:', rj.slice(0, 160))
