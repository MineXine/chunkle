import { readFileSync } from 'node:fs'

const full = readFileSync('D:/sxiaohe/sxiaohe/chunkle/test/e2e/_ref/index.full.html', 'utf8')

console.log('--- autoplay 上下文 (150035):')
console.log(full.slice(149500, 151200))
console.log('\n--- fixed_card 上下文 (144337):')
console.log(full.slice(144100, 144700))
