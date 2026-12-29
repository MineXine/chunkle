import fs from 'node:fs'

const SRC = 'd:/sxiaohe/sxiaohe/hexo-qcqx/themes/sxiaohe/source/css'
const DST = 'd:/sxiaohe/sxiaohe/chunkle/app/assets/theme'

fs.rmSync(DST, { recursive: true, force: true })
fs.cpSync(SRC, DST, { recursive: true })

const walk = (d, p = '') => fs.readdirSync(d, { withFileTypes: true }).flatMap(e =>
  e.isDirectory() ? walk(`${d}/${e.name}`, `${p}${e.name}/`) : [`${p}${e.name}`],
)

const files = walk(DST)
const byExt = {}
for (const f of files) {
  const ext = f.match(/\.[^.]+$/)?.[0] ?? ''
  byExt[ext] = (byExt[ext] ?? 0) + 1
}
console.log('copied files:', files.length)
console.log('by ext:', byExt)
