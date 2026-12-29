async function fetchHtml(base) {
  const res = await fetch(base + '/')
  return await res.text()
}

/** 输出 body 内主要区块的结构骨架（限定深度与数量，避免刷屏） */
function outline(html, label) {
  const pick = (re) => [...html.matchAll(re)].map(m => m[1])
  const lines = []
  lines.push(`===== ${label} =====`)

  // 顶部区域
  lines.push('--- head links(css):')
  for (const h of pick(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"|<link[^>]*href="([^"]+\.css[^"]*)"[^>]*>/g)) {
    lines.push('  ' + (h[1] || h[2]))
  }
  lines.push('--- body 直接子元素 class:')
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/)
  const body = bodyMatch ? bodyMatch[1] : html
  // 抓前几层结构：header/nav/banner/main/layout/aside/footer 相关
  for (const sel of [
    ['header#page-header', /<header[^>]*id="page-header"[^>]*class="([^"]*)"/],
    ['nav#nav', /<nav[^>]*id="nav"[^>]*class="([^"]*)"/],
    ['#site-info', /<div[^>]*id="site-info"[^>]*class="([^"]*)"/],
    ['main#main / .layout', /<(?:main|div)[^>]*(?:id="main-container"|class="layout")[^>]*>/],
    ['#content-inner', /<div[^>]*id="content-inner"[^>]*>/],
    ['aside#aside-content', /<aside[^>]*id="aside-content"[^>]*class="([^"]*)"/],
    ['footer#footer', /<footer[^>]*id="footer"[^>]*class="([^"]*)"/],
    ['#rightside', /<div[^>]*id="rightside"[^>]*class="([^"]*)"/],
    ['#card-info-btn', /<a[^>]*id="card-info-btn"[^>]*>/],
    ['.recent-post-item count', null],
  ]) {
    if (!re_test(sel)) lines.push(`${sel[0]}: (n/a)`)
  }

  function re_test(sel) { return false }

  // 更直接的方式：统计关键 id/class 是否存在
  const probes = [
    'page-header', 'nav', 'site-info', 'site-title', 'site-subtitle', 'site-name',
    'main-container', 'content-inner', 'recent-posts', 'recent-post-item',
    'aside-content', 'aside-contentsticky_layout', 'sticky_layout',
    'card-widget', 'card-info', 'card-announcement', 'card-recent-post',
    'card-tags', 'card-archives', 'card-webinfo', 'footer', 'rightside',
    'pagination', 'post-card-info', 'article-card', 'card_content', 'post-cover',
    'avatar-img', 'author-info__name', 'card-info-social-icons', 'webinfo',
    'go-top', 'darkmode', 'search', 'console', 'flink', 'site-data',
  ]
  lines.push('--- 探测（原站关键 class/id 是否出现）:')
  for (const p of probes) {
    const n = (body.match(new RegExp(p.replace(/[-_[\]]/g, '\\$&'), 'g')) ?? []).length
    lines.push(`  ${p}: ${n}`)
  }
  return lines.join('\n')
}

const orig = await fetchHtml('http://localhost:4000')
const mine = await fetchHtml('http://localhost:3000')
console.log(outline(orig, '原站 localhost:4000'))
console.log()
console.log(outline(mine, '迁移站 localhost:3000'))

// 原站 body 顶层元素列表
function topLevel(html, label) {
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/)
  const body = bodyMatch ? bodyMatch[1] : ''
  const tags = [...body.matchAll(/<(header|nav|div|main|aside|footer|section|script)\b[^>]*(?:id="([^"]*)")?[^>]*(?:class="([^"]*)")?/g)]
    .slice(0, 40)
    .map(m => `<${m[1]}${m[2] ? ` id=${m[2]}` : ''}${m[3] ? ` class="${m[3].slice(0, 60)}"` : ''}>`)
  console.log(`\n--- ${label} body 顶层片段(前40个标签):`)
  console.log(tags.join('\n'))
}
console.log()
topLevel(orig, '原站')
