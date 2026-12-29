const BASE = 'http://localhost:3000'

async function get(path) {
  const t0 = Date.now()
  try {
    const res = await fetch(BASE + path, { redirect: 'manual' })
    const body = await res.text()
    return { path, status: res.status, ms: Date.now() - t0, body }
  } catch (err) {
    return { path, status: 0, ms: Date.now() - t0, body: '', err: err.code ?? err.message }
  }
}

function titleOf(html) {
  const m = html.match(/<title>(.*?)<\/title>/)
  return m ? m[1] : '(no title)'
}

function check(label, html, needle) {
  return `${label}:${html.includes(needle) ? 'ok' : 'MISS'}`
}

async function main() {
  const results = []

  // 路由清单
  const routes = ['/', '/page/2', '/page/3', '/posts/1', '/posts/jsdmirror', '/archives', '/categories', '/tags', '/link', '/no-such-page-xyz']
  const pages = {}
  for (const r of routes) pages[r] = await get(r)

  // 首页提取真实分类/标签/年份
  const home = pages['/'].body
  const cats = [...new Set([...home.matchAll(/href="\/categories\/([^"]+)"/g)].map(m => decodeURIComponent(m[1])))]
  const tags = [...new Set([...home.matchAll(/href="\/tags\/([^"]+)"/g)].map(m => decodeURIComponent(m[1])))]
  const years = [...new Set([...home.matchAll(/href="\/archives\/(\d{4})"/g)].map(m => m[1]))]
  const catPath = cats[0] ? `/categories/${encodeURIComponent(cats[0])}` : null
  const tagPath = tags[0] ? `/tags/${encodeURIComponent(tags[0])}` : null
  const yearPath = years[0] ? `/archives/${years[0]}` : null
  for (const p of [catPath, tagPath, yearPath].filter(Boolean)) pages[p] = await get(p)

  console.log(`extracted: ${cats.length} cats, ${tags.length} tags, years=[${years.join(',')}]`)
  console.log('---')
  for (const [p, r] of Object.entries(pages)) {
    const flag = r.status === 0 ? `ERR(${r.err})` : `HTTP ${r.status}`
    console.log(`${p.padEnd(38)} ${flag}  ${String(r.ms).padStart(5)}ms  ${titleOf(r.body).slice(0, 40)}`)
  }

  console.log('--- 侧栏组件检查（首页 / 文章页）')
  for (const p of ['/', '/posts/1']) {
    const h = pages[p]?.body ?? ''
    console.log(p)
    console.log(' ', [
      check('aside', h, 'aside-content'),
      check('card-widget', h, 'card-widget'),
      check('author', h, 'card-author'),
      check('recent-posts', h, 'recent-post'),
      check('archives', h, 'card-archives'),
      check('webinfo', h, 'webinfo'),
      check('tagcloud', h, 'tag-cloud'),
    ].join('  '))
  }

  console.log('--- 404 语义检查')
  console.log('/no-such-page-xyz:', pages['/no-such-page-xyz'].status === 404 ? '404 ok' : `got ${pages['/no-such-page-xyz'].status}`)
}

main()
