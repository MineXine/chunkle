// 原站静态资源 → staging 目录（chunkle 经 nitro.publicAssets 挂载为站点根路径）
// 沙箱不允许 shell 直接写 chunkle/public，故资源先落在 hexo-qcqx 工作区内，
// 由 nuxt.config.ts 的 nitro.publicAssets 挂载；脱离沙箱环境时可改 OUT 为 chunkle/public。
import { copyFileSync, cpSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const HEXO = 'd:/sxiaohe/sxiaohe/hexo-qcqx/public'
const REF = 'd:/sxiaohe/sxiaohe/hexo-qcqx/_chunkle_ref'
const OUT = 'd:/sxiaohe/sxiaohe/hexo-qcqx/_chunkle_staging'

rmSync(OUT, { recursive: true, force: true })
mkdirSync(OUT, { recursive: true })

for (const d of ['css', 'js', 'webfonts', 'img']) {
  const src = join(HEXO, d)
  if (!existsSync(src)) { console.log('SKIP(目录不存在)', d); continue }
  cpSync(src, join(OUT, d), { recursive: true })
  console.log('OK dir', d)
}

for (const f of ['search.xml', 'random.json']) {
  if (existsSync(join(HEXO, f))) { copyFileSync(join(HEXO, f), join(OUT, f)); console.log('OK', f) }
  else console.log('SKIP(不存在)', f)
}

// 原站 head 内联 <style> 块合并 → css/injected.css
if (existsSync(join(REF, 'inline-styles.css'))) {
  copyFileSync(join(REF, 'inline-styles.css'), join(OUT, 'css/injected.css'))
  console.log('OK css/injected.css (原站内联 style 块)')
}

// 兼容内联脚本（GLOBAL_CONFIG / 暗色启动 / switchDarkMode / 页脚计时 / 文章背景）
const inline = readFileSync(join(REF, 'inline-scripts.js'), 'utf8')
const blocks = [...inline.split(/^\/\* ===== (.+?) ===== \*\/$/m)]
const pick = (n) => {
  const i = blocks.indexOf(n)
  return blocks[i + 1]?.trim() ?? ''
}
// 原站各内联脚本是独立 <script>，拼接后需防止上一块以 } 结尾、下一块以 ( 开头时的 ASI 误解析
const safe = (n) => {
  const s = pick(n)
  return /^[([`]/.test(s) ? `;${s}` : s
}
const compat = [
  `/* GLOBAL_CONFIG（原站 head 内联脚本 #0/#1 合并，by chunkle 兼容层） */`,
  safe('inline script #0 (1241b)'),
  safe('inline script #1 (158b)'),
  `/* 暗色模式启动 + saveToLocal + getScript（原站内联脚本 #2） */`,
  safe('inline script #2 (2522b)'),
  `/* switchDarkMode（原站内联脚本 #3） */`,
  safe('inline script #3 (826b)'),
].join('\n')
writeFileSync(join(OUT, 'js/compat-head.js'), compat)
console.log('OK js/compat-head.js', compat.length)

const compatBody = [
  `/* initPostBackgrounds（原站内联脚本 #4） */`,
  safe('inline script #4 (390b)'),
  `/* 页脚建站计时（原站内联脚本 #7） */`,
  safe('inline script #7 (1178b)'),
].join('\n')
writeFileSync(join(OUT, 'js/compat-body.js'), compatBody)
console.log('OK js/compat-body.js', compatBody.length)

console.log('DONE →', OUT)
